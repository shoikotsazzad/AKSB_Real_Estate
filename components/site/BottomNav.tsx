"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Building2, Home, Info, MapPin, MessageSquarePlus } from "lucide-react";

const LEFT = [
  { href: "/", label: "Home", Icon: Home },
  { href: "/enquire", label: "Enquire", Icon: MessageSquarePlus },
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
        className={`flex min-h-14 flex-1 flex-col items-center justify-center gap-1 text-[10.5px] font-medium transition active:scale-95 ${on ? "text-moss" : "text-ink/55"}`}
      >
        <span className={`inline-flex h-7 w-12 items-center justify-center rounded-full transition-colors duration-300 ${on ? "bg-mint" : ""}`}>
          <Icon className="h-[18px] w-[18px]" strokeWidth={on ? 2.3 : 1.9} aria-hidden />
        </span>
        {label}
      </Link>
    </li>
  );
}

/** Phone-only app bar: four tabs plus a raised "Projects" button in the middle. */
export function BottomNav() {
  const pathname = usePathname();
  const active = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const projectsActive = active("/projects");

  return (
    <nav
      aria-label="Quick"
      className="fixed inset-x-3 bottom-3 z-40 rounded-[1.75rem] bg-surface/90 px-1.5 shadow-[0_12px_32px_-8px_rgba(5,31,32,0.28)] ring-1 ring-line backdrop-blur-md md:hidden"
      style={{ marginBottom: "env(safe-area-inset-bottom)" }}
    >
      <ul className="flex items-end">
        {LEFT.map((t) => <Tab key={t.href} {...t} on={active(t.href)} />)}
        <li className="flex flex-1 justify-center">
          <Link
            href="/projects"
            aria-current={projectsActive ? "page" : undefined}
            className="group flex min-h-14 flex-col items-center justify-end gap-1 pb-[7px] text-[10.5px] font-semibold text-moss"
          >
            <span
              className={`-mt-6 inline-flex h-[3.25rem] w-[3.25rem] items-center justify-center rounded-full bg-gradient-to-br text-white shadow-[0_10px_22px_-6px_rgba(35,83,71,0.7)] ring-4 ring-bg transition duration-300 group-active:scale-90 ${
                projectsActive ? "from-pine to-deep" : "from-moss to-pine"
              }`}
            >
              <Building2 className="h-5 w-5" aria-hidden />
            </span>
            Projects
          </Link>
        </li>
        {RIGHT.map((t) => <Tab key={t.href} {...t} on={active(t.href)} />)}
      </ul>
    </nav>
  );
}
