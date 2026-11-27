"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { ExternalLink, ShoppingBag } from "lucide-react";
import { Badge, Card } from "@/components/ui/primitives";

interface PublicPageData {
  slug: string;
  displayName: string;
  headline: string;
  bio: string;
  viewsCount: number;
  links: { id: string; title: string; url: string; category: string; badge: string | null }[];
  products: { id: string; title: string; description: string; priceCents: number; productType: string }[];
  socialAccounts: { platform: string; handle: string; followersCount: number }[];
}

export default function PublicCreatorProfile() {
  const params = useParams<{ slug: string }>();
  const [page, setPage] = useState<PublicPageData | null>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    fetch(`/api/public/creator/${params.slug}`)
      .then((r) => {
        if (!r.ok) {
          setNotFound(true);
          return null;
        }
        return r.json();
      })
      .then((d) => {
        if (d?.page) setPage(d.page);
      });
  }, [params.slug]);

  async function trackClick(linkId: string) {
    await fetch(`/api/public/creator/${params.slug}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ linkId }),
    });
  }

  if (notFound) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B1020] text-[#94A3B8]">
        Creator page not found.
      </div>
    );
  }

  if (!page) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B1020] text-[#94A3B8]">
        Loading creator storefront…
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B1020] px-4 py-12 text-[#F8FAFC]">
      <div className="mx-auto max-w-xl space-y-6">
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-[#7657FF] to-[#20C7D9] text-3xl font-bold text-white shadow-[0_0_40px_rgba(118,87,255,0.45)]">
            {page.displayName.slice(0, 1).toUpperCase()}
          </div>
          <h1 className="text-2xl font-bold">{page.displayName}</h1>
          <p className="mt-1 text-sm text-[#20C7D9]">{page.headline}</p>
          <p className="mt-2 text-sm text-[#94A3B8]">{page.bio}</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {page.socialAccounts.map((s) => (
              <Badge key={`${s.platform}-${s.handle}`} variant="default">
                {s.platform}: {s.handle}
              </Badge>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {page.links.map((link) => (
            <a
              key={link.id}
              href={link.url}
              target={link.url.startsWith("http") ? "_blank" : undefined}
              rel="noreferrer"
              onClick={() => trackClick(link.id)}
              className="flex items-center justify-between rounded-xl border border-[#273449] bg-[#172238] px-5 py-4 transition hover:border-[#7657FF]"
            >
              <div>
                <div className="font-medium text-[#F8FAFC]">{link.title}</div>
                <div className="text-xs text-[#94A3B8]">{link.category}</div>
              </div>
              <div className="flex items-center gap-2">
                {link.badge && <Badge variant="cyan">{link.badge}</Badge>}
                <ExternalLink className="h-4 w-4 text-[#94A3B8]" />
              </div>
            </a>
          ))}
        </div>

        {page.products.length > 0 && (
          <div className="space-y-3 pt-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
              <ShoppingBag className="h-3.5 w-3.5 text-[#20C7D9]" /> Digital Storefront
            </div>
            {page.products.map((prod) => (
              <Card key={prod.id} className="p-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="font-semibold text-[#F8FAFC]">{prod.title}</div>
                    <p className="mt-1 text-xs text-[#94A3B8]">{prod.description}</p>
                  </div>
                  <Badge variant="primary">${(prod.priceCents / 100).toFixed(2)}</Badge>
                </div>
              </Card>
            ))}
          </div>
        )}

        <div className="pt-6 text-center text-xs text-[#94A3B8]/60">
          Powered by Tyrolo · Create once. Grow everywhere.
        </div>
      </div>
    </div>
  );
}
