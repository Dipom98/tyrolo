import { PublicFooter, PublicHeader } from "@/components/PublicChrome";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-black text-zinc-100">
      <PublicHeader />
      <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-24">
        <h1 className="text-3xl font-semibold tracking-tight text-white">Privacy Policy</h1>
        <p className="mt-2 text-xs text-zinc-500">Last updated: November 2026</p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-zinc-400">
          <section>
            <h2 className="text-base font-semibold text-white">1. Data We Collect</h2>
            <p className="mt-2">
              Tyrolo stores your workspace profile, email address, hashed password, media assets,
              scheduled posts, automation rules, and analytics snapshots solely to operate your
              creator workspace.
            </p>
          </section>
          <section>
            <h2 className="text-base font-semibold text-white">2. API Keys & OAuth Tokens</h2>
            <p className="mt-2">
              Third-party API keys (OpenAI, Anthropic, Gemini, Stripe, S3) and OAuth tokens are
              stored server-side only and are never exposed in client-side JavaScript or public API
              responses.
            </p>
          </section>
          <section>
            <h2 className="text-base font-semibold text-white">3. Sessions & Cookies</h2>
            <p className="mt-2">
              Tyrolo uses strictly necessary HTTP-only signed session cookies (`tyrolo_session`)
              for authentication.
            </p>
          </section>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
