import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { PublicFooter, PublicHeader } from "@/components/PublicChrome";

const SOCIAL_PLATFORMS = [
  {
    name: "YouTube",
    api: "YouTube Data API v3 & Analytics API",
    scopes: "youtube.upload, youtube.readonly, yt-analytics.readonly",
    capabilities: "Long-form & Shorts publishing, channel analytics, follower sync.",
  },
  {
    name: "Instagram",
    api: "Instagram Graph API (Meta Business)",
    scopes: "instagram_basic, instagram_content_publish, instagram_manage_comments",
    capabilities: "Reels & feed publishing, Comment-to-DM keyword automation, insights.",
  },
  {
    name: "TikTok",
    api: "TikTok Content Posting API v2",
    scopes: "user.info.basic, video.publish, video.list",
    capabilities: "Short-form vertical video publishing, reach & engagement tracking.",
  },
  {
    name: "X (Twitter)",
    api: "X API v2 (OAuth 2.0 PKCE)",
    scopes: "tweet.read, tweet.write, users.read, offline.access",
    capabilities: "280-char posts, media attachments, thread scheduling.",
  },
  {
    name: "Facebook",
    api: "Meta Graph API for Pages",
    scopes: "pages_show_list, pages_read_engagement, pages_manage_posts",
    capabilities: "Page posts, Reels, and automated Messenger comment replies.",
  },
  {
    name: "LinkedIn",
    api: "LinkedIn Community Management & Share API",
    scopes: "w_member_social, r_liteprofile",
    capabilities: "Creator posts, video updates, and B2B audience growth.",
  },
];

const INFRA_INTEGRATIONS = [
  {
    name: "OpenAI / Anthropic / Gemini",
    role: "AI Assistant & AI Studio",
    detail: "Runs in workspace-aware Demo Mode by default; switch to Live Mode by adding server-side API keys in Settings.",
  },
  {
    name: "S3-Compatible Storage",
    role: "Content Library",
    detail: "Supports AWS S3, Cloudflare R2, or MinIO with automatic local disk fallback for zero-config development.",
  },
  {
    name: "PostgreSQL + Prisma",
    role: "Core Persistence",
    detail: "Relational data model across all 12 modules, with PgBouncer transaction pooling support.",
  },
  {
    name: "FFmpeg + Job Queues",
    role: "Video Studio & Scheduling",
    detail: "Builds exact FFmpeg trim/resize/subtitle pipelines and dispatches async jobs through a Redis-ready queue.",
  },
  {
    name: "Stripe Billing",
    role: "Monetisation & Plans",
    detail: "Stripe-ready subscription architecture for workspace tiers (Starter, Pro, Studio) and digital storefronts.",
  },
];

export default function IntegrationsPage() {
  return (
    <div className="min-h-screen bg-black text-zinc-100">
      <PublicHeader />

      <section className="border-b border-zinc-900 px-4 py-16 sm:px-6 sm:py-24">
        <div className="mx-auto max-w-4xl text-center">
          <div className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-950 px-3 py-1 text-xs text-zinc-400">
            <ShieldCheck className="h-3.5 w-3.5 text-white" /> Official APIs & Honest Simulation
          </div>
          <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-5xl">
            Built for real APIs, never fake promises.
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-zinc-400 sm:text-base">
            Tyrolo clearly separates simulated workflows from confirmed external OAuth 2.0
            deliveries, and keeps all API secrets strictly on the server.
          </p>
        </div>
      </section>

      <section className="border-b border-zinc-900 px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <h2 className="mb-8 text-xl font-semibold text-white">Social Platform Adapters</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {SOCIAL_PLATFORMS.map((p) => (
              <div key={p.name} className="rounded-xl border border-zinc-800 bg-[#0A0A0C] p-5">
                <div className="text-sm font-semibold text-white">{p.name}</div>
                <div className="mt-1 text-xs text-zinc-400">{p.api}</div>
                <p className="mt-3 text-xs leading-relaxed text-zinc-300">{p.capabilities}</p>
                <div className="mt-4 rounded-md border border-zinc-800 bg-black p-2 text-[11px] text-zinc-500">
                  Scopes: {p.scopes}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <h2 className="mb-8 text-xl font-semibold text-white">AI, Storage & Infrastructure</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {INFRA_INTEGRATIONS.map((item) => (
              <div key={item.name} className="rounded-xl border border-zinc-800 bg-[#0A0A0C] p-5">
                <div className="text-[11px] uppercase tracking-wider text-zinc-500">{item.role}</div>
                <div className="mt-1 text-sm font-semibold text-white">{item.name}</div>
                <p className="mt-2 text-xs leading-relaxed text-zinc-400">{item.detail}</p>
              </div>
            ))}
          </div>

          <div className="mt-12 text-center">
            <Link
              href="/settings"
              className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-black hover:bg-zinc-200"
            >
              Configure Integrations in Settings <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
