"use client";

import React, { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { Badge, Card } from "@/components/ui/primitives";
import { MiniAreaChart } from "@/components/ui/MiniChart";

interface AnalyticsData {
  totals: {
    views: number;
    likes: number;
    comments: number;
    shares: number;
    watchTimeMins: number;
    avgEngagement: number;
  };
  byPlatform: {
    platform: string;
    views: number;
    likes: number;
    comments: number;
    shares: number;
    followers: number;
  }[];
  snapshots: { date: string; views: number; engagementRate: number; platform: string }[];
}

export default function AnalyticsPage() {
  const [platform, setPlatform] = useState("ALL");
  const [data, setData] = useState<AnalyticsData | null>(null);

  useEffect(() => {
    fetch(`/api/analytics?platform=${platform}`)
      .then((r) => (r.ok ? r.json() : null))
      .then(setData);
  }, [platform]);

  const dailyChart = (() => {
    if (!data) return [];
    const map = new Map<string, number>();
    for (const s of data.snapshots) {
      const k = s.date.slice(5, 10);
      map.set(k, (map.get(k) ?? 0) + s.views);
    }
    return Array.from(map.entries()).map(([label, value]) => ({ label, value }));
  })();

  return (
    <AppShell
      title="Analytics"
      subtitle="Unified and platform-specific engagement, reach, and audience growth."
      actions={
        <div className="flex gap-1.5">
          {["ALL", "YOUTUBE", "INSTAGRAM", "TIKTOK"].map((p) => (
            <button
              key={p}
              onClick={() => setPlatform(p)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${
                platform === p
                  ? "border-white bg-zinc-900 text-white"
                  : "border-zinc-800 bg-zinc-950 text-zinc-400"
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      }
    >
      {!data ? (
        <Card className="h-48 animate-pulse bg-zinc-900/50" />
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {[
              { label: "Total Views", value: data.totals.views.toLocaleString() },
              { label: "Likes", value: data.totals.likes.toLocaleString() },
              { label: "Comments", value: data.totals.comments.toLocaleString() },
              { label: "Shares", value: data.totals.shares.toLocaleString() },
              { label: "Avg Engagement", value: `${data.totals.avgEngagement}%` },
            ].map((kpi) => (
              <Card key={kpi.label} className="p-4">
                <div className="text-xs text-zinc-400">{kpi.label}</div>
                <div className="mt-1.5 text-xl font-bold text-white">{kpi.value}</div>
              </Card>
            ))}
          </div>

          <Card className="p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white">Views Over Time ({platform})</h2>
              <Badge variant="cyan">14-Day Window</Badge>
            </div>
            <MiniAreaChart data={dailyChart} height={220} />
          </Card>

          <Card className="overflow-hidden">
            <div className="border-b border-zinc-800 px-5 py-3.5">
              <h2 className="text-sm font-semibold text-white">Platform Comparison</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-zinc-800 bg-zinc-950 text-zinc-400">
                  <tr>
                    <th className="px-5 py-3">Platform</th>
                    <th className="px-5 py-3">Followers</th>
                    <th className="px-5 py-3">Views</th>
                    <th className="px-5 py-3">Likes</th>
                    <th className="px-5 py-3">Comments</th>
                    <th className="px-5 py-3">Shares</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#273449]">
                  {data.byPlatform.map((row) => (
                    <tr key={row.platform} className="hover:bg-zinc-900/50">
                      <td className="px-5 py-3 font-semibold text-white">{row.platform}</td>
                      <td className="px-5 py-3 text-zinc-400">{row.followers.toLocaleString()}</td>
                      <td className="px-5 py-3 text-white">{row.views.toLocaleString()}</td>
                      <td className="px-5 py-3 text-zinc-400">{row.likes.toLocaleString()}</td>
                      <td className="px-5 py-3 text-zinc-400">{row.comments.toLocaleString()}</td>
                      <td className="px-5 py-3 text-zinc-400">{row.shares.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}
    </AppShell>
  );
}
