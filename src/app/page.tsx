import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Bot,
  Check,
  DollarSign,
  Film,
  FolderKanban,
  Globe,
  LayoutDashboard,
  Lock,
  Send,
  Settings,
  Share2,
  Sparkles,
  Zap,
} from "lucide-react";
import { PublicFooter, PublicHeader } from "@/components/PublicChrome";

const MODULES = [
  {
    icon: LayoutDashboard,
    name: "Unified Dashboard",
    summary: "Real-time command center for audience reach, scheduled posts, automation triggers, and revenue.",
  },
  {
    icon: Share2,
    name: "Social Account Management",
    summary: "Connect YouTube, Instagram, TikTok, X, Facebook, and LinkedIn with OAuth 2.0 scope tracking.",
  },
  {
    icon: Send,
    name: "Multi-Platform Publishing",
    summary: "Upload once, tailor titles, captions, and tags per channel, schedule queues, and monitor delivery.",
  },
  {
    icon: FolderKanban,
    name: "Content Library",
    summary: "Central S3-compatible media vault with folders, search, metadata, and reusable creative assets.",
  },
  {
    icon: BarChart3,
    name: "Cross-Platform Analytics",
    summary: "Unified and per-platform views, likes, comments, shares, engagement rate, and follower growth.",
  },
  {
    icon: Zap,
    name: "Comment-to-DM Automation",
    summary: "Keyword & spelling-variation detection that automatically delivers DMs, replies, and checkout links.",
  },
  {
    icon: Globe,
    name: "Creator Pages",
    summary: "Custom public bio storefronts with social links, digital products, affiliate gear, and click tracking.",
  },
  {
    icon: Bot,
    name: "AI Assistant",
    summary: "Data-aware strategist that reads your live workspace metrics to recommend growth and monetisation moves.",
  },
  {
    icon: Sparkles,
    name: "AI Studio",
    summary: "Generate hooks, full video scripts, platform-native captions, thumbnail concepts, and content ideas.",
  },
  {
    icon: Film,
    name: "Video Studio",
    summary: "Trim clips, resize for 9:16 / 16:9 / 1:1 / 4:5, attach subtitles, and queue FFmpeg render pipelines.",
  },
  {
    icon: DollarSign,
    name: "Monetisation & Sponsorships",
    summary: "Sell digital downloads and subscriptions, manage brand sponsorship deals, and track your revenue ledger.",
  },
  {
    icon: Settings,
    name: "Workspace & API Settings",
    summary: "Team roles, Stripe-ready plans, and server-side API key management for AI, OAuth, and S3.",
  },
];

const DEEP_DIVES = [
  {
    tag: "01 / Publishing & Library",
    title: "Upload once. Customise for every feed.",
    description:
      "Store raw footage, reels, and thumbnails in your Content Library, then dispatch a single post across YouTube, Instagram, TikTok, X, and LinkedIn with channel-specific titles, captions, and scheduled queues.",
    points: [
      "Per-platform caption & title overrides",
      "Folder organization, tags & instant search",
      "Transparent Simulated vs. Official API status",
    ],
    href: "/publishing",
    cta: "Open Publisher",
  },
  {
    tag: "02 / Automation & Storefront",
    title: "Turn comments into automated DM funnels.",
    description:
      "Detect keywords—and common typos or spelling variations—in comments to automatically send custom DMs and links straight to your public Creator Page or digital product checkout.",
    points: [
      "Keyword + spelling-variation matching",
      "Built-in interactive Comment Trigger Simulator",
      "Live click & view tracking on /c/your-slug",
    ],
    href: "/automation",
    cta: "Explore Automation",
  },
  {
    tag: "03 / AI & Video Studios",
    title: "Script, resize, and subtitle in one workspace.",
    description:
      "Use AI Assistant to query your live workspace metrics, draft hooks and scripts in AI Studio, and prepare 9:16 vertical cuts with burn-in subtitles and FFmpeg commands in Video Studio.",
    points: [
      "Data-aware AI Assistant in Demo or BYOK mode",
      "5 AI Studio tools (Scripts, Captions, Thumbnails, Images, Ideas)",
      "16:9, 9:16, 1:1 & 4:5 FFmpeg pipeline builder",
    ],
    href: "/video-studio",
    cta: "Open Video Studio",
  },
  {
    tag: "04 / Monetisation",
    title: "Track products, subscriptions, and sponsorships.",
    description:
      "Manage digital downloads, recurring memberships, and brand sponsorship deals from Lead to Paid—all tied into a unified revenue ledger.",
    points: [
      "Digital product & subscription catalog",
      "Sponsorship CRM (Lead → Negotiating → Paid)",
      "Stripe-ready workspace billing & revenue ledger",
    ],
    href: "/monetisation",
    cta: "View Monetisation",
  },
];

const FAQS = [
  {
    q: "Do I need API keys to try Tyrolo?",
    a: "No. Tyrolo works out of the box with a seeded demo workspace (alex@tyrolo.io), Demo Mode AI responses, and clearly labeled simulated social publishing. When you are ready for live production, add your OpenAI/Anthropic/Gemini and OAuth 2.0 keys in Settings.",
  },
  {
    q: "Does Tyrolo ever fake external social publishing?",
    a: "Never. Every post target and automation rule explicitly tracks whether it ran in SIMULATED mode or OFFICIAL_API mode, so you always know what was simulated locally versus dispatched to a live platform.",
  },
  {
    q: "Where are my API keys and media stored?",
    a: "All API keys and OAuth tokens are stored strictly server-side in PostgreSQL and never exposed to frontend client bundles. Media uses an S3-compatible storage interface with local disk fallback.",
  },
  {
    q: "Can I invite editors or analysts to my workspace?",
    a: "Yes. Under Settings → Team Management, you can invite collaborators with OWNER, ADMIN, EDITOR, or ANALYST roles.",
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-black text-zinc-100">
      <PublicHeader />

      {/* Hero */}
      <section className="border-b border-zinc-900 px-4 pb-20 pt-20 sm:px-6 sm:pt-28">
        <div className="mx-auto max-w-4xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-950 px-3.5 py-1 text-xs text-zinc-400">
            <span className="h-1.5 w-1.5 rounded-full bg-white" />
            All-in-One Creator Operating System
          </div>

          <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-6xl">
            Create once.
            <br />
            Grow everywhere.
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-zinc-400 sm:text-lg">
            Tyrolo replaces six disconnected creator tools with one monochrome, high-speed
            operating system. Publish across platforms, automate Comment-to-DM funnels, edit
            vertical video, and run your digital storefront from a single workspace.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-black transition hover:bg-zinc-200"
            >
              Try Live Demo <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/features"
              className="inline-flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-950 px-5 py-2.5 text-sm font-medium text-zinc-200 transition hover:border-zinc-600 hover:bg-zinc-900"
            >
              Explore All 12 Modules
            </Link>
            <Link
              href="/c/alex-rivera"
              className="inline-flex items-center gap-2 rounded-lg border border-zinc-800 bg-black px-5 py-2.5 text-sm font-medium text-zinc-400 transition hover:border-zinc-600 hover:text-white"
            >
              Public Storefront
            </Link>
          </div>

          {/* Monochrome Preview Strip */}
          <div className="mt-14 rounded-2xl border border-zinc-800 bg-[#070709] p-6 text-left">
            <div className="mb-5 flex items-center justify-between border-b border-zinc-800/80 pb-4">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                <span className="ml-2 text-xs text-zinc-500">tyrolo.vercel.app/dashboard</span>
              </div>
              <span className="rounded-full border border-zinc-800 px-2.5 py-0.5 text-[11px] text-zinc-400">
                12 Integrated Modules
              </span>
            </div>
            <div className="grid gap-4 sm:grid-cols-4">
              {[
                { label: "Total Audience", value: "526,600", sub: "5 connected channels" },
                { label: "14-Day Reach", value: "1,055,600", sub: "Cross-platform views" },
                { label: "DM Automations", value: "531", sub: "Keyword triggers" },
                { label: "Tracked Revenue", value: "$7,752", sub: "Products & sponsors" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl border border-zinc-800/80 bg-black p-4"
                >
                  <div className="text-xs text-zinc-500">{stat.label}</div>
                  <div className="mt-1.5 text-2xl font-semibold tabular-nums text-white">
                    {stat.value}
                  </div>
                  <div className="mt-1 text-[11px] text-zinc-500">{stat.sub}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Supported Platforms */}
      <section className="border-b border-zinc-900 py-10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-10 gap-y-4 px-4 text-xs font-medium uppercase tracking-widest text-zinc-500">
          <span>YouTube</span>
          <span>Instagram</span>
          <span>TikTok</span>
          <span>X (Twitter)</span>
          <span>Facebook</span>
          <span>LinkedIn</span>
        </div>
      </section>

      {/* Deep-Dive Workflows */}
      <section className="border-b border-zinc-900 px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 max-w-2xl">
            <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              Built for the complete creator lifecycle.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-zinc-400">
              From raw footage and AI scripting to multi-platform scheduling, automated DMs, and
              digital product sales—every step connects natively.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {DEEP_DIVES.map((item) => (
              <div
                key={item.tag}
                className="flex flex-col justify-between rounded-xl border border-zinc-800 bg-[#0A0A0C] p-6"
              >
                <div>
                  <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                    {item.tag}
                  </div>
                  <h3 className="mt-2 text-lg font-semibold text-white">{item.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                    {item.description}
                  </p>
                  <ul className="mt-4 space-y-2 text-xs text-zinc-300">
                    {item.points.map((pt) => (
                      <li key={pt} className="flex items-center gap-2">
                        <Check className="h-3.5 w-3.5 shrink-0 text-white" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="mt-6 border-t border-zinc-900 pt-4">
                  <Link
                    href={item.href}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-white hover:underline"
                  >
                    {item.cta} <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 12 Modules */}
      <section id="modules" className="border-b border-zinc-900 px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Twelve modules. One database. Zero tab-switching.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                Every module in Tyrolo shares the same creator workspace, media library, and
                analytics layer.
              </p>
            </div>
            <Link
              href="/features"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-white hover:underline"
            >
              See full module specs <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {MODULES.map((m) => {
              const Icon = m.icon;
              return (
                <div
                  key={m.name}
                  className="rounded-xl border border-zinc-800/90 bg-[#0A0A0C] p-5 transition hover:border-zinc-600"
                >
                  <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-800 bg-black text-white">
                    <Icon className="h-4 w-4" />
                  </div>
                  <h3 className="text-sm font-semibold text-white">{m.name}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">{m.summary}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Workflow Comparison */}
      <section id="workflow" className="border-b border-zinc-900 px-4 py-20 sm:px-6">
        <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-zinc-800 bg-[#070709] p-7">
            <div className="text-xs font-medium uppercase tracking-wider text-zinc-500">
              Without Tyrolo
            </div>
            <h3 className="mt-2 text-lg font-semibold text-white">
              6+ fragmented subscriptions
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-zinc-400">
              <li>• Cloud drive for raw footage + manual re-uploads per app</li>
              <li>• Separate scheduler, separate DM bot, separate link-in-bio</li>
              <li>• Spreadsheets for brand sponsorships and affiliate payouts</li>
              <li>• Disconnected analytics with no attribution to product sales</li>
            </ul>
          </div>

          <div className="rounded-xl border border-zinc-700 bg-zinc-950 p-7">
            <div className="text-xs font-medium uppercase tracking-wider text-white">
              With Tyrolo OS
            </div>
            <h3 className="mt-2 text-lg font-semibold text-white">
              One cohesive creator pipeline
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-zinc-300">
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-white" /> Upload once to S3-compatible Content Library
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-white" /> Resize 9:16 & generate scripts in AI / Video Studio
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-white" /> Publish everywhere with per-platform captions
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-white" /> Convert comments into DMs & digital product sales
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Architecture & Security */}
      <section className="border-b border-zinc-900 px-4 py-16 sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 rounded-xl border border-zinc-800 bg-[#0A0A0C] p-7 sm:flex-row sm:items-center">
          <div className="max-w-xl">
            <div className="flex items-center gap-2 text-xs font-medium text-white">
              <Lock className="h-3.5 w-3.5" /> Production-Grade Architecture
            </div>
            <h3 className="mt-2 text-lg font-semibold text-white">
              PostgreSQL persistence, S3 storage, and server-side secret isolation.
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
              Built on Next.js App Router, Prisma ORM, HTTP-only JWT sessions, and modular
              adapters for OAuth 2.0, Redis queues, FFmpeg, and Stripe.
            </p>
          </div>
          <Link
            href="/integrations"
            className="shrink-0 rounded-lg border border-zinc-700 bg-black px-4 py-2 text-xs font-medium text-white hover:border-white"
          >
            View Integrations
          </Link>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-b border-zinc-900 px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-4xl">
          <h2 className="mb-8 text-center text-2xl font-semibold tracking-tight text-white">
            Frequently Asked Questions
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {FAQS.map((item) => (
              <div key={item.q} className="rounded-xl border border-zinc-800 bg-[#0A0A0C] p-5">
                <h3 className="text-sm font-semibold text-white">{item.q}</h3>
                <p className="mt-2 text-xs leading-relaxed text-zinc-400">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight text-white">
            Ready to run your creator business in one OS?
          </h2>
          <p className="mt-3 text-sm text-zinc-400">
            Launch the pre-seeded demo workspace in one click or create your own studio.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-black hover:bg-zinc-200"
            >
              Try Live Demo <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/pricing"
              className="inline-flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-950 px-5 py-2.5 text-sm font-medium text-white hover:border-zinc-600"
            >
              Compare Plans
            </Link>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
