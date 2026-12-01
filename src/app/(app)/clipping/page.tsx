"use client";

import React, { useEffect, useState } from "react";
import { Scissors, Plus, ExternalLink, Check, X, DollarSign } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Badge, Button, Card } from "@/components/ui/primitives";

interface ClipSubmission {
  id: string;
  campaignId: string;
  platform: string;
  clipUrl: string | null;
  viewsCount: number;
  status: string;
  grossPayoutCents: number;
  platformFeePct: number;
  netPayoutCents: number;
  creatorWorkspace?: { id: string; name: string; slug: string; nicheCategory: string };
}

interface Campaign {
  id: string;
  ownerWorkspaceId: string;
  title: string;
  description: string;
  sourceVideoUrl: string;
  category: string;
  allowedPlatforms: string[];
  minFollowers: number;
  totalBudgetCents: number;
  spentCents: number;
  payoutPer1kViewsCents: number;
  flatPerClipCents: number;
  guidelines: string;
  status: string;
  eligible: boolean;
  submissionsCount: number;
  mySubmissions: ClipSubmission[];
  submissions: ClipSubmission[];
  ownerWorkspace: { id: string; name: string; companyName: string | null; accountType: string };
}

export default function ClippingPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [myCampaigns, setMyCampaigns] = useState<Campaign[]>([]);
  const [platformFeePct, setPlatformFeePct] = useState(10);
  const [feeDiscountPct, setFeeDiscountPct] = useState(0);
  const [totalFollowers, setTotalFollowers] = useState(0);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [sourceVideoUrl, setSourceVideoUrl] = useState("");
  const [category, setCategory] = useState("Tech & SaaS");
  const [minFollowers, setMinFollowers] = useState("0");
  const [totalBudgetDollars, setTotalBudgetDollars] = useState("1000");
  const [payoutPer1k, setPayoutPer1k] = useState("2");
  const [flatPerClip, setFlatPerClip] = useState("15");
  const [guidelines, setGuidelines] = useState("9:16 vertical, dynamic captions, no watermarks.");

  const [clipInputs, setClipInputs] = useState<Record<string, { url: string; platform: string; views: string }>>({});
  const [reviewViews, setReviewViews] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function load() {
    const res = await fetch("/api/clipping");
    if (res.ok) {
      const d = await res.json();
      setCampaigns(d.campaigns || []);
      setMyCampaigns(d.myCampaigns || []);
      setPlatformFeePct(d.planSpec?.platformFeePct ?? 10);
      setFeeDiscountPct(d.planSpec?.feeDiscountPct ?? 0);
      setTotalFollowers(d.followerStats?.totalFollowers ?? 0);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function createCampaign(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);
    setErrorMsg(null);
    const res = await fetch("/api/clipping", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "CREATE_CAMPAIGN",
        title,
        description,
        sourceVideoUrl,
        category,
        allowedPlatforms: ["TIKTOK", "YOUTUBE", "INSTAGRAM"],
        minFollowers: Number(minFollowers) || 0,
        totalBudgetDollars: Number(totalBudgetDollars) || 500,
        payoutPer1kViewsDollars: Number(payoutPer1k) || 1.5,
        flatPerClipDollars: Number(flatPerClip) || 0,
        guidelines,
      }),
    });
    const d = await res.json();
    if (res.ok) {
      setTitle("");
      setDescription("");
      setSourceVideoUrl("");
      setNotice("Clipping campaign launched at $0 listing fee!");
      await load();
    } else {
      setErrorMsg(d.error || "Unable to create campaign");
    }
  }

  async function joinCampaign(campaignId: string) {
    setNotice(null);
    setErrorMsg(null);
    const res = await fetch("/api/clipping", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "JOIN_CAMPAIGN", campaignId, platform: "TIKTOK" }),
    });
    const d = await res.json();
    if (res.ok) {
      setNotice("Joined clipping campaign! Submit your clip URL below once posted.");
      await load();
    } else {
      setErrorMsg(d.error || "Unable to join");
    }
  }

  async function submitClip(e: React.FormEvent, campaignId: string) {
    e.preventDefault();
    setNotice(null);
    setErrorMsg(null);
    const input = clipInputs[campaignId] || { url: "", platform: "TIKTOK", views: "0" };
    const res = await fetch("/api/clipping", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "SUBMIT_CLIP",
        campaignId,
        clipUrl: input.url,
        platform: input.platform || "TIKTOK",
        viewsCount: Number(input.views) || 0,
      }),
    });
    const d = await res.json();
    if (res.ok) {
      setClipInputs((prev) => ({ ...prev, [campaignId]: { url: "", platform: "TIKTOK", views: "0" } }));
      setNotice("Clip submitted for campaign owner verification!");
      await load();
    } else {
      setErrorMsg(d.error || "Failed to submit clip");
    }
  }

  async function reviewSubmission(submissionId: string, status: "APPROVED" | "REJECTED" | "PAID", currentViews: number) {
    setNotice(null);
    setErrorMsg(null);
    const viewsCount = reviewViews[submissionId] !== undefined ? Number(reviewViews[submissionId]) : currentViews;
    const res = await fetch("/api/clipping", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ submissionId, status, viewsCount }),
    });
    const d = await res.json();
    if (res.ok) {
      setNotice(
        status === "PAID"
          ? `Clip paid out! Net creator payout: $${(d.fees.netPayoutCents / 100).toFixed(2)} (${d.fees.platformFeePct}% fee).`
          : `Submission marked ${status}.`
      );
      await load();
    } else {
      setErrorMsg(d.error || "Review failed");
    }
  }

  return (
    <AppShell
      title="Clipping Marketplace"
      subtitle="Brands & creators launch short-form clipping bounties; eligible clippers join and earn per clip + per 1K views."
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="primary">Your Reach: {totalFollowers.toLocaleString()}</Badge>
          <Badge variant={feeDiscountPct > 0 ? "success" : "cyan"}>
            {platformFeePct}% Fee {feeDiscountPct > 0 ? `(${feeDiscountPct}% Discount)` : ""}
          </Badge>
        </div>
      }
    >
      {notice && (
        <div className="mb-5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200">
          {notice}
        </div>
      )}
      {errorMsg && (
        <div className="mb-5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
          {errorMsg}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Launch Clipping Campaign */}
        <Card className="p-5">
          <div className="mb-1 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white">Launch Clipping Campaign</h2>
            <Badge variant="success">Free to Post</Badge>
          </div>
          <p className="mb-4 text-xs text-zinc-400">
            Anyone (Creator or Brand) can launch a clipping campaign. Pay only when clips perform.
          </p>
          <form onSubmit={createCampaign} className="space-y-3">
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Campaign Title"
              className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-xs text-white"
            />
            <input
              type="url"
              required
              value={sourceVideoUrl}
              onChange={(e) => setSourceVideoUrl(e.target.value)}
              placeholder="Source Video / Podcast URL"
              className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-xs text-white"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="rounded-lg border border-zinc-800 bg-black px-2.5 py-2 text-xs text-white"
              >
                {["Tech & SaaS", "Gaming", "Lifestyle", "Finance & Business", "Education", "Entertainment"].map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <input
                type="number"
                min="0"
                value={minFollowers}
                onChange={(e) => setMinFollowers(e.target.value)}
                placeholder="Min Followers"
                className="rounded-lg border border-zinc-800 bg-black px-3 py-2 text-xs text-white"
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="mb-1 block text-[10px] text-zinc-400">Budget ($)</label>
                <input
                  type="number"
                  required
                  min="20"
                  value={totalBudgetDollars}
                  onChange={(e) => setTotalBudgetDollars(e.target.value)}
                  className="w-full rounded-lg border border-zinc-800 bg-black px-2.5 py-1.5 text-xs text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-[10px] text-zinc-400">$/1K Views</label>
                <input
                  type="number"
                  step="0.25"
                  min="0"
                  value={payoutPer1k}
                  onChange={(e) => setPayoutPer1k(e.target.value)}
                  className="w-full rounded-lg border border-zinc-800 bg-black px-2.5 py-1.5 text-xs text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-[10px] text-zinc-400">Flat/Clip ($)</label>
                <input
                  type="number"
                  min="0"
                  value={flatPerClip}
                  onChange={(e) => setFlatPerClip(e.target.value)}
                  className="w-full rounded-lg border border-zinc-800 bg-black px-2.5 py-1.5 text-xs text-white"
                />
              </div>
            </div>
            <textarea
              rows={2}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Campaign description..."
              className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-xs text-white"
            />
            <input
              type="text"
              required
              value={guidelines}
              onChange={(e) => setGuidelines(e.target.value)}
              placeholder="Editing & caption guidelines"
              className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-xs text-white"
            />
            <Button type="submit" className="w-full">
              <Plus className="h-3.5 w-3.5" /> Launch Campaign
            </Button>
          </form>
        </Card>

        {/* Active Campaigns Feed */}
        <div className="space-y-4 lg:col-span-2">
          {campaigns.map((c) => {
            const joined = c.mySubmissions.length > 0;
            const input = clipInputs[c.id] || { url: "", platform: "TIKTOK", views: "0" };
            const remaining = Math.max(0, c.totalBudgetCents - c.spentCents);

            return (
              <Card key={c.id} className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Scissors className="h-4 w-4 text-white" />
                      <h3 className="text-sm font-semibold text-white">{c.title}</h3>
                      <Badge variant="primary">{c.ownerWorkspace.companyName || c.ownerWorkspace.name}</Badge>
                      <Badge variant={c.eligible ? "success" : "danger"}>
                        {c.eligible ? "Eligible" : `Needs ${c.minFollowers.toLocaleString()}+ Followers`}
                      </Badge>
                    </div>
                    <p className="mt-1.5 text-xs text-zinc-300">{c.description}</p>
                    <div className="mt-2 flex flex-wrap gap-3 text-[11px] text-zinc-400">
                      <span>
                        Rate: <strong className="text-white">${(c.payoutPer1kViewsCents / 100).toFixed(2)}/1K views</strong>
                        {c.flatPerClipCents > 0 ? ` + $${(c.flatPerClipCents / 100).toFixed(0)} flat/clip` : ""}
                      </span>
                      <span>
                        Budget Left: <strong className="text-emerald-400">${(remaining / 100).toLocaleString()}</strong> / $
                        {(c.totalBudgetCents / 100).toLocaleString()}
                      </span>
                      <span>Submissions: {c.submissionsCount}</span>
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-zinc-400">
                      <span>Platforms: {c.allowedPlatforms.join(", ")}</span>
                      <span>·</span>
                      <a
                        href={c.sourceVideoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-zinc-200 hover:underline"
                      >
                        Source Footage <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                    <div className="mt-1 text-[11px] text-zinc-500">Guidelines: {c.guidelines}</div>
                  </div>
                </div>

                <div className="mt-4 border-t border-zinc-800 pt-3">
                  {!joined ? (
                    <Button
                      size="sm"
                      disabled={!c.eligible}
                      onClick={() => joinCampaign(c.id)}
                    >
                      {c.eligible ? "Join Clipping Campaign" : "Not Eligible"}
                    </Button>
                  ) : (
                    <form onSubmit={(e) => submitClip(e, c.id)} className="flex flex-col gap-2 sm:flex-row">
                      <select
                        value={input.platform}
                        onChange={(e) =>
                          setClipInputs((prev) => ({
                            ...prev,
                            [c.id]: { ...input, platform: e.target.value },
                          }))
                        }
                        className="rounded-lg border border-zinc-800 bg-black px-2.5 py-1.5 text-xs text-white"
                      >
                        {c.allowedPlatforms.map((p) => (
                          <option key={p} value={p}>
                            {p}
                          </option>
                        ))}
                      </select>
                      <input
                        type="url"
                        required
                        value={input.url}
                        onChange={(e) =>
                          setClipInputs((prev) => ({
                            ...prev,
                            [c.id]: { ...input, url: e.target.value },
                          }))
                        }
                        placeholder="Paste published clip URL..."
                        className="flex-1 rounded-lg border border-zinc-800 bg-black px-3 py-1.5 text-xs text-white"
                      />
                      <input
                        type="number"
                        min="0"
                        value={input.views}
                        onChange={(e) =>
                          setClipInputs((prev) => ({
                            ...prev,
                            [c.id]: { ...input, views: e.target.value },
                          }))
                        }
                        placeholder="Views"
                        className="w-24 rounded-lg border border-zinc-800 bg-black px-2.5 py-1.5 text-xs text-white"
                      />
                      <Button type="submit" size="sm">
                        Submit Clip
                      </Button>
                    </form>
                  )}

                  {c.mySubmissions.filter((s) => s.clipUrl).length > 0 && (
                    <div className="mt-3 space-y-1.5">
                      {c.mySubmissions
                        .filter((s) => s.clipUrl)
                        .map((s) => (
                          <div
                            key={s.id}
                            className="flex items-center justify-between rounded-lg border border-zinc-800 bg-black px-3 py-2 text-xs"
                          >
                            <div className="flex items-center gap-2">
                              <Badge variant="default">{s.platform}</Badge>
                              <span className="truncate max-w-xs text-zinc-300">{s.clipUrl}</span>
                              <span className="text-zinc-500">{s.viewsCount.toLocaleString()} views</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-emerald-400">
                                Net: ${(s.netPayoutCents / 100).toFixed(2)}
                              </span>
                              <Badge variant={s.status === "PAID" ? "success" : "cyan"}>{s.status}</Badge>
                            </div>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Campaign Owner Review Section */}
      {myCampaigns.length > 0 && (
        <Card className="mt-6 p-5">
          <h2 className="mb-4 text-sm font-semibold text-white">Manage Your Clipping Campaigns & Payouts</h2>
          <div className="space-y-4">
            {myCampaigns.map((mc) => (
              <div key={mc.id} className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-sm font-semibold text-white">{mc.title}</span>
                  <span className="text-xs text-zinc-400">
                    Spent ${(mc.spentCents / 100).toFixed(2)} / ${(mc.totalBudgetCents / 100).toFixed(2)}
                  </span>
                </div>
                {mc.submissions.filter((s) => s.clipUrl).length === 0 ? (
                  <p className="text-xs text-zinc-500">No clips submitted yet.</p>
                ) : (
                  <div className="space-y-2">
                    {mc.submissions
                      .filter((s) => s.clipUrl)
                      .map((sub) => (
                        <div
                          key={sub.id}
                          className="flex flex-col justify-between gap-3 rounded-lg border border-zinc-800 bg-black p-3 sm:flex-row sm:items-center"
                        >
                          <div>
                            <div className="flex items-center gap-2 text-xs">
                              <strong className="text-white">{sub.creatorWorkspace?.name || "Clipper"}</strong>
                              <Badge variant="default">{sub.platform}</Badge>
                              <Badge variant={sub.status === "PAID" ? "success" : "cyan"}>{sub.status}</Badge>
                            </div>
                            <a
                              href={sub.clipUrl || "#"}
                              target="_blank"
                              rel="noreferrer"
                              className="mt-1 inline-flex items-center gap-1 text-xs text-zinc-300 hover:underline"
                            >
                              {sub.clipUrl} <ExternalLink className="h-3 w-3" />
                            </a>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <input
                              type="number"
                              min="0"
                              value={reviewViews[sub.id] ?? String(sub.viewsCount)}
                              onChange={(e) =>
                                setReviewViews((prev) => ({ ...prev, [sub.id]: e.target.value }))
                              }
                              className="w-24 rounded border border-zinc-800 bg-zinc-950 px-2 py-1 text-xs text-white"
                              title="Verified views"
                            />
                            {sub.status !== "PAID" && (
                              <>
                                <Button
                                  size="sm"
                                  variant="secondary"
                                  onClick={() => reviewSubmission(sub.id, "APPROVED", sub.viewsCount)}
                                >
                                  <Check className="h-3.5 w-3.5" /> Approve
                                </Button>
                                <Button
                                  size="sm"
                                  onClick={() => reviewSubmission(sub.id, "PAID", sub.viewsCount)}
                                >
                                  <DollarSign className="h-3.5 w-3.5" /> Pay
                                </Button>
                                <Button
                                  size="sm"
                                  variant="danger"
                                  onClick={() => reviewSubmission(sub.id, "REJECTED", sub.viewsCount)}
                                >
                                  <X className="h-3.5 w-3.5" />
                                </Button>
                              </>
                            )}
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </Card>
      )}
    </AppShell>
  );
}
