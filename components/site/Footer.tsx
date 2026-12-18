import Link from "next/link";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import type { Content } from "@/lib/types";
import { telHref } from "@/lib/format";
import { Container } from "@/components/ui/Container";
import { Logo } from "./Logo";
import { NAV } from "@/lib/nav";

const SOCIAL_LABEL: Record<string, string> = { facebook: "Facebook", instagram: "Instagram", youtube: "YouTube", linkedin: "LinkedIn" };

/**
 * Compact footer.
 * Phone: one row (logo + call / email / map icons), then a slim legal line.
 * Tablet / desktop: brand + inline links, contact pills, slim legal bar.
 */
export function Footer({ content }: { content: Content }) {
  const { settings } = content;
  const c = settings.contact;
  const socials = Object.entries(c.socials).filter(([, url]) => url);
  const year = new Date().getFullYear();
  const links = [...NAV, { href: "/privacy", label: "Privacy" }, { href: "/terms", label: "Terms" }];

  const pill =
    "group inline-flex min-h-11 items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.05] px-4 text-sm text-white/80 transition hover:border-sage/60 hover:bg-white/[0.1] hover:text-white";
  const iconBtn =
    "inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/[0.06] text-sage transition active:scale-95 hover:border-sage/60 hover:text-mint";

  return (
    <footer className="relative mt-14 overflow-hidden rounded-t-[1.75rem] bg-gradient-to-b from-forest to-deep pb-24 text-white md:mt-24 md:rounded-t-[2rem] md:pb-0">
      <div aria-hidden className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-sage/60 to-transparent" />
      <div aria-hidden className="pointer-events-none absolute -top-24 left-1/2 h-48 w-[36rem] -translate-x-1/2 rounded-full bg-moss/40 blur-3xl" />

      <Container className="relative py-6 md:py-12">
        <div className="flex items-center justify-between gap-4 md:flex-col md:items-start lg:flex-row lg:items-center">
          <div className="max-w-sm">
            <Link href="/" aria-label={`${settings.companyName} home`} className="inline-block rounded-xl">
              <Logo name={settings.companyName} logo={settings.logo} tone="light" compact />
            </Link>
            <p className="mt-4 hidden text-sm leading-relaxed text-white/60 md:block">{settings.tagline}</p>
          </div>

          {/* Phone: quick contact icons */}
          <address className="flex gap-2 not-italic md:hidden">
            <a href={telHref(c.phone)} aria-label={`Call ${c.phone}`} className={iconBtn}><Phone className="h-4 w-4" aria-hidden /></a>
            <a href={`mailto:${c.email}`} aria-label={`Email ${c.email}`} className={iconBtn}><Mail className="h-4 w-4" aria-hidden /></a>
            <a href={c.mapsUrl} target="_blank" rel="noopener noreferrer" aria-label="Open our office in Google Maps" className={iconBtn}><MapPin className="h-4 w-4" aria-hidden /></a>
          </address>

          <nav aria-label="Footer" className="hidden md:block">
            <ul className="flex flex-wrap gap-x-1 gap-y-1">
              {links.map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className="inline-flex min-h-11 items-center rounded-full px-3.5 text-sm text-white/75 transition hover:bg-white/[0.08] hover:text-white">
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {socials.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-2 md:hidden">
            {socials.map(([k, url]) => (
              <li key={k}>
                <a href={url} target="_blank" rel="noopener noreferrer" className={`${pill} min-h-10 px-3.5 text-xs`}>
                  {SOCIAL_LABEL[k] ?? k} <ArrowUpRight className="h-3 w-3 opacity-60" aria-hidden />
                </a>
              </li>
            ))}
          </ul>
        )}

        <address className="mt-8 hidden flex-wrap gap-2 border-t border-white/10 pt-8 not-italic md:flex">
          <a href={telHref(c.phone)} className={pill}>
            <Phone className="h-4 w-4 text-sage" aria-hidden /> {c.phone}
          </a>
          <a href={`mailto:${c.email}`} className={pill}>
            <Mail className="h-4 w-4 text-sage" aria-hidden /> <span className="break-all">{c.email}</span>
          </a>
          <a href={c.mapsUrl} target="_blank" rel="noopener noreferrer" className={pill}>
            <MapPin className="h-4 w-4 shrink-0 text-sage" aria-hidden /> <span className="line-clamp-1">{c.address}</span>
            <ArrowUpRight className="h-3.5 w-3.5 opacity-60 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
          </a>
          {socials.map(([k, url]) => (
            <a key={k} href={url} target="_blank" rel="noopener noreferrer" className={pill}>
              {SOCIAL_LABEL[k] ?? k} <ArrowUpRight className="h-3.5 w-3.5 opacity-60" aria-hidden />
            </a>
          ))}
        </address>
      </Container>

      <div className="relative border-t border-white/10">
        <Container className="flex items-center justify-between gap-3 py-3 text-[11px] text-white/45 md:py-5 md:text-xs">
          <p>© {year} {settings.companyName}<span className="hidden md:inline"> All rights reserved.</span></p>
          <p className="hidden md:block">{c.hours}</p>
          <p className="flex md:hidden">
            <Link href="/privacy" className="inline-flex min-h-9 items-center px-2 hover:text-white">Privacy</Link>
            <Link href="/terms" className="inline-flex min-h-9 items-center pl-2 hover:text-white">Terms</Link>
          </p>
        </Container>
      </div>
    </footer>
  );
}
