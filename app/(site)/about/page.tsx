import Image from "next/image";
import { ArrowRight, Mail, Phone } from "lucide-react";
import { getContent } from "@/lib/repo/content";
import { buildMetadata } from "@/lib/seo";
import { initials, sortByOrder, telHref } from "@/lib/format";
import type { Photo } from "@/lib/types";
import { Container, Eyebrow, SectionHeading } from "@/components/ui/Container";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { CountUp } from "@/components/ui/CountUp";
import { Img } from "@/components/ui/Img";

export const metadata = buildMetadata({
  title: "About Us",
  description: "AKSB Properties Ltd. has planned, built and handed over homes and workspaces across Dhaka for over 35 years. Meet our story and leadership.",
  path: "/about",
});

const storyImg: Photo = { id: "about", url: "/images/seed/exterior-1.jpg", alt: "AKSB residential building", w: 1600, h: 1242 };

export default async function AboutPage() {
  const { pages, stats, leaders } = await getContent();
  const a = pages.about;

  return (
    <>
      <section className="pt-10 pb-16 md:pt-16 md:pb-24">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:items-end">
            <div>
              <span className="animate-slide-up"><Eyebrow>About Us</Eyebrow></span>
              <h1 className="mt-5 animate-slide-up font-display text-4xl leading-[1.05] [animation-delay:80ms] sm:text-5xl lg:text-6xl">{a.heading}</h1>
            </div>
            <p className="animate-slide-up text-base leading-relaxed text-muted [animation-delay:160ms] sm:text-lg">{a.sub}</p>
          </div>
          <div className="group relative mt-10 aspect-[16/9] animate-fade-in overflow-hidden rounded-[2rem] bg-mist sm:aspect-[21/9]">
            <Img photo={a.image ?? storyImg} sizes="(min-width:1280px) 1280px, 100vw" priority className="transition-transform duration-[1.6s] ease-out group-hover:scale-[1.04]" />
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-deep/40 to-transparent" />
          </div>
        </Container>
      </section>

      <section className="pb-20 md:pb-28" aria-labelledby="story-heading">
        <Container className="grid gap-12 lg:grid-cols-[1fr_1.3fr] lg:gap-20">
          <Reveal>
            <h2 id="story-heading" className="font-display text-3xl sm:text-4xl">{a.storyHeading}</h2>
            <dl className="mt-10 grid grid-cols-2 gap-3">
              {[
                { v: stats.years, l: "Years in business" },
                { v: stats.projectsDelivered, l: "Projects delivered on time" },
                { v: stats.apartmentsHanded, l: "Apartments handed over" },
                { v: `${stats.rating}/5`, l: `Rating from ${stats.reviewCount} reviews` },
              ].map((s) => (
                <div key={s.l} className="flex flex-col rounded-3xl bg-surface p-5 ring-1 ring-line">
                  <dt className="order-2 mt-1 text-sm text-muted">{s.l}</dt>
                  <dd className="font-display text-3xl text-moss sm:text-4xl"><CountUp value={s.v} /></dd>
                </div>
              ))}
            </dl>
          </Reveal>
          <Reveal delay={100} className="space-y-6 text-lg leading-relaxed text-ink/80">
            {a.story.map((para, i) => (
              <p key={i} className={i === 0 ? "font-display text-2xl leading-snug text-ink sm:text-3xl" : ""}>{para}</p>
            ))}
            <div className="flex flex-col gap-3 pt-4 sm:flex-row">
              <ButtonLink href="/projects" size="lg">{a.primaryCta} <ArrowRight className="h-4 w-4" aria-hidden /></ButtonLink>
              <ButtonLink href="/contact" variant="secondary" size="lg">{a.secondaryCta}</ButtonLink>
            </div>
          </Reveal>
        </Container>
      </section>

      <section className="relative overflow-hidden py-20 md:py-28" aria-labelledby="leadership-heading">
        <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-[70%] bg-gradient-to-b from-mint/70 to-transparent" />
        <Container>
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <Reveal>
              <div id="leadership-heading">
                <SectionHeading eyebrow="Leadership" title={a.leadershipHeading} text={a.leadershipSub} />
              </div>
            </Reveal>
            <Reveal delay={100}>
              <p className="font-display text-6xl leading-none text-sage/60 tabular-nums sm:text-7xl" aria-hidden>
                {String(leaders.length).padStart(2, "0")}
              </p>
            </Reveal>
          </div>
          <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {sortByOrder(leaders).map((l, i) => (
              <Reveal as="li" key={l.id} delay={i * 90} className={i % 2 ? "lg:mt-12" : ""}>
                <article className="group relative isolate aspect-[3/4] overflow-hidden rounded-[2rem] bg-forest text-white shadow-[0_24px_50px_-30px_rgba(5,31,32,0.7)] ring-1 ring-deep/10 transition duration-500 hover:-translate-y-2 hover:shadow-[0_40px_70px_-30px_rgba(5,31,32,0.85)]">
                  {l.photo ? (
                    <Image src={l.photo.url} alt={l.name} fill sizes="(min-width:1024px) 25vw, (min-width:640px) 50vw, 100vw"
                      className="-z-10 object-cover grayscale-[0.6] transition duration-[1.2s] ease-out group-hover:scale-[1.07] group-hover:grayscale-0" />
                  ) : (
                    <span className="absolute inset-0 -z-10 flex items-center justify-center bg-gradient-to-br from-pine to-moss font-display text-6xl text-mint/50" aria-hidden>{initials(l.name)}</span>
                  )}
                  <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-deep via-deep/30 to-transparent" />
                  <div aria-hidden className="sheen absolute inset-0" />

                  <span className="absolute top-5 left-5 font-display text-sm text-white/70 tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                  <span className="absolute top-5 right-5 rounded-full bg-mint px-3 py-1 text-[11px] font-semibold text-deep">{l.title}</span>

                  <div className="absolute inset-x-0 bottom-0 p-5">
                    <h3 className="font-display text-2xl leading-tight">{l.name}</h3>
                    <span className="mt-3 block h-0.5 w-10 rounded-full bg-sage transition-all duration-700 group-hover:w-24" aria-hidden />
                    {/* Contacts: always visible on touch; rise in on hover / keyboard focus elsewhere. */}
                    <div className="mt-3 grid grid-rows-[1fr] transition-[grid-template-rows,opacity] duration-500 ease-out [@media(hover:hover)]:grid-rows-[0fr] [@media(hover:hover)]:opacity-0 group-hover:grid-rows-[1fr] group-hover:opacity-100 group-focus-within:grid-rows-[1fr] group-focus-within:opacity-100">
                      <ul className="space-y-1.5 overflow-hidden text-sm">
                        <li>
                          <a href={`mailto:${l.email}`} className="flex min-h-10 items-center gap-2 rounded-full bg-white/10 px-3 break-all text-white/90 backdrop-blur transition hover:bg-mint hover:text-deep">
                            <Mail className="h-4 w-4 shrink-0" aria-hidden /> <span className="truncate">{l.email}</span>
                          </a>
                        </li>
                        <li>
                          <a href={telHref(l.phone)} className="flex min-h-10 items-center gap-2 rounded-full bg-white/10 px-3 text-white/90 backdrop-blur transition hover:bg-mint hover:text-deep">
                            <Phone className="h-4 w-4 shrink-0" aria-hidden /> {l.phone}
                          </a>
                        </li>
                      </ul>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </ul>
        </Container>
      </section>
    </>
  );
}
