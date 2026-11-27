"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Menu, X } from "lucide-react";

const NAV_LINKS = [
  { label: "Features", href: "/features" },
  { label: "Integrations", href: "/integrations" },
  { label: "Pricing", href: "/pricing" },
  { label: "Docs", href: "/docs" },
  { label: "Changelog", href: "/changelog" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Storefront", href: "/c/alex-rivera" },
];

export function PublicHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-800/80 bg-black/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-white text-xs font-bold text-black">
            T
          </div>
          <span className="text-sm font-semibold tracking-tight text-white">Tyrolo</span>
        </Link>

        <nav className="hidden items-center gap-6 text-xs font-medium md:flex">
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={true}
                className={`transition ${
                  active ? "text-white" : "text-zinc-400 hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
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

        <button
          onClick={() => setMobileOpen((o) => !o)}
          className="rounded-lg border border-zinc-800 bg-zinc-950 p-1.5 text-zinc-300 md:hidden"
          aria-label="Toggle navigation"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-zinc-800 bg-black px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3 text-sm">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="text-zinc-300 hover:text-white"
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-2 flex gap-2 border-t border-zinc-800 pt-3">
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="flex-1 rounded-lg border border-zinc-800 py-2 text-center text-xs font-medium text-white"
              >
                Sign In
              </Link>
              <Link
                href="/dashboard"
                onClick={() => setMobileOpen(false)}
                className="flex-1 rounded-lg bg-white py-2 text-center text-xs font-semibold text-black"
              >
                Open App
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

export function PublicFooter() {
  return (
    <footer className="border-t border-zinc-900 px-4 py-12 sm:px-6">
      <div className="mx-auto grid max-w-6xl gap-8 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded bg-white text-xs font-bold text-black">
              T
            </div>
            <span className="text-sm font-semibold text-white">Tyrolo</span>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-zinc-500">
            Create once. Grow everywhere. The all-in-one operating system for modern creators.
          </p>
        </div>

        <div>
          <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-400">
            Product
          </div>
          <ul className="space-y-2 text-xs text-zinc-500">
            <li><Link href="/features" className="hover:text-white">All 12 Modules</Link></li>
            <li><Link href="/integrations" className="hover:text-white">Integrations & APIs</Link></li>
            <li><Link href="/pricing" className="hover:text-white">Pricing Plans</Link></li>
            <li><Link href="/about" className="hover:text-white">About & Architecture</Link></li>
          </ul>
        </div>

        <div>
          <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-400">
            Workspace
          </div>
          <ul className="space-y-2 text-xs text-zinc-500">
            <li><Link href="/dashboard" className="hover:text-white">Creator Dashboard</Link></li>
            <li><Link href="/publishing" className="hover:text-white">Content Publishing</Link></li>
            <li><Link href="/automation" className="hover:text-white">DM Automation</Link></li>
            <li><Link href="/monetisation" className="hover:text-white">Monetisation</Link></li>
          </ul>
        </div>

        <div>
          <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-400">
            Demo & Access
          </div>
          <ul className="space-y-2 text-xs text-zinc-500">
            <li><Link href="/login" className="hover:text-white">Sign In / Try Demo</Link></li>
            <li><Link href="/c/alex-rivera" className="hover:text-white">Public Creator Page</Link></li>
            <li><Link href="/ai-studio" className="hover:text-white">AI Studio</Link></li>
            <li><Link href="/video-studio" className="hover:text-white">Video Studio</Link></li>
          </ul>
        </div>
      </div>

      <div className="mx-auto mt-10 flex max-w-6xl flex-col items-center justify-between gap-3 border-t border-zinc-900 pt-6 text-[11px] text-zinc-600 sm:flex-row">
        <span>© 2026 Tyrolo Creator OS. All rights reserved.</span>
        <div className="flex flex-wrap items-center gap-5">
          <Link href="/docs" className="hover:text-white">Docs</Link>
          <Link href="/changelog" className="hover:text-white">Changelog</Link>
          <Link href="/contact" className="hover:text-white">Contact</Link>
          <Link href="/privacy" className="hover:text-white">Privacy</Link>
          <Link href="/terms" className="hover:text-white">Terms</Link>
        </div>
      </div>
    </footer>
  );
}
