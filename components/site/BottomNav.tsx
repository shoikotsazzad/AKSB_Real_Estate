"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Building2, Home, MapPin, MessageSquarePlus } from "lucide-react";
import { openEnquiry } from "./Enquiry";

/** Mobile app-style bottom bar: Home, Projects, Enquire, Contact. */
export function BottomNav() {
  const pathname = usePathname();
  const active = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const item = "flex min-h-14 flex-1 flex-col items-center justify-center gap-1 rounded-2xl text-[11px] font-medium transition";

  return (
    <nav
      aria-label="Quick"
      className="fixed inset-x-3 bottom-3 z-40 rounded-3xl border border-line bg-surface/90 p-1.5 shadow-[0_10px_30px_rgba(0,0,0,0.12)] backdrop-blur-md md:hidden"
      style={{ marginBottom: "env(safe-area-inset-bottom)" }}
    >
      <ul className="flex gap-1">
        {[
          { href: "/", label: "Home", Icon: Home },
          { href: "/projects", label: "Projects", Icon: Building2 },
        ].map(({ href, label, Icon }) => (
          <li key={href} className="flex flex-1">
            <Link href={href} aria-current={active(href) ? "page" : undefined}
              className={`${item} ${active(href) ? "bg-ink text-white" : "text-ink/70 hover:bg-mist"}`}>
              <Icon className="h-5 w-5" aria-hidden />
              {label}
            </Link>
          </li>
        ))}
        <li className="flex flex-1">
          <button type="button" onClick={() => openEnquiry()} className={`${item} text-ink/70 hover:bg-mist`}>
            <MessageSquarePlus className="h-5 w-5" aria-hidden />
            Enquire
          </button>
        </li>
        <li className="flex flex-1">
          <Link href="/contact" aria-current={active("/contact") ? "page" : undefined}
            className={`${item} ${active("/contact") ? "bg-ink text-white" : "text-ink/70 hover:bg-mist"}`}>
            <MapPin className="h-5 w-5" aria-hidden />
            Contact
          </Link>
        </li>
      </ul>
    </nav>
  );
}
