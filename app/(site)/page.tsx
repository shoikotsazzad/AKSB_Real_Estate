import { ArrowRight, Check, HeartHandshake, MessageCircle, Phone, ShieldCheck } from "lucide-react";
import { getContent } from "@/lib/repo/content";
import { buildMetadata } from "@/lib/seo";
import { STATUS_LABEL, locationName, sortByOrder, telHref, waHref } from "@/lib/format";
import type { Photo } from "@/lib/types";
import { Container, Eyebrow, SectionHeading } from "@/components/ui/Container";
import { ButtonLink, buttonClass } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { CountUp } from "@/components/ui/CountUp";
import { Img } from "@/components/ui/Img";
import { EnquireButton } from "@/components/site/Enquiry";
import { HeroCarousel } from "@/components/site/HeroCarousel";
import { FeaturedCard } from "@/components/site/ProjectCards";
import { ReviewsSlider } from "@/components/site/ReviewsSlider";
import { ProjectsMapSection } from "@/components/site/ProjectsMapSection";
import { PartnerStrip } from "@/components/site/PartnerStrip";

export const metadata = buildMetadata({
  title: "AKSB Properties Ltd. | Trusted Real Estate Developer in Dhaka",
  absolute: true,
  path: "/",
});

const fallback = (url: string, alt: string, w = 1600, h = 1000): Photo => ({ id: url, url, alt, w, h });

/** Headline with its last two words picked out in the brand green. */
function Highlight({ text }: { text: string }) {
  const words = text.trim().split(/\s+/);
  if (words.length < 4) return <>{text}</>;
  return (
    <>
      {words.slice(0, -2).join(" ")}{" "}
      <span className="bg-gradient-to-r from-moss to-sage bg-clip-text text-transparent italic">{words.slice(-2).join(" ")}</span>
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
      {/* OPENING: the project showcase. Staggered cards drift right → left; hover enlarges one. */}
      <section className="relative isolate overflow-hidden pt-8 sm:pt-12" aria-labelledby="showcase-heading">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(40rem_22rem_at_8%_0%,var(--color-mint),transparent_70%),radial-gradient(34rem_20rem_at_95%_10%,rgb(142_182_155/0.28),transparent_70%)]" />
        <Container className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <span className="animate-slide-up"><Eyebrow>{pages.hero.eyebrow}</Eyebrow></span>
            <h1 id="showcase-heading" className="mt-4 animate-slide-up font-display text-[2.1rem] leading-[1.05] tracking-tight [animation-delay:80ms] sm:text-5xl lg:text-[3.4rem]">
              <Highlight text={pages.hero.headline} />
            </h1>
            {pages.hero.text && <p className="mt-4 max-w-xl animate-slide-up text-sm leading-relaxed text-muted [animation-delay:160ms] sm:text-base">{pages.hero.text}</p>}
          </div>
          <div className="flex shrink-0 animate-slide-up gap-2 [animation-delay:220ms]">
            <ButtonLink href="/projects" size="md">
              {pages.hero.primaryCta} <ArrowRight className="h-4 w-4" aria-hidden />
            </ButtonLink>
            <EnquireButton className={buttonClass("secondary", "md")}>{pages.hero.secondaryCta}</EnquireButton>
          </div>
        </Container>

        <div className="relative mt-2">
          <p aria-hidden className="pointer-events-none absolute inset-x-0 bottom-2 -z-10 text-center font-display text-[24vw] leading-[0.8] font-medium tracking-tight whitespace-nowrap text-mint select-none lg:text-[17rem]">
            Projects
          </p>
          <HeroCarousel items={projects.map((p) => ({ project: p, location: loc(p.locationId) }))} />
        </div>
      </section>

      {/* FEATURED PROJECTS */}
      <section className="relative py-20 md:py-28" aria-labelledby="featured-heading">
        <Container>
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <Reveal>
              <SectionHeading eyebrow={pages.featured.eyebrow} title={pages.featured.heading} text={pages.featured.text} />
            </Reveal>
            <Reveal delay={100}>
              <ButtonLink href="/projects" variant="secondary">
                {pages.featured.button} <ArrowRight className="h-4 w-4" aria-hidden />
              </ButtonLink>
            </Reveal>
          </div>
          <div className="mt-12 grid gap-5 lg:auto-rows-[minmax(17rem,1fr)] lg:grid-cols-12">
            {featured.map((p, i) => (
              <Reveal key={p.id} delay={i * 110}
                className={i === 0 ? "h-[30rem] sm:h-[34rem] lg:col-span-7 lg:row-span-2 lg:h-auto" : "h-[24rem] lg:col-span-5 lg:h-auto"}>
                <FeaturedCard project={p} location={loc(p.locationId)} index={i} large={i === 0} />
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* WORKED WITH */}
      {content.partners.length > 0 && (
        <section className="border-y border-line bg-surface/60 py-12" aria-labelledby="partners-heading">
          <Container>
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:gap-12">
              <div className="shrink-0">
                <Eyebrow>{pages.partners.eyebrow}</Eyebrow>
                <h2 id="partners-heading" className="mt-3 font-display text-2xl">{pages.partners.heading}</h2>
              </div>
              <PartnerStrip partners={sortByOrder(content.partners)} />
            </div>
          </Container>
        </section>
      )}

      {/* REVIEWS + STATS */}
      <section className="py-20 md:py-28" aria-labelledby="reviews-heading">
        <Container className="grid gap-12 lg:grid-cols-[0.9fr_1.4fr] lg:gap-16">
          <Reveal>
            <div id="reviews-heading">
              <SectionHeading eyebrow={pages.reviews.eyebrow} title={pages.reviews.heading} text={pages.reviews.text} />
            </div>
            <dl className="mt-10 grid grid-cols-3 gap-3 lg:grid-cols-1 lg:gap-0 lg:divide-y lg:divide-line">
              {[
                { v: stats.happyFamilies, l: "Happy Families" },
                { v: stats.apartmentsHanded, l: "Apartments Handed Over" },
                { v: stats.recommendPct, l: "Would Recommend Us" },
              ].map((s) => (
                <div key={s.l} className="flex flex-col rounded-2xl bg-surface p-4 ring-1 ring-line lg:flex-row lg:items-baseline lg:justify-between lg:rounded-none lg:bg-transparent lg:px-0 lg:py-5 lg:ring-0">
                  <dt className="order-2 mt-1 text-xs text-muted lg:order-none lg:mt-0 lg:text-base">{s.l}</dt>
                  <dd className="font-display text-2xl sm:text-3xl lg:text-4xl"><CountUp value={s.v} /></dd>
                </div>
              ))}
            </dl>
          </Reveal>
          <Reveal delay={120}>
            <ReviewsSlider reviews={reviews} />
          </Reveal>
        </Container>
      </section>

      {/* WHAT MAKES US DIFFERENT: one compact band */}
      <section aria-labelledby="different-heading">
        <Container>
          <Reveal>
            <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-deep via-forest to-moss p-6 text-white sm:p-8">
              <div aria-hidden className="pointer-events-none absolute -right-16 -bottom-24 h-64 w-64 rounded-full bg-sage/25 blur-3xl" />
              <div className="relative grid gap-6 lg:grid-cols-[1fr_auto] lg:items-center lg:gap-10">
                <div>
                  <Eyebrow tone="dark">{pages.different.eyebrow}</Eyebrow>
                  <h2 id="different-heading" className="mt-3 font-display text-2xl leading-tight sm:text-3xl">{pages.different.heading}</h2>
                  <p className="mt-2 max-w-lg text-sm text-white/65">{pages.different.text}</p>
                </div>
                <dl className="grid grid-cols-3 gap-2 sm:gap-3">
                  {pages.different.cards.map((card, i) => (
                    <div key={card.title + i} className="group rounded-2xl border border-white/10 bg-white/[0.06] px-3 py-3 transition duration-300 hover:-translate-y-1 hover:border-sage/50 hover:bg-white/[0.1] sm:px-5 sm:py-4">
                      <dt className="order-2 text-[11px] text-white/60 sm:text-xs">{card.text}</dt>
                      <dd className="font-display text-xl whitespace-nowrap text-mint sm:text-2xl"><CountUp value={card.title} /></dd>
                    </div>
                  ))}
                </dl>
              </div>
              <ul className="relative mt-5 flex flex-wrap gap-2 border-t border-white/10 pt-5" aria-label={pages.different.promisesHeading}>
                {pages.different.promises.map((p) => (
                  <li key={p} className="flex items-center gap-2 rounded-full bg-white/[0.07] py-1.5 pr-3.5 pl-1.5 text-xs text-white/85 transition hover:bg-white/[0.14] sm:text-sm">
                    <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sage text-deep"><Check className="h-3 w-3" aria-hidden /></span>
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </Container>
      </section>

      {/* CARE AFTER HANDOVER + UNCOMPROMISING QUALITY: two photo cards */}
      <section className="py-20 md:py-28">
        <Container className="grid gap-5 md:grid-cols-2">
          {[
            { block: pages.blocks.care, Icon: HeartHandshake, img: fallback("/images/seed/interior-1.jpg", "Finished apartment living room", 1600, 1200) },
            { block: pages.blocks.quality, Icon: ShieldCheck, img: fallback("/images/seed/construction-1.jpg", "Engineers supervising construction on site", 1600, 1060) },
          ].map(({ block, Icon, img }, i) => (
            <Reveal key={block.title} delay={i * 120} className={i ? "md:mt-16" : ""}>
              <article className="group relative isolate flex aspect-[4/5] flex-col justify-end overflow-hidden rounded-[2rem] bg-forest p-6 text-white sm:aspect-[5/4] sm:p-8 md:aspect-[4/5] lg:aspect-[5/4.4]">
                <Img photo={block.image ?? img} sizes="(min-width:768px) 50vw, 100vw" className="-z-10 transition-transform duration-[1.4s] ease-out group-hover:scale-[1.07]" />
                <div className="absolute inset-0 -z-10 bg-gradient-to-t from-deep via-deep/55 to-deep/0 transition-opacity duration-500" aria-hidden />
                <div className="sheen absolute inset-0" aria-hidden />
                <span className="absolute top-6 left-6 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-mint/90 text-deep backdrop-blur transition duration-500 group-hover:rotate-[-8deg] group-hover:bg-white sm:top-8 sm:left-8">
                  <Icon className="h-6 w-6" aria-hidden />
                </span>
                <div className="transition-transform duration-500 group-hover:-translate-y-2">
                  <h2 className="font-display text-3xl leading-tight sm:text-4xl">{block.title}</h2>
                  <span className="mt-4 block h-0.5 w-12 rounded-full bg-sage transition-all duration-700 group-hover:w-28" aria-hidden />
                  <p className="mt-4 max-w-md text-sm leading-relaxed text-white/80 sm:text-base">{block.text}</p>
                </div>
              </article>
            </Reveal>
          ))}
        </Container>
      </section>

      {/* PROJECT LOCATIONS */}
      <section className="pb-20 md:pb-28" aria-labelledby="locations-heading">
        <Container>
          <Reveal>
            <div id="locations-heading">
              <SectionHeading eyebrow={pages.locations.eyebrow} title={pages.locations.heading} text={pages.locations.text} />
            </div>
          </Reveal>
          <Reveal delay={100} className="mt-10">
            <ProjectsMapSection
              projects={projects.map((p) => ({ id: p.id, name: p.name, slug: p.slug, location: loc(p.locationId), status: STATUS_LABEL[p.status], lat: p.lat, lng: p.lng }))}
              office={{ lat: c.lat, lng: c.lng, address: c.address, mapsUrl: c.mapsUrl }}
            />
          </Reveal>
        </Container>
      </section>

      {/* CONTACT CTA */}
      <section aria-labelledby="cta-heading">
        <Container>
          <Reveal>
            <div className="relative isolate overflow-hidden rounded-[2rem] bg-deep p-8 text-white sm:p-12 md:rounded-[2.5rem] lg:p-16">
              <Img photo={fallback("/images/seed/exterior-2.jpg", "", 1600, 1067)} sizes="(min-width:1280px) 1280px, 100vw" className="-z-10 opacity-35" />
              <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-deep via-deep/90 to-moss/60" />
              <div aria-hidden className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 animate-float rounded-full bg-sage/30 blur-3xl" />
              <div className="relative grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-center">
                <div>
                  <h2 id="cta-heading" className="font-display text-3xl leading-tight sm:text-4xl lg:text-5xl">{pages.contactCta.heading}</h2>
                  <p className="mt-4 max-w-xl text-base text-white/75 sm:text-lg">{pages.contactCta.text}</p>
                </div>
                <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
                  <a href={telHref(c.phone)} className={buttonClass("light", "lg", "w-full")}>
                    <Phone className="h-4 w-4" aria-hidden /> {pages.contactCta.button} · {c.phone}
                  </a>
                  <a href={waHref(c.whatsapp)} target="_blank" rel="noopener noreferrer" className={buttonClass("ghost", "lg", "w-full border border-white/30 text-white hover:bg-white/10")}>
                    <MessageCircle className="h-4 w-4" aria-hidden /> WhatsApp Us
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
