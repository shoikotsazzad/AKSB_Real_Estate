"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Phone } from "lucide-react";
import type { Photo } from "@/lib/types";
import { telHref } from "@/lib/format";
import { buttonClass } from "@/components/ui/Button";
import { Logo } from "./Logo";
import { NAV } from "@/lib/nav";

/**
 * Desktop / tablet (md+): logo left, pill links, "Book a Site Visit" (calls us).
 * Square menu box and button, like the rest of the site.
 * Phone: just the centred logo. Navigation and WhatsApp live in the bottom bar (BottomNav).
 */
export function Navbar({ name, logo, phone }: { name: string; logo?: Photo; phone: string }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const active = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header
      className={`sticky top-0 z-50 transition-[background-color,box-shadow,border-color] duration-300 ${
        scrolled ? "border-b border-line bg-bg/85 shadow-[0_1px_0_rgba(0,0,0,0.02)] backdrop-blur-md" : "border-b border-transparent bg-bg"
      }`}
    >
      <nav
        className="mx-auto flex h-14 w-full max-w-7xl items-center justify-center gap-2 px-4 sm:px-6 md:h-16 md:justify-between lg:h-20 lg:px-8"
        aria-label="Main"
      >
        <Link href="/" className="shrink-0" aria-label={`${name} home`}>
          <Logo name={name} logo={logo} />
        </Link>

        <ul className="hidden items-center gap-1 border border-line bg-surface/70 p-1 md:flex">
          {NAV.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active(item.href) ? "page" : undefined}
                className={`inline-flex min-h-10 items-center px-2.5 text-[13px] font-medium whitespace-nowrap transition lg:px-4 lg:text-sm ${
                  active(item.href) ? "bg-accent text-white shadow-sm" : "text-ink/75 hover:bg-mist hover:text-moss"
                }`}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-2 md:flex">
          <a href={telHref(phone)} className={buttonClass("primary", "md", "whitespace-nowrap max-lg:px-4 max-lg:text-[13px]")}>
            <Phone className="h-4 w-4" aria-hidden /> Book a Site Visit
          </a>
        </div>
      </nav>
    </header>
  );
}
