import Link from "next/link";
import { Check } from "lucide-react";
import { PublicFooter, PublicHeader } from "@/components/PublicChrome";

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

const MATRIX = [
  { feature: "Connected Social Accounts", starter: "2", pro: "10", studio: "Unlimited" },
  { feature: "Content Library Storage", starter: "5 GB", pro: "100 GB", studio: "1 TB" },
  { feature: "Multi-Platform Scheduling", starter: "10 / mo", pro: "Unlimited", studio: "Unlimited" },
  { feature: "Comment-to-DM Automations", starter: "1 rule", pro: "Unlimited", studio: "Unlimited" },
  { feature: "Video Studio (FFmpeg Export)", starter: "720p", pro: "1080p", studio: "4K" },
  { feature: "AI Assistant & AI Studio", starter: "Demo Mode", pro: "Demo + BYOK", studio: "Demo + BYOK" },
  { feature: "Team Members & Roles", starter: "1 seat", pro: "3 seats", studio: "Unlimited" },
];

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-black text-zinc-100">
      <PublicHeader />

      <section className="border-b border-zinc-900 px-4 py-16 sm:px-6 sm:py-24">
        <div className="mx-auto max-w-4xl text-center">
          <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-5xl">
            Predictable pricing for every stage.
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-sm text-zinc-400 sm:text-base">
            Replace six separate creator subscriptions with one operating system. Start free and
            upgrade inside Settings anytime.
          </p>
        </div>

        <div className="mx-auto mt-14 grid max-w-6xl gap-6 lg:grid-cols-3">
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
      </section>

      <section className="px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-4xl">
          <h2 className="mb-6 text-xl font-semibold text-white">Plan Comparison</h2>
          <div className="overflow-x-auto rounded-xl border border-zinc-800">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-zinc-800 bg-zinc-950 text-zinc-400">
                <tr>
                  <th className="px-5 py-3.5">Capability</th>
                  <th className="px-5 py-3.5">Starter</th>
                  <th className="px-5 py-3.5">Pro</th>
                  <th className="px-5 py-3.5">Studio</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-900 bg-[#0A0A0C]">
                {MATRIX.map((row) => (
                  <tr key={row.feature}>
                    <td className="px-5 py-3.5 font-medium text-white">{row.feature}</td>
                    <td className="px-5 py-3.5 text-zinc-400">{row.starter}</td>
                    <td className="px-5 py-3.5 text-white">{row.pro}</td>
                    <td className="px-5 py-3.5 text-zinc-300">{row.studio}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
