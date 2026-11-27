import { PublicFooter, PublicHeader } from "@/components/PublicChrome";

const RELEASES = [
  {
    version: "v1.3",
    date: "November 2026",
    title: "Expanded Public Site, Docs, Changelog & Legal Pages",
    items: [
      "Added dedicated /features, /integrations, /pricing, /about, /docs, /changelog, /contact, /privacy, and /terms pages.",
      "Updated shared monochrome navigation header and footer across all public routes.",
    ],
  },
  {
    version: "v1.2",
    date: "November 2026",
    title: "Monochrome Black & White Redesign + Instant Navigation",
    items: [
      "Redesigned the entire workspace and public storefront in a crisp black-and-white palette.",
      "Moved all 12 authenticated modules under a persistent App Router layout to eliminate loading flashes between clicks.",
      "Launched the static public homepage at / with deep-dive workflow pillars and FAQ.",
    ],
  },
  {
    version: "v1.1",
    date: "November 2026",
    title: "PostgreSQL + Supabase Transaction Pooler Support",
    items: [
      "Migrated Prisma schema to PostgreSQL with automatic pgbouncer=true detection for serverless deployments.",
      "Added GET /api/health endpoint for database connectivity verification.",
    ],
  },
  {
    version: "v1.0",
    date: "November 2026",
    title: "Tyrolo Creator OS Initial Release",
    items: [
      "Shipped all 12 integrated modules: Dashboard, Social Accounts, Publishing, Content Library, Analytics, Automation, Creator Pages, AI Assistant, AI Studio, Video Studio, Monetisation, and Settings.",
    ],
  },
];

export default function ChangelogPage() {
  return (
    <div className="min-h-screen bg-black text-zinc-100">
      <PublicHeader />

      <section className="border-b border-zinc-900 px-4 py-16 sm:px-6 sm:py-24">
        <div className="mx-auto max-w-3xl">
          <div className="mb-4 inline-flex rounded-full border border-zinc-800 bg-zinc-950 px-3 py-1 text-xs text-zinc-400">
            Changelog
          </div>
          <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-5xl">
            Product Updates
          </h1>
          <p className="mt-4 text-sm text-zinc-400 sm:text-base">
            Latest releases, performance improvements, and platform capabilities.
          </p>
        </div>
      </section>

      <section className="px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-3xl space-y-6">
          {RELEASES.map((r) => (
            <div key={r.version} className="rounded-xl border border-zinc-800 bg-[#0A0A0C] p-6">
              <div className="flex items-center justify-between text-xs text-zinc-500">
                <span className="rounded-full border border-zinc-700 bg-zinc-900 px-2.5 py-0.5 font-semibold text-white">
                  {r.version}
                </span>
                <span>{r.date}</span>
              </div>
              <h2 className="mt-3 text-base font-semibold text-white">{r.title}</h2>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-zinc-400">
                {r.items.map((it) => (
                  <li key={it}>• {it}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
