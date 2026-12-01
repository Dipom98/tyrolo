"use client";

import React, { useEffect, useState } from "react";
import { Briefcase, Check, X, Send, Users, ExternalLink, Sparkles } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Badge, Button, Card } from "@/components/ui/primitives";

const CATEGORIES = [
  "ALL",
  "Tech & SaaS",
  "Gaming",
  "Lifestyle",
  "Finance & Business",
  "Education",
  "Fitness & Health",
  "Entertainment",
];

interface BrandDeal {
  id: string;
  title: string;
  description: string;
  category: string;
  platform: string;
  budgetCents: number;
  minFollowers: number;
  deliverables: string;
  status: string;
  isDirectOffer: boolean;
  brandWorkspace?: {
    id: string;
    name: string;
    companyName: string | null;
    websiteUrl: string | null;
  };
  applications?: DealApplication[];
}

interface DealApplication {
  id: string;
  dealId: string;
  initiatedBy: string;
  pitch: string;
  proposedAmountCents: number;
  deliverableUrl: string | null;
  status: string;
  platformFeePct: number;
  platformFeeCents: number;
  gatewayFeeCents: number;
  netPayoutCents: number;
  deal?: BrandDeal;
  creatorWorkspace?: {
    id: string;
    name: string;
    slug: string;
    nicheCategory: string;
    socialAccounts: { platform: string; followersCount: number; handle: string }[];
  };
}

interface QualifiedCreator {
  id: string;
  name: string;
  slug: string;
  nicheCategory: string;
  totalFollowers: number;
  followerTier: string;
  platforms: string[];
  handles: string[];
}

export default function BrandDealsPage() {
  const [accountType, setAccountType] = useState<"CREATOR" | "BRAND">("CREATOR");
  const [platformFeePct, setPlatformFeePct] = useState(10);
  const [feeDiscountPct, setFeeDiscountPct] = useState(0);
  const [totalFollowers, setTotalFollowers] = useState(0);
  const [followerTier, setFollowerTier] = useState("0-10K");

  const [openDeals, setOpenDeals] = useState<BrandDeal[]>([]);
  const [myApplications, setMyApplications] = useState<DealApplication[]>([]);
  const [brandDeals, setBrandDeals] = useState<BrandDeal[]>([]);
  const [qualifiedCreators, setQualifiedCreators] = useState<QualifiedCreator[]>([]);

  const [notice, setNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Creator apply state
  const [applyingDealId, setApplyingDealId] = useState<string | null>(null);
  const [pitch, setPitch] = useState("");
  const [proposedDollars, setProposedDollars] = useState("");
  const [deliverableInputs, setDeliverableInputs] = useState<Record<string, string>>({});

  // Brand create deal state
  const [dealTitle, setDealTitle] = useState("");
  const [dealDesc, setDealDesc] = useState("");
  const [dealCategory, setDealCategory] = useState("Tech & SaaS");
  const [dealPlatform, setDealPlatform] = useState("YOUTUBE");
  const [dealBudget, setDealBudget] = useState("2500");
  const [dealMinFollowers, setDealMinFollowers] = useState("10000");
  const [dealDeliverables, setDealDeliverables] = useState("1x 60s Integration + Link in Bio");

  // Brand creator filter & direct offer modal state
  const [filterCat, setFilterCat] = useState("ALL");
  const [filterMinFollowers, setFilterMinFollowers] = useState("0");
  const [filterPlatform, setFilterPlatform] = useState("ALL");
  const [directTarget, setDirectTarget] = useState<QualifiedCreator | null>(null);
  const [directTitle, setDirectTitle] = useState("");
  const [directBudget, setDirectBudget] = useState("3000");
  const [directDeliverables, setDirectDeliverables] = useState("1x Dedicated Review Video");
  const [directPitch, setDirectPitch] = useState("");

  async function load() {
    const params = new URLSearchParams();
    if (filterCat !== "ALL") params.set("category", filterCat);
    if (filterMinFollowers !== "0") params.set("minFollowers", filterMinFollowers);
    if (filterPlatform !== "ALL") params.set("platform", filterPlatform);

    const res = await fetch(`/api/brand-deals?${params.toString()}`);
    if (res.ok) {
      const d = await res.json();
      setAccountType(d.accountType || "CREATOR");
      setPlatformFeePct(d.planSpec?.platformFeePct ?? 10);
      setFeeDiscountPct(d.planSpec?.feeDiscountPct ?? 0);
      setTotalFollowers(d.followerStats?.totalFollowers ?? 0);
      setFollowerTier(d.followerStats?.followerTier ?? "0-10K");
      setOpenDeals(d.openDeals || []);
      setMyApplications(d.myApplications || []);
      setBrandDeals(d.brandDeals || []);
      setQualifiedCreators(d.qualifiedCreators || []);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterCat, filterMinFollowers, filterPlatform]);

  async function applyToDeal(e: React.FormEvent, deal: BrandDeal) {
    e.preventDefault();
    setNotice(null);
    setErrorMsg(null);
    const res = await fetch("/api/brand-deals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "APPLY",
        dealId: deal.id,
        pitch,
        proposedAmountDollars: Number(proposedDollars) || deal.budgetCents / 100,
      }),
    });
    const d = await res.json();
    if (res.ok) {
      setApplyingDealId(null);
      setPitch("");
      setProposedDollars("");
      setNotice(`Applied to '${deal.title}'!`);
      await load();
    } else {
      setErrorMsg(d.error || "Unable to apply");
    }
  }

  async function respondOffer(applicationId: string, decision: "ACCEPTED" | "DECLINED") {
    setNotice(null);
    setErrorMsg(null);
    const res = await fetch("/api/brand-deals", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "RESPOND_OFFER", applicationId, decision }),
    });
    const d = await res.json();
    if (res.ok) {
      setNotice(`Deal ${decision.toLowerCase()}.`);
      await load();
    } else {
      setErrorMsg(d.error || "Update failed");
    }
  }

  async function submitDeliverable(applicationId: string) {
    setNotice(null);
    setErrorMsg(null);
    const deliverableUrl = deliverableInputs[applicationId] || "";
    const res = await fetch("/api/brand-deals", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "SUBMIT_DELIVERABLE", applicationId, deliverableUrl }),
    });
    const d = await res.json();
    if (res.ok) {
      setNotice("Deliverable submitted for brand approval!");
      await load();
    } else {
      setErrorMsg(d.error || "Submission failed");
    }
  }

  async function createBrandDeal(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);
    setErrorMsg(null);
    const res = await fetch("/api/brand-deals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "CREATE_DEAL",
        title: dealTitle,
        description: dealDesc,
        category: dealCategory,
        platform: dealPlatform,
        budgetDollars: Number(dealBudget),
        minFollowers: Number(dealMinFollowers),
        deliverables: dealDeliverables,
      }),
    });
    const d = await res.json();
    if (res.ok) {
      setDealTitle("");
      setDealDesc("");
      setNotice("Brand deal published to the marketplace at $0 listing fee!");
      await load();
    } else {
      setErrorMsg(d.error || "Failed to post brand deal");
    }
  }

  async function sendDirectOffer(e: React.FormEvent) {
    e.preventDefault();
    if (!directTarget) return;
    setNotice(null);
    setErrorMsg(null);
    const res = await fetch("/api/brand-deals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "SEND_DIRECT_OFFER",
        targetCreatorWorkspaceId: directTarget.id,
        title: directTitle,
        description: directPitch,
        pitch: directPitch,
        category: directTarget.nicheCategory,
        platform: directTarget.platforms[0] || "YOUTUBE",
        budgetDollars: Number(directBudget),
        minFollowers: 0,
        deliverables: directDeliverables,
      }),
    });
    const d = await res.json();
    if (res.ok) {
      setDirectTarget(null);
      setDirectTitle("");
      setDirectPitch("");
      setNotice(`Direct brand deal request sent to ${directTarget.name}!`);
      await load();
    } else {
      setErrorMsg(d.error || "Failed to send direct offer");
    }
  }

  async function approveAndPay(applicationId: string) {
    setNotice(null);
    setErrorMsg(null);
    const res = await fetch("/api/brand-deals", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "APPROVE_AND_PAY", applicationId }),
    });
    const d = await res.json();
    if (res.ok) {
      setNotice(
        `Payout released! Net creator payout: $${(d.fees.netPayoutCents / 100).toFixed(2)} (Gateway fee: $${(d.fees.gatewayFeeCents / 100).toFixed(2)}).`
      );
      await load();
    } else {
      setErrorMsg(d.error || "Unable to release payout");
    }
  }

  const directOffersForMe = myApplications.filter((a) => a.initiatedBy === "BRAND");
  const mySubmittedApps = myApplications.filter((a) => a.initiatedBy === "CREATOR");

  return (
    <AppShell
      title={accountType === "BRAND" ? "Brand Portal & Creator Discovery" : "Brand Deals Marketplace"}
      subtitle={
        accountType === "BRAND"
          ? "Post deals free ($0 platform subscription), find qualified creators, and send direct offers."
          : "Browse open brand sponsorships, apply with your pitch, and accept direct offers from brands."
      }
      actions={
        <div className="flex flex-wrap items-center gap-2">
          {accountType === "BRAND" ? (
            <Badge variant="success">Free Brand Account · $0 Listing Fee</Badge>
          ) : (
            <>
              <Badge variant="primary">
                Reach: {totalFollowers.toLocaleString()} ({followerTier})
              </Badge>
              <Badge variant={feeDiscountPct > 0 ? "success" : "cyan"}>
                {platformFeePct}% Platform Fee {feeDiscountPct > 0 ? `(${feeDiscountPct}% Discount)` : ""}
              </Badge>
            </>
          )}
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

      {accountType === "BRAND" ? (
        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Post New Brand Deal */}
            <Card className="p-5">
              <div className="mb-1 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-white">Post Open Brand Deal</h2>
                <Badge variant="success">Free</Badge>
              </div>
              <p className="mb-4 text-xs text-zinc-400">
                $0 platform fee for brands. Standard payment gateway fee only when releasing payouts.
              </p>
              <form onSubmit={createBrandDeal} className="space-y-3">
                <input
                  type="text"
                  required
                  value={dealTitle}
                  onChange={(e) => setDealTitle(e.target.value)}
                  placeholder="Campaign Title (e.g. Summer Gear Review)"
                  className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-xs text-white"
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={dealCategory}
                    onChange={(e) => setDealCategory(e.target.value)}
                    className="rounded-lg border border-zinc-800 bg-black px-2.5 py-2 text-xs text-white"
                  >
                    {CATEGORIES.filter((c) => c !== "ALL").map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <select
                    value={dealPlatform}
                    onChange={(e) => setDealPlatform(e.target.value)}
                    className="rounded-lg border border-zinc-800 bg-black px-2.5 py-2 text-xs text-white"
                  >
                    {["ALL", "YOUTUBE", "INSTAGRAM", "TIKTOK", "FACEBOOK", "X", "LINKEDIN"].map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="mb-1 block text-[11px] text-zinc-400">Budget ($ USD)</label>
                    <input
                      type="number"
                      required
                      min="10"
                      value={dealBudget}
                      onChange={(e) => setDealBudget(e.target.value)}
                      className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-1.5 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] text-zinc-400">Min Followers</label>
                    <input
                      type="number"
                      min="0"
                      value={dealMinFollowers}
                      onChange={(e) => setDealMinFollowers(e.target.value)}
                      className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-1.5 text-xs text-white"
                    />
                  </div>
                </div>
                <input
                  type="text"
                  required
                  value={dealDeliverables}
                  onChange={(e) => setDealDeliverables(e.target.value)}
                  placeholder="Deliverables"
                  className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-xs text-white"
                />
                <textarea
                  rows={3}
                  required
                  value={dealDesc}
                  onChange={(e) => setDealDesc(e.target.value)}
                  placeholder="Describe requirements, talking points, and timeline..."
                  className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-xs text-white"
                />
                <Button type="submit" className="w-full">
                  <Briefcase className="h-3.5 w-3.5" /> Publish Deal (Free)
                </Button>
              </form>
            </Card>

            {/* Discover Qualified Creators */}
            <Card className="p-5 lg:col-span-2">
              <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-sm font-semibold text-white">Find Qualified Content Creators</h2>
                  <p className="text-xs text-zinc-400">
                    Filter verified creators by niche, follower count, and platform to send direct deal requests.
                  </p>
                </div>
                <Users className="h-4 w-4 text-zinc-400" />
              </div>

              <div className="mb-4 grid gap-2 sm:grid-cols-3">
                <select
                  value={filterCat}
                  onChange={(e) => setFilterCat(e.target.value)}
                  className="rounded-lg border border-zinc-800 bg-black px-3 py-1.5 text-xs text-white"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      Category: {c}
                    </option>
                  ))}
                </select>
                <select
                  value={filterMinFollowers}
                  onChange={(e) => setFilterMinFollowers(e.target.value)}
                  className="rounded-lg border border-zinc-800 bg-black px-3 py-1.5 text-xs text-white"
                >
                  <option value="0">Any Followers</option>
                  <option value="10000">10K+ Followers</option>
                  <option value="100000">100K+ Followers</option>
                  <option value="500000">500K+ Followers</option>
                </select>
                <select
                  value={filterPlatform}
                  onChange={(e) => setFilterPlatform(e.target.value)}
                  className="rounded-lg border border-zinc-800 bg-black px-3 py-1.5 text-xs text-white"
                >
                  <option value="ALL">All Platforms</option>
                  {["YOUTUBE", "INSTAGRAM", "TIKTOK", "FACEBOOK", "X", "LINKEDIN"].map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>

              {directTarget && (
                <form
                  onSubmit={sendDirectOffer}
                  className="mb-4 space-y-3 rounded-xl border border-white/20 bg-zinc-900 p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-white">
                      Send Direct Deal Request to {directTarget.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => setDirectTarget(null)}
                      className="text-xs text-zinc-400 hover:text-white"
                    >
                      Cancel
                    </button>
                  </div>
                  <div className="grid gap-2 sm:grid-cols-3">
                    <input
                      type="text"
                      required
                      value={directTitle}
                      onChange={(e) => setDirectTitle(e.target.value)}
                      placeholder="Offer Title"
                      className="rounded-lg border border-zinc-700 bg-black px-3 py-1.5 text-xs text-white sm:col-span-2"
                    />
                    <input
                      type="number"
                      required
                      min="10"
                      value={directBudget}
                      onChange={(e) => setDirectBudget(e.target.value)}
                      placeholder="Budget $"
                      className="rounded-lg border border-zinc-700 bg-black px-3 py-1.5 text-xs text-white"
                    />
                  </div>
                  <input
                    type="text"
                    required
                    value={directDeliverables}
                    onChange={(e) => setDirectDeliverables(e.target.value)}
                    placeholder="Deliverables"
                    className="w-full rounded-lg border border-zinc-700 bg-black px-3 py-1.5 text-xs text-white"
                  />
                  <textarea
                    rows={2}
                    required
                    value={directPitch}
                    onChange={(e) => setDirectPitch(e.target.value)}
                    placeholder="Personal message to creator..."
                    className="w-full rounded-lg border border-zinc-700 bg-black px-3 py-1.5 text-xs text-white"
                  />
                  <Button type="submit" size="sm">
                    <Send className="h-3.5 w-3.5" /> Send Direct Offer
                  </Button>
                </form>
              )}

              <div className="grid gap-3 sm:grid-cols-2">
                {qualifiedCreators.length === 0 ? (
                  <p className="col-span-2 py-8 text-center text-xs text-zinc-500">
                    No creators match those filters yet.
                  </p>
                ) : (
                  qualifiedCreators.map((c) => (
                    <div
                      key={c.id}
                      className="flex flex-col justify-between rounded-xl border border-zinc-800 bg-zinc-950 p-4"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-white">{c.name}</span>
                          <Badge variant="cyan">{c.followerTier}</Badge>
                        </div>
                        <div className="mt-1 text-xs text-zinc-400">
                          {c.nicheCategory} · {c.totalFollowers.toLocaleString()} total followers
                        </div>
                        <div className="mt-2 flex flex-wrap gap-1">
                          {c.platforms.map((p) => (
                            <Badge key={p} variant="default">
                              {p}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      <div className="mt-4 flex items-center justify-between gap-2">
                        <a
                          href={`/c/${c.slug}`}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-1 text-[11px] text-zinc-400 hover:text-white"
                        >
                          Profile <ExternalLink className="h-3 w-3" />
                        </a>
                        <Button
                          size="sm"
                          onClick={() => {
                            setDirectTarget(c);
                            setDirectTitle(`${c.name} Collaboration`);
                          }}
                        >
                          Send Deal Request
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>

          {/* Manage Posted Deals & Incoming Applications */}
          <Card className="p-5">
            <h2 className="mb-4 text-sm font-semibold text-white">Your Brand Deals & Applications</h2>
            <div className="space-y-4">
              {brandDeals.length === 0 ? (
                <p className="text-xs text-zinc-500">No deals posted yet.</p>
              ) : (
                brandDeals.map((deal) => (
                  <div key={deal.id} className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-white">{deal.title}</span>
                          <Badge variant={deal.isDirectOffer ? "primary" : "default"}>
                            {deal.isDirectOffer ? "Direct Offer" : "Open Marketplace"}
                          </Badge>
                          <Badge variant={deal.status === "COMPLETED" ? "success" : "cyan"}>
                            {deal.status}
                          </Badge>
                        </div>
                        <div className="mt-1 text-xs text-zinc-400">
                          ${(deal.budgetCents / 100).toLocaleString()} · {deal.category} · {deal.platform} · {deal.deliverables}
                        </div>
                      </div>
                    </div>

                    {deal.applications && deal.applications.length > 0 && (
                      <div className="mt-4 space-y-2 border-t border-zinc-800 pt-3">
                        {deal.applications.map((app) => (
                          <div
                            key={app.id}
                            className="flex flex-col justify-between gap-3 rounded-lg border border-zinc-800 bg-black p-3 sm:flex-row sm:items-center"
                          >
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-semibold text-white">
                                  {app.creatorWorkspace?.name || "Creator"}
                                </span>
                                <Badge variant="default">{app.initiatedBy === "BRAND" ? "Invited" : "Applied"}</Badge>
                                <Badge variant={app.status === "COMPLETED" ? "success" : "cyan"}>
                                  {app.status}
                                </Badge>
                              </div>
                              <p className="mt-1 text-xs text-zinc-400">{app.pitch}</p>
                              {app.deliverableUrl && (
                                <a
                                  href={app.deliverableUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="mt-1 inline-flex items-center gap-1 text-xs text-emerald-400 hover:underline"
                                >
                                  Deliverable: {app.deliverableUrl} <ExternalLink className="h-3 w-3" />
                                </a>
                              )}
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-xs font-semibold text-white">
                                ${(app.proposedAmountCents / 100).toLocaleString()}
                              </span>
                              {app.initiatedBy === "CREATOR" && app.status === "PENDING" && (
                                <>
                                  <Button size="sm" onClick={() => respondOffer(app.id, "ACCEPTED")}>
                                    <Check className="h-3.5 w-3.5" /> Accept
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="danger"
                                    onClick={() => respondOffer(app.id, "DECLINED")}
                                  >
                                    <X className="h-3.5 w-3.5" /> Decline
                                  </Button>
                                </>
                              )}
                              {(app.status === "ACCEPTED" || app.status === "SUBMITTED") && (
                                <Button size="sm" onClick={() => approveAndPay(app.id)}>
                                  Approve & Pay
                                </Button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Direct Requests from Brands */}
          <Card className="p-5">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-white">Direct Brand Deal Requests</h2>
                <p className="text-xs text-zinc-400">
                  Brands that selected your profile and invited you directly. Accept to start working.
                </p>
              </div>
              <Sparkles className="h-4 w-4 text-white" />
            </div>
            {directOffersForMe.length === 0 ? (
              <p className="text-xs text-zinc-500">No direct brand offers yet. Keep your social accounts synced!</p>
            ) : (
              <div className="space-y-3">
                {directOffersForMe.map((offer) => (
                  <div
                    key={offer.id}
                    className="rounded-xl border border-zinc-800 bg-zinc-950 p-4"
                  >
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-white">
                            {offer.deal?.title}
                          </span>
                          <Badge variant="primary">
                            {offer.deal?.brandWorkspace?.companyName || offer.deal?.brandWorkspace?.name}
                          </Badge>
                          <Badge variant={offer.status === "COMPLETED" ? "success" : "cyan"}>
                            {offer.status}
                          </Badge>
                        </div>
                        <p className="mt-1 text-xs text-zinc-400">{offer.pitch}</p>
                        <div className="mt-1.5 text-[11px] text-zinc-400">
                          Deliverables: {offer.deal?.deliverables} · Offer:{" "}
                          <strong className="text-white">${(offer.proposedAmountCents / 100).toLocaleString()}</strong> · Net after {platformFeePct}% fee:{" "}
                          <strong className="text-emerald-400">
                            ${(((offer.proposedAmountCents * (100 - platformFeePct)) / 100) / 100).toFixed(2)}
                          </strong>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {offer.status === "PENDING" && (
                          <>
                            <Button size="sm" onClick={() => respondOffer(offer.id, "ACCEPTED")}>
                              <Check className="h-3.5 w-3.5" /> Accept Deal
                            </Button>
                            <Button
                              size="sm"
                              variant="danger"
                              onClick={() => respondOffer(offer.id, "DECLINED")}
                            >
                              <X className="h-3.5 w-3.5" /> Decline
                            </Button>
                          </>
                        )}
                      </div>
                    </div>

                    {offer.status === "ACCEPTED" && (
                      <div className="mt-3 flex gap-2 border-t border-zinc-800 pt-3">
                        <input
                          type="url"
                          value={deliverableInputs[offer.id] || ""}
                          onChange={(e) =>
                            setDeliverableInputs((prev) => ({ ...prev, [offer.id]: e.target.value }))
                          }
                          placeholder="Paste published video/post link..."
                          className="flex-1 rounded-lg border border-zinc-800 bg-black px-3 py-1.5 text-xs text-white"
                        />
                        <Button size="sm" onClick={() => submitDeliverable(offer.id)}>
                          Submit Deliverable
                        </Button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Open Marketplace Deals */}
          <Card className="p-5">
            <h2 className="mb-4 text-sm font-semibold text-white">Available Brand Deals</h2>
            <div className="grid gap-4 md:grid-cols-2">
              {openDeals.map((deal) => {
                const existingApp = deal.applications?.[0];
                const meetsReach = totalFollowers >= deal.minFollowers;
                return (
                  <div
                    key={deal.id}
                    className="flex flex-col justify-between rounded-xl border border-zinc-800 bg-zinc-950 p-4"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-sm font-semibold text-white">{deal.title}</div>
                          <div className="mt-0.5 text-xs text-zinc-400">
                            {deal.brandWorkspace?.companyName || deal.brandWorkspace?.name} · {deal.category} · {deal.platform}
                          </div>
                        </div>
                        <Badge variant="success">${(deal.budgetCents / 100).toLocaleString()}</Badge>
                      </div>
                      <p className="mt-2 text-xs text-zinc-300">{deal.description}</p>
                      <div className="mt-2 flex flex-wrap gap-2 text-[11px] text-zinc-400">
                        <span>Deliverables: {deal.deliverables}</span>
                        <span>·</span>
                        <span className={meetsReach ? "text-emerald-400" : "text-amber-400"}>
                          Min Followers: {deal.minFollowers.toLocaleString()}
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 border-t border-zinc-800 pt-3">
                      {existingApp ? (
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-zinc-400">Application Status:</span>
                          <Badge variant={existingApp.status === "COMPLETED" ? "success" : "cyan"}>
                            {existingApp.status}
                          </Badge>
                        </div>
                      ) : applyingDealId === deal.id ? (
                        <form onSubmit={(e) => applyToDeal(e, deal)} className="space-y-2">
                          <input
                            type="number"
                            value={proposedDollars}
                            onChange={(e) => setProposedDollars(e.target.value)}
                            placeholder={`Proposed Rate ($${deal.budgetCents / 100})`}
                            className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-1.5 text-xs text-white"
                          />
                          <textarea
                            rows={2}
                            required
                            value={pitch}
                            onChange={(e) => setPitch(e.target.value)}
                            placeholder="Pitch why your audience fits this campaign..."
                            className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-1.5 text-xs text-white"
                          />
                          <div className="flex gap-2">
                            <Button type="submit" size="sm">
                              Submit Application
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="secondary"
                              onClick={() => setApplyingDealId(null)}
                            >
                              Cancel
                            </Button>
                          </div>
                        </form>
                      ) : (
                        <Button
                          size="sm"
                          disabled={!meetsReach}
                          onClick={() => {
                            setApplyingDealId(deal.id);
                            setProposedDollars(String(deal.budgetCents / 100));
                          }}
                        >
                          {meetsReach ? "Apply for Deal" : `Requires ${deal.minFollowers.toLocaleString()} Followers`}
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Creator's Active Applications */}
          {mySubmittedApps.length > 0 && (
            <Card className="p-5">
              <h2 className="mb-3 text-sm font-semibold text-white">My Brand Deal Applications</h2>
              <div className="space-y-3">
                {mySubmittedApps.map((app) => (
                  <div
                    key={app.id}
                    className="rounded-xl border border-zinc-800 bg-zinc-950 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="text-sm font-semibold text-white">{app.deal?.title}</div>
                        <div className="text-xs text-zinc-400">
                          ${(app.proposedAmountCents / 100).toLocaleString()} · Net payout: $
                          {(app.netPayoutCents / 100).toFixed(2)} ({app.platformFeePct}% fee)
                        </div>
                      </div>
                      <Badge variant={app.status === "COMPLETED" ? "success" : "cyan"}>
                        {app.status}
                      </Badge>
                    </div>
                    {app.status === "ACCEPTED" && (
                      <div className="mt-3 flex gap-2 border-t border-zinc-800 pt-3">
                        <input
                          type="url"
                          value={deliverableInputs[app.id] || ""}
                          onChange={(e) =>
                            setDeliverableInputs((prev) => ({ ...prev, [app.id]: e.target.value }))
                          }
                          placeholder="Paste published deliverable URL..."
                          className="flex-1 rounded-lg border border-zinc-800 bg-black px-3 py-1.5 text-xs text-white"
                        />
                        <Button size="sm" onClick={() => submitDeliverable(app.id)}>
                          Submit Deliverable
                        </Button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      )}
    </AppShell>
  );
}
