import Link from "next/link";
import { ArrowRight, Lock, Layers, Cpu } from "lucide-react";
import { PublicFooter, PublicHeader } from "@/components/PublicChrome";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-black text-zinc-100">
      <PublicHeader />

      <section className="border-b border-zinc-900 px-4 py-16 sm:px-6 sm:py-24">
        <div className="mx-auto max-w-3xl">
          <div className="mb-4 inline-flex rounded-full border border-zinc-800 bg-zinc-950 px-3 py-1 text-xs text-zinc-400">
            About Tyrolo
          </div>
          <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-5xl">
            Create once. Grow everywhere.
          </h1>
          <p className="mt-5 text-base leading-relaxed text-zinc-400">
            Modern creators run full media companies—shooting video, writing scripts, scheduling
            across five networks, replying to DMs, negotiating brand sponsorships, and selling
            digital products. Yet most creators are forced to stitch together half a dozen
            disconnected apps.
          </p>
          <p className="mt-4 text-base leading-relaxed text-zinc-400">
            Tyrolo unifies the entire creator stack into a single monochrome, high-speed operating
            system backed by PostgreSQL, S3-compatible storage, and clean OAuth 2.0 integrations.
          </p>
        </div>
      </section>

      <section className="px-4 py-16 sm:px-6">
        <div className="mx-auto grid max-w-5xl gap-6 md:grid-cols-3">
          <div className="rounded-xl border border-zinc-800 bg-[#0A0A0C] p-6">
            <Layers className="mb-3 h-5 w-5 text-white" />
            <h2 className="text-sm font-semibold text-white">Unified Data Model</h2>
            <p className="mt-2 text-xs leading-relaxed text-zinc-400">
              Every media asset, scheduled post, automation rule, storefront link, and revenue
              transaction lives in one shared workspace database.
            </p>
          </div>
          <div className="rounded-xl border border-zinc-800 bg-[#0A0A0C] p-6">
            <Lock className="mb-3 h-5 w-5 text-white" />
            <h2 className="text-sm font-semibold text-white">Server-Side Security</h2>
            <p className="mt-2 text-xs leading-relaxed text-zinc-400">
              HTTP-only signed session cookies, bcrypt password hashing, and server-side API key
              isolation ensure secrets never touch the browser.
            </p>
          </div>
          <div className="rounded-xl border border-zinc-800 bg-[#0A0A0C] p-6">
            <Cpu className="mb-3 h-5 w-5 text-white" />
            <h2 className="text-sm font-semibold text-white">Honest Execution</h2>
            <p className="mt-2 text-xs leading-relaxed text-zinc-400">
              Simulated operations are always labeled clearly until official OAuth 2.0 credentials
              and AI provider keys are configured in Settings.
            </p>
          </div>
        </div>

        <div className="mt-14 text-center">
          <Link
            href="/login"
            className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-black hover:bg-zinc-200"
          >
            Explore the Live Workspace <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
