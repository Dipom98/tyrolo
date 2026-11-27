import { PublicFooter, PublicHeader } from "@/components/PublicChrome";

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-black text-zinc-100">
      <PublicHeader />
      <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-24">
        <h1 className="text-3xl font-semibold tracking-tight text-white">Terms of Service</h1>
        <p className="mt-2 text-xs text-zinc-500">Last updated: November 2026</p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-zinc-400">
          <section>
            <h2 className="text-base font-semibold text-white">1. Creator Content Ownership</h2>
            <p className="mt-2">
              You retain 100% ownership and intellectual property rights over all videos, images,
              scripts, digital products, and posts created or uploaded in your Tyrolo workspace.
            </p>
          </section>
          <section>
            <h2 className="text-base font-semibold text-white">2. Platform API Compliance</h2>
            <p className="mt-2">
              When connecting official social media accounts via OAuth 2.0, you agree to comply
              with each platform&apos;s developer policies, rate limits, and publishing guidelines.
            </p>
          </section>
          <section>
            <h2 className="text-base font-semibold text-white">3. Subscriptions & Billing</h2>
            <p className="mt-2">
              Paid plans (Pro and Studio) can be upgraded, downgraded, or cancelled at any time
              from Workspace Settings.
            </p>
          </section>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
