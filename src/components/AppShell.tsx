"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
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
} from "lucide-react";

interface AuthInfo {
  user: { id: string; name: string; email: string };
  workspace: { id: string; name: string; slug: string; plan: string };
}

const NAV_GROUPS = [
  {
    label: "Core",
    items: [
      { label: "Dashboard", href: "/", icon: LayoutDashboard },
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
    label: "Business",
    items: [
      { label: "Monetisation", href: "/monetisation", icon: DollarSign },
      { label: "Settings", href: "/settings", icon: Settings },
    ],
  },
];

export function AppShell({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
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
    }, 200);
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
      <div className="flex min-h-screen items-center justify-center bg-[#0B1020]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#7657FF] border-t-transparent" />
          <p className="text-sm text-[#94A3B8]">Loading Tyrolo OS…</p>
        </div>
      </div>
    );
  }

  if (!auth) return null;

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#111A2E] border-r border-[#273449]">
      <div>
        <div className="flex h-16 items-center justify-between border-b border-[#273449] px-4">
          <Link href="/" className="flex items-center gap-2.5 overflow-hidden">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#7657FF] to-[#20C7D9] font-bold text-white shadow-[0_0_20px_rgba(118,87,255,0.45)]">
              T
            </div>
            {!collapsed && (
              <div className="truncate">
                <div className="text-sm font-bold tracking-tight text-[#F8FAFC]">TYROLO</div>
                <div className="text-[10px] text-[#20C7D9]">Creator OS</div>
              </div>
            )}
          </Link>
          <button
            onClick={() => setCollapsed((c) => !c)}
            className="hidden rounded-md p-1 text-[#94A3B8] hover:bg-[#172238] hover:text-[#F8FAFC] lg:inline-flex"
            aria-label="Toggle sidebar"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
          <button
            onClick={() => setMobileOpen(false)}
            className="rounded-md p-1 text-[#94A3B8] hover:bg-[#172238] lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="space-y-5 p-3 overflow-y-auto max-h-[calc(100vh-8.5rem)]">
          {NAV_GROUPS.map((group) => (
            <div key={group.label}>
              {!collapsed && (
                <div className="mb-1.5 px-2.5 text-[10px] font-semibold uppercase tracking-wider text-[#94A3B8]/70">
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
                      onClick={() => setMobileOpen(false)}
                      title={collapsed ? item.label : undefined}
                      className={`flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm font-medium transition-all ${
                        active
                          ? "bg-gradient-to-r from-[#7657FF]/25 to-[#20C7D9]/10 text-[#F8FAFC] border border-[#7657FF]/40"
                          : "text-[#94A3B8] hover:bg-[#172238] hover:text-[#F8FAFC]"
                      }`}
                    >
                      <Icon className={`h-4 w-4 shrink-0 ${active ? "text-[#20C7D9]" : ""}`} />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>

      <div className="border-t border-[#273449] p-3">
        {!collapsed ? (
          <div className="flex items-center justify-between rounded-lg bg-[#0B1020]/60 px-3 py-2">
            <div className="min-w-0">
              <div className="truncate text-xs font-medium text-[#F8FAFC]">
                {auth.workspace.name}
              </div>
              <div className="text-[11px] text-[#20C7D9]">{auth.workspace.plan} Plan</div>
            </div>
            <button
              onClick={handleLogout}
              title="Sign out"
              className="rounded-md p-1.5 text-[#94A3B8] hover:bg-[#172238] hover:text-rose-400"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <button
            onClick={handleLogout}
            title="Sign out"
            className="flex w-full justify-center rounded-lg p-2 text-[#94A3B8] hover:bg-[#172238] hover:text-rose-400"
          >
            <LogOut className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#0B1020] text-[#F8FAFC]">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden shrink-0 transition-all duration-200 lg:block ${
          collapsed ? "w-[70px]" : "w-60"
        }`}
      >
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-64">{sidebarContent}</div>
          <div
            className="flex-1 bg-black/60 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Navbar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#273449] bg-[#0B1020]/85 px-4 backdrop-blur-md lg:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-lg border border-[#273449] bg-[#111A2E] p-2 text-[#94A3B8] lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="relative w-56 sm:w-80">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search posts, media, products…"
                className="w-full rounded-lg border border-[#273449] bg-[#111A2E] py-1.5 pl-9 pr-3 text-sm text-[#F8FAFC] placeholder-[#94A3B8]/60 focus:border-[#7657FF] focus:outline-none"
              />
              {searchResults.length > 0 && (
                <div className="absolute left-0 right-0 top-11 z-40 rounded-xl border border-[#273449] bg-[#111A2E] p-1.5 shadow-2xl">
                  {searchResults.map((r) => (
                    <Link
                      key={`${r.type}-${r.id}`}
                      href={r.href}
                      onClick={() => setSearchQuery("")}
                      className="flex items-center justify-between rounded-lg px-3 py-2 text-sm hover:bg-[#172238]"
                    >
                      <span className="truncate text-[#F8FAFC]">{r.title}</span>
                      <span className="ml-2 text-[11px] text-[#20C7D9]">{r.type}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <button
                onClick={() => setNotificationsOpen((o) => !o)}
                className="relative rounded-lg border border-[#273449] bg-[#111A2E] p-2 text-[#94A3B8] hover:border-[#7657FF]/60 hover:text-[#F8FAFC]"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#7657FF] text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 top-11 z-40 w-80 rounded-xl border border-[#273449] bg-[#111A2E] p-3 shadow-2xl">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#F8FAFC]">Notifications</span>
                    <button
                      onClick={markAllRead}
                      className="text-[11px] text-[#20C7D9] hover:underline"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="max-h-72 space-y-2 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="py-4 text-center text-xs text-[#94A3B8]">All caught up</p>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n.id}
                          className={`rounded-lg border p-2.5 text-xs ${
                            n.isRead
                              ? "border-[#273449]/60 bg-[#0B1020]/40 text-[#94A3B8]"
                              : "border-[#7657FF]/40 bg-[#172238] text-[#F8FAFC]"
                          }`}
                        >
                          <div className="font-medium">{n.title}</div>
                          <div className="mt-0.5 text-[11px] text-[#94A3B8]">{n.body}</div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/settings"
              className="flex items-center gap-2.5 rounded-lg border border-[#273449] bg-[#111A2E] px-2.5 py-1.5 hover:border-[#7657FF]/60"
            >
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#7657FF]/25 text-xs font-semibold text-[#A78BFA]">
                {auth.user.name.slice(0, 1).toUpperCase()}
              </div>
              <span className="hidden text-xs font-medium text-[#F8FAFC] sm:inline">
                {auth.user.name}
              </span>
            </Link>
          </div>
        </header>

        {/* Page Header + Body */}
        <main className="flex-1 px-4 py-6 lg:px-8">
          <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-[#F8FAFC]">{title}</h1>
              {subtitle && <p className="mt-1 text-sm text-[#94A3B8]">{subtitle}</p>}
            </div>
            {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}
