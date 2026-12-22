import { ArrowRight, Check, MessageCircle, Phone } from "lucide-react";
import { getContent } from "@/lib/repo/content";
import { buildMetadata } from "@/lib/seo";
import { locationName, sortByOrder, telHref, waHref } from "@/lib/format";
import type { Photo } from "@/lib/types";
import { Container, Eyebrow, SectionHeading } from "@/components/ui/Container";
import { ButtonLink, buttonClass } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { CountUp } from "@/components/ui/CountUp";
import { Img } from "@/components/ui/Img";
import { HeroCarousel } from "@/components/site/HeroCarousel";
import { FeaturedCard } from "@/components/site/ProjectCards";
import { ReviewsSlider } from "@/components/site/ReviewsSlider";
import { ProjectsMapSection } from "@/components/site/ProjectsMapSection";
import { PartnerStrip } from "@/components/site/PartnerStrip";

export const metadata = buildMetadata({
  title: "AKSB Properties Ltd. | Real Estate Developer in Dhaka, Bangladesh",
  description:
    "AKSB Properties Ltd. is a trusted real estate company in Dhaka, Bangladesh. 35+ years, 40+ projects. Flats for sale in ECB, Kalshi and Bashundhara.",
  absolute: true,
  path: "/",
});

/** Shared vertical rhythm for home sections. */
const SECTION = "py-14 md:py-20 lg:py-24";

const fallback = (url: string, alt: string, w = 1600, h = 1000): Photo => ({ id: url, url, alt, w, h });

/** Headline with its last two words picked out in flat logo gold. */
function Highlight({ text }: { text: string }) {
  const words = text.trim().split(/\s+/);
  if (words.length < 4) return <>{text}</>;
  return (
    <>
      {words.slice(0, -2).join(" ")}{" "}
      <span className="text-gold">{words.slice(-2).join(" ")}</span>
    </>
  );
}

export default async function HomePage() {
  const content = await getContent();
  const { pages, stats, settings } = content;
  const projects = sortByOrder(content.projects);
  const loc = (id: string) => locationName(content, id);
  const featured = (projects.filter((p) => p.featured).length ? projects.filter((p) => p.featured) : projects).slice(0, 3);
  const reviews = sortByOrder(content.reviews.filter((r) => r.visible));
  const c = settings.contact;

  return (
    <>
      {/* OPENING: centred heading + project showcase (staggered cards drift right → left). */}
      <section className="relative isolate overflow-hidden pt-6 sm:pt-16" aria-labelledby="showcase-heading">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60rem_30rem_at_50%_-10%,var(--color-mint),transparent_70%)]" />
        <Container className="relative flex flex-col items-center text-center">
          <span className="hidden animate-slide-up sm:inline"><Eyebrow>{pages.hero.eyebrow}</Eyebrow></span>
          <h1 id="showcase-heading" className="max-w-4xl animate-slide-up font-display text-[1.95rem] leading-[1.08] font-bold tracking-[-0.04em] [animation-delay:80ms] sm:mt-5 sm:text-[3.25rem] lg:text-[4rem]">
            <Highlight text={pages.hero.headline} />
          </h1>
          {pages.hero.text && <p className="mt-3 max-w-[22rem] animate-slide-up text-[13px] leading-relaxed text-muted [animation-delay:160ms] sm:mt-5 sm:max-w-xl sm:text-lg">{pages.hero.text}</p>}
          <div className="mt-5 flex animate-slide-up justify-center gap-2 [animation-delay:220ms] sm:mt-8 sm:flex-wrap sm:gap-3">
            <ButtonLink href="/projects" size="sm" className="group min-h-10 gap-2.5 pr-1.5 pl-4 text-[13px] whitespace-nowrap max-[380px]:gap-2 max-[380px]:pl-3 max-[380px]:text-xs shadow-[0_8px_20px_-8px_rgba(35,83,71,0.8)] sm:min-h-12 sm:pr-2 sm:pl-6 sm:text-base">
              {pages.hero.primaryCta}
              <span className="inline-flex h-7 w-7 items-center justify-center bg-white/15 transition group-hover:translate-x-0.5 sm:h-8 sm:w-8">
                <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden />
              </span>
            </ButtonLink>
            <a href={telHref(c.phone)} className={buttonClass("secondary", "sm", "min-h-10 bg-surface/70 px-4 text-[13px] whitespace-nowrap backdrop-blur max-[380px]:px-3 max-[380px]:text-xs sm:min-h-12 sm:px-6 sm:text-base")}>
              <Phone className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden /> {pages.hero.secondaryCta}
            </a>
          </div>
        </Container>

        <div className="relative mt-1 sm:mt-4">
          <p aria-hidden className="pointer-events-none absolute inset-x-0 bottom-3 -z-10 text-center font-display text-[23vw] leading-[0.8] font-bold tracking-[-0.05em] whitespace-nowrap text-mint select-none lg:text-[17rem]">
            Projects
          </p>
          <HeroCarousel items={projects.map((p) => ({ project: p, location: loc(p.locationId) }))} />
        </div>
      </section>

      {/* FEATURED PROJECTS */}
      <section className={SECTION} aria-labelledby="featured-heading">
        <Container>
          <Reveal>
            <div id="featured-heading">
              <SectionHeading align="center" eyebrow={pages.featured.eyebrow} title={pages.featured.heading} text={pages.featured.text} />
            </div>
          </Reveal>
          {/* Phones: swipeable row. Tablets: 2-up grid. Desktop: bento. */}
          <div className="no-scrollbar -mx-4 mt-8 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6 md:mx-0 md:mt-12 md:grid md:grid-cols-2 md:gap-5 md:overflow-visible md:px-0 md:pb-0 lg:auto-rows-[minmax(17rem,1fr)] lg:grid-cols-12">
            {featured.map((p, i) => (
              <Reveal key={p.id} delay={i * 110}
                className={`h-[25rem] w-[84%] shrink-0 snap-center sm:w-[60%] md:w-auto ${i === 0 ? "md:col-span-2 md:h-[30rem] lg:col-span-7 lg:row-span-2 lg:h-auto" : "md:h-[25rem] lg:col-span-5 lg:h-auto"}`}>
                <FeaturedCard project={p} location={loc(p.locationId)} large={i === 0} />
              </Reveal>
            ))}
          </div>
          <Reveal className="mt-6 flex justify-center sm:mt-10">
            <ButtonLink href="/projects" variant="secondary" size="lg" className="max-sm:min-h-11 max-sm:text-sm">
              {pages.featured.button} <ArrowRight className="h-4 w-4" aria-hidden />
            </ButtonLink>
          </Reveal>
        </Container>
      </section>

      {/* WHAT MAKES US DIFFERENT: one compact band */}
      <section aria-labelledby="different-heading">
        <Container>
          <Reveal>
            <div className="relative overflow-hidden bg-gradient-to-br from-deep via-forest to-moss p-5 text-white sm:p-10">
              <div aria-hidden className="pointer-events-none absolute -right-16 -bottom-24 h-64 w-64 bg-sage/25 blur-3xl" />
              <div className="relative grid gap-5 sm:gap-8 lg:grid-cols-[1fr_auto] lg:items-center lg:gap-12">
                <div>
                  <Eyebrow tone="dark">{pages.different.eyebrow}</Eyebrow>
                  <h2 id="different-heading" className="mt-3 font-display text-[1.6rem] leading-tight sm:mt-4 sm:text-4xl">{pages.different.heading}</h2>
                  <p className="mt-2 max-w-lg text-sm text-white/70 sm:mt-3 sm:text-base">{pages.different.text}</p>
                </div>
                <dl className="grid grid-cols-3 gap-2 sm:gap-3">
                  {pages.different.cards.map((card, i) => (
                    <div key={card.title + i} className="flex flex-col border border-white/10 bg-white/[0.06] px-3 py-4 transition duration-300 hover:-translate-y-1 hover:border-sage/50 hover:bg-white/[0.1] sm:px-6 sm:py-5">
                      <dt className="order-2 mt-1 text-[11px] text-white/60 sm:text-sm">{card.text}</dt>
                      <dd className="font-display text-lg leading-tight text-mint sm:text-2xl lg:text-3xl sm:whitespace-nowrap"><CountUp value={card.title} /></dd>
                    </div>
                  ))}
                </dl>
              </div>
              <ul className="relative mt-5 flex flex-wrap gap-1.5 border-t border-white/10 pt-5 sm:mt-8 sm:gap-2 sm:pt-6" aria-label={pages.different.promisesHeading}>
                {pages.different.promises.map((p) => (
                  <li key={p} className="flex items-center gap-2 bg-white/[0.07] py-1.5 pr-3 pl-1.5 text-xs text-white/85 transition hover:bg-white/[0.14] sm:py-2 sm:pr-4 sm:pl-2 sm:text-sm">
                    <span className="inline-flex h-5 w-5 shrink-0 sm:h-6 sm:w-6 items-center justify-center bg-sage text-deep"><Check className="h-3.5 w-3.5" aria-hidden /></span>
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </Container>
      </section>

      {/* WORKED WITH: slim trust strip under "What Makes Us Different" */}
      {content.partners.length > 0 && (
        <section className="pt-3 sm:pt-5" aria-labelledby="partners-heading">
          <Container>
            <Reveal>
              <div className="flex flex-col items-center gap-4 bg-surface p-4 ring-1 ring-line sm:gap-5 sm:p-6 lg:flex-row lg:gap-8">
                <div className="shrink-0 text-center lg:text-left">
                  <p className="text-xs font-semibold tracking-[0.18em] text-moss uppercase">{pages.partners.eyebrow}</p>
                  <h2 id="partners-heading" className="mt-1 font-display text-xl sm:text-2xl">{pages.partners.heading}</h2>
                </div>
                <PartnerStrip partners={sortByOrder(content.partners)} />
              </div>
            </Reveal>
          </Container>
        </section>
      )}

      {/* REVIEWS: two-line heading, four figures, then quote + speech-bubble carousel */}
      <section className={SECTION} aria-labelledby="reviews-heading">
        <Container>
          <Reveal>
            <h2 id="reviews-heading" className="text-center font-display text-[1.35rem] leading-[1.2] sm:text-4xl lg:text-[2.75rem]">
              <span className="block font-normal text-ink/85">{pages.reviews.introTop}</span>
              <span className="block font-bold">{pages.reviews.introBold}</span>
            </h2>
          </Reveal>
          <Reveal delay={80}>
            <dl className="mx-auto mt-5 grid max-w-5xl grid-cols-4 sm:mt-12">
              {[
                { v: stats.happyFamilies, l: "Happy Families" },
                { v: stats.apartmentsHanded, l: "Apartments Handed Over" },
                { v: stats.recommendPct, l: "Would Recommend Us" },
                { v: stats.reviewCount, l: "Customer Reviews" },
              ].map((s, i) => (
                <div key={s.l} className={`flex flex-col items-center px-0.5 text-center sm:px-3 ${i ? "border-l border-soft" : ""}`}>
                  <dt className="text-[10px] leading-tight text-muted max-sm:order-2 max-[380px]:text-[9.5px] max-[380px]:tracking-tight max-sm:mt-1 sm:text-sm lg:text-base">{s.l}</dt>
                  <dd className="text-[1.2rem] leading-none font-bold tracking-[-0.04em] tabular-nums sm:mt-auto sm:pt-3 sm:text-4xl lg:text-5xl"><CountUp value={s.v} /></dd>
                </div>
              ))}
            </dl>
          </Reveal>
          <Reveal delay={120} className="mt-6 sm:mt-16">
            <ReviewsSlider heading={pages.reviews.heading} reviews={reviews} />
          </Reveal>
        </Container>
      </section>

      {/* PROJECT LOCATIONS */}
      <section className={`${SECTION} pt-0 md:pt-0 lg:pt-0`} aria-labelledby="locations-heading">
        <Container>
          <Reveal>
            <div id="locations-heading">
              <SectionHeading align="center" eyebrow={pages.locations.eyebrow} title={pages.locations.heading} text={pages.locations.text} />
            </div>
          </Reveal>
          <Reveal delay={100} className="mt-8 md:mt-12">
            <ProjectsMapSection
              projects={projects.map((p) => ({ id: p.id, name: p.name, slug: p.slug, location: loc(p.locationId), status: p.status, lat: p.lat, lng: p.lng }))}
              office={{ lat: c.lat, lng: c.lng, address: c.address, mapsUrl: c.mapsUrl }}
            />
          </Reveal>
        </Container>
      </section>

      {/* CONTACT CTA */}
      <section aria-labelledby="cta-heading">
        <Container>
          <Reveal>
            <div className="relative isolate overflow-hidden bg-deep p-6 text-white sm:p-12 lg:p-16">
              <Img photo={fallback("/images/seed/exterior-2.jpg", "", 1600, 1067)} sizes="(min-width:1280px) 1280px, 100vw" className="-z-10 opacity-35" />
              <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-deep via-deep/90 to-moss/60" />
              <div aria-hidden className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 animate-float bg-sage/30 blur-3xl" />
              <div className="relative grid gap-5 sm:gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-center">
                <div>
                  <h2 id="cta-heading" className="font-display text-[1.6rem] leading-tight sm:text-4xl lg:text-[2.75rem]">{pages.contactCta.heading}</h2>
                  <p className="mt-2 max-w-xl text-sm text-white/75 sm:mt-4 sm:text-lg">{pages.contactCta.text}</p>
                </div>
                <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-row sm:gap-3 lg:flex-col">
                  <a href={telHref(c.phone)} className={buttonClass("light", "lg", "w-full max-sm:min-h-11 max-sm:px-3 max-sm:text-sm")}>
                    <Phone className="h-4 w-4" aria-hidden /> <span>{pages.contactCta.button}<span className="hidden sm:inline"> · {c.phone}</span></span>
                  </a>
                  <a href={waHref(c.whatsapp)} target="_blank" rel="noopener noreferrer" className={buttonClass("ghost", "lg", "w-full border border-white/30 text-white hover:bg-white/10 max-sm:min-h-11 max-sm:px-3 max-sm:text-sm")}>
                    <MessageCircle className="h-4 w-4" aria-hidden /> <span>WhatsApp<span className="hidden sm:inline"> Us</span></span>
                  </a>
                </div>
              </div>
            </div>
          </Reveal>
        </Container>
      </section>
    </>
  );
}
