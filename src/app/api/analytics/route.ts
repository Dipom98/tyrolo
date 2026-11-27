import { NextResponse } from "next/server";
import { getCurrentAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const auth = await getCurrentAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const platform = searchParams.get("platform") || "ALL";

  const snapshots = await prisma.analyticsSnapshot.findMany({
    where: {
      workspaceId: auth.workspace.id,
      ...(platform !== "ALL" ? { platform } : {}),
    },
    orderBy: { date: "asc" },
  });

  const totals = snapshots.reduce(
    (acc, s) => {
      acc.views += s.views;
      acc.likes += s.likes;
      acc.comments += s.comments;
      acc.shares += s.shares;
      acc.watchTimeMins += s.watchTimeMins;
      return acc;
    },
    { views: 0, likes: 0, comments: 0, shares: 0, watchTimeMins: 0 }
  );

  const avgEngagement =
    snapshots.length > 0
      ? Number(
          (
            snapshots.reduce((sum, s) => sum + s.engagementRate, 0) / snapshots.length
          ).toFixed(2)
        )
      : 0;

  const byPlatformMap = new Map<
    string,
    { platform: string; views: number; likes: number; comments: number; shares: number; followers: number }
  >();
  for (const s of snapshots) {
    const cur = byPlatformMap.get(s.platform) ?? {
      platform: s.platform,
      views: 0,
      likes: 0,
      comments: 0,
      shares: 0,
      followers: 0,
    };
    cur.views += s.views;
    cur.likes += s.likes;
    cur.comments += s.comments;
    cur.shares += s.shares;
    cur.followers = Math.max(cur.followers, s.followers);
    byPlatformMap.set(s.platform, cur);
  }

  return NextResponse.json({
    totals: { ...totals, avgEngagement },
    byPlatform: Array.from(byPlatformMap.values()),
    snapshots,
  });
}
