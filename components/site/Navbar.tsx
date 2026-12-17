"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowUpRight, Mail, Menu, Phone, X } from "lucide-react";
import type { Photo } from "@/lib/types";
import { telHref } from "@/lib/format";
import { buttonClass } from "@/components/ui/Button";
import { Logo } from "./Logo";
import { openEnquiry } from "./Enquiry";
import { NAV } from "@/lib/nav";


export function Navbar({ name, logo, phone, email }: { name: string; logo?: Photo; phone: string; email: string }) {
  const pathname = usePathname();
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname; // closes automatically on navigation
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenOn(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const active = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header
      className={`sticky top-0 z-50 transition-[background-color,box-shadow,border-color] duration-300 ${
        scrolled ? "border-b border-line bg-bg/85 shadow-[0_1px_0_rgba(0,0,0,0.02)] backdrop-blur-md" : "border-b border-transparent bg-bg"
      }`}
    >
      <nav className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:h-20 lg:px-8" aria-label="Main">
        <Link href="/" className="rounded-lg" aria-label={`${name} home`}>
          <Logo name={name} logo={logo} />
        </Link>

        <ul className="hidden items-center gap-1 rounded-full border border-line bg-surface/70 p-1 md:flex">
          {NAV.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active(item.href) ? "page" : undefined}
                className={`inline-flex min-h-10 items-center rounded-full px-4 text-sm font-medium transition ${
                  active(item.href) ? "bg-ink text-white" : "text-ink/75 hover:bg-mist hover:text-ink"
                }`}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-2 md:flex">
          <a href={telHref(phone)} className="hidden items-center gap-2 px-3 text-sm font-medium text-ink/80 hover:text-ink lg:inline-flex">
            <Phone className="h-4 w-4" aria-hidden /> {phone}
          </a>
          <button type="button" className={buttonClass("primary")} onClick={() => openEnquiry()}>
            Book a Site Visit
          </button>
        </div>

        <button
          type="button"
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface md:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpenOn(open ? null : pathname)}
        >
          {open ? <X className="h-5 w-5" aria-hidden /> : <Menu className="h-5 w-5" aria-hidden />}
        </button>
      </nav>

      {open && (
        <div id="mobile-menu" className="fixed inset-0 top-16 z-50 flex animate-fade-in flex-col overflow-y-auto bg-bg md:hidden">
          <ul className="flex flex-col px-5 pt-4">
            {NAV.map((item, i) => (
              <li key={item.href} className="animate-slide-up" style={{ animationDelay: `${i * 50}ms` }}>
                <Link
                  href={item.href}
                  onClick={() => setOpenOn(null)}
                  aria-current={active(item.href) ? "page" : undefined}
                  className="flex min-h-16 items-center justify-between border-b border-line font-display text-3xl"
                >
                  <span className={active(item.href) ? "text-ink" : "text-ink/70"}>{item.label}</span>
                  <ArrowUpRight className="h-5 w-5 text-muted" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-auto space-y-3 p-5 pb-28">
            <button
              type="button"
              className={buttonClass("primary", "lg", "w-full")}
              onClick={() => {
                setOpenOn(null);
                openEnquiry();
              }}
            >
              Book a Site Visit
            </button>
            <div className="grid grid-cols-2 gap-3">
              <a href={telHref(phone)} className={buttonClass("secondary", "lg")}>
                <Phone className="h-4 w-4" aria-hidden /> Call
              </a>
              <a href={`mailto:${email}`} className={buttonClass("secondary", "lg")}>
                <Mail className="h-4 w-4" aria-hidden /> Email
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
