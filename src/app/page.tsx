"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  Eye,
  DollarSign,
  Zap,
  ArrowUpRight,
  Send,
  Sparkles,
  Film,
  CheckCircle2,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Badge, Button, Card } from "@/components/ui/primitives";
import { MiniAreaChart } from "@/components/ui/MiniChart";

interface DashboardData {
  summary: {
    totalFollowers: number;
    totalViews: number;
    totalLikes: number;
    totalRevenueCents: number;
    totalAutomationTriggers: number;
    mediaCount: number;
    connectedAccountsCount: number;
  };
  accounts: {
    id: string;
    platform: string;
    handle: string;
    followersCount: number;
    connectionMode: string;
    status: string;
  }[];
  recentPosts: {
    id: string;
    title: string;
    status: string;
    createdAt: string;
    targets: { id: string; platform: string; status: string; deliveryMode: string }[];
  }[];
  chartSeries: { date: string; views: number; likes: number }[];
  notifications: { id: string; title: string; body: string; category: string }[];
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setData(d))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AppShell
      title="Creator Dashboard"
      subtitle="Unified command center across your channels, content, automations, and revenue."
      actions={
        <>
          <Link href="/publishing">
            <Button size="sm">
              <Send className="h-3.5 w-3.5" /> New Post
            </Button>
          </Link>
          <Link href="/ai-studio">
            <Button variant="secondary" size="sm">
              <Sparkles className="h-3.5 w-3.5 text-[#20C7D9]" /> AI Studio
            </Button>
          </Link>
          <Link href="/video-studio">
            <Button variant="secondary" size="sm">
              <Film className="h-3.5 w-3.5 text-[#7657FF]" /> Video Studio
            </Button>
          </Link>
        </>
      }
    >
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="h-28 animate-pulse bg-[#172238]/50" />
          ))}
        </div>
      ) : !data ? (
        <Card className="p-8 text-center text-sm text-[#94A3B8]">
          Unable to load dashboard metrics.
        </Card>
      ) : (
        <div className="space-y-6">
          {/* KPI Grid */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#94A3B8]">Total Audience</span>
                <Users className="h-4 w-4 text-[#20C7D9]" />
              </div>
              <div className="mt-2 text-2xl font-bold text-[#F8FAFC]">
                {data.summary.totalFollowers.toLocaleString()}
              </div>
              <div className="mt-1 text-xs text-[#94A3B8]">
                Across {data.summary.connectedAccountsCount} connected platforms
              </div>
            </Card>

            <Card className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#94A3B8]">14-Day Reach</span>
                <Eye className="h-4 w-4 text-[#7657FF]" />
              </div>
              <div className="mt-2 text-2xl font-bold text-[#F8FAFC]">
                {data.summary.totalViews.toLocaleString()}
              </div>
              <div className="mt-1 text-xs text-emerald-400">
                {data.summary.totalLikes.toLocaleString()} total likes
              </div>
            </Card>

            <Card className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#94A3B8]">Automation Triggers</span>
                <Zap className="h-4 w-4 text-[#20C7D9]" />
              </div>
              <div className="mt-2 text-2xl font-bold text-[#F8FAFC]">
                {data.summary.totalAutomationTriggers.toLocaleString()}
              </div>
              <div className="mt-1 text-xs text-[#94A3B8]">Comment-to-DM workflows</div>
            </Card>

            <Card className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#94A3B8]">Tracked Revenue</span>
                <DollarSign className="h-4 w-4 text-emerald-400" />
              </div>
              <div className="mt-2 text-2xl font-bold text-[#F8FAFC]">
                ${(data.summary.totalRevenueCents / 100).toLocaleString()}
              </div>
              <div className="mt-1 text-xs text-[#94A3B8]">Products, subs & sponsors</div>
            </Card>
          </div>

          {/* Chart + Connected Accounts */}
          <div className="grid gap-6 lg:grid-cols-3">
            <Card className="p-5 lg:col-span-2">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-semibold text-[#F8FAFC]">Cross-Platform Views</h2>
                  <p className="text-xs text-[#94A3B8]">Daily aggregated views across channels</p>
                </div>
                <Link
                  href="/analytics"
                  className="inline-flex items-center gap-1 text-xs text-[#20C7D9] hover:underline"
                >
                  Full Analytics <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <MiniAreaChart
                data={data.chartSeries.map((c) => ({ label: c.date.slice(5), value: c.views }))}
                height={195}
              />
            </Card>

            <Card className="p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-[#F8FAFC]">Connected Accounts</h2>
                <Link href="/accounts" className="text-xs text-[#20C7D9] hover:underline">
                  Manage
                </Link>
              </div>
              <div className="space-y-2.5">
                {data.accounts.map((acc) => (
                  <div
                    key={acc.id}
                    className="flex items-center justify-between rounded-lg border border-[#273449] bg-[#111A2E] px-3 py-2.5"
                  >
                    <div>
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#F8FAFC]">
                        <span>{acc.platform}</span>
                        <Badge variant={acc.connectionMode === "OAUTH_CONNECTED" ? "success" : "cyan"}>
                          {acc.connectionMode === "OAUTH_CONNECTED" ? "OAuth" : "Simulated"}
                        </Badge>
                      </div>
                      <div className="text-[11px] text-[#94A3B8]">{acc.handle}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-semibold text-[#F8FAFC]">
                        {acc.followersCount.toLocaleString()}
                      </div>
                      <div className="text-[10px] text-[#94A3B8]">followers</div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Recent Content + Activity */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-[#F8FAFC]">Recent Content</h2>
                <Link href="/publishing" className="text-xs text-[#20C7D9] hover:underline">
                  Open Publisher
                </Link>
              </div>
              <div className="space-y-3">
                {data.recentPosts.map((post) => (
                  <div
                    key={post.id}
                    className="rounded-lg border border-[#273449] bg-[#111A2E] p-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="text-sm font-medium text-[#F8FAFC]">{post.title}</div>
                      <Badge
                        variant={
                          post.status === "PUBLISHED"
                            ? "success"
                            : post.status === "SIMULATED_PUBLISHED"
                              ? "cyan"
                              : post.status === "SCHEDULED"
                                ? "primary"
                                : "default"
                        }
                      >
                        {post.status}
                      </Badge>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {post.targets.map((t) => (
                        <span
                          key={t.id}
                          className="rounded bg-[#0B1020] px-2 py-0.5 text-[11px] text-[#94A3B8]"
                        >
                          {t.platform} · {t.status}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-[#F8FAFC]">System & Activity Feed</h2>
                <Badge variant="default">{data.summary.mediaCount} media assets</Badge>
              </div>
              <div className="space-y-2.5">
                {data.notifications.map((n) => (
                  <div
                    key={n.id}
                    className="flex items-start gap-3 rounded-lg border border-[#273449] bg-[#111A2E] p-3"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#20C7D9]" />
                    <div>
                      <div className="text-xs font-medium text-[#F8FAFC]">{n.title}</div>
                      <div className="mt-0.5 text-xs text-[#94A3B8]">{n.body}</div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      )}
    </AppShell>
  );
}
