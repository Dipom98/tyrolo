import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  calculateDealFees,
  computeFollowerTier,
  getPlanSpec,
  getWorkspaceFollowerStats,
} from "@/lib/plans";

const createDealSchema = z.object({
  title: z.string().min(3).max(140),
  description: z.string().min(5).max(3000),
  category: z.string().min(2).max(60).default("Tech & SaaS"),
  platform: z.string().default("ALL"),
  budgetDollars: z.number().positive(),
  minFollowers: z.number().int().min(0).default(0),
  deliverables: z.string().min(2).max(500),
  targetCreatorWorkspaceId: z.string().optional(),
});

export async function GET(req: Request) {
  const auth = await getCurrentAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const workspaceId = auth.workspace.id;
  const { searchParams } = new URL(req.url);
  const categoryFilter = searchParams.get("category") || "";
  const minFollowersFilter = Number(searchParams.get("minFollowers") || "0");
  const platformFilter = searchParams.get("platform") || "";

  const [followerStats, openDeals, myApplications, brandDeals, creatorWorkspaces] = await Promise.all([
    getWorkspaceFollowerStats(workspaceId),
    prisma.brandDeal.findMany({
      where: { isDirectOffer: false, status: "OPEN" },
      include: {
        brandWorkspace: {
          select: { id: true, name: true, companyName: true, websiteUrl: true, nicheCategory: true },
        },
        applications: {
          where: { creatorWorkspaceId: workspaceId },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.brandDealApplication.findMany({
      where: { creatorWorkspaceId: workspaceId },
      include: {
        deal: {
          include: {
            brandWorkspace: {
              select: { id: true, name: true, companyName: true, websiteUrl: true },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    auth.workspace.accountType === "BRAND"
      ? prisma.brandDeal.findMany({
          where: { brandWorkspaceId: workspaceId },
          include: {
            applications: {
              include: {
                creatorWorkspace: {
                  select: {
                    id: true,
                    name: true,
                    slug: true,
                    nicheCategory: true,
                    plan: true,
                    socialAccounts: {
                      select: { platform: true, followersCount: true, handle: true },
                    },
                  },
                },
              },
              orderBy: { createdAt: "desc" },
            },
          },
          orderBy: { createdAt: "desc" },
        })
      : Promise.resolve([]),
    auth.workspace.accountType === "BRAND"
      ? prisma.workspace.findMany({
          where: {
            accountType: "CREATOR",
            ...(categoryFilter && categoryFilter !== "ALL" ? { nicheCategory: categoryFilter } : {}),
          },
          select: {
            id: true,
            name: true,
            slug: true,
            nicheCategory: true,
            plan: true,
            bio: true,
            socialAccounts: {
              select: { platform: true, handle: true, followersCount: true },
            },
          },
          orderBy: { createdAt: "desc" },
        })
      : Promise.resolve([]),
  ]);

  const qualifiedCreators = creatorWorkspaces
    .map((c) => {
      const totalFollowers = c.socialAccounts.reduce((s, a) => s + a.followersCount, 0);
      const platforms = Array.from(new Set(c.socialAccounts.map((a) => a.platform)));
      return {
        id: c.id,
        name: c.name,
        slug: c.slug,
        nicheCategory: c.nicheCategory,
        totalFollowers,
        followerTier: computeFollowerTier(totalFollowers),
        platforms,
        handles: c.socialAccounts.map((a) => `${a.platform}: ${a.handle}`),
      };
    })
    .filter((c) => c.totalFollowers >= minFollowersFilter)
    .filter((c) => (!platformFilter || platformFilter === "ALL" ? true : c.platforms.includes(platformFilter)));

  return NextResponse.json({
    accountType: auth.workspace.accountType,
    planSpec: getPlanSpec(auth.workspace.plan),
    followerStats,
    openDeals,
    myApplications,
    brandDeals,
    qualifiedCreators,
  });
}

export async function POST(req: Request) {
  const auth = await getCurrentAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const action = String(body.action || "");

  if (action === "CREATE_DEAL" || action === "SEND_DIRECT_OFFER") {
    if (auth.workspace.accountType !== "BRAND") {
      return NextResponse.json({ error: "Only Brand accounts can post brand deals or send direct offers." }, { status: 403 });
    }

    const parsed = createDealSchema.safeParse({
      ...body,
      budgetDollars: Number(body.budgetDollars),
      minFollowers: Number(body.minFollowers || 0),
    });
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid brand deal details", issues: parsed.error.issues }, { status: 400 });
    }

    const isDirectOffer = action === "SEND_DIRECT_OFFER" && Boolean(parsed.data.targetCreatorWorkspaceId);
    const budgetCents = Math.round(parsed.data.budgetDollars * 100);

    const deal = await prisma.brandDeal.create({
      data: {
        brandWorkspaceId: auth.workspace.id,
        title: parsed.data.title,
        description: parsed.data.description,
        category: parsed.data.category,
        platform: parsed.data.platform,
        budgetCents,
        minFollowers: parsed.data.minFollowers,
        deliverables: parsed.data.deliverables,
        status: "OPEN",
        isDirectOffer,
        targetCreatorWorkspaceId: isDirectOffer ? parsed.data.targetCreatorWorkspaceId : null,
      },
    });

    if (isDirectOffer && parsed.data.targetCreatorWorkspaceId) {
      const targetCreator = await prisma.workspace.findUnique({
        where: { id: parsed.data.targetCreatorWorkspaceId },
        select: { id: true, plan: true },
      });
      if (!targetCreator) {
        return NextResponse.json({ error: "Target creator workspace not found" }, { status: 404 });
      }
      const fees = calculateDealFees(budgetCents, targetCreator.plan);
      await prisma.brandDealApplication.create({
        data: {
          dealId: deal.id,
          creatorWorkspaceId: targetCreator.id,
          initiatedBy: "BRAND",
          pitch: String(body.pitch || parsed.data.description),
          proposedAmountCents: budgetCents,
          status: "PENDING",
          platformFeePct: fees.platformFeePct,
          platformFeeCents: fees.platformFeeCents,
          gatewayFeeCents: fees.gatewayFeeCents,
          netPayoutCents: fees.netPayoutCents,
        },
      });
      await prisma.notification.create({
        data: {
          workspaceId: targetCreator.id,
          title: "New Brand Deal Request",
          body: `${auth.workspace.companyName || auth.workspace.name} sent you a direct offer for '${deal.title}' ($${parsed.data.budgetDollars.toLocaleString()}).`,
          category: "MONETISATION",
        },
      });
    }

    return NextResponse.json({ deal }, { status: 201 });
  }

  if (action === "APPLY") {
    if (auth.workspace.accountType !== "CREATOR") {
      return NextResponse.json({ error: "Only Creator accounts can apply to brand deals." }, { status: 403 });
    }

    const dealId = String(body.dealId || "");
    const pitch = String(body.pitch || "").trim();
    if (!dealId || pitch.length < 5) {
      return NextResponse.json({ error: "Please include a short pitch (at least 5 characters)." }, { status: 400 });
    }

    const deal = await prisma.brandDeal.findUnique({ where: { id: dealId } });
    if (!deal || deal.status !== "OPEN") {
      return NextResponse.json({ error: "Brand deal is not open for applications." }, { status: 404 });
    }

    const followerStats = await getWorkspaceFollowerStats(auth.workspace.id);
    if (followerStats.totalFollowers < deal.minFollowers) {
      return NextResponse.json(
        {
          error: `This deal requires at least ${deal.minFollowers.toLocaleString()} followers (your connected reach: ${followerStats.totalFollowers.toLocaleString()}).`,
        },
        { status: 403 }
      );
    }

    const existingApp = await prisma.brandDealApplication.findUnique({
      where: {
        dealId_creatorWorkspaceId: { dealId, creatorWorkspaceId: auth.workspace.id },
      },
    });
    if (existingApp) {
      return NextResponse.json({ error: "You have already applied to or received an offer for this deal." }, { status: 409 });
    }

    const proposedAmountCents = body.proposedAmountDollars
      ? Math.round(Number(body.proposedAmountDollars) * 100)
      : deal.budgetCents;
    const fees = calculateDealFees(proposedAmountCents, auth.workspace.plan);

    const application = await prisma.brandDealApplication.create({
      data: {
        dealId,
        creatorWorkspaceId: auth.workspace.id,
        initiatedBy: "CREATOR",
        pitch,
        proposedAmountCents,
        status: "PENDING",
        platformFeePct: fees.platformFeePct,
        platformFeeCents: fees.platformFeeCents,
        gatewayFeeCents: fees.gatewayFeeCents,
        netPayoutCents: fees.netPayoutCents,
      },
    });

    await prisma.notification.create({
      data: {
        workspaceId: deal.brandWorkspaceId,
        title: "New Creator Application",
        body: `${auth.workspace.name} (${followerStats.followerTier}) applied for '${deal.title}'.`,
        category: "MONETISATION",
      },
    });

    return NextResponse.json({ application }, { status: 201 });
  }

  return NextResponse.json({ error: "Invalid brand deal action" }, { status: 400 });
}

export async function PATCH(req: Request) {
  const auth = await getCurrentAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const applicationId = String(body.applicationId || "");
  const action = String(body.action || "");

  if (!applicationId) {
    return NextResponse.json({ error: "applicationId is required" }, { status: 400 });
  }

  const app = await prisma.brandDealApplication.findUnique({
    where: { id: applicationId },
    include: {
      deal: true,
      creatorWorkspace: { select: { id: true, name: true, plan: true } },
    },
  });
  if (!app) {
    return NextResponse.json({ error: "Brand deal application not found" }, { status: 404 });
  }

  if (action === "RESPOND_OFFER") {
    const decision = String(body.decision || "");
    if (!["ACCEPTED", "DECLINED"].includes(decision)) {
      return NextResponse.json({ error: "Invalid decision" }, { status: 400 });
    }

    const isCreatorAcceptingOffer =
      app.initiatedBy === "BRAND" && app.creatorWorkspaceId === auth.workspace.id;
    const isBrandAcceptingApp =
      app.initiatedBy === "CREATOR" && app.deal.brandWorkspaceId === auth.workspace.id;

    if (!isCreatorAcceptingOffer && !isBrandAcceptingApp) {
      return NextResponse.json({ error: "Not authorized to respond to this request" }, { status: 403 });
    }

    const fees = calculateDealFees(app.proposedAmountCents, app.creatorWorkspace.plan);
    const updated = await prisma.brandDealApplication.update({
      where: { id: app.id },
      data: {
        status: decision,
        platformFeePct: fees.platformFeePct,
        platformFeeCents: fees.platformFeeCents,
        gatewayFeeCents: fees.gatewayFeeCents,
        netPayoutCents: fees.netPayoutCents,
      },
    });

    if (decision === "ACCEPTED") {
      await prisma.brandDeal.update({
        where: { id: app.dealId },
        data: { status: "IN_PROGRESS" },
      });
    }

    const notifyTarget = isCreatorAcceptingOffer ? app.deal.brandWorkspaceId : app.creatorWorkspaceId;
    await prisma.notification.create({
      data: {
        workspaceId: notifyTarget,
        title: `Brand Deal ${decision}`,
        body: `${auth.workspace.name} ${decision.toLowerCase()} '${app.deal.title}'.`,
        category: "MONETISATION",
      },
    });

    return NextResponse.json({ application: updated });
  }

  if (action === "SUBMIT_DELIVERABLE") {
    if (app.creatorWorkspaceId !== auth.workspace.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }
    const deliverableUrl = String(body.deliverableUrl || "").trim();
    if (!deliverableUrl) {
      return NextResponse.json({ error: "Deliverable link is required" }, { status: 400 });
    }

    const updated = await prisma.brandDealApplication.update({
      where: { id: app.id },
      data: { deliverableUrl, status: "SUBMITTED" },
    });

    await prisma.notification.create({
      data: {
        workspaceId: app.deal.brandWorkspaceId,
        title: "Deliverable Submitted",
        body: `${auth.workspace.name} submitted deliverables for '${app.deal.title}'. Review and release payout.`,
        category: "MONETISATION",
      },
    });

    return NextResponse.json({ application: updated });
  }

  if (action === "APPROVE_AND_PAY") {
    if (app.deal.brandWorkspaceId !== auth.workspace.id) {
      return NextResponse.json({ error: "Only the posting Brand can approve and release payment." }, { status: 403 });
    }
    if (app.status === "COMPLETED") {
      return NextResponse.json({ error: "This deal has already been paid out." }, { status: 400 });
    }

    const fees = calculateDealFees(app.proposedAmountCents, app.creatorWorkspace.plan);
    const updated = await prisma.brandDealApplication.update({
      where: { id: app.id },
      data: {
        status: "COMPLETED",
        platformFeePct: fees.platformFeePct,
        platformFeeCents: fees.platformFeeCents,
        gatewayFeeCents: fees.gatewayFeeCents,
        netPayoutCents: fees.netPayoutCents,
      },
    });

    await prisma.brandDeal.update({
      where: { id: app.dealId },
      data: { status: "COMPLETED" },
    });

    await prisma.revenueTransaction.create({
      data: {
        workspaceId: app.creatorWorkspaceId,
        source: "SPONSORSHIP",
        description: `Brand Deal: ${app.deal.title} (Net after ${fees.platformFeePct}% Tyrolo fee)`,
        amountCents: fees.netPayoutCents,
        status: "COMPLETED",
      },
    });

    await prisma.notification.create({
      data: {
        workspaceId: app.creatorWorkspaceId,
        title: "Brand Deal Payout Released",
        body: `$${(fees.netPayoutCents / 100).toFixed(2)} credited for '${app.deal.title}' (${fees.platformFeePct}% platform fee applied).`,
        category: "MONETISATION",
      },
    });

    return NextResponse.json({ application: updated, fees });
  }

  return NextResponse.json({ error: "Unknown brand deal update action" }, { status: 400 });
}
