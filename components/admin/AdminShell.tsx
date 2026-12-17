"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  BarChart3, Building2, ExternalLink, FileText, KeyRound, LayoutDashboard, LogOut, MapPin,
  Megaphone, Menu, MessageSquareText, Phone, Search, Settings, Star, Users, X, Handshake,
} from "lucide-react";
import { FeedbackProvider } from "./Feedback";

const GROUPS: { title: string; items: { href: string; label: string; Icon: typeof LayoutDashboard; badge?: "enquiries" }[] }[] = [
  {
    title: "Menu",
    items: [
      { href: "/admin", label: "Overview", Icon: LayoutDashboard },
      { href: "/admin/projects", label: "Projects", Icon: Building2 },
      { href: "/admin/locations", label: "Locations", Icon: MapPin },
      { href: "/admin/enquiries", label: "Enquiries", Icon: MessageSquareText, badge: "enquiries" },
    ],
  },
  {
    title: "Content",
    items: [
      { href: "/admin/banner", label: "Offer Banner", Icon: Megaphone },
      { href: "/admin/content", label: "Page Content", Icon: FileText },
      { href: "/admin/reviews", label: "Reviews", Icon: Star },
      { href: "/admin/partners", label: "Partners", Icon: Handshake },
      { href: "/admin/team", label: "Leadership", Icon: Users },
      { href: "/admin/stats", label: "Statistics", Icon: BarChart3 },
    ],
  },
  {
    title: "General",
    items: [
      { href: "/admin/contact", label: "Contact Details", Icon: Phone },
      { href: "/admin/settings", label: "Site Settings", Icon: Settings },
      { href: "/admin/account", label: "Account", Icon: KeyRound },
    ],
  },
];

export function AdminShell({ children, companyName, newEnquiries }: { children: ReactNode; companyName: string; newEnquiries: number }) {
  const pathname = usePathname();
  const router = useRouter();
  const [drawerOn, setDrawerOn] = useState<string | null>(null);
  const drawer = drawerOn === pathname;
  const [q, setQ] = useState("");

  useEffect(() => {
    document.body.style.overflow = drawer ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOn(null);
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        document.getElementById("admin-search")?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawer]);

  const active = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  }

  const nav = (
    <nav aria-label="Dashboard" className="flex flex-1 flex-col gap-6 overflow-y-auto">
      {GROUPS.map((g) => (
        <div key={g.title}>
          <p className="mb-2 px-3 text-[11px] font-semibold tracking-wider text-sage/80 uppercase">{g.title}</p>
          <ul className="space-y-0.5">
            {g.items.map(({ href, label, Icon, badge }) => (
              <li key={href}>
                <Link href={href} aria-current={active(href) ? "page" : undefined}
                  className={`group relative flex min-h-11 items-center gap-3 rounded-2xl px-3 text-sm transition duration-200 ${
                    active(href) ? "bg-mint font-semibold text-deep shadow-[0_8px_20px_-10px_rgba(142,182,155,0.9)]" : "text-white/70 hover:translate-x-0.5 hover:bg-white/[0.07] hover:text-white"
                  }`}>
                  {active(href) && <span className="absolute top-1/2 -left-4 h-6 w-1 -translate-y-1/2 rounded-r-full bg-sage" aria-hidden />}
                  <Icon className="h-[18px] w-[18px] transition-transform group-hover:scale-110" aria-hidden />
                  <span className="flex-1">{label}</span>
                  {badge && newEnquiries > 0 && (
                    <span className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${active(href) ? "bg-deep text-mint" : "bg-sage text-deep"}`}>
                      {newEnquiries}
                      <span className="sr-only"> new</span>
                    </span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );

  const brand = (
    <Link href="/admin" className="flex items-center gap-2.5 px-3">
      <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-sage to-mint text-deep shadow-lg shadow-black/20">
        <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden><g fill="currentColor"><rect x="2" y="7" width="3.5" height="9" rx=".8" /><rect x="7.25" y="2" width="3.5" height="14" rx=".8" /><rect x="12.5" y="5" width="3.5" height="11" rx=".8" /></g></svg>
      </span>
      <span className="leading-tight">
        <span className="block text-sm font-semibold text-white">{companyName.split(" ")[0]} Admin</span>
        <span className="block text-[11px] text-sage">Dashboard</span>
      </span>
    </Link>
  );

  const footer = (
    <div className="space-y-1 border-t border-white/10 pt-4">
      <a href="/" target="_blank" className="flex min-h-11 items-center gap-3 rounded-2xl px-3 text-sm text-white/70 transition hover:bg-white/[0.07] hover:text-white">
        <ExternalLink className="h-[18px] w-[18px]" aria-hidden /> View website
      </a>
      <button type="button" onClick={logout} className="flex min-h-11 w-full items-center gap-3 rounded-2xl px-3 text-sm text-white/70 transition hover:bg-white/[0.07] hover:text-white">
        <LogOut className="h-[18px] w-[18px]" aria-hidden /> Log out
      </button>
    </div>
  );

  return (
    <FeedbackProvider>
      <div className="min-h-dvh bg-[#e4eee7] p-0 lg:p-3">
        <div className="mx-auto flex min-h-dvh max-w-[1600px] gap-3 lg:min-h-[calc(100dvh-1.5rem)]">
          {/* Desktop sidebar */}
          <aside className="sticky top-3 hidden h-[calc(100dvh-1.5rem)] w-64 shrink-0 flex-col gap-6 overflow-hidden rounded-[1.75rem] bg-gradient-to-b from-deep via-forest to-pine p-4 shadow-[0_30px_60px_-30px_rgba(5,31,32,0.8)] lg:flex">
            {brand}
            {nav}
            {footer}
          </aside>

          {/* Mobile drawer */}
          {drawer && (
            <div className="fixed inset-0 z-50 lg:hidden">
              <div className="absolute inset-0 animate-fade-in bg-deep/50" onClick={() => setDrawerOn(null)} aria-hidden />
              <aside className="relative flex h-full w-[82%] max-w-xs animate-slide-in-left flex-col gap-6 bg-gradient-to-b from-deep via-forest to-pine p-4 shadow-2xl" aria-label="Dashboard menu">
                <div className="flex items-center justify-between">
                  {brand}
                  <button type="button" onClick={() => setDrawerOn(null)} aria-label="Close menu" className="inline-flex h-10 w-10 items-center justify-center rounded-full text-white hover:bg-white/10">
                    <X className="h-5 w-5" aria-hidden />
                  </button>
                </div>
                {nav}
                {footer}
              </aside>
            </div>
          )}

          <div className="flex min-w-0 flex-1 flex-col gap-3">
            <header className="sticky top-0 z-30 flex items-center gap-3 bg-[#e4eee7]/90 px-3 py-3 backdrop-blur lg:static lg:rounded-[1.75rem] lg:bg-surface/80 lg:px-5 lg:ring-1 lg:ring-line">
              <button type="button" onClick={() => setDrawerOn(pathname)} aria-label="Open menu" aria-expanded={drawer}
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface ring-1 ring-line lg:hidden">
                <Menu className="h-5 w-5" aria-hidden />
              </button>
              <form role="search" className="relative flex-1 sm:max-w-md"
                onSubmit={(e) => { e.preventDefault(); if (q.trim()) router.push(`/admin/search?q=${encodeURIComponent(q.trim())}`); }}>
                <label htmlFor="admin-search" className="sr-only">Search projects, enquiries, reviews</label>
                <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
                <input id="admin-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search projects, enquiries…"
                  className="h-11 w-full rounded-full bg-bg pr-16 pl-11 text-sm ring-1 ring-line outline-none transition focus:bg-surface focus:ring-2 focus:ring-sage" />
                <kbd className="absolute top-1/2 right-3 hidden -translate-y-1/2 rounded-md bg-mist px-1.5 py-0.5 text-[10px] text-muted sm:block">⌘K</kbd>
              </form>
              <div className="ml-auto flex items-center gap-2">
                <Link href="/admin/enquiries" aria-label={`Enquiries, ${newEnquiries} new`} className="relative inline-flex h-11 w-11 items-center justify-center rounded-full bg-surface ring-1 ring-line">
                  <MessageSquareText className="h-5 w-5" aria-hidden />
                  {newEnquiries > 0 && <span className="absolute top-2 right-2 h-2.5 w-2.5 rounded-full bg-danger ring-2 ring-surface" aria-hidden />}
                </Link>
                <span className="hidden items-center gap-2 rounded-full bg-surface py-1 pr-4 pl-1 ring-1 ring-line sm:flex">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-moss to-sage text-xs font-semibold text-white">AD</span>
                  <span className="text-sm leading-tight">
                    <span className="block font-medium">Admin</span>
                    <span className="block text-[11px] text-muted">Owner</span>
                  </span>
                </span>
              </div>
            </header>
            <main className="flex-1 px-3 pb-24 lg:rounded-[1.75rem] lg:bg-bg lg:p-6 lg:pb-8">{children}</main>
          </div>
        </div>
      </div>
    </FeedbackProvider>
  );
}
