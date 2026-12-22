import { notFound } from "next/navigation";
import { Building, CalendarDays, CheckCircle2, Layers, MapPin, Navigation, Phone, Ruler, Sparkles } from "lucide-react";
import { getContent } from "@/lib/repo/content";
import { buildMetadata } from "@/lib/seo";
import { STATUS_LABEL, coverOf, locationName, orderedPhotos, sizeRange, sortByOrder, telHref } from "@/lib/format";
import { colorOf, colorVars } from "@/lib/projectColors";
import { Container, Eyebrow } from "@/components/ui/Container";
import { ButtonLink, buttonClass } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { Img } from "@/components/ui/Img";
import { EnquiryForm } from "@/components/site/Enquiry";
import { ProjectGallery } from "@/components/site/ProjectGallery";
import { ProjectCard } from "@/components/site/ProjectCards";
import { MapView } from "@/components/map/MapView";
import { JsonLd } from "@/components/site/JsonLd";
import { ORG_ID, abs, breadcrumbLd } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const content = await getContent();
  const p = content.projects.find((x) => x.slug === slug);
  if (!p) return buildMetadata({ title: "Project not found", path: `/projects/${slug}` });
  const loc = locationName(content, p.locationId);
  return buildMetadata({
    title: `${p.name}: Apartments in ${loc}, Dhaka`,
    description: `${p.name}, ${STATUS_LABEL[p.status].toLowerCase()} project by AKSB Properties Ltd. in ${loc}, Dhaka: ${sizeRange(p)} apartments, ${p.storeys} storeys, ${p.dateLabel === "launch" ? "launch" : "handover"} ${p.date}. ${p.description}`,
    path: `/projects/${p.slug}`,
    image: coverOf(p).url,
    noindex: p.isSample, // demo projects stay out of Google
  });
}

export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const content = await getContent();
  const p = content.projects.find((x) => x.slug === slug);
  if (!p) notFound();

  const loc = locationName(content, p.locationId);
  const photos = orderedPhotos(p);
  const cover = coverOf(p);
  const c = content.settings.contact;
  const related = sortByOrder(content.projects)
    .filter((x) => x.id !== p.id)
    .sort((a, b) => Number(b.locationId === p.locationId) - Number(a.locationId === p.locationId) || Number(b.status === p.status) - Number(a.status === p.status))
    .slice(0, 4);

  const facts = [
    { Icon: MapPin, label: "Address", value: p.address || `${loc}, Dhaka` },
    { Icon: Layers, label: "Status", value: STATUS_LABEL[p.status] },
    { Icon: Ruler, label: "Apartment Size", value: sizeRange(p) },
    { Icon: Building, label: "Storeys", value: p.storeys },
    { Icon: CalendarDays, label: p.dateLabel === "launch" ? "Launch" : "Handover", value: p.date },
  ];
  const sections = [
    { id: "glance", label: "At a Glance" },
    ...(p.features.length ? [{ id: "features", label: "Features" }] : []),
    { id: "gallery", label: "Gallery" },
    { id: "location", label: "Location" },
    { id: "enquire", label: "Enquire" },
  ];
  const directions = `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}`;

  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "Projects", path: "/projects" }, { name: p.name, path: `/projects/${p.slug}` }])} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ApartmentComplex",
          "@id": `${abs(`/projects/${p.slug}`)}#project`,
          name: p.name,
          description: `${STATUS_LABEL[p.status]} residential project by AKSB Properties Ltd. in ${loc}, Dhaka. ${sizeRange(p)} apartments, ${p.storeys} storeys, ${p.dateLabel === "launch" ? "launch" : "handover"} ${p.date}. ${p.description}`,
          url: abs(`/projects/${p.slug}`),
          image: [cover, ...photos.filter((x) => x.id !== cover.id)].slice(0, 8).map((x) => abs(x.url)),
          address: { "@type": "PostalAddress", streetAddress: p.address || `${loc}, Dhaka`, addressLocality: "Dhaka", addressRegion: "Dhaka Division", addressCountry: "BD" },
          geo: { "@type": "GeoCoordinates", latitude: p.lat, longitude: p.lng },
          containedInPlace: { "@type": "Place", name: `${loc}, Dhaka, Bangladesh` },
          ...(p.features.length && { amenityFeature: p.features.map((f) => ({ "@type": "LocationFeatureSpecification", name: f, value: true })) }),
          tourBookingPage: abs(`/contact?project=${p.slug}`),
          telephone: c.phone,
          subjectOf: { "@type": "WebPage", url: abs(`/projects/${p.slug}`), publisher: { "@id": ORG_ID } },
        }}
      />

      {/* HERO */}
      <section className="px-2 pt-2 sm:px-4">
        <div className="relative isolate flex min-h-[58svh] items-end overflow-hidden bg-ink sm:min-h-[70svh] md:items-center">
          <Img photo={cover} priority sizes="100vw" className="-z-10 animate-fade-in" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-deep/80 via-deep/35 to-black/25" aria-hidden />
          <Container className="py-8 text-center text-white md:py-20">
            <p style={colorVars(p)} className="flex animate-slide-up items-center justify-center gap-3 text-xs font-medium tracking-[0.2em] text-white/85 uppercase sm:text-sm">
              Residential
              <span className="bg-(--pc) px-3 py-1 font-semibold tracking-[0.12em] text-(--pc-fg) ring-1 ring-(--pc-edge)/60">{STATUS_LABEL[p.status]}</span>
            </p>
            <h1 className="mt-3 animate-slide-up font-display text-[2rem] leading-[1.08] font-bold tracking-[-0.035em] [animation-delay:80ms] sm:mt-4 sm:text-5xl lg:text-6xl">{p.name}</h1>
            <p className="mt-2 flex animate-slide-up items-center justify-center gap-2 text-sm text-white/85 [animation-delay:140ms] sm:mt-3 sm:text-lg">
              <MapPin className="h-4 w-4" aria-hidden /> {loc}, Dhaka
            </p>
            <div className="mt-6 grid animate-slide-up grid-cols-2 justify-center gap-2.5 [animation-delay:200ms] sm:mt-8 sm:flex sm:gap-3">
              <a href={telHref(c.phone)} className={buttonClass("light", "lg", "max-sm:min-h-11 max-sm:px-3 max-sm:text-sm")}><Phone className="h-4 w-4" aria-hidden /> Book a Site Visit</a>
              <a href="#gallery" className={buttonClass("ghost", "lg", "border border-white/40 text-white hover:bg-white/10 max-sm:min-h-11 max-sm:px-3 max-sm:text-sm")}>View Gallery</a>
            </div>
          </Container>
        </div>
      </section>

      {/* STICKY SECTION NAV */}
      <nav aria-label="Project sections" className="sticky top-14 z-30 mt-3 sm:mt-4 md:top-16 lg:top-20">
        <Container>
          <ul className="no-scrollbar flex gap-1 overflow-x-auto bg-forest p-1.5 text-sm text-white/75 shadow-lg ring-1 ring-moss">
            {sections.map((s) => (
              <li key={s.id} className="shrink-0">
                <a href={`#${s.id}`} className="inline-flex min-h-10 items-center px-3.5 transition hover:bg-mint hover:text-deep sm:px-4">{s.label}</a>
              </li>
            ))}
          </ul>
        </Container>
      </nav>

      {/* AT A GLANCE */}
      <section id="glance" className="scroll-mt-36 py-12 md:py-24">
        <Container className="grid gap-6 sm:gap-10 lg:grid-cols-2 lg:gap-16">
          <Reveal>
            <div className="relative aspect-[4/3] overflow-hidden bg-mist sm:aspect-[4/5]">
              <Img photo={photos[1] ?? cover} sizes="(min-width:1024px) 50vw, 100vw" />
            </div>
          </Reveal>
          <Reveal delay={100}>
            <Eyebrow>Project overview</Eyebrow>
            <h2 className="mt-3 font-display text-[1.7rem] sm:mt-4 sm:text-4xl lg:text-[2.75rem]">At a Glance</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted sm:mt-4 sm:text-lg">{p.description}</p>
            <dl className="mt-6 divide-y divide-line bg-surface px-4 ring-1 ring-line sm:mt-8 sm:px-5">
              {facts.map(({ Icon, label, value }) => (
                <div key={label} className="relative flex min-h-16 flex-col justify-center py-3 pl-[3.25rem] sm:min-h-[4.75rem] sm:py-4 sm:pl-[3.75rem]">
                  <dt className="text-xs text-muted">
                    <span className="absolute top-1/2 left-0 inline-flex -translate-y-1/2 h-10 w-10 shrink-0 items-center justify-center bg-mint text-moss sm:h-11 sm:w-11"><Icon className="h-5 w-5" strokeWidth={1.5} aria-hidden /></span>
                    {label}
                  </dt>
                  <dd className="font-medium">{value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <a href={telHref(c.phone)} className={buttonClass("primary", "lg")}><Phone className="h-4 w-4" aria-hidden /> Call About This Project</a>
            </div>
          </Reveal>
        </Container>
      </section>

      {/* FEATURES */}
      {p.features.length > 0 && (
        <section id="features" className="scroll-mt-36 pb-12 md:pb-24">
          <Container>
            <Reveal>
              <h2 className="text-center font-display text-[1.7rem] sm:text-4xl lg:text-[2.75rem]">Features & Amenities</h2>
            </Reveal>
            <ul className="mt-6 grid grid-cols-2 overflow-hidden bg-line sm:mt-10 ring-1 ring-line [gap:1px] md:grid-cols-3 lg:grid-cols-5">
              {p.features.map((f, i) => (
                <Reveal as="li" key={f + i} delay={(i % 5) * 60} className="flex min-h-28 flex-col items-center justify-center gap-2.5 bg-surface p-4 text-center transition hover:bg-mint/50 sm:min-h-36 sm:gap-3 sm:p-5">
                  {i % 2 ? <Sparkles className="h-6 w-6 text-moss sm:h-7 sm:w-7" strokeWidth={1.3} aria-hidden /> : <CheckCircle2 className="h-6 w-6 text-moss sm:h-7 sm:w-7" strokeWidth={1.3} aria-hidden />}
                  <span className="text-[13px] font-medium sm:text-sm">{f}</span>
                </Reveal>
              ))}
            </ul>
          </Container>
        </section>
      )}

      {/* GALLERY */}
      <section id="gallery" className="scroll-mt-36 bg-mist py-12 md:py-24">
        <Container>
          <Reveal>
            <h2 className="mb-6 text-center font-display text-[1.7rem] sm:mb-8 sm:text-4xl lg:text-[2.75rem]">Gallery</h2>
          </Reveal>
          <ProjectGallery photos={photos} name={p.name} />
        </Container>
      </section>

      {/* LOCATION MAP */}
      <section id="location" className="scroll-mt-36 py-12 md:py-24">
        <Container>
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <Reveal>
              <h2 className="font-display text-[1.7rem] sm:text-4xl lg:text-[2.75rem]">Location Map</h2>
              <p className="mt-2 text-sm text-muted sm:text-base">{p.address || `${loc}, Dhaka`}</p>
            </Reveal>
            <a href={directions} target="_blank" rel="noopener noreferrer" className={buttonClass("secondary")}>
              <Navigation className="h-4 w-4" aria-hidden /> Get Directions
            </a>
          </div>
          <Reveal delay={80} className="mt-6 sm:mt-8">
            <div className="h-[300px] overflow-hidden ring-1 ring-line sm:h-[380px] md:h-[480px]">
              <MapView zoom={15} pins={[{ id: p.id, lat: p.lat, lng: p.lng, title: p.name, subtitle: `${STATUS_LABEL[p.status]} · ${loc}`, href: directions, active: true, color: colorOf(p).bg, edge: colorOf(p).edge }]} />
            </div>
          </Reveal>
        </Container>
      </section>

      {/* ENQUIRY */}
      <section id="enquire" className="scroll-mt-36" aria-labelledby="enquire-heading">
        <Container>
          <div className="bg-gradient-to-br from-deep via-forest to-pine px-5 py-10 text-white sm:px-10 md:py-16 lg:px-16">
            <div className="mx-auto max-w-3xl">
              <h2 id="enquire-heading" className="text-center font-display text-[1.7rem] sm:text-4xl lg:text-[2.75rem]">Interested in {p.name}?</h2>
              <p className="mt-3 mb-8 text-center text-sm text-white/70 sm:mb-10 sm:text-base">Leave your details and our sales team will call you to share prices, floor plans and a site visit time.</p>
              <EnquiryForm
                tone="dark"
                projects={sortByOrder(content.projects).map((x) => ({ id: x.id, name: x.name }))}
                defaultProjectId={p.id}
                note={content.pages.contactPage.formNote}
                whatsapp={c.whatsapp}
              />
            </div>
          </div>
        </Container>
      </section>

      {/* RELATED */}
      {related.length > 0 && (
        <section className="pt-20 md:pt-28" aria-labelledby="related-heading">
          <Container>
            <div className="flex items-end justify-between gap-4">
              <h2 id="related-heading" className="font-display text-[1.7rem] sm:text-4xl lg:text-[2.75rem]">Related Projects</h2>
              <ButtonLink href="/projects" variant="secondary" className="shrink-0">View All</ButtonLink>
            </div>
            <div className="mt-10 grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((r, i) => (
                <Reveal key={r.id} delay={i * 80}>
                  <ProjectCard project={r} location={locationName(content, r.locationId)} />
                </Reveal>
              ))}
            </div>
          </Container>
        </section>
      )}
    </>
  );
}
