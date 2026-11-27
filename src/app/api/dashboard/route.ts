import { NextResponse } from "next/server";
import { getCurrentAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const auth = await getCurrentAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const workspaceId = auth.workspace.id;

  const [accounts, recentPosts, analytics, automations, transactions, notifications, mediaCount] =
    await Promise.all([
      prisma.socialAccount.findMany({
        where: { workspaceId },
        select: {
          id: true,
          platform: true,
          handle: true,
          displayName: true,
          connectionMode: true,
          status: true,
          followersCount: true,
          lastSyncedAt: true,
        },
        orderBy: { followersCount: "desc" },
      }),
      prisma.contentPost.findMany({
        where: { workspaceId },
        include: { targets: true, mediaAsset: true },
        orderBy: { createdAt: "desc" },
        take: 5,
      }),
      prisma.analyticsSnapshot.findMany({
        where: { workspaceId },
        orderBy: { date: "asc" },
      }),
      prisma.automationRule.findMany({
        where: { workspaceId },
      }),
      prisma.revenueTransaction.findMany({
        where: { workspaceId },
        orderBy: { occurredAt: "desc" },
      }),
      prisma.notification.findMany({
        where: { workspaceId },
        orderBy: { createdAt: "desc" },
        take: 6,
      }),
      prisma.mediaAsset.count({ where: { workspaceId } }),
    ]);

  const totalFollowers = accounts.reduce((sum, a) => sum + a.followersCount, 0);
  const totalViews = analytics.reduce((sum, a) => sum + a.views, 0);
  const totalLikes = analytics.reduce((sum, a) => sum + a.likes, 0);
  const totalRevenueCents = transactions.reduce((sum, t) => sum + t.amountCents, 0);
  const totalAutomationTriggers = automations.reduce((sum, a) => sum + a.triggersCount, 0);

  // Group daily views for chart
  const dailyMap = new Map<string, { date: string; views: number; likes: number }>();
  for (const row of analytics) {
    const key = row.date.toISOString().slice(0, 10);
    const cur = dailyMap.get(key) ?? { date: key, views: 0, likes: 0 };
    cur.views += row.views;
    cur.likes += row.likes;
    dailyMap.set(key, cur);
  }

  return NextResponse.json({
    summary: {
      totalFollowers,
      totalViews,
      totalLikes,
      totalRevenueCents,
      totalAutomationTriggers,
      mediaCount,
      connectedAccountsCount: accounts.filter((a) => a.status === "CONNECTED").length,
    },
    accounts,
    recentPosts,
    chartSeries: Array.from(dailyMap.values()),
    notifications,
  });
}
