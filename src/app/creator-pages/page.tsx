"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ExternalLink, Plus, Trash2, Save } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Badge, Button, Card } from "@/components/ui/primitives";

interface PageLink {
  id: string;
  title: string;
  url: string;
  category: string;
  badge: string | null;
  clicksCount: number;
}

interface CreatorPageData {
  id: string;
  slug: string;
  displayName: string;
  headline: string;
  bio: string;
  accentColor: string;
  isPublished: boolean;
  viewsCount: number;
  links: PageLink[];
}

export default function CreatorPagesBuilder() {
  const [page, setPage] = useState<CreatorPageData | null>(null);
  const [displayName, setDisplayName] = useState("");
  const [headline, setHeadline] = useState("");
  const [bio, setBio] = useState("");
  const [linkTitle, setLinkTitle] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [linkCategory, setLinkCategory] = useState("PRODUCT");
  const [savedNotice, setSavedNotice] = useState(false);

  async function load() {
    const res = await fetch("/api/creator-page");
    if (res.ok) {
      const d = await res.json();
      setPage(d.page);
      setDisplayName(d.page.displayName);
      setHeadline(d.page.headline);
      setBio(d.page.bio);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/creator-page", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ displayName, headline, bio }),
    });
    if (res.ok) {
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2500);
      await load();
    }
  }

  async function addLink(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/creator-page", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: linkTitle, url: linkUrl, category: linkCategory }),
    });
    setLinkTitle("");
    setLinkUrl("");
    await load();
  }

  async function deleteLink(linkId: string) {
    await fetch(`/api/creator-page?linkId=${linkId}`, { method: "DELETE" });
    await load();
  }

  return (
    <AppShell
      title="Creator Pages"
      subtitle="Custom public storefront, bio links, digital products, and affiliate promotions."
      actions={
        page && (
          <Link href={`/c/${page.slug}`} target="_blank">
            <Button size="sm" variant="secondary">
              <ExternalLink className="h-3.5 w-3.5 text-[#20C7D9]" /> View Public Page (/c/{page.slug})
            </Button>
          </Link>
        )
      }
    >
      {!page ? (
        <Card className="h-48 animate-pulse bg-[#172238]/50" />
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-6">
            <Card className="p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-[#F8FAFC]">Profile & Storefront Header</h2>
                <Badge variant="cyan">{page.viewsCount.toLocaleString()} views</Badge>
              </div>
              <form onSubmit={saveProfile} className="space-y-3">
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Display Name"
                  className="w-full rounded-lg border border-[#273449] bg-[#0B1020] px-3 py-2 text-sm text-[#F8FAFC]"
                />
                <input
                  type="text"
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  placeholder="Headline"
                  className="w-full rounded-lg border border-[#273449] bg-[#0B1020] px-3 py-2 text-sm text-[#F8FAFC]"
                />
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Bio"
                  className="w-full rounded-lg border border-[#273449] bg-[#0B1020] px-3 py-2 text-sm text-[#F8FAFC]"
                />
                <div className="flex items-center gap-3">
                  <Button type="submit" size="sm">
                    <Save className="h-3.5 w-3.5" /> Save Changes
                  </Button>
                  {savedNotice && <span className="text-xs text-emerald-400">Saved!</span>}
                </div>
              </form>
            </Card>

            <Card className="p-5">
              <h2 className="mb-3 text-sm font-semibold text-[#F8FAFC]">Add Link / Promotion</h2>
              <form onSubmit={addLink} className="space-y-3">
                <input
                  type="text"
                  required
                  value={linkTitle}
                  onChange={(e) => setLinkTitle(e.target.value)}
                  placeholder="Link title"
                  className="w-full rounded-lg border border-[#273449] bg-[#0B1020] px-3 py-2 text-xs text-[#F8FAFC]"
                />
                <input
                  type="text"
                  required
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  placeholder="https://…"
                  className="w-full rounded-lg border border-[#273449] bg-[#0B1020] px-3 py-2 text-xs text-[#F8FAFC]"
                />
                <select
                  value={linkCategory}
                  onChange={(e) => setLinkCategory(e.target.value)}
                  className="w-full rounded-lg border border-[#273449] bg-[#0B1020] px-3 py-2 text-xs text-[#F8FAFC]"
                >
                  <option value="PRODUCT">Digital Product</option>
                  <option value="AFFILIATE">Affiliate Link</option>
                  <option value="PROMO">Promotion</option>
                  <option value="SOCIAL">Social Link</option>
                </select>
                <Button type="submit" size="sm">
                  <Plus className="h-3.5 w-3.5" /> Add to Page
                </Button>
              </form>
            </Card>
          </div>

          <Card className="p-5">
            <h2 className="mb-4 text-sm font-semibold text-[#F8FAFC]">Active Storefront Links</h2>
            <div className="space-y-2.5">
              {page.links.map((link) => (
                <div
                  key={link.id}
                  className="flex items-center justify-between rounded-lg border border-[#273449] bg-[#111A2E] px-3.5 py-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-medium text-[#F8FAFC]">
                        {link.title}
                      </span>
                      <Badge variant="primary">{link.category}</Badge>
                    </div>
                    <div className="mt-0.5 truncate text-xs text-[#94A3B8]">
                      {link.url} · {link.clicksCount} clicks
                    </div>
                  </div>
                  <button
                    onClick={() => deleteLink(link.id)}
                    className="ml-3 text-[#94A3B8] hover:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}
    </AppShell>
  );
}
