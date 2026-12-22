"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Building2, Home, Info, MapPin } from "lucide-react";
import { waHref } from "@/lib/format";
import { WhatsAppIcon } from "./FloatingActions";

const LEFT = [
  { href: "/", label: "Home", Icon: Home },
  { href: "/projects", label: "Projects", Icon: Building2 },
];
const RIGHT = [
  { href: "/about", label: "About", Icon: Info },
  { href: "/contact", label: "Contact", Icon: MapPin },
];

function Tab({ href, label, Icon, on }: (typeof LEFT)[number] & { on: boolean }) {
  return (
    <li className="flex flex-1">
      <Link
        href={href}
        aria-current={on ? "page" : undefined}
        className={`relative flex min-h-[3.75rem] flex-1 flex-col items-center justify-center gap-1 text-[10.5px] transition active:scale-95 ${on ? "font-semibold text-moss" : "font-medium text-ink/55"}`}
      >
        <span className={`absolute inset-x-4 top-0 h-0.5 transition-colors duration-300 ${on ? "bg-moss" : "bg-transparent"}`} aria-hidden />
        <Icon className="h-5 w-5" strokeWidth={on ? 2.3 : 1.9} aria-hidden />
        {label}
      </Link>
    </li>
  );
}

/** Phone-only app bar: four tabs plus a raised round WhatsApp button in the middle that opens the chat. */
export function BottomNav({ whatsapp }: { whatsapp: string }) {
  const pathname = usePathname();
  const active = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <nav
      aria-label="Quick"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 px-1 shadow-[0_-10px_28px_-14px_rgba(5,31,32,0.3)] backdrop-blur-md md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <ul className="flex items-end">
        {LEFT.map((t) => <Tab key={t.href} {...t} on={active(t.href)} />)}
        <li className="flex flex-1 justify-center">
          <a
            href={waHref(whatsapp)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat on WhatsApp"
            className="group flex min-h-[3.75rem] flex-col items-center justify-end gap-1 pb-[9px] text-[10.5px] font-semibold text-[#1f7a4d]"
          >
            <span className="-mt-5 inline-flex h-[3.25rem] w-[3.25rem] items-center justify-center rounded-full bg-[#1f7a4d] text-white shadow-[0_10px_22px_-8px_rgba(31,122,77,0.8)] ring-4 ring-surface transition duration-300 group-active:scale-90">
              <WhatsAppIcon className="h-6 w-6" />
            </span>
            WhatsApp
          </a>
        </li>
        {RIGHT.map((t) => <Tab key={t.href} {...t} on={active(t.href)} />)}
      </ul>
    </nav>
  );
}
