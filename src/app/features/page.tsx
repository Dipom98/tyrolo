import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Bot,
  DollarSign,
  Film,
  FolderKanban,
  Globe,
  LayoutDashboard,
  Send,
  Settings,
  Share2,
  Sparkles,
  Zap,
} from "lucide-react";
import { PublicFooter, PublicHeader } from "@/components/PublicChrome";

const MODULE_DETAILS = [
  {
    icon: LayoutDashboard,
    category: "Core",
    name: "1. Unified Creator Dashboard",
    description:
      "Monitor your entire digital footprint at a glance—total followers, 14-day reach, automation triggers, tracked revenue, and recent cross-platform activity.",
    bullets: ["Live KPI summary cards", "14-day cross-platform views chart", "Real-time system & publishing feed"],
    href: "/dashboard",
  },
  {
    icon: Share2,
    category: "Core",
    name: "2. Social Account Management",
    description:
      "Connect and manage YouTube, Instagram, TikTok, Facebook, X, and LinkedIn with transparent OAuth 2.0 scope visibility.",
    bullets: ["Simulated vs. Official OAuth mode badges", "Per-platform API & permission inspection", "One-click channel sync & disconnect"],
    href: "/accounts",
  },
  {
    icon: Send,
    category: "Core",
    name: "3. Multi-Platform Publishing",
    description:
      "Upload media once, select multiple target platforms, customize titles and captions per channel, and schedule or dispatch immediately.",
    bullets: ["Per-platform caption & title overrides", "BackgroundJob queue for scheduled posts", "Honest Simulated vs. Official API status"],
    href: "/publishing",
  },
  {
    icon: FolderKanban,
    category: "Core",
    name: "4. Content Library",
    description:
      "Central S3-compatible media vault for videos, thumbnails, and audio with folder organization, search, and metadata tracking.",
    bullets: ["Custom color-coded folders", "Instant search & media type filtering", "Reusable assets linked to Publisher & Video Studio"],
    href: "/library",
  },
  {
    icon: BarChart3,
    category: "Growth",
    name: "5. Cross-Platform Analytics",
    description:
      "Compare engagement, views, likes, comments, shares, and follower growth across every connected platform or drill down into a single channel.",
    bullets: ["Unified & per-platform filtering", "14-day interactive reach curves", "Side-by-side platform performance table"],
    href: "/analytics",
  },
  {
    icon: Zap,
    category: "Growth",
    name: "6. Comment-to-DM Automation",
    description:
      "Turn comments into leads and product sales with keyword triggers, spelling-variation matching, automated DMs, and custom links.",
    bullets: ["Keyword + typo/spelling variation matching", "Built-in Comment Trigger Simulator", "Trigger & conversion rate tracking"],
    href: "/automation",
  },
  {
    icon: Globe,
    category: "Growth",
    name: "7. Creator Pages",
    description:
      "Publish a custom monochrome storefront and link-in-bio page at /c/your-slug with live view and click analytics.",
    bullets: ["Social, product, affiliate & promo links", "Live storefront product showcase", "Automatic view & link-click counters"],
    href: "/creator-pages",
  },
  {
    icon: Bot,
    category: "Studios",
    name: "8. AI Assistant",
    description:
      "A conversational creator strategist that reads your live workspace metrics, recent posts, and revenue to give actionable advice.",
    bullets: ["Workspace-aware Demo Mode out of the box", "Persisted multi-turn conversation history", "Bring-your-own OpenAI / Anthropic / Gemini key"],
    href: "/ai-assistant",
  },
  {
    icon: Sparkles,
    category: "Studios",
    name: "9. AI Studio",
    description:
      "Generate video scripts, platform-native captions, thumbnail concepts, image prompts, and viral content ideas in seconds.",
    bullets: ["5 specialized creative tools", "Saved generation history per workspace", "Seamless Demo Mode & Live API switch"],
    href: "/ai-studio",
  },
  {
    icon: Film,
    category: "Studios",
    name: "10. Video Studio",
    description:
      "Repurpose horizontal footage into vertical Shorts/Reels/TikToks with trim controls, burn-in subtitles, and FFmpeg pipeline generation.",
    bullets: ["16:9, 9:16, 1:1 & 4:5 aspect ratios", "Start/End trim & subtitle overlay builder", "Generates exact FFmpeg render commands"],
    href: "/video-studio",
  },
  {
    icon: DollarSign,
    category: "Business",
    name: "11. Monetisation & Sponsorships",
    description:
      "Manage digital downloads, subscriptions, brand sponsorship pipelines, and your unified revenue ledger in one place.",
    bullets: ["Digital product & subscription catalog", "Sponsorship deal stages (Lead → Paid)", "Unified revenue transaction ledger"],
    href: "/monetisation",
  },
  {
    icon: Settings,
    category: "Business",
    name: "12. Brand Deals, Clipping & Community",
    description:
      "Apply to brand sponsorships, accept direct brand invitations, join clipping bounties, and collaborate in follower-tiered creator communities.",
    bullets: ["Free Brand Portal & Creator Discovery", "Clipping Marketplace & automated payouts", "Category & follower-tier Community rooms"],
    href: "/brand-deals",
  },
];

export default function FeaturesPage() {
  return (
    <div className="min-h-screen bg-black text-zinc-100">
      <PublicHeader />

      <section className="border-b border-zinc-900 px-4 py-16 sm:px-6 sm:py-24">
        <div className="mx-auto max-w-4xl text-center">
          <div className="mb-4 inline-flex rounded-full border border-zinc-800 bg-zinc-950 px-3 py-1 text-xs text-zinc-400">
            Platform Architecture
          </div>
          <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-5xl">
            Every tool a modern creator needs, built as one system.
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-zinc-400 sm:text-base">
            Explore all 12 integrated modules inside Tyrolo. Every module shares a single
            PostgreSQL workspace, authentication layer, and media library.
          </p>
          <div className="mt-8 flex justify-center gap-3">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-black hover:bg-zinc-200"
            >
              Try Live Demo <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <section className="px-4 py-16 sm:px-6">
        <div className="mx-auto grid max-w-6xl gap-6 md:grid-cols-2">
          {MODULE_DETAILS.map((m) => {
            const Icon = m.icon;
            return (
              <div
                key={m.name}
                className="flex flex-col justify-between rounded-xl border border-zinc-800 bg-[#0A0A0C] p-6"
              >
                <div>
                  <div className="mb-4 flex items-center justify-between">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-800 bg-black text-white">
                      <Icon className="h-4 w-4" />
                    </div>
                    <span className="rounded-full border border-zinc-800 px-2.5 py-0.5 text-[11px] text-zinc-400">
                      {m.category}
                    </span>
                  </div>
                  <h2 className="text-base font-semibold text-white">{m.name}</h2>
                  <p className="mt-2 text-xs leading-relaxed text-zinc-400">{m.description}</p>
                  <ul className="mt-4 space-y-1.5 text-xs text-zinc-300">
                    {m.bullets.map((b) => (
                      <li key={b}>• {b}</li>
                    ))}
                  </ul>
                </div>
                <div className="mt-5 border-t border-zinc-900 pt-4">
                  <Link
                    href={m.href}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-white hover:underline"
                  >
                    Open module <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
