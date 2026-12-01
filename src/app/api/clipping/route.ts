import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { calculateDealFees, getPlanSpec, getWorkspaceFollowerStats } from "@/lib/plans";

const createCampaignSchema = z.object({
  title: z.string().min(3).max(140),
  description: z.string().min(5).max(3000),
  sourceVideoUrl: z.string().min(5).max(500),
  category: z.string().min(2).max(60).default("Tech & SaaS"),
  allowedPlatforms: z.array(z.string()).min(1).default(["TIKTOK", "YOUTUBE", "INSTAGRAM"]),
  minFollowers: z.number().int().min(0).default(0),
  totalBudgetDollars: z.number().positive(),
  payoutPer1kViewsDollars: z.number().min(0).default(1.5),
  flatPerClipDollars: z.number().min(0).default(0),
  guidelines: z.string().min(3).max(2000),
});

export async function GET() {
  const auth = await getCurrentAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const workspaceId = auth.workspace.id;
  const [followerStats, allCampaigns] = await Promise.all([
    getWorkspaceFollowerStats(workspaceId),
    prisma.clippingCampaign.findMany({
      include: {
        ownerWorkspace: {
          select: { id: true, name: true, companyName: true, accountType: true },
        },
        submissions: {
          include: {
            creatorWorkspace: {
              select: { id: true, name: true, slug: true, plan: true, nicheCategory: true },
            },
          },
          orderBy: { createdAt: "desc" },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const campaigns = allCampaigns.map((c) => {
    const allowedPlatforms = JSON.parse(c.allowedPlatforms || "[]") as string[];
    const hasPlatformMatch =
      allowedPlatforms.length === 0 ||
      followerStats.platforms.length === 0 ||
      allowedPlatforms.some((p) => followerStats.platforms.includes(p));
    const eligible = followerStats.totalFollowers >= c.minFollowers && hasPlatformMatch;
    const mySubmissions = c.submissions.filter((s) => s.creatorWorkspaceId === workspaceId);

    return {
      ...c,
      allowedPlatforms,
      eligible,
      mySubmissions,
      submissionsCount: c.submissions.length,
    };
  });

  const myCampaigns = campaigns.filter((c) => c.ownerWorkspaceId === workspaceId);

  return NextResponse.json({
    accountType: auth.workspace.accountType,
    planSpec: getPlanSpec(auth.workspace.plan),
    followerStats,
    campaigns,
    myCampaigns,
  });
}

export async function POST(req: Request) {
  const auth = await getCurrentAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const action = String(body.action || "");

  if (action === "CREATE_CAMPAIGN") {
    const parsed = createCampaignSchema.safeParse({
      ...body,
      minFollowers: Number(body.minFollowers || 0),
      totalBudgetDollars: Number(body.totalBudgetDollars),
      payoutPer1kViewsDollars: Number(body.payoutPer1kViewsDollars ?? 1.5),
      flatPerClipDollars: Number(body.flatPerClipDollars ?? 0),
    });
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid clipping campaign payload", issues: parsed.error.issues }, { status: 400 });
    }

    const campaign = await prisma.clippingCampaign.create({
      data: {
        ownerWorkspaceId: auth.workspace.id,
        title: parsed.data.title,
        description: parsed.data.description,
        sourceVideoUrl: parsed.data.sourceVideoUrl,
        category: parsed.data.category,
        allowedPlatforms: JSON.stringify(parsed.data.allowedPlatforms),
        minFollowers: parsed.data.minFollowers,
        totalBudgetCents: Math.round(parsed.data.totalBudgetDollars * 100),
        payoutPer1kViewsCents: Math.round(parsed.data.payoutPer1kViewsDollars * 100),
        flatPerClipCents: Math.round(parsed.data.flatPerClipDollars * 100),
        guidelines: parsed.data.guidelines,
        status: "ACTIVE",
      },
    });

    return NextResponse.json({ campaign }, { status: 201 });
  }

  if (action === "JOIN_CAMPAIGN") {
    const campaignId = String(body.campaignId || "");
    const campaign = await prisma.clippingCampaign.findUnique({ where: { id: campaignId } });
    if (!campaign || campaign.status !== "ACTIVE") {
      return NextResponse.json({ error: "Clipping campaign not active" }, { status: 404 });
    }

    const followerStats = await getWorkspaceFollowerStats(auth.workspace.id);
    if (followerStats.totalFollowers < campaign.minFollowers) {
      return NextResponse.json(
        {
          error: `Campaign requires ${campaign.minFollowers.toLocaleString()} followers (your reach: ${followerStats.totalFollowers.toLocaleString()}).`,
        },
        { status: 403 }
      );
    }

    const existing = await prisma.clipSubmission.findFirst({
      where: { campaignId, creatorWorkspaceId: auth.workspace.id },
    });
    if (existing) {
      return NextResponse.json({ submission: existing });
    }

    const fees = calculateDealFees(campaign.flatPerClipCents, auth.workspace.plan);
    const submission = await prisma.clipSubmission.create({
      data: {
        campaignId,
        creatorWorkspaceId: auth.workspace.id,
        platform: String(body.platform || "TIKTOK"),
        status: "JOINED",
        platformFeePct: fees.platformFeePct,
      },
    });

    return NextResponse.json({ submission }, { status: 201 });
  }

  if (action === "SUBMIT_CLIP") {
    const campaignId = String(body.campaignId || "");
    const clipUrl = String(body.clipUrl || "").trim();
    const platform = String(body.platform || "TIKTOK");
    const viewsCount = Math.max(0, Number(body.viewsCount || 0));

    if (!campaignId || !clipUrl) {
      return NextResponse.json({ error: "Campaign ID and clip URL are required" }, { status: 400 });
    }

    const campaign = await prisma.clippingCampaign.findUnique({ where: { id: campaignId } });
    if (!campaign || campaign.status !== "ACTIVE") {
      return NextResponse.json({ error: "Clipping campaign is not active" }, { status: 404 });
    }

    const followerStats = await getWorkspaceFollowerStats(auth.workspace.id);
    if (followerStats.totalFollowers < campaign.minFollowers) {
      return NextResponse.json(
        {
          error: `You need at least ${campaign.minFollowers.toLocaleString()} followers to submit clips to this campaign.`,
        },
        { status: 403 }
      );
    }

    const grossCents =
      campaign.flatPerClipCents + Math.round((viewsCount / 1000) * campaign.payoutPer1kViewsCents);
    const fees = calculateDealFees(grossCents, auth.workspace.plan);

    const joinedPlaceholder = await prisma.clipSubmission.findFirst({
      where: { campaignId, creatorWorkspaceId: auth.workspace.id, status: "JOINED", clipUrl: null },
    });

    const submission = joinedPlaceholder
      ? await prisma.clipSubmission.update({
          where: { id: joinedPlaceholder.id },
          data: {
            platform,
            clipUrl,
            viewsCount,
            status: "SUBMITTED",
            grossPayoutCents: fees.grossCents,
            platformFeePct: fees.platformFeePct,
            platformFeeCents: fees.platformFeeCents,
            gatewayFeeCents: fees.gatewayFeeCents,
            netPayoutCents: fees.netPayoutCents,
          },
        })
      : await prisma.clipSubmission.create({
          data: {
            campaignId,
            creatorWorkspaceId: auth.workspace.id,
            platform,
            clipUrl,
            viewsCount,
            status: "SUBMITTED",
            grossPayoutCents: fees.grossCents,
            platformFeePct: fees.platformFeePct,
            platformFeeCents: fees.platformFeeCents,
            gatewayFeeCents: fees.gatewayFeeCents,
            netPayoutCents: fees.netPayoutCents,
          },
        });

    await prisma.notification.create({
      data: {
        workspaceId: campaign.ownerWorkspaceId,
        title: "New Clip Submitted",
        body: `${auth.workspace.name} submitted a ${platform} clip for '${campaign.title}'.`,
        category: "MONETISATION",
      },
    });

    return NextResponse.json({ submission }, { status: 201 });
  }

  return NextResponse.json({ error: "Invalid clipping action" }, { status: 400 });
}

export async function PATCH(req: Request) {
  const auth = await getCurrentAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const submissionId = String(body.submissionId || "");
  const status = String(body.status || "");

  if (!submissionId || !["APPROVED", "REJECTED", "PAID"].includes(status)) {
    return NextResponse.json({ error: "Invalid submission review request" }, { status: 400 });
  }

  const sub = await prisma.clipSubmission.findUnique({
    where: { id: submissionId },
    include: {
      campaign: true,
      creatorWorkspace: { select: { id: true, name: true, plan: true } },
    },
  });

  if (!sub || sub.campaign.ownerWorkspaceId !== auth.workspace.id) {
    return NextResponse.json({ error: "Submission not found or unauthorized" }, { status: 404 });
  }

  const viewsCount = body.viewsCount !== undefined ? Math.max(0, Number(body.viewsCount)) : sub.viewsCount;
  const rawGrossCents =
    sub.campaign.flatPerClipCents +
    Math.round((viewsCount / 1000) * sub.campaign.payoutPer1kViewsCents);
  const remainingBudget = Math.max(0, sub.campaign.totalBudgetCents - sub.campaign.spentCents);
  const grossCents = status === "REJECTED" ? 0 : Math.min(rawGrossCents, remainingBudget || rawGrossCents);
  const fees = calculateDealFees(grossCents, sub.creatorWorkspace.plan);

  const updated = await prisma.clipSubmission.update({
    where: { id: sub.id },
    data: {
      status,
      viewsCount,
      grossPayoutCents: fees.grossCents,
      platformFeePct: fees.platformFeePct,
      platformFeeCents: fees.platformFeeCents,
      gatewayFeeCents: fees.gatewayFeeCents,
      netPayoutCents: fees.netPayoutCents,
    },
  });

  if (status === "PAID" && sub.status !== "PAID" && fees.netPayoutCents > 0) {
    await prisma.clippingCampaign.update({
      where: { id: sub.campaignId },
      data: { spentCents: { increment: fees.grossCents } },
    });

    await prisma.revenueTransaction.create({
      data: {
        workspaceId: sub.creatorWorkspaceId,
        source: "AFFILIATE",
        description: `Clipping Payout: ${sub.campaign.title} (${viewsCount.toLocaleString()} views, ${fees.platformFeePct}% fee)`,
        amountCents: fees.netPayoutCents,
        status: "COMPLETED",
      },
    });

    await prisma.notification.create({
      data: {
        workspaceId: sub.creatorWorkspaceId,
        title: "Clip Payout Credited",
        body: `You earned $${(fees.netPayoutCents / 100).toFixed(2)} from '${sub.campaign.title}' (${fees.platformFeePct}% platform fee).`,
        category: "MONETISATION",
      },
    });
  }

  return NextResponse.json({ submission: updated, fees });
}
