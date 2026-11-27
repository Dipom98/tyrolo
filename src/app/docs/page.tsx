import Link from "next/link";
import { ArrowRight, BookOpen, Code2, KeyRound, Server } from "lucide-react";
import { PublicFooter, PublicHeader } from "@/components/PublicChrome";

const SECTIONS = [
  {
    icon: BookOpen,
    title: "1. Quickstart & Demo Workspace",
    body: "Sign in at /login using the pre-seeded demo account (alex@tyrolo.io) or register a new creator workspace. All 12 modules share one PostgreSQL workspace.",
    code: "Demo Login: alex@tyrolo.io / TyroloDemo2026!",
  },
  {
    icon: KeyRound,
    title: "2. Connecting OAuth 2.0 & AI Keys",
    body: "Navigate to Settings → API & Integration Configuration to store OpenAI, Anthropic, Gemini, YouTube, Meta, TikTok, X, or Stripe credentials server-side. Until keys are saved, Tyrolo runs in transparent Demo / Simulated mode.",
    code: "OPENAI_API_KEY, ANTHROPIC_API_KEY, GEMINI_API_KEY",
  },
  {
    icon: Server,
    title: "3. S3-Compatible Media & Job Queues",
    body: "Content Library writes to local disk by default and switches to S3/R2 when S3_BUCKET and credentials are configured. Scheduled posts and Video Studio jobs are persisted in BackgroundJob with Redis/BullMQ readiness.",
    code: "STORAGE_DRIVER=s3 | local  |  REDIS_URL=redis://...",
  },
  {
    icon: Code2,
    title: "4. Public Creator Pages & Health Check",
    body: "Every workspace publishes a public storefront at /c/[slug] with view and link-click tracking. Monitor database connectivity anytime via GET /api/health.",
    code: "GET /api/health -> { ok: true, database: 'connected' }",
  },
];

export default function DocsPage() {
  return (
    <div className="min-h-screen bg-black text-zinc-100">
      <PublicHeader />

      <section className="border-b border-zinc-900 px-4 py-16 sm:px-6 sm:py-24">
        <div className="mx-auto max-w-4xl">
          <div className="mb-4 inline-flex rounded-full border border-zinc-800 bg-zinc-950 px-3 py-1 text-xs text-zinc-400">
            Documentation
          </div>
          <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-5xl">
            Tyrolo Docs & Architecture Guide
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-zinc-400 sm:text-base">
            Everything you need to configure your creator workspace, connect official APIs, and
            operate Tyrolo in production.
          </p>
        </div>
      </section>

      <section className="px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-4xl space-y-6">
          {SECTIONS.map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.title} className="rounded-xl border border-zinc-800 bg-[#0A0A0C] p-6">
                <div className="flex items-center gap-2.5 text-sm font-semibold text-white">
                  <Icon className="h-4 w-4 text-zinc-300" />
                  <span>{s.title}</span>
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-zinc-400">{s.body}</p>
                <div className="mt-4 rounded-lg border border-zinc-800 bg-black px-3.5 py-2.5 font-mono text-[11px] text-zinc-300">
                  {s.code}
                </div>
              </div>
            );
          })}

          <div className="pt-4">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-black hover:bg-zinc-200"
            >
              Open Creator Dashboard <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
