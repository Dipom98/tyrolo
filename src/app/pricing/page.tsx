import Link from "next/link";
import { Check, Briefcase } from "lucide-react";
import { PublicFooter, PublicHeader } from "@/components/PublicChrome";

const PLANS = [
  {
    name: "Free",
    price: "$0",
    period: "/month",
    desc: "For rising creators getting started without AI.",
    features: [
      "Up to 3 connected social accounts",
      "5 uploads & 5 scheduled posts per week",
      "Non-AI features (Library, Publishing, Community)",
      "Brand Deals & Clipping access (10% platform fee)",
    ],
    cta: "Start Free",
  },
  {
    name: "Pro",
    price: "$50",
    period: "/month",
    desc: "Full AI suite plus 5x higher publishing & automation limits.",
    highlighted: true,
    features: [
      "Up to 10 connected social accounts",
      "5x higher upload & scheduling limits (25/week)",
      "AI Assistant & AI Studio access (50 credits/mo)",
      "10 automation rules + Video Studio",
      "Brand Deals & Clipping access (10% platform fee)",
    ],
    cta: "Upgrade to Pro ($50)",
  },
  {
    name: "Premium",
    price: "$199",
    period: "/month",
    desc: "Unlimited creation, 5x AI capacity, and 20% fee discount.",
    features: [
      "Unlimited connected accounts, uploads & scheduling",
      "5x higher AI limits (250 credits/mo) + BYOK",
      "20% discount on platform fees (8% fee instead of 10%)",
      "Unlimited Comment-to-DM automations & team seats",
      "Priority queue & 4K FFmpeg pipeline",
    ],
    cta: "Go Premium ($199)",
  },
  {
    name: "Custom",
    price: "Custom",
    period: "Enterprise",
    desc: "Tailored infrastructure for big creators & media networks.",
    features: [
      "Unlimited everything & dedicated AI capacity",
      "Custom negotiated marketplace fee rates",
      "Dedicated account manager & custom SLA",
      "White-label creator storefronts & API",
    ],
    cta: "Contact Sales",
    href: "/contact",
  },
];

const MATRIX = [
  { feature: "Connected Social Accounts", free: "3", pro: "10", premium: "Unlimited", custom: "Unlimited" },
  { feature: "Weekly Uploads & Schedules", free: "5 / wk", pro: "25 / wk (5x)", premium: "Unlimited", custom: "Unlimited" },
  { feature: "AI Assistant & AI Studio", free: "Locked", pro: "50 / mo", premium: "250 / mo (5x)", custom: "Unlimited" },
  { feature: "Comment-to-DM Automations", free: "2 rules", pro: "10 rules (5x)", premium: "Unlimited", custom: "Unlimited" },
  { feature: "Brand Deals & Clipping Fee", free: "10%", pro: "10%", premium: "8% (20% off)", custom: "Custom" },
  { feature: "Creator Community Rooms", free: "Included", pro: "Included", premium: "Included", custom: "Included" },
];

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-black text-zinc-100">
      <PublicHeader />

      <section className="border-b border-zinc-900 px-4 py-16 sm:px-6 sm:py-24">
        <div className="mx-auto max-w-4xl text-center">
          <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-5xl">
            Predictable pricing for creators. Free for brands.
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm text-zinc-400 sm:text-base">
            Start free with 3 accounts, scale with AI at $50/mo, or unlock unlimited creation and a 20% fee discount at $199/mo.
          </p>
        </div>

        <div className="mx-auto mt-14 grid max-w-7xl gap-6 md:grid-cols-2 lg:grid-cols-4">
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
                    <li key={f} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-white" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                href={plan.href || "/login"}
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

        {/* Free for Businesses Banner */}
        <div className="mx-auto mt-10 max-w-5xl rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-6 sm:flex sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <Briefcase className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
            <div>
              <h2 className="text-base font-semibold text-white">
                For Brands & Businesses: $0 Registration & $0 Deal Posting
              </h2>
              <p className="mt-1 text-xs text-zinc-400">
                Brands register free, search qualified creators, post unlimited brand deals, and launch clipping campaigns at zero subscription cost. Only standard payment gateway charges apply on payouts.
              </p>
            </div>
          </div>
          <Link
            href="/login"
            className="mt-4 inline-block shrink-0 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-black hover:bg-emerald-400 sm:mt-0 sm:ml-6"
          >
            Create Free Brand Account
          </Link>
        </div>
      </section>

      <section className="px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <h2 className="mb-6 text-xl font-semibold text-white">Plan Comparison</h2>
          <div className="overflow-x-auto rounded-xl border border-zinc-800">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-zinc-800 bg-zinc-950 text-zinc-400">
                <tr>
                  <th className="px-5 py-3.5">Capability</th>
                  <th className="px-5 py-3.5">Free ($0)</th>
                  <th className="px-5 py-3.5">Pro ($50)</th>
                  <th className="px-5 py-3.5">Premium ($199)</th>
                  <th className="px-5 py-3.5">Custom</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-900 bg-[#0A0A0C]">
                {MATRIX.map((row) => (
                  <tr key={row.feature}>
                    <td className="px-5 py-3.5 font-medium text-white">{row.feature}</td>
                    <td className="px-5 py-3.5 text-zinc-400">{row.free}</td>
                    <td className="px-5 py-3.5 text-white">{row.pro}</td>
                    <td className="px-5 py-3.5 text-emerald-300">{row.premium}</td>
                    <td className="px-5 py-3.5 text-zinc-300">{row.custom}</td>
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
