import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  FOLLOWER_TIERS,
  NICHE_CATEGORIES,
  computeFollowerTier,
  getWorkspaceFollowerStats,
} from "@/lib/plans";

const postSchema = z.object({
  title: z.string().min(3).max(160),
  body: z.string().min(5).max(3000),
  category: z.string().min(2).max(60),
  followerTier: z.string().min(2).max(30).optional(),
  postType: z.enum(["IDEA", "COLLAB", "DISCUSSION"]).default("IDEA"),
});

export async function GET(req: Request) {
  const auth = await getCurrentAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category") || "ALL";
  const tier = searchParams.get("tier") || "ALL";

  const [followerStats, posts, creators] = await Promise.all([
    getWorkspaceFollowerStats(auth.workspace.id),
    prisma.communityPost.findMany({
      where: {
        ...(category !== "ALL" ? { category } : {}),
        ...(tier !== "ALL" ? { followerTier: tier } : {}),
      },
      include: {
        replies: { orderBy: { createdAt: "asc" } },
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
    prisma.workspace.findMany({
      where: { accountType: "CREATOR" },
      select: {
        id: true,
        name: true,
        slug: true,
        nicheCategory: true,
        socialAccounts: { select: { followersCount: true, platform: true } },
      },
      take: 30,
    }),
  ]);

  const peerCreators = creators
    .filter((c) => c.id !== auth.workspace.id)
    .map((c) => {
      const totalFollowers = c.socialAccounts.reduce((s, a) => s + a.followersCount, 0);
      return {
        id: c.id,
        name: c.name,
        slug: c.slug,
        nicheCategory: c.nicheCategory,
        totalFollowers,
        followerTier: computeFollowerTier(totalFollowers),
        platforms: Array.from(new Set(c.socialAccounts.map((a) => a.platform))),
      };
    })
    .filter((c) => (category === "ALL" ? true : c.nicheCategory === category))
    .filter((c) => (tier === "ALL" ? true : c.followerTier === tier));

  return NextResponse.json({
    categories: NICHE_CATEGORIES,
    tiers: FOLLOWER_TIERS,
    myProfile: {
      nicheCategory: auth.workspace.nicheCategory,
      followerTier: followerStats.followerTier,
      totalFollowers: followerStats.totalFollowers,
    },
    posts,
    peerCreators,
  });
}

export async function POST(req: Request) {
  const auth = await getCurrentAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const action = String(body.action || "CREATE_POST");
  const followerStats = await getWorkspaceFollowerStats(auth.workspace.id);

  if (action === "REPLY") {
    const postId = String(body.postId || "");
    const replyBody = String(body.body || "").trim();
    if (!postId || replyBody.length < 2) {
      return NextResponse.json({ error: "Post ID and reply text are required" }, { status: 400 });
    }

    const reply = await prisma.communityReply.create({
      data: {
        postId,
        workspaceId: auth.workspace.id,
        authorName: auth.user.name,
        authorTier: followerStats.followerTier,
        body: replyBody,
      },
    });
    return NextResponse.json({ reply }, { status: 201 });
  }

  if (action === "LIKE") {
    const postId = String(body.postId || "");
    if (!postId) return NextResponse.json({ error: "Missing postId" }, { status: 400 });

    const post = await prisma.communityPost.update({
      where: { id: postId },
      data: { likesCount: { increment: 1 } },
    });
    return NextResponse.json({ post });
  }

  const parsed = postSchema.safeParse({
    ...body,
    category: body.category || auth.workspace.nicheCategory,
    followerTier: body.followerTier || followerStats.followerTier,
  });
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid community post", issues: parsed.error.issues }, { status: 400 });
  }

  const post = await prisma.communityPost.create({
    data: {
      workspaceId: auth.workspace.id,
      authorName: auth.user.name,
      category: parsed.data.category,
      followerTier: parsed.data.followerTier || followerStats.followerTier,
      postType: parsed.data.postType,
      title: parsed.data.title,
      body: parsed.data.body,
    },
    include: { replies: true },
  });

  return NextResponse.json({ post }, { status: 201 });
}
