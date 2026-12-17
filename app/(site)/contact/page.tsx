import { Clock, Mail, MapPin, MessageCircle, Navigation, Phone } from "lucide-react";
import { getContent } from "@/lib/repo/content";
import { buildMetadata } from "@/lib/seo";
import { STATUS_LABEL, locationName, sortByOrder, telHref, waHref } from "@/lib/format";
import { Container, Eyebrow } from "@/components/ui/Container";
import { buttonClass } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { EnquiryForm } from "@/components/site/Enquiry";
import { ProjectsMapSection } from "@/components/site/ProjectsMapSection";

export const metadata = buildMetadata({
  title: "Contact Us",
  description: "Contact AKSB Properties Ltd. in Mirpur DOHS, Dhaka. Call, WhatsApp or send an enquiry about our apartment projects and book a site visit.",
  path: "/contact",
});

export default async function ContactPage({ searchParams }: PageProps<"/contact">) {
  const content = await getContent();
  const { pages, settings } = content;
  const c = settings.contact;
  const projects = sortByOrder(content.projects);
  const sp = await searchParams;
  const pre = typeof sp.project === "string" ? projects.find((p) => p.slug === sp.project)?.id ?? "" : "";

  const directions = `https://www.google.com/maps/dir/?api=1&destination=${c.lat},${c.lng}`;
  const items = [
    { Icon: MapPin, label: "Head Office", value: c.address, href: c.mapsUrl, external: true },
    { Icon: Phone, label: "Phone", value: c.phone, href: telHref(c.phone) },
    { Icon: Mail, label: "Email", value: c.email, href: `mailto:${c.email}` },
    { Icon: Clock, label: "Office Hours", value: c.hours },
  ];

  return (
    <>
      <section className="pt-10 pb-12 md:pt-16">
        <Container>
          <span className="animate-slide-up"><Eyebrow>Contact</Eyebrow></span>
          <h1 className="mt-5 max-w-3xl animate-slide-up font-display text-4xl leading-[1.05] [animation-delay:80ms] sm:text-5xl lg:text-6xl">{pages.contactPage.heading}</h1>
          <p className="mt-5 max-w-2xl animate-slide-up text-base text-muted [animation-delay:160ms] sm:text-lg">{pages.contactPage.text}</p>
        </Container>
      </section>

      <section className="pb-20 md:pb-28">
        <Container className="grid gap-6 lg:grid-cols-[1fr_1.5fr]">
          <Reveal className="space-y-4">
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
              {items.map(({ Icon, label, value, href, external }) => (
                <li key={label} className="flex gap-4 rounded-3xl bg-surface p-5 ring-1 ring-line">
                  <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-mist"><Icon className="h-5 w-5" aria-hidden /></span>
                  <div className="min-w-0">
                    <p className="text-xs font-medium tracking-wide text-muted uppercase">{label}</p>
                    {href ? (
                      <a href={href} {...(external && { target: "_blank", rel: "noopener noreferrer" })} className="mt-1 flex min-h-11 items-center break-words font-medium hover:underline">
                        {value}
                      </a>
                    ) : (
                      <p className="mt-1 font-medium">{value}</p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
            <div className="grid grid-cols-2 gap-3">
              <a href={directions} target="_blank" rel="noopener noreferrer" className={buttonClass("primary", "lg")}>
                <Navigation className="h-4 w-4" aria-hidden /> Get Directions
              </a>
              <a href={waHref(c.whatsapp)} target="_blank" rel="noopener noreferrer" className={buttonClass("secondary", "lg")}>
                <MessageCircle className="h-4 w-4" aria-hidden /> WhatsApp
              </a>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <div id="enquire" className="scroll-mt-28 rounded-[2rem] bg-surface p-5 ring-1 ring-line sm:p-8">
              <h2 className="font-display text-2xl sm:text-3xl">Send an Enquiry</h2>
              <p className="mt-1 mb-6 text-sm text-muted">Fields marked * are required.</p>
              <EnquiryForm
                projects={projects.map((p) => ({ id: p.id, name: p.name }))}
                defaultProjectId={pre}
                note={pages.contactPage.formNote}
                whatsapp={c.whatsapp}
              />
            </div>
          </Reveal>
        </Container>
      </section>

      <section className="pb-8" aria-labelledby="map-heading">
        <Container>
          <Reveal>
            <h2 id="map-heading" className="font-display text-3xl sm:text-4xl">Head office & project locations</h2>
            <p className="mt-2 text-muted">Tap a project to highlight it on the map.</p>
          </Reveal>
          <Reveal delay={80} className="mt-8">
            <ProjectsMapSection
              projects={projects.map((p) => ({ id: p.id, name: p.name, slug: p.slug, location: locationName(content, p.locationId), status: STATUS_LABEL[p.status], lat: p.lat, lng: p.lng }))}
              office={{ lat: c.lat, lng: c.lng, address: c.address, mapsUrl: c.mapsUrl }}
            />
          </Reveal>
        </Container>
      </section>
    </>
  );
}
