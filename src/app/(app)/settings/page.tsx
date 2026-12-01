"use client";

import React, { useEffect, useState } from "react";
import { Save, KeyRound, UserPlus, CreditCard } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Badge, Button, Card } from "@/components/ui/primitives";

interface Member {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
}

interface ApiConfig {
  id: string;
  provider: string;
  isEnabled: boolean;
  mode: string;
  maskedKey: string | null;
}

export default function SettingsPage() {
  const [name, setName] = useState("");
  const [workspaceName, setWorkspaceName] = useState("");
  const [timezone, setTimezone] = useState("UTC");
  const [nicheCategory, setNicheCategory] = useState("Tech & SaaS");
  const [accountType, setAccountType] = useState("CREATOR");
  const [plan, setPlan] = useState("PRO");
  const [members, setMembers] = useState<Member[]>([]);
  const [apiConfigs, setApiConfigs] = useState<ApiConfig[]>([]);

  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("EDITOR");
  const [apiKeyInputs, setApiKeyInputs] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState<string | null>(null);

  async function load() {
    const res = await fetch("/api/settings");
    if (res.ok) {
      const d = await res.json();
      setName(d.user.name);
      setWorkspaceName(d.workspace.name);
      setTimezone(d.workspace.timezone);
      setNicheCategory(d.workspace.nicheCategory || "Tech & SaaS");
      setAccountType(d.workspace.accountType || "CREATOR");
      setPlan(d.workspace.plan === "STUDIO" ? "PREMIUM" : d.workspace.plan);
      setMembers(d.members || []);
      setApiConfigs(d.apiConfigs || []);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ section: "PROFILE", name, workspaceName, timezone, nicheCategory }),
    });
    setNotice("Profile & workspace updated.");
    await load();
  }

  async function changePlan(newPlan: string) {
    await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ section: "PLAN", plan: newPlan }),
    });
    setNotice(`Subscription plan updated to ${newPlan}.`);
    await load();
  }

  async function inviteMember(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ section: "INVITE_MEMBER", email: inviteEmail, role: inviteRole }),
    });
    setInviteEmail("");
    setNotice("Team member invited.");
    await load();
  }

  async function saveApiKey(provider: string, isEnabled: boolean, clearKey = false) {
    await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        section: "API_CONFIG",
        provider,
        isEnabled: clearKey ? false : isEnabled,
        apiKey: clearKey ? "" : apiKeyInputs[provider] || "",
        clearKey,
      }),
    });
    setApiKeyInputs((prev) => ({ ...prev, [provider]: "" }));
    setNotice(clearKey ? `${provider} key cleared (reverted to Demo Mode).` : `${provider} configuration saved server-side.`);
    await load();
  }

  return (
    <AppShell
      title="Settings"
      subtitle="Profile, Stripe-ready subscription, team permissions, and server-side API configuration."
    >
      {notice && (
        <div className="mb-5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-300">
          {notice}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="mb-3 text-sm font-semibold text-white">Profile & Workspace</h2>
          <form onSubmit={saveProfile} className="space-y-3">
            <div>
              <label className="mb-1 block text-xs text-zinc-400">Your Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-zinc-400">Workspace Name</label>
              <input
                type="text"
                value={workspaceName}
                onChange={(e) => setWorkspaceName(e.target.value)}
                className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-zinc-400">Timezone</label>
              <input
                type="text"
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-zinc-400">Category / Niche (Community & Brand Matching)</label>
              <select
                value={nicheCategory}
                onChange={(e) => setNicheCategory(e.target.value)}
                className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-sm text-white"
              >
                {[
                  "Tech & SaaS",
                  "Gaming",
                  "Lifestyle",
                  "Finance & Business",
                  "Education",
                  "Fitness & Health",
                  "Entertainment",
                ].map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <Button type="submit" size="sm">
              <Save className="h-3.5 w-3.5" /> Save Profile
            </Button>
          </form>
        </Card>

        <Card className="p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white">Subscription Plan (Stripe-Ready)</h2>
            <CreditCard className="h-4 w-4 text-zinc-200" />
          </div>
          {accountType === "BRAND" ? (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs text-emerald-200">
              <div className="text-sm font-bold text-white">Brand Free Account ($0/month)</div>
              <p className="mt-1">
                Business registration and posting Brand Deals or Clipping Campaigns is always 100% free. Only standard payment gateway processing fees apply when funding creator payouts.
              </p>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                { id: "FREE", price: "$0/mo", desc: "3 accounts, 5/wk limits, Non-AI, 10% deal fee" },
                { id: "PRO", price: "$50/mo", desc: "10 accounts, 5x limits, AI access, 10% deal fee" },
                { id: "PREMIUM", price: "$199/mo", desc: "Unlimited, 5x AI, 20% fee discount (8% fee)" },
                { id: "CUSTOM", price: "Custom", desc: "Enterprise & big creators, dedicated SLA" },
              ].map((p) => (
                <button
                  key={p.id}
                  onClick={() => changePlan(p.id)}
                  className={`rounded-xl border p-3.5 text-left transition ${
                    plan === p.id
                      ? "border-white bg-zinc-900"
                      : "border-zinc-800 bg-zinc-950 hover:border-zinc-600"
                  }`}
                >
                  <div className="text-xs font-bold text-white">{p.id}</div>
                  <div className="mt-1 text-base font-bold text-zinc-200">{p.price}</div>
                  <div className="mt-1 text-[11px] text-zinc-400">{p.desc}</div>
                </button>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-5">
          <h2 className="mb-3 text-sm font-semibold text-white">Team Management</h2>
          <form onSubmit={inviteMember} className="mb-4 flex gap-2">
            <input
              type="email"
              required
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder="teammate@studio.io"
              className="flex-1 rounded-lg border border-zinc-800 bg-black px-3 py-1.5 text-xs text-white"
            />
            <select
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value)}
              className="rounded-lg border border-zinc-800 bg-black px-2.5 py-1.5 text-xs text-white"
            >
              <option value="ADMIN">ADMIN</option>
              <option value="EDITOR">EDITOR</option>
              <option value="ANALYST">ANALYST</option>
            </select>
            <Button type="submit" size="sm">
              <UserPlus className="h-3.5 w-3.5" /> Invite
            </Button>
          </form>
          <div className="space-y-2">
            {members.map((m) => (
              <div
                key={m.id}
                className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs"
              >
                <div>
                  <div className="font-medium text-white">{m.name}</div>
                  <div className="text-zinc-400">{m.email}</div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="primary">{m.role}</Badge>
                  <Badge variant={m.status === "ACTIVE" ? "success" : "default"}>
                    {m.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white">API & Integration Configuration</h2>
            <KeyRound className="h-4 w-4 text-white" />
          </div>
          <p className="mb-3 text-xs text-zinc-400">
            Keys are stored server-side only and never exposed to client code.
          </p>
          <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
            {apiConfigs.map((cfg) => (
              <div
                key={cfg.id}
                className="rounded-lg border border-zinc-800 bg-zinc-950 p-3"
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-semibold text-white">{cfg.provider}</span>
                  <div className="flex items-center gap-1.5">
                    <Badge variant={cfg.mode === "LIVE" ? "success" : "cyan"}>{cfg.mode}</Badge>
                    {cfg.maskedKey && (
                      <span className="text-[11px] text-zinc-400">{cfg.maskedKey}</span>
                    )}
                  </div>
                </div>
                <div className="flex gap-2">
                  <input
                    type="password"
                    value={apiKeyInputs[cfg.provider] || ""}
                    onChange={(e) =>
                      setApiKeyInputs((prev) => ({ ...prev, [cfg.provider]: e.target.value }))
                    }
                    placeholder="Enter API key or OAuth secret…"
                    className="flex-1 rounded-md border border-zinc-800 bg-black px-2.5 py-1 text-xs text-white"
                  />
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() => saveApiKey(cfg.provider, true)}
                  >
                    Save
                  </Button>
                  {cfg.mode === "LIVE" && (
                    <Button
                      type="button"
                      size="sm"
                      variant="danger"
                      onClick={() => saveApiKey(cfg.provider, false, true)}
                    >
                      Clear
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
