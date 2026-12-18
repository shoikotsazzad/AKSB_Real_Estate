"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Phone } from "lucide-react";
import type { Photo } from "@/lib/types";
import { telHref, waHref } from "@/lib/format";
import { buttonClass } from "@/components/ui/Button";
import { Logo } from "./Logo";
import { openEnquiry } from "./Enquiry";
import { WhatsAppIcon } from "./FloatingActions";
import { NAV } from "@/lib/nav";

/**
 * Desktop / tablet (md+): logo left, pill links, phone + "Book a Site Visit".
 * Phone: app-style top bar, logo centred, WhatsApp and Call as small icon
 * buttons either side. Page navigation lives in the bottom bar (BottomNav).
 */
export function Navbar({ name, logo, phone, whatsapp }: { name: string; logo?: Photo; phone: string; whatsapp: string }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const active = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const iconBtn =
    "inline-flex h-10 w-10 items-center justify-center rounded-full ring-1 transition active:scale-95 md:hidden";

  return (
    <header
      className={`sticky top-0 z-50 transition-[background-color,box-shadow,border-color] duration-300 ${
        scrolled ? "border-b border-line bg-bg/85 shadow-[0_1px_0_rgba(0,0,0,0.02)] backdrop-blur-md" : "border-b border-transparent bg-bg"
      }`}
    >
      <nav
        className="mx-auto grid h-14 w-full max-w-7xl grid-cols-[2.5rem_1fr_2.5rem] items-center gap-2 px-4 sm:px-6 md:flex md:h-16 md:justify-between lg:h-20 lg:px-8"
        aria-label="Main"
      >
        <a href={waHref(whatsapp)} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp"
          className={`${iconBtn} bg-mint text-moss ring-sage/40`}>
          <WhatsAppIcon className="h-[18px] w-[18px]" />
        </a>

        <Link href="/" className="justify-self-center rounded-lg" aria-label={`${name} home`}>
          <Logo name={name} logo={logo} />
        </Link>

        <a href={telHref(phone)} aria-label={`Call ${phone}`} className={`${iconBtn} justify-self-end bg-accent text-white ring-accent`}>
          <Phone className="h-4 w-4" aria-hidden />
        </a>

        <ul className="hidden items-center gap-1 rounded-full border border-line bg-surface/70 p-1 md:flex">
          {NAV.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active(item.href) ? "page" : undefined}
                className={`inline-flex min-h-10 items-center rounded-full px-3.5 text-sm font-medium transition lg:px-4 ${
                  active(item.href) ? "bg-accent text-white shadow-sm" : "text-ink/75 hover:bg-mist hover:text-moss"
                }`}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-2 md:flex">
          <a href={telHref(phone)} className="hidden items-center gap-2 px-3 text-sm font-medium text-ink/80 hover:text-moss lg:inline-flex">
            <Phone className="h-4 w-4" aria-hidden /> {phone}
          </a>
          <button type="button" className={buttonClass("primary")} onClick={() => openEnquiry()}>
            Book a Site Visit
          </button>
        </div>
      </nav>
    </header>
  );
}
