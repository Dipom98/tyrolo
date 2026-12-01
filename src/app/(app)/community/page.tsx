"use client";

import React, { useEffect, useState } from "react";
import { Users, MessageSquare, ThumbsUp, Send, ExternalLink } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Badge, Button, Card } from "@/components/ui/primitives";

interface Reply {
  id: string;
  authorName: string;
  authorTier: string;
  body: string;
  createdAt: string;
}

interface CommunityPost {
  id: string;
  authorName: string;
  category: string;
  followerTier: string;
  postType: string;
  title: string;
  body: string;
  likesCount: number;
  createdAt: string;
  replies: Reply[];
}

interface PeerCreator {
  id: string;
  name: string;
  slug: string;
  nicheCategory: string;
  totalFollowers: number;
  followerTier: string;
  platforms: string[];
}

export default function CommunityPage() {
  const [categories, setCategories] = useState<string[]>([]);
  const [tiers, setTiers] = useState<string[]>([]);
  const [myProfile, setMyProfile] = useState({
    nicheCategory: "Tech & SaaS",
    followerTier: "0-10K",
    totalFollowers: 0,
  });

  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [selectedTier, setSelectedTier] = useState("ALL");
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [peerCreators, setPeerCreators] = useState<PeerCreator[]>([]);

  const [postType, setPostType] = useState<"IDEA" | "COLLAB" | "DISCUSSION">("IDEA");
  const [postCategory, setPostCategory] = useState("Tech & SaaS");
  const [postTier, setPostTier] = useState("0-10K");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [replyInputs, setReplyInputs] = useState<Record<string, string>>({});

  async function load() {
    const params = new URLSearchParams();
    if (selectedCategory !== "ALL") params.set("category", selectedCategory);
    if (selectedTier !== "ALL") params.set("tier", selectedTier);

    const res = await fetch(`/api/community?${params.toString()}`);
    if (res.ok) {
      const d = await res.json();
      setCategories(d.categories || []);
      setTiers(d.tiers || []);
      if (d.myProfile) {
        setMyProfile(d.myProfile);
        setPostCategory(d.myProfile.nicheCategory);
        setPostTier(d.myProfile.followerTier);
      }
      setPosts(d.posts || []);
      setPeerCreators(d.peerCreators || []);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCategory, selectedTier]);

  async function createPost(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/community", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "CREATE_POST",
        postType,
        category: postCategory,
        followerTier: postTier,
        title,
        body,
      }),
    });
    if (res.ok) {
      setTitle("");
      setBody("");
      await load();
    }
  }

  async function sendReply(e: React.FormEvent, postId: string) {
    e.preventDefault();
    const text = replyInputs[postId] || "";
    if (!text.trim()) return;
    const res = await fetch("/api/community", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "REPLY", postId, body: text }),
    });
    if (res.ok) {
      setReplyInputs((prev) => ({ ...prev, [postId]: "" }));
      await load();
    }
  }

  async function likePost(postId: string) {
    await fetch("/api/community", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "LIKE", postId }),
    });
    await load();
  }

  return (
    <AppShell
      title="Creator Community"
      subtitle="Niche & follower-tier rooms to share winning ideas, find collab partners, and grow together."
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="primary">Your Niche: {myProfile.nicheCategory}</Badge>
          <Badge variant="cyan">
            Auto Tier: {myProfile.followerTier} ({myProfile.totalFollowers.toLocaleString()} followers)
          </Badge>
        </div>
      }
    >
      {/* Room Filters */}
      <Card className="mb-6 p-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs font-medium text-zinc-400">Category:</span>
            {["ALL", ...categories].map((c) => (
              <button
                key={c}
                onClick={() => setSelectedCategory(c)}
                className={`rounded-lg border px-2.5 py-1 text-xs transition ${
                  selectedCategory === c
                    ? "border-white bg-zinc-900 text-white"
                    : "border-zinc-800 bg-black text-zinc-400 hover:border-zinc-600"
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs font-medium text-zinc-400">Follower Tier:</span>
            {["ALL", ...tiers].map((t) => (
              <button
                key={t}
                onClick={() => setSelectedTier(t)}
                className={`rounded-lg border px-2.5 py-1 text-xs transition ${
                  selectedTier === t
                    ? "border-white bg-zinc-900 text-white"
                    : "border-zinc-800 bg-black text-zinc-400 hover:border-zinc-600"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left: Composer & Peer Creators */}
        <div className="space-y-6">
          <Card className="p-5">
            <h2 className="mb-3 text-sm font-semibold text-white">Share Idea or Collab</h2>
            <form onSubmit={createPost} className="space-y-3">
              <div className="grid grid-cols-3 gap-1.5">
                {(["IDEA", "COLLAB", "DISCUSSION"] as const).map((t) => (
                  <button
                    type="button"
                    key={t}
                    onClick={() => setPostType(t)}
                    className={`rounded-lg border py-1.5 text-[11px] font-medium ${
                      postType === t
                        ? "border-white bg-zinc-900 text-white"
                        : "border-zinc-800 bg-black text-zinc-400"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={postCategory}
                  onChange={(e) => setPostCategory(e.target.value)}
                  className="rounded-lg border border-zinc-800 bg-black px-2.5 py-1.5 text-xs text-white"
                >
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <select
                  value={postTier}
                  onChange={(e) => setPostTier(e.target.value)}
                  className="rounded-lg border border-zinc-800 bg-black px-2.5 py-1.5 text-xs text-white"
                >
                  {tiers.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Headline or collab pitch..."
                className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-xs text-white"
              />
              <textarea
                rows={3}
                required
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Share hooks, formats, results, or collaboration details..."
                className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-xs text-white"
              />
              <Button type="submit" className="w-full">
                <Send className="h-3.5 w-3.5" /> Post to Community
              </Button>
            </form>
          </Card>

          <Card className="p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white">Creators to Collaborate With</h2>
              <Users className="h-4 w-4 text-zinc-400" />
            </div>
            {peerCreators.length === 0 ? (
              <p className="text-xs text-zinc-500">No peer creators in this filter yet.</p>
            ) : (
              <div className="space-y-2.5">
                {peerCreators.map((peer) => (
                  <div
                    key={peer.id}
                    className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2.5 text-xs"
                  >
                    <div>
                      <div className="font-semibold text-white">{peer.name}</div>
                      <div className="text-[11px] text-zinc-400">
                        {peer.nicheCategory} · {peer.followerTier}
                      </div>
                    </div>
                    <a
                      href={`/c/${peer.slug}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded border border-zinc-800 bg-black px-2 py-1 text-[11px] text-zinc-300 hover:border-zinc-600"
                    >
                      Collab <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Right: Community Discussion Feed */}
        <div className="space-y-4 lg:col-span-2">
          {posts.length === 0 ? (
            <Card className="p-8 text-center text-xs text-zinc-500">
              No discussions in this room yet. Start the conversation!
            </Card>
          ) : (
            posts.map((post) => (
              <Card key={post.id} className="p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-white">{post.authorName}</span>
                    <Badge variant="primary">{post.category}</Badge>
                    <Badge variant="cyan">{post.followerTier}</Badge>
                    <Badge variant={post.postType === "COLLAB" ? "success" : "default"}>
                      {post.postType}
                    </Badge>
                  </div>
                  <span className="text-[11px] text-zinc-500">
                    {new Date(post.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <h3 className="mt-2.5 text-sm font-semibold text-white">{post.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-zinc-300">{post.body}</p>

                <div className="mt-3 flex items-center gap-4 border-b border-zinc-800 pb-3 text-xs text-zinc-400">
                  <button
                    onClick={() => likePost(post.id)}
                    className="inline-flex items-center gap-1.5 hover:text-white"
                  >
                    <ThumbsUp className="h-3.5 w-3.5" /> {post.likesCount}
                  </button>
                  <span className="inline-flex items-center gap-1.5">
                    <MessageSquare className="h-3.5 w-3.5" /> {post.replies.length} replies
                  </span>
                </div>

                {post.replies.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {post.replies.map((r) => (
                      <div key={r.id} className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-white">{r.authorName}</span>
                          <Badge variant="default">{r.authorTier}</Badge>
                        </div>
                        <p className="mt-1 text-zinc-300">{r.body}</p>
                      </div>
                    ))}
                  </div>
                )}

                <form onSubmit={(e) => sendReply(e, post.id)} className="mt-3 flex gap-2">
                  <input
                    type="text"
                    value={replyInputs[post.id] || ""}
                    onChange={(e) =>
                      setReplyInputs((prev) => ({ ...prev, [post.id]: e.target.value }))
                    }
                    placeholder="Write a reply or collab message..."
                    className="flex-1 rounded-lg border border-zinc-800 bg-black px-3 py-1.5 text-xs text-white"
                  />
                  <Button type="submit" size="sm" variant="secondary">
                    Reply
                  </Button>
                </form>
              </Card>
            ))
          )}
        </div>
      </div>
    </AppShell>
  );
}
