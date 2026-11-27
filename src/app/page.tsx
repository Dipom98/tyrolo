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
  Send,
  Settings,
  Share2,
  Sparkles,
  Zap,
} from "lucide-react";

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

const PLANS = [
  {
    name: "Starter",
    price: "$0",
    period: "/month",
    desc: "For solo creators centralising their workflow.",
    features: [
      "2 connected social accounts",
      "Content Library & multi-platform drafts",
      "Public Creator Page (/c/your-name)",
      "AI Assistant & AI Studio (Demo Mode)",
    ],
    cta: "Start Free",
  },
  {
    name: "Pro",
    price: "$29",
    period: "/month",
    desc: "For growing creators automating reach and sales.",
    highlighted: true,
    features: [
      "10 connected social accounts",
      "Unlimited scheduled posts & queues",
      "Comment-to-DM keyword automations",
      "Video Studio FFmpeg resize & subtitles",
      "Digital product storefront & sponsor CRM",
    ],
    cta: "Launch Pro Workspace",
  },
  {
    name: "Studio",
    price: "$79",
    period: "/month",
    desc: "For creator teams, editors, and media brands.",
    features: [
      "Unlimited social channels & team seats",
      "Bring-your-own OpenAI / Anthropic / Gemini keys",
      "Official OAuth 2.0 & webhook integrations",
      "Priority background job queues",
    ],
    cta: "Start Studio",
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-black text-zinc-100">
      {/* Navbar */}
      <header className="sticky top-0 z-40 border-b border-zinc-800/80 bg-black/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-white text-xs font-bold text-black">
              T
            </div>
            <span className="text-sm font-semibold tracking-tight text-white">Tyrolo</span>
          </Link>

          <nav className="hidden items-center gap-7 text-xs font-medium text-zinc-400 md:flex">
            <a href="#modules" className="transition hover:text-white">
              Modules
            </a>
            <a href="#workflow" className="transition hover:text-white">
              Workflow
            </a>
            <a href="#pricing" className="transition hover:text-white">
              Pricing
            </a>
            <Link href="/c/alex-rivera" className="transition hover:text-white">
              Example Storefront
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/login"
              className="rounded-lg px-3 py-1.5 text-xs font-medium text-zinc-300 transition hover:text-white"
            >
              Sign In
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-1.5 text-xs font-semibold text-black transition hover:bg-zinc-200"
            >
              Open App <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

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
              href="/c/alex-rivera"
              className="inline-flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-950 px-5 py-2.5 text-sm font-medium text-zinc-200 transition hover:border-zinc-600 hover:bg-zinc-900"
            >
              View Public Creator Page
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

      {/* 12 Modules */}
      <section id="modules" className="border-b border-zinc-900 px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 max-w-2xl">
            <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              Twelve modules. One database. Zero tab-switching.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-zinc-400">
              Every module in Tyrolo shares the same creator workspace, media library, and
              analytics layer—so a video you trim in Video Studio flows straight into Publishing,
              Comment-to-DM Automation, and Revenue Tracking.
            </p>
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

      {/* Pricing */}
      <section id="pricing" className="border-b border-zinc-900 px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 text-center">
            <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              Simple, transparent pricing
            </h2>
            <p className="mt-2 text-sm text-zinc-400">
              Start free in seconds. Upgrade when your creator business scales.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {PLANS.map((plan) => (
              <div
                key={plan.name}
                className={`flex flex-col justify-between rounded-xl border p-6 ${
                  plan.highlighted
                    ? "border-white bg-zinc-950"
                    : "border-zinc-800 bg-[#0A0A0C]"
                }`}
              >
                <div>
                  <div className="text-sm font-semibold text-white">{plan.name}</div>
                  <div className="mt-3 flex items-baseline gap-1">
                    <span className="text-3xl font-semibold text-white">{plan.price}</span>
                    <span className="text-xs text-zinc-500">{plan.period}</span>
                  </div>
                  <p className="mt-2 text-xs text-zinc-400">{plan.desc}</p>
                  <ul className="mt-6 space-y-2.5 text-xs text-zinc-300">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-center gap-2">
                        <Check className="h-3.5 w-3.5 shrink-0 text-white" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href="/login"
                  className={`mt-8 block w-full rounded-lg py-2.5 text-center text-xs font-semibold transition ${
                    plan.highlighted
                      ? "bg-white text-black hover:bg-zinc-200"
                      : "border border-zinc-800 bg-black text-white hover:border-zinc-600"
                  }`}
                >
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-4 py-10 sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-xs text-zinc-500 sm:flex-row">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-white">Tyrolo</span>
            <span>· Create once. Grow everywhere.</span>
          </div>
          <div className="flex items-center gap-6">
            <Link href="/login" className="hover:text-white">
              Sign In
            </Link>
            <Link href="/dashboard" className="hover:text-white">
              Dashboard
            </Link>
            <Link href="/c/alex-rivera" className="hover:text-white">
              Demo Storefront
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
