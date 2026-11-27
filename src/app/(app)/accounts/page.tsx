"use client";

import React, { useEffect, useState } from "react";
import { Plus, RefreshCw, Trash2, ShieldCheck } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Badge, Button, Card } from "@/components/ui/primitives";

interface Account {
  id: string;
  platform: string;
  handle: string;
  displayName: string;
  connectionMode: string;
  status: string;
  followersCount: number;
  scopes: string;
  lastSyncedAt: string | null;
}

interface PlatformSpec {
  id: string;
  name: string;
  apiNotes: string;
  oauthScopes: string[];
}

export default function AccountsPage() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [specs, setSpecs] = useState<Record<string, PlatformSpec>>({});
  const [loading, setLoading] = useState(true);
  const [platform, setPlatform] = useState("YOUTUBE");
  const [handle, setHandle] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [followersCount, setFollowersCount] = useState("10000");
  const [submitting, setSubmitting] = useState(false);

  async function load() {
    setLoading(true);
    const res = await fetch("/api/accounts");
    if (res.ok) {
      const data = await res.json();
      setAccounts(data.accounts || []);
      setSpecs(data.specs || {});
    }
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleConnect(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    const res = await fetch("/api/accounts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        platform,
        handle,
        displayName,
        followersCount: Number(followersCount) || 0,
        connectionMode: "SIMULATED",
      }),
    });
    setSubmitting(false);
    if (res.ok) {
      setHandle("");
      setDisplayName("");
      await load();
    }
  }

  async function handleSync(id: string) {
    await fetch("/api/accounts", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, sync: true }),
    });
    await load();
  }

  async function handleDelete(id: string) {
    await fetch(`/api/accounts?id=${id}`, { method: "DELETE" });
    await load();
  }

  return (
    <AppShell
      title="Social Account Management"
      subtitle="Connect YouTube, Instagram, TikTok, Facebook, X, and LinkedIn with OAuth 2.0 readiness."
    >
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-5">
          <h2 className="text-sm font-semibold text-white">Connect Channel</h2>
          <p className="mt-1 text-xs text-zinc-400">
            Adds a simulated channel immediately, or bind live OAuth 2.0 keys in Settings.
          </p>

          <form onSubmit={handleConnect} className="mt-4 space-y-3.5">
            <div>
              <label className="mb-1 block text-xs text-zinc-400">Platform</label>
              <select
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
                className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-sm text-white"
              >
                {["YOUTUBE", "INSTAGRAM", "TIKTOK", "FACEBOOK", "X", "LINKEDIN"].map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs text-zinc-400">Handle</label>
              <input
                type="text"
                required
                value={handle}
                onChange={(e) => setHandle(e.target.value)}
                placeholder="@yourhandle"
                className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-sm text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs text-zinc-400">Display Name</label>
              <input
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Your Studio"
                className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-sm text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs text-zinc-400">Followers Count</label>
              <input
                type="number"
                value={followersCount}
                onChange={(e) => setFollowersCount(e.target.value)}
                className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-sm text-white"
              />
            </div>

            {specs[platform] && (
              <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-3 text-xs text-zinc-400">
                <div className="mb-1 flex items-center gap-1.5 font-medium text-zinc-200">
                  <ShieldCheck className="h-3.5 w-3.5" /> Official API Architecture
                </div>
                <p>{specs[platform].apiNotes}</p>
              </div>
            )}

            <Button type="submit" disabled={submitting} className="w-full">
              <Plus className="h-4 w-4" />
              {submitting ? "Connecting…" : "Connect Simulated Account"}
            </Button>

            <a
              href={`/api/oauth/${platform.toLowerCase()}/authorize`}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-zinc-800 bg-zinc-950 px-4 py-2 text-xs font-medium text-zinc-200 transition hover:border-zinc-600 hover:bg-zinc-900"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Connect Official {platform} OAuth 2.0
            </a>
          </form>
        </Card>

        <div className="space-y-4 lg:col-span-2">
          {loading ? (
            <Card className="h-40 animate-pulse bg-zinc-900/50" />
          ) : accounts.length === 0 ? (
            <Card className="p-8 text-center text-sm text-zinc-400">
              No social accounts connected yet.
            </Card>
          ) : (
            accounts.map((acc) => (
              <Card key={acc.id} className="p-5">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-base font-semibold text-white">
                        {acc.displayName}
                      </span>
                      <Badge variant="primary">{acc.platform}</Badge>
                      <Badge variant={acc.connectionMode === "OAUTH_CONNECTED" ? "success" : "cyan"}>
                        {acc.connectionMode === "OAUTH_CONNECTED" ? "Official OAuth" : "Simulated"}
                      </Badge>
                    </div>
                    <div className="mt-1 text-xs text-zinc-400">
                      {acc.handle} · {acc.followersCount.toLocaleString()} followers
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {(JSON.parse(acc.scopes || "[]") as string[]).map((sc) => (
                        <span
                          key={sc}
                          className="rounded bg-black px-2 py-0.5 text-[10px] text-zinc-400"
                        >
                          {sc}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="secondary" size="sm" onClick={() => handleSync(acc.id)}>
                      <RefreshCw className="h-3.5 w-3.5" /> Sync
                    </Button>
                    <Button variant="danger" size="sm" onClick={() => handleDelete(acc.id)}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      </div>
    </AppShell>
  );
}
