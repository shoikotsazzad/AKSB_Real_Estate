import Link from "next/link";
import { Check, Clock, Mail, Phone } from "lucide-react";
import { getContent } from "@/lib/repo/content";
import { buildMetadata } from "@/lib/seo";
import { STATUS_LABEL, coverOf, locationName, sortByOrder, telHref, waHref } from "@/lib/format";
import type { Photo } from "@/lib/types";
import { Container } from "@/components/ui/Container";
import { Img } from "@/components/ui/Img";
import { Reveal } from "@/components/ui/Reveal";
import { EnquiryForm } from "@/components/site/Enquiry";
import { WhatsAppIcon } from "@/components/site/FloatingActions";

export const metadata = buildMetadata({
  title: "Book a Site Visit",
  description: "Send an enquiry to AKSB Properties Ltd. about any of our Dhaka apartment projects, or book a site visit. We will call you back.",
  path: "/enquire",
});

const bg: Photo = { id: "enquire-bg", url: "/images/seed/exterior-3.jpg", alt: "", w: 1600, h: 1067 };

/** Enquiry as its own page (opened from the phone bottom bar). ?project=<slug> pre-selects a project. */
export default async function EnquirePage({ searchParams }: PageProps<"/enquire">) {
  const content = await getContent();
  const c = content.settings.contact;
  const projects = sortByOrder(content.projects);
  const sp = await searchParams;
  const slug = typeof sp.project === "string" ? sp.project : "";
  const pre = projects.find((p) => p.slug === slug);

  const quick = [
    { href: telHref(c.phone), label: "Call", sub: "Talk now", icon: <Phone className="h-5 w-5" aria-hidden />, cls: "bg-accent text-white" },
    { href: waHref(c.whatsapp), label: "WhatsApp", sub: "Chat", icon: <WhatsAppIcon className="h-5 w-5" />, cls: "bg-[#1f7a4d] text-white", external: true },
    { href: `mailto:${c.email}`, label: "Email", sub: "Write to us", icon: <Mail className="h-5 w-5" aria-hidden />, cls: "bg-mint text-moss" },
  ];

  return (
    <section className="pt-4 pb-6 md:pt-12 md:pb-10">
      <Container className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.3fr)] lg:gap-8">
        {/* Header card + quick actions */}
        <div className="space-y-4 lg:sticky lg:top-28 lg:self-start">
          <div className="relative isolate animate-slide-up overflow-hidden rounded-[1.75rem] bg-deep p-6 text-white sm:p-8">
            <Img photo={bg} sizes="(min-width:1024px) 40vw, 100vw" priority className="-z-10 opacity-30" />
            <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-br from-deep via-deep/85 to-moss/70" />
            <div aria-hidden className="pointer-events-none absolute -top-16 -right-16 h-44 w-44 animate-float rounded-full bg-sage/30 blur-3xl" />
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[11px] font-medium tracking-wide text-mint">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-sage" aria-hidden /> Enquiry
            </span>
            <h1 className="mt-4 font-display text-[1.9rem] leading-[1.08] sm:text-4xl lg:text-5xl">Book a Site Visit</h1>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-white/70 sm:text-base">
              Tell us what you are looking for. Our team will call you back and arrange a visit at a time that suits you.
            </p>
            <p className="mt-5 flex items-center gap-2 text-xs text-white/55">
              <Clock className="h-3.5 w-3.5" aria-hidden /> {c.hours}
            </p>
          </div>

          <ul className="grid animate-slide-up grid-cols-3 gap-2.5 [animation-delay:80ms]">
            {quick.map(({ href, label, sub, icon, cls, external }) => (
              <li key={label}>
                <a
                  href={href}
                  {...(external && { target: "_blank", rel: "noopener noreferrer" })}
                  className="group flex h-full flex-col items-center gap-2 rounded-3xl bg-surface p-3 text-center ring-1 ring-line transition hover:-translate-y-0.5 hover:ring-sage active:scale-95 sm:p-4"
                >
                  <span className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl ${cls} transition group-hover:scale-105`}>
                    {icon}
                  </span>
                  <span className="text-sm leading-tight font-semibold">{label}</span>
                  <span className="-mt-1.5 text-[11px] text-muted">{sub}</span>
                </a>
              </li>
            ))}
          </ul>

          <ol className="hidden rounded-3xl bg-mint/60 p-5 ring-1 ring-sage/40 lg:block">
            {["Send your enquiry", "We call you back", "Visit the project with our team"].map((s, i) => (
              <li key={s} className="flex items-center gap-3 py-2 text-sm">
                <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-moss text-xs font-semibold text-white">{i + 1}</span>
                {s}
              </li>
            ))}
          </ol>
        </div>

        {/* Project picker + form */}
        <Reveal delay={60}>
          <div className="rounded-[1.75rem] bg-surface p-5 ring-1 ring-line sm:p-8">
            <h2 className="font-display text-xl sm:text-2xl">Which project interests you?</h2>
            <p className="mt-1 text-xs text-muted sm:text-sm">Tap one to pick it, or leave it as a general enquiry.</p>
            <ul className="no-scrollbar -mx-5 mt-4 flex snap-x gap-2.5 overflow-x-auto px-5 py-1 sm:-mx-8 sm:px-8">
              {projects.map((p) => {
                const on = p.id === pre?.id;
                return (
                  <li key={p.id} className="shrink-0 snap-start">
                    <Link
                      href={on ? "/enquire" : `/enquire?project=${p.slug}`}
                      scroll={false}
                      replace
                      aria-current={on ? "true" : undefined}
                      className={`group flex w-36 flex-col overflow-hidden rounded-2xl ring-2 transition active:scale-95 ${on ? "ring-moss" : "ring-transparent hover:ring-sage"}`}
                    >
                      <span className="relative block aspect-[4/3] bg-mist">
                        <Img photo={coverOf(p)} sizes="144px" className="transition duration-500 group-hover:scale-105" />
                        <span className={`absolute top-2 right-2 inline-flex h-6 w-6 items-center justify-center rounded-full transition ${on ? "bg-moss text-white" : "bg-white/80 text-transparent"}`}>
                          <Check className="h-3.5 w-3.5" aria-hidden />
                        </span>
                      </span>
                      <span className={`px-2.5 py-2 text-left ${on ? "bg-mint" : "bg-bg"}`}>
                        <span className="block truncate text-xs font-semibold">{p.name}</span>
                        <span className="block truncate text-[10.5px] text-muted">{STATUS_LABEL[p.status]} · {locationName(content, p.locationId)}</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className="my-6 h-px bg-line" />
            <EnquiryForm
              key={pre?.id ?? "general"}
              projects={projects.map((p) => ({ id: p.id, name: p.name }))}
              defaultProjectId={pre?.id ?? ""}
              note={content.pages.contactPage.formNote}
              whatsapp={c.whatsapp}
            />
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
