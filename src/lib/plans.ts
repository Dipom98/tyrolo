import { prisma } from "./prisma";

export const NICHE_CATEGORIES = [
  "Tech & SaaS",
  "Gaming",
  "Lifestyle",
  "Finance & Business",
  "Education",
  "Fitness & Health",
  "Entertainment",
] as const;

export const FOLLOWER_TIERS = ["0-10K", "10K-100K", "100K-500K", "500K+"] as const;
export type FollowerTier = (typeof FOLLOWER_TIERS)[number];

export interface PlanSpec {
  id: "FREE" | "PRO" | "PREMIUM" | "CUSTOM" | "BRAND_FREE";
  displayName: string;
  priceMonthlyUsd: number | null;
  maxAccounts: number;
  weeklyUploads: number;
  weeklySchedules: number;
  aiAccess: boolean;
  monthlyAiLimit: number;
  automationRulesLimit: number;
  platformFeePct: number;
  feeDiscountPct: number;
}

const PLAN_SPECS: Record<string, PlanSpec> = {
  FREE: {
    id: "FREE",
    displayName: "Free",
    priceMonthlyUsd: 0,
    maxAccounts: 3,
    weeklyUploads: 5,
    weeklySchedules: 5,
    aiAccess: false,
    monthlyAiLimit: 0,
    automationRulesLimit: 2,
    platformFeePct: 10,
    feeDiscountPct: 0,
  },
  PRO: {
    id: "PRO",
    displayName: "Pro",
    priceMonthlyUsd: 50,
    maxAccounts: 10,
    weeklyUploads: 25,
    weeklySchedules: 25,
    aiAccess: true,
    monthlyAiLimit: 50,
    automationRulesLimit: 10,
    platformFeePct: 10,
    feeDiscountPct: 0,
  },
  PREMIUM: {
    id: "PREMIUM",
    displayName: "Premium",
    priceMonthlyUsd: 199,
    maxAccounts: 999999,
    weeklyUploads: 999999,
    weeklySchedules: 999999,
    aiAccess: true,
    monthlyAiLimit: 250,
    automationRulesLimit: 999999,
    platformFeePct: 8, // 20% discount on 10% platform fee
    feeDiscountPct: 20,
  },
  CUSTOM: {
    id: "CUSTOM",
    displayName: "Custom Enterprise",
    priceMonthlyUsd: null,
    maxAccounts: 999999,
    weeklyUploads: 999999,
    weeklySchedules: 999999,
    aiAccess: true,
    monthlyAiLimit: 999999,
    automationRulesLimit: 999999,
    platformFeePct: 5,
    feeDiscountPct: 50,
  },
  BRAND_FREE: {
    id: "BRAND_FREE",
    displayName: "Brand Free",
    priceMonthlyUsd: 0,
    maxAccounts: 3,
    weeklyUploads: 10,
    weeklySchedules: 10,
    aiAccess: false,
    monthlyAiLimit: 0,
    automationRulesLimit: 2,
    platformFeePct: 10,
    feeDiscountPct: 0,
  },
};

export function normalizePlanKey(plan: string | null | undefined): PlanSpec["id"] {
  const key = (plan || "FREE").toUpperCase();
  if (key === "STUDIO" || key === "PREMIUM") return "PREMIUM";
  if (key === "PRO") return "PRO";
  if (key === "CUSTOM") return "CUSTOM";
  if (key === "BRAND_FREE") return "BRAND_FREE";
  return "FREE";
}

export function getPlanSpec(plan: string | null | undefined): PlanSpec {
  return PLAN_SPECS[normalizePlanKey(plan)];
}

export function computeFollowerTier(totalFollowers: number): FollowerTier {
  if (totalFollowers >= 500_000) return "500K+";
  if (totalFollowers >= 100_000) return "100K-500K";
  if (totalFollowers >= 10_000) return "10K-100K";
  return "0-10K";
}

export async function getWorkspaceFollowerStats(workspaceId: string) {
  const accounts = await prisma.socialAccount.findMany({
    where: { workspaceId },
    select: { platform: true, followersCount: true, handle: true, status: true },
  });
  const totalFollowers = accounts.reduce((sum, a) => sum + a.followersCount, 0);
  return {
    totalFollowers,
    followerTier: computeFollowerTier(totalFollowers),
    platforms: Array.from(new Set(accounts.map((a) => a.platform))),
    accountsCount: accounts.length,
  };
}

/**
 * Calculates creator payout and platform/gateway fees for brand deals & clipping campaigns.
 * - Brands pay zero Tyrolo posting/subscription fee (only standard payment gateway fee: 2.9% + $0.30).
 * - Platform fee on creator earnings: 10% (Free/Pro), 8% (Premium $199/mo with 20% fee discount), 5% (Custom).
 */
export function calculateDealFees(grossCents: number, creatorPlan: string) {
  const spec = getPlanSpec(creatorPlan);
  const platformFeePct = spec.platformFeePct;
  const platformFeeCents = Math.round(grossCents * (platformFeePct / 100));
  const gatewayFeeCents = grossCents > 0 ? Math.round(grossCents * 0.029) + 30 : 0;
  const netPayoutCents = Math.max(0, grossCents - platformFeeCents);

  return {
    grossCents,
    platformFeePct,
    platformFeeCents,
    gatewayFeeCents,
    netPayoutCents,
  };
}

export type QuotaKind = "ACCOUNT" | "UPLOAD" | "SCHEDULE" | "AI" | "AUTOMATION";

export async function checkPlanQuota(
  workspaceId: string,
  plan: string,
  kind: QuotaKind
): Promise<{
  allowed: boolean;
  reason?: string;
  limit: number;
  used: number;
  planName: string;
}> {
  const spec = getPlanSpec(plan);
  const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const oneMonthAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  if (kind === "ACCOUNT") {
    const used = await prisma.socialAccount.count({ where: { workspaceId } });
    if (used >= spec.maxAccounts) {
      return {
        allowed: false,
        used,
        limit: spec.maxAccounts,
        planName: spec.displayName,
        reason: `${spec.displayName} plan allows up to ${spec.maxAccounts} connected social accounts. Upgrade in Settings to connect more.`,
      };
    }
    return { allowed: true, used, limit: spec.maxAccounts, planName: spec.displayName };
  }

  if (kind === "UPLOAD") {
    const used = await prisma.mediaAsset.count({
      where: { workspaceId, createdAt: { gte: oneWeekAgo } },
    });
    if (used >= spec.weeklyUploads) {
      return {
        allowed: false,
        used,
        limit: spec.weeklyUploads,
        planName: spec.displayName,
        reason: `${spec.displayName} plan allows ${spec.weeklyUploads} media uploads per week (${used}/${spec.weeklyUploads} used). Upgrade to Pro ($50/mo) for 5x capacity or Premium ($199/mo) for unlimited.`,
      };
    }
    return { allowed: true, used, limit: spec.weeklyUploads, planName: spec.displayName };
  }

  if (kind === "SCHEDULE") {
    const used = await prisma.contentPost.count({
      where: {
        workspaceId,
        createdAt: { gte: oneWeekAgo },
        status: { in: ["SCHEDULED", "PUBLISHED", "SIMULATED_PUBLISHED", "PROCESSING"] },
      },
    });
    if (used >= spec.weeklySchedules) {
      return {
        allowed: false,
        used,
        limit: spec.weeklySchedules,
        planName: spec.displayName,
        reason: `${spec.displayName} plan allows ${spec.weeklySchedules} scheduled/published posts per week (${used}/${spec.weeklySchedules} used). Upgrade to Pro ($50/mo) for 5x capacity.`,
      };
    }
    return { allowed: true, used, limit: spec.weeklySchedules, planName: spec.displayName };
  }

  if (kind === "AI") {
    if (!spec.aiAccess) {
      return {
        allowed: false,
        used: 0,
        limit: 0,
        planName: spec.displayName,
        reason: `AI features are locked on the ${spec.displayName} plan. Upgrade to Pro ($50/mo) for AI access or Premium ($199/mo) for 5x higher AI limits.`,
      };
    }
    const [genCount, msgCount] = await Promise.all([
      prisma.aiGeneration.count({ where: { workspaceId, createdAt: { gte: oneMonthAgo } } }),
      prisma.aiMessage.count({
        where: {
          role: "USER",
          createdAt: { gte: oneMonthAgo },
          conversation: { workspaceId },
        },
      }),
    ]);
    const used = genCount + msgCount;
    if (used >= spec.monthlyAiLimit) {
      return {
        allowed: false,
        used,
        limit: spec.monthlyAiLimit,
        planName: spec.displayName,
        reason: `Monthly AI limit reached (${used}/${spec.monthlyAiLimit} on ${spec.displayName}). Upgrade to Premium ($199/mo) for 5x higher AI capacity.`,
      };
    }
    return { allowed: true, used, limit: spec.monthlyAiLimit, planName: spec.displayName };
  }

  const used = await prisma.automationRule.count({ where: { workspaceId } });
  if (used >= spec.automationRulesLimit) {
    return {
      allowed: false,
      used,
      limit: spec.automationRulesLimit,
      planName: spec.displayName,
      reason: `${spec.displayName} plan allows up to ${spec.automationRulesLimit} automation rules. Upgrade for 5x or unlimited rules.`,
    };
  }
  return { allowed: true, used, limit: spec.automationRulesLimit, planName: spec.displayName };
}
