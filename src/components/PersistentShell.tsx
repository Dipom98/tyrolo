"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { TyroloLogo } from "./TyroloLogo";
import {
  LayoutDashboard,
  Share2,
  Send,
  FolderKanban,
  BarChart3,
  Zap,
  Globe,
  Bot,
  Sparkles,
  Film,
  DollarSign,
  Settings,
  Search,
  Bell,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Menu,
  X,
  Briefcase,
  Scissors,
  Users,
} from "lucide-react";

interface AuthInfo {
  user: { id: string; name: string; email: string; role?: string };
  workspace: {
    id: string;
    name: string;
    slug: string;
    plan: string;
    accountType?: string;
    nicheCategory?: string;
  };
}

const CREATOR_NAV_GROUPS = [
  {
    label: "Core",
    items: [
      { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      { label: "Social Accounts", href: "/accounts", icon: Share2 },
      { label: "Publishing", href: "/publishing", icon: Send },
      { label: "Content Library", href: "/library", icon: FolderKanban },
    ],
  },
  {
    label: "Growth",
    items: [
      { label: "Analytics", href: "/analytics", icon: BarChart3 },
      { label: "Automation", href: "/automation", icon: Zap },
      { label: "Creator Pages", href: "/creator-pages", icon: Globe },
      { label: "Community", href: "/community", icon: Users },
    ],
  },
  {
    label: "Studios",
    items: [
      { label: "AI Assistant", href: "/ai-assistant", icon: Bot },
      { label: "AI Studio", href: "/ai-studio", icon: Sparkles },
      { label: "Video Studio", href: "/video-studio", icon: Film },
    ],
  },
  {
    label: "Marketplace & Business",
    items: [
      { label: "Brand Deals", href: "/brand-deals", icon: Briefcase },
      { label: "Clipping", href: "/clipping", icon: Scissors },
      { label: "Monetisation", href: "/monetisation", icon: DollarSign },
      { label: "Settings", href: "/settings", icon: Settings },
    ],
  },
];

const BRAND_NAV_GROUPS = [
  {
    label: "Brand Portal",
    items: [
      { label: "Brand Deals & Creators", href: "/brand-deals", icon: Briefcase },
      { label: "Clipping Campaigns", href: "/clipping", icon: Scissors },
      { label: "Settings", href: "/settings", icon: Settings },
    ],
  },
];

export function PersistentShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [auth, setAuth] = useState<AuthInfo | null>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);

  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<
    { type: string; id: string; title: string; href: string }[]
  >([]);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<
    { id: string; title: string; body: string; isRead: boolean; category: string }[]
  >([]);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me")
      .then(async (res) => {
        if (!res.ok) {
          router.replace("/login");
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (active && data?.authenticated) {
          setAuth(data);
        }
      })
      .finally(() => {
        if (active) setLoadingAuth(false);
      });
    return () => {
      active = false;
    };
  }, [router]);

  useEffect(() => {
    if (!auth) return;
    fetch("/api/notifications")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.notifications) setNotifications(d.notifications);
      });
  }, [auth]);

  useEffect(() => {
    const q = searchQuery.trim();
    if (!q) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(q)}`)
        .then((r) => (r.ok ? r.json() : { results: [] }))
        .then((d) => setSearchResults(d.results || []));
    }, 180);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }

  async function markAllRead() {
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  }

  if (loadingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-black">
        <div className="flex flex-col items-center gap-3">
          <div className="h-7 w-7 animate-spin rounded-full border-2 border-white border-t-transparent" />
          <p className="text-xs tracking-wide text-zinc-400">Loading Tyrolo…</p>
        </div>
      </div>
    );
  }

  if (!auth) return null;

  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const navGroups = auth.workspace.accountType === "BRAND" ? BRAND_NAV_GROUPS : CREATOR_NAV_GROUPS;

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between border-r border-zinc-800/90 bg-[#050506]">
      <div>
        <div className="flex h-14 items-center justify-between border-b border-zinc-800/90 px-4">
          <Link href="/" className="flex items-center overflow-hidden">
            <TyroloLogo size={28} showWordmark={!collapsed} />
          </Link>
          <button
            onClick={() => setCollapsed((c) => !c)}
            className="hidden rounded-md p-1 text-zinc-500 hover:bg-zinc-900 hover:text-white lg:inline-flex"
            aria-label="Toggle sidebar"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
          <button
            onClick={() => setMobileOpen(false)}
            className="rounded-md p-1 text-zinc-500 hover:bg-zinc-900 lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="max-h-[calc(100vh-8rem)] space-y-5 overflow-y-auto p-3">
          {navGroups.map((group) => (
            <div key={group.label}>
              {!collapsed && (
                <div className="mb-1.5 px-2.5 text-[10px] font-medium uppercase tracking-wider text-zinc-500">
                  {group.label}
                </div>
              )}
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const active = pathname === item.href;
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      prefetch={true}
                      onClick={() => setMobileOpen(false)}
                      title={collapsed ? item.label : undefined}
                      className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors ${
                        active
                          ? "bg-zinc-900 text-white border border-zinc-800"
                          : "text-zinc-400 hover:bg-zinc-900/60 hover:text-zinc-100"
                      }`}
                    >
                      <Icon className={`h-4 w-4 shrink-0 ${active ? "text-white" : "text-zinc-500"}`} />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>

      <div className="border-t border-zinc-800/90 p-3">
        {!collapsed ? (
          <div className="flex items-center justify-between rounded-lg border border-zinc-800/80 bg-zinc-950 px-3 py-2">
            <div className="min-w-0">
              <div className="truncate text-xs font-medium text-white">
                {auth.workspace.name}
              </div>
              <div className="text-[11px] text-zinc-500">{auth.workspace.plan} Plan</div>
            </div>
            <button
              onClick={handleLogout}
              title="Sign out"
              className="rounded-md p-1.5 text-zinc-500 hover:bg-zinc-900 hover:text-white"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <button
            onClick={handleLogout}
            title="Sign out"
            className="flex w-full justify-center rounded-lg p-2 text-zinc-500 hover:bg-zinc-900 hover:text-white"
          >
            <LogOut className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-black text-zinc-100">
      <aside
        className={`hidden shrink-0 transition-all duration-150 lg:block ${
          collapsed ? "w-[66px]" : "w-56"
        }`}
      >
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-60">{sidebarContent}</div>
          <div
            className="flex-1 bg-black/75 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-zinc-800/90 bg-black/85 px-4 backdrop-blur-md lg:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-lg border border-zinc-800 bg-zinc-950 p-1.5 text-zinc-400 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="relative w-56 sm:w-80">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search posts, media, products…"
                className="w-full rounded-lg border border-zinc-800 bg-zinc-950 py-1.5 pl-8 pr-3 text-xs text-white placeholder-zinc-500 focus:border-zinc-500 focus:outline-none"
              />
              {searchResults.length > 0 && (
                <div className="absolute left-0 right-0 top-10 z-40 rounded-xl border border-zinc-800 bg-zinc-950 p-1.5 shadow-2xl">
                  {searchResults.map((r) => (
                    <Link
                      key={`${r.type}-${r.id}`}
                      href={r.href}
                      onClick={() => setSearchQuery("")}
                      className="flex items-center justify-between rounded-lg px-3 py-2 text-xs hover:bg-zinc-900"
                    >
                      <span className="truncate text-white">{r.title}</span>
                      <span className="ml-2 text-[11px] text-zinc-500">{r.type}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="relative">
              <button
                onClick={() => setNotificationsOpen((o) => !o)}
                className="relative rounded-lg border border-zinc-800 bg-zinc-950 p-2 text-zinc-400 hover:border-zinc-600 hover:text-white"
              >
                <Bell className="h-3.5 w-3.5" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-white text-[10px] font-bold text-black">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 top-10 z-40 w-80 rounded-xl border border-zinc-800 bg-zinc-950 p-3 shadow-2xl">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-semibold text-white">Notifications</span>
                    <button
                      onClick={markAllRead}
                      className="text-[11px] text-zinc-400 hover:text-white"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="max-h-72 space-y-2 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="py-4 text-center text-xs text-zinc-500">All caught up</p>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n.id}
                          className={`rounded-lg border p-2.5 text-xs ${
                            n.isRead
                              ? "border-zinc-900 bg-black text-zinc-500"
                              : "border-zinc-700 bg-zinc-900 text-white"
                          }`}
                        >
                          <div className="font-medium">{n.title}</div>
                          <div className="mt-0.5 text-[11px] text-zinc-400">{n.body}</div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/settings"
              className="flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-950 px-2.5 py-1.5 hover:border-zinc-600"
            >
              <div className="flex h-5 w-5 items-center justify-center rounded-full bg-white text-[11px] font-bold text-black">
                {auth.user.name.slice(0, 1).toUpperCase()}
              </div>
              <span className="hidden text-xs font-medium text-zinc-200 sm:inline">
                {auth.user.name}
              </span>
            </Link>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
