import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import type { Content } from "@/lib/types";
import { sortByOrder, telHref } from "@/lib/format";
import { Container } from "@/components/ui/Container";
import { Logo } from "./Logo";
import { NAV } from "@/lib/nav";

const SOCIAL_LABEL: Record<string, string> = { facebook: "Facebook", instagram: "Instagram", youtube: "YouTube", linkedin: "LinkedIn" };

export function Footer({ content }: { content: Content }) {
  const { settings, projects } = content;
  const c = settings.contact;
  const socials = Object.entries(c.socials).filter(([, url]) => url);
  const year = new Date().getFullYear();

  return (
    <footer className="relative mt-24 overflow-hidden rounded-t-[2rem] bg-ink pb-28 text-white md:rounded-t-[3rem] md:pb-0">
      <Container className="grid gap-12 py-16 md:grid-cols-12 md:py-20">
        <div className="md:col-span-4">
          <Logo name={settings.companyName} logo={settings.logo} tone="light" />
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/65">{settings.tagline}</p>
          {socials.length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-2">
              {socials.map(([k, url]) => (
                <li key={k}>
                  <a href={url} target="_blank" rel="noopener noreferrer"
                    className="inline-flex min-h-10 items-center rounded-full border border-white/15 px-4 text-sm text-white/80 transition hover:border-white/40 hover:text-white">
                    {SOCIAL_LABEL[k] ?? k}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        <nav aria-label="Footer" className="md:col-span-2">
          <h2 className="text-sm font-semibold tracking-wide text-white/50 uppercase">Quick Links</h2>
          <ul className="mt-4 space-y-1">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="inline-flex min-h-11 items-center text-sm text-white/80 transition hover:text-white">
                  {n.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/privacy" className="inline-flex min-h-11 items-center text-sm text-white/80 hover:text-white">Privacy Policy</Link>
            </li>
          </ul>
        </nav>

        <div className="md:col-span-2">
          <h2 className="text-sm font-semibold tracking-wide text-white/50 uppercase">Projects</h2>
          <ul className="mt-4 space-y-1">
            {sortByOrder(projects).slice(0, 6).map((p) => (
              <li key={p.id}>
                <Link href={`/projects/${p.slug}`} className="inline-flex min-h-11 items-center text-sm text-white/80 transition hover:text-white">
                  {p.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <address className="not-italic md:col-span-4">
          <h2 className="text-sm font-semibold tracking-wide text-white/50 uppercase">Head Office</h2>
          <ul className="mt-4 space-y-3 text-sm text-white/80">
            <li className="flex gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-white/50" aria-hidden />
              <a href={c.mapsUrl} target="_blank" rel="noopener noreferrer" className="hover:text-white">{c.address}</a>
            </li>
            <li className="flex gap-3">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-white/50" aria-hidden />
              <a href={telHref(c.phone)} className="hover:text-white">{c.phone}</a>
            </li>
            <li className="flex gap-3">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-white/50" aria-hidden />
              <a href={`mailto:${c.email}`} className="break-all hover:text-white">{c.email}</a>
            </li>
            <li className="flex gap-3">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-white/50" aria-hidden />
              {c.hours}
            </li>
          </ul>
        </address>
      </Container>

      <div className="border-t border-white/10">
        <Container className="flex flex-col gap-2 py-6 text-xs text-white/50 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} {settings.companyName} All rights reserved.</p>
          <div className="flex gap-4">
            <Link href="/privacy" className="hover:text-white">Privacy</Link>
            <Link href="/terms" className="hover:text-white">Terms</Link>
          </div>
        </Container>
      </div>

      {/* Large faint wordmark, echoing the editorial references. */}
      <p aria-hidden className="pointer-events-none select-none overflow-hidden px-4 text-center font-display text-[18vw] leading-[0.8] text-white/[0.04] md:text-[12vw]">
        {settings.companyName.split(" ")[0]}
      </p>
    </footer>
  );
}
