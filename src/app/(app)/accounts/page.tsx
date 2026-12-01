"use client";

import React, { useEffect, useState } from "react";
import { Plus, RefreshCw, Trash2, ShieldCheck, AlertCircle, CheckCircle2, ExternalLink, Copy, Check } from "lucide-react";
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

const OAUTH_GUIDES: Record<
  string,
  {
    name: string;
    portalUrl: string;
    envVars: string[];
    docHelp: string;
  }
> = {
  YOUTUBE: {
    name: "Google Cloud Console",
    portalUrl: "https://console.cloud.google.com/apis/credentials",
    envVars: ["YOUTUBE_CLIENT_ID", "YOUTUBE_CLIENT_SECRET"],
    docHelp: "Enable 'YouTube Data API v3' and configure OAuth Consent Screen.",
  },
  INSTAGRAM: {
    name: "Meta for Developers",
    portalUrl: "https://developers.facebook.com/apps/",
    envVars: ["META_APP_ID", "META_APP_SECRET"],
    docHelp: "Add 'Instagram Graph API' and 'Facebook Login' products.",
  },
  FACEBOOK: {
    name: "Meta for Developers",
    portalUrl: "https://developers.facebook.com/apps/",
    envVars: ["META_APP_ID", "META_APP_SECRET"],
    docHelp: "Add 'Facebook Login' product and enable pages_manage_posts scope.",
  },
  TIKTOK: {
    name: "TikTok for Developers",
    portalUrl: "https://developers.tiktok.com/",
    envVars: ["TIKTOK_CLIENT_KEY", "TIKTOK_CLIENT_SECRET"],
    docHelp: "Create App with Login Kit and Content Posting API.",
  },
  X: {
    name: "X Developer Portal",
    portalUrl: "https://developer.x.com/en/portal/dashboard",
    envVars: ["X_CLIENT_ID", "X_CLIENT_SECRET"],
    docHelp: "Enable OAuth 2.0 with tweet.read, tweet.write, and offline.access.",
  },
  LINKEDIN: {
    name: "LinkedIn Developers",
    portalUrl: "https://www.linkedin.com/developers/apps",
    envVars: ["LINKEDIN_CLIENT_ID", "LINKEDIN_CLIENT_SECRET"],
    docHelp: "Add 'Share on LinkedIn' and 'Sign In with LinkedIn' products.",
  },
};

export default function AccountsPage() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [specs, setSpecs] = useState<Record<string, PlatformSpec>>({});
  const [loading, setLoading] = useState(true);
  const [platform, setPlatform] = useState("YOUTUBE");
  const [handle, setHandle] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [followersCount, setFollowersCount] = useState("10000");
  const [submitting, setSubmitting] = useState(false);
  const [connectError, setConnectError] = useState<string | null>(null);
  const [oauthNotice, setOauthNotice] = useState<string | null>(null);
  const [oauthPlatform, setOauthPlatform] = useState<string | null>(null);
  const [oauthConnected, setOauthConnected] = useState<string | null>(null);
  const [copiedCallback, setCopiedCallback] = useState(false);
  const [origin, setOrigin] = useState("http://localhost:3000");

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
    if (typeof window !== "undefined") {
      setOrigin(window.location.origin);
      const params = new URLSearchParams(window.location.search);
      const notice = params.get("oauth_notice");
      const plat = params.get("platform");
      const connected = params.get("oauth_connected");
      if (notice) {
        setOauthNotice(notice);
        setOauthPlatform(plat);
      }
      if (connected) {
        setOauthConnected(connected);
      }
    }
    load();
  }, []);

  async function handleConnect(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setConnectError(null);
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
    } else {
      const err = await res.json().catch(() => ({}));
      setConnectError(err.error || "Unable to connect account.");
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

  const activeGuide = OAUTH_GUIDES[platform] || OAUTH_GUIDES.YOUTUBE;
  const callbackUrl = `${origin}/api/oauth/${platform.toLowerCase()}/callback`;

  function copyCallback() {
    if (typeof navigator !== "undefined") {
      navigator.clipboard.writeText(callbackUrl);
      setCopiedCallback(true);
      setTimeout(() => setCopiedCallback(false), 2000);
    }
  }

  return (
    <AppShell
      title="Social Account Management"
      subtitle="Connect YouTube, Instagram, TikTok, Facebook, X, and LinkedIn with official OAuth 2.0."
    >
      {/* OAuth Notice Banners */}
      {oauthConnected && (
        <div className="mb-6 flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs text-emerald-200">
          <div className="flex items-center gap-2.5 font-medium">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            <span>Successfully connected <strong>{oauthConnected}</strong> via official OAuth 2.0!</span>
          </div>
          <button
            onClick={() => setOauthConnected(null)}
            className="text-emerald-400 hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {oauthNotice === "missing_credentials" && (
        <div className="mb-6 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5 font-semibold text-amber-300">
              <AlertCircle className="h-4 w-4" />
              <span>OAuth 2.0 App Credentials Missing for {oauthPlatform || platform}</span>
            </div>
            <button
              onClick={() => setOauthNotice(null)}
              className="text-amber-400 hover:underline"
            >
              Dismiss
            </button>
          </div>
          <p className="mt-2 text-zinc-300">
            To connect your live account directly with {oauthPlatform || platform}, create a developer app in {OAUTH_GUIDES[oauthPlatform || platform]?.name || "the developer portal"} and set the credentials in your <code className="rounded bg-black/60 px-1.5 py-0.5 text-amber-200 font-mono">.env</code> file:
          </p>
          <div className="mt-2.5 rounded-lg border border-zinc-800 bg-black/80 p-3 font-mono text-[11px] text-zinc-300">
            {OAUTH_GUIDES[oauthPlatform || platform]?.envVars.map((v) => `${v}="your-${v.toLowerCase()}-here"`).join("\n")}
          </div>
          <div className="mt-2.5 flex items-center gap-2 text-zinc-400">
            <span>Callback Redirect URI:</span>
            <code className="rounded bg-black/50 px-1.5 py-0.5 font-mono text-zinc-200">{origin}/api/oauth/{(oauthPlatform || platform).toLowerCase()}/callback</code>
          </div>
        </div>
      )}

      {oauthNotice && oauthNotice !== "missing_credentials" && (
        <div className="mb-6 flex items-center justify-between rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-xs text-rose-200">
          <div className="flex items-center gap-2.5 font-medium">
            <AlertCircle className="h-4 w-4 text-rose-400" />
            <span>
              {oauthNotice === "cancelled"
                ? "OAuth connection was cancelled."
                : oauthNotice === "token_exchange_failed"
                ? "Token exchange failed. Please verify your Client Secret and redirect URI."
                : "OAuth verification error. Please try again."}
            </span>
          </div>
          <button
            onClick={() => setOauthNotice(null)}
            className="text-rose-400 hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-5">
          <h2 className="text-sm font-semibold text-white">Connect Channel</h2>
          <p className="mt-1 text-xs text-zinc-400">
            Link via official OAuth 2.0 or register an account handle.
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

            <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-3 text-xs">
              <div className="flex items-center justify-between font-medium text-white">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-indigo-400" /> Official OAuth 2.0 Setup
                </span>
                <a
                  href={activeGuide.portalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-[11px] text-indigo-400 hover:underline"
                >
                  {activeGuide.name} <ExternalLink className="h-3 w-3" />
                </a>
              </div>
              <p className="mt-1 text-zinc-400">{activeGuide.docHelp}</p>
              
              <div className="mt-2.5">
                <div className="mb-1 text-[11px] text-zinc-400">Authorized Redirect URI:</div>
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    readOnly
                    value={callbackUrl}
                    className="flex-1 rounded border border-zinc-800 bg-black px-2 py-1 text-[11px] font-mono text-zinc-300"
                  />
                  <button
                    type="button"
                    onClick={copyCallback}
                    className="rounded border border-zinc-800 bg-zinc-900 p-1 text-zinc-300 hover:bg-zinc-800"
                    title="Copy URI"
                  >
                    {copiedCallback ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  </button>
                </div>
              </div>

              <div className="mt-2 text-[11px] text-zinc-400">
                Required in <code className="text-zinc-200">.env</code>: {activeGuide.envVars.join(", ")}
              </div>
            </div>

            <a
              href={`/api/oauth/${platform.toLowerCase()}/authorize`}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-indigo-600/50 bg-indigo-600/10 px-4 py-2.5 text-xs font-semibold text-indigo-300 transition hover:bg-indigo-600 hover:text-white"
            >
              <ShieldCheck className="h-4 w-4" />
              Connect Official {platform} OAuth 2.0
            </a>

            <div className="relative my-3 flex items-center justify-center">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-zinc-800" />
              </div>
              <span className="relative bg-zinc-950 px-2 text-[10px] uppercase text-zinc-400">
                Or Register Channel Handle
              </span>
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

            <Button type="submit" disabled={submitting} variant="secondary" className="w-full">
              <Plus className="h-4 w-4" />
              {submitting ? "Connecting…" : "Add Channel Handle"}
            </Button>
            {connectError && (
              <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
                {connectError}
              </div>
            )}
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
