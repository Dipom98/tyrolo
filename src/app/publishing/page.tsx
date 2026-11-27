"use client";

import React, { useEffect, useState } from "react";
import { Send, Calendar, Save, Trash2, AlertCircle } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Badge, Button, Card } from "@/components/ui/primitives";

interface Account {
  id: string;
  platform: string;
  handle: string;
  connectionMode: string;
}

interface Asset {
  id: string;
  title: string;
  mediaType: string;
}

interface Post {
  id: string;
  title: string;
  baseCaption: string;
  status: string;
  scheduledAt: string | null;
  createdAt: string;
  mediaAsset: Asset | null;
  targets: {
    id: string;
    platform: string;
    status: string;
    deliveryMode: string;
    externalPostId: string | null;
    errorMessage: string | null;
  }[];
}

export default function PublishingPage() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [title, setTitle] = useState("");
  const [baseCaption, setBaseCaption] = useState("");
  const [mediaAssetId, setMediaAssetId] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [customCaptions, setCustomCaptions] = useState<Record<string, string>>({});
  const [mode, setMode] = useState<"PUBLISH_NOW" | "SCHEDULE" | "DRAFT">("PUBLISH_NOW");
  const [scheduledAt, setScheduledAt] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function loadAll() {
    const [accRes, medRes, postRes] = await Promise.all([
      fetch("/api/accounts"),
      fetch("/api/media"),
      fetch("/api/posts"),
    ]);
    if (accRes.ok) {
      const d = await accRes.json();
      setAccounts(d.accounts || []);
    }
    if (medRes.ok) {
      const d = await medRes.json();
      setAssets(d.assets || []);
    }
    if (postRes.ok) {
      const d = await postRes.json();
      setPosts(d.posts || []);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  function toggleAccount(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  async function handlePublish(e: React.FormEvent) {
    e.preventDefault();
    if (selectedIds.length === 0) {
      setFeedback("Please select at least one social account.");
      return;
    }
    setSubmitting(true);
    setFeedback(null);

    const res = await fetch("/api/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        baseCaption,
        mediaAssetId: mediaAssetId || null,
        mode,
        scheduledAt: mode === "SCHEDULE" ? scheduledAt : undefined,
        targets: selectedIds.map((id) => ({
          socialAccountId: id,
          customCaption: customCaptions[id] || baseCaption,
        })),
      }),
    });

    setSubmitting(false);
    if (res.ok) {
      setTitle("");
      setBaseCaption("");
      setSelectedIds([]);
      setCustomCaptions({});
      setFeedback(
        mode === "PUBLISH_NOW"
          ? "Post processed! Simulated targets are marked SIMULATED_SENT (live OAuth targets require API keys)."
          : mode === "SCHEDULE"
            ? "Post scheduled in BackgroundJob queue."
            : "Saved to Drafts."
      );
      await loadAll();
    } else {
      const err = await res.json();
      setFeedback(err.error || "Failed to create post");
    }
  }

  async function handleDelete(id: string) {
    await fetch(`/api/posts?id=${id}`, { method: "DELETE" });
    await loadAll();
  }

  return (
    <AppShell
      title="Content Publishing"
      subtitle="Create once, customise per platform, schedule, and monitor delivery status."
    >
      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="p-5 lg:col-span-3">
          <h2 className="text-sm font-semibold text-[#F8FAFC]">Multi-Platform Composer</h2>
          <form onSubmit={handlePublish} className="mt-4 space-y-4">
            <div>
              <label className="mb-1 block text-xs text-[#94A3B8]">Post Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., How I Automate My Creator Workflow"
                className="w-full rounded-lg border border-[#273449] bg-[#0B1020] px-3 py-2 text-sm text-[#F8FAFC]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs text-[#94A3B8]">Attach Media from Library</label>
              <select
                value={mediaAssetId}
                onChange={(e) => setMediaAssetId(e.target.value)}
                className="w-full rounded-lg border border-[#273449] bg-[#0B1020] px-3 py-2 text-sm text-[#F8FAFC]"
              >
                <option value="">No media attachment (text post)</option>
                {assets.map((a) => (
                  <option key={a.id} value={a.id}>
                    [{a.mediaType}] {a.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs text-[#94A3B8]">Base Caption</label>
              <textarea
                rows={3}
                required
                value={baseCaption}
                onChange={(e) => setBaseCaption(e.target.value)}
                placeholder="Write your core message…"
                className="w-full rounded-lg border border-[#273449] bg-[#0B1020] px-3 py-2 text-sm text-[#F8FAFC]"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs text-[#94A3B8]">Select Target Platforms</label>
              <div className="flex flex-wrap gap-2">
                {accounts.map((acc) => {
                  const selected = selectedIds.includes(acc.id);
                  return (
                    <button
                      type="button"
                      key={acc.id}
                      onClick={() => toggleAccount(acc.id)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                        selected
                          ? "border-[#7657FF] bg-[#7657FF]/20 text-[#F8FAFC]"
                          : "border-[#273449] bg-[#111A2E] text-[#94A3B8]"
                      }`}
                    >
                      {acc.platform} ({acc.handle})
                    </button>
                  );
                })}
              </div>
            </div>

            {selectedIds.length > 0 && (
              <div className="space-y-2 rounded-lg border border-[#273449] bg-[#111A2E] p-3">
                <div className="text-xs font-medium text-[#20C7D9]">
                  Platform-Specific Caption Overrides (Optional)
                </div>
                {selectedIds.map((id) => {
                  const acc = accounts.find((a) => a.id === id);
                  if (!acc) return null;
                  return (
                    <div key={id}>
                      <label className="mb-1 block text-[11px] text-[#94A3B8]">
                        {acc.platform} ({acc.handle})
                      </label>
                      <input
                        type="text"
                        value={customCaptions[id] || ""}
                        onChange={(e) =>
                          setCustomCaptions((prev) => ({ ...prev, [id]: e.target.value }))
                        }
                        placeholder="Leave blank to use base caption"
                        className="w-full rounded-md border border-[#273449] bg-[#0B1020] px-2.5 py-1.5 text-xs text-[#F8FAFC]"
                      />
                    </div>
                  );
                })}
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs text-[#94A3B8]">Publishing Action</label>
                <select
                  value={mode}
                  onChange={(e) =>
                    setMode(e.target.value as "PUBLISH_NOW" | "SCHEDULE" | "DRAFT")
                  }
                  className="w-full rounded-lg border border-[#273449] bg-[#0B1020] px-3 py-2 text-sm text-[#F8FAFC]"
                >
                  <option value="PUBLISH_NOW">Publish Now</option>
                  <option value="SCHEDULE">Schedule for Later</option>
                  <option value="DRAFT">Save as Draft</option>
                </select>
              </div>

              {mode === "SCHEDULE" && (
                <div>
                  <label className="mb-1 block text-xs text-[#94A3B8]">Schedule Date/Time</label>
                  <input
                    type="datetime-local"
                    required
                    value={scheduledAt}
                    onChange={(e) => setScheduledAt(e.target.value)}
                    className="w-full rounded-lg border border-[#273449] bg-[#0B1020] px-3 py-2 text-sm text-[#F8FAFC]"
                  />
                </div>
              )}
            </div>

            {feedback && (
              <div className="flex items-center gap-2 rounded-lg border border-[#20C7D9]/40 bg-[#20C7D9]/10 px-3 py-2 text-xs text-[#20C7D9]">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{feedback}</span>
              </div>
            )}

            <Button type="submit" disabled={submitting} className="w-full">
              {mode === "PUBLISH_NOW" ? (
                <Send className="h-4 w-4" />
              ) : mode === "SCHEDULE" ? (
                <Calendar className="h-4 w-4" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              {submitting
                ? "Processing…"
                : mode === "PUBLISH_NOW"
                  ? "Dispatch Post"
                  : mode === "SCHEDULE"
                    ? "Schedule Post"
                    : "Save Draft"}
            </Button>
          </form>
        </Card>

        <Card className="p-5 lg:col-span-2">
          <h2 className="mb-4 text-sm font-semibold text-[#F8FAFC]">Publishing Queue & History</h2>
          <div className="space-y-3 max-h-[640px] overflow-y-auto pr-1">
            {posts.map((post) => (
              <div
                key={post.id}
                className="rounded-lg border border-[#273449] bg-[#111A2E] p-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-medium text-[#F8FAFC]">{post.title}</div>
                    <p className="mt-1 line-clamp-2 text-xs text-[#94A3B8]">
                      {post.baseCaption}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDelete(post.id)}
                    className="text-[#94A3B8] hover:text-rose-400"
                    title="Delete post"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                  <Badge variant={post.status === "SIMULATED_PUBLISHED" ? "cyan" : "primary"}>
                    {post.status}
                  </Badge>
                  {post.targets.map((t) => (
                    <span
                      key={t.id}
                      className="rounded bg-[#0B1020] px-2 py-0.5 text-[10px] text-[#94A3B8]"
                    >
                      {t.platform}: {t.status}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
