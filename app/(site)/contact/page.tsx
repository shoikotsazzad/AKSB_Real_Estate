import { Clock, Mail, MapPin, MessageCircle, Navigation, Phone } from "lucide-react";
import { getContent } from "@/lib/repo/content";
import { ORG_ID, abs, breadcrumbLd, buildMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/site/JsonLd";
import { sortByOrder, telHref, waHref } from "@/lib/format";
import { Container, Eyebrow } from "@/components/ui/Container";
import { buttonClass } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { EnquiryForm } from "@/components/site/Enquiry";
import { OfficeMap } from "@/components/site/ProjectsMapSection";

export async function generateMetadata() {
  const { phone } = (await getContent()).settings.contact;
  return buildMetadata({
    title: "Contact Us: Head Office in Mirpur DOHS, Dhaka",
    description: `Contact AKSB Properties Ltd., real estate developer in Mirpur DOHS, Dhaka. Call or WhatsApp ${phone}, send an enquiry or book a site visit.`,
    path: "/contact",
  });
}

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
    { Icon: Mail, label: "Email", value: c.email, href: `mailto:${c.email}` },
    { Icon: Phone, label: "Phone", value: c.phone, href: telHref(c.phone) },
    { Icon: Clock, label: "Office Hours", value: c.hours },
  ];

  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "Contact Us", path: "/contact" }])} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "ContactPage", name: "Contact AKSB Properties Ltd.", url: abs("/contact"), about: { "@id": ORG_ID } }} />
      <section className="pt-6 pb-12 md:pt-16">
        <Container>
          <span className="animate-slide-up"><Eyebrow>Contact</Eyebrow></span>
          <h1 className="mt-4 max-w-3xl animate-slide-up sm:mt-5 font-display text-[1.95rem] leading-[1.1] font-bold tracking-[-0.035em] [animation-delay:80ms] sm:text-5xl lg:text-[3.4rem]">{pages.contactPage.heading}</h1>
          <p className="mt-3 max-w-2xl animate-slide-up text-sm text-muted [animation-delay:160ms] sm:mt-5 sm:text-lg">{pages.contactPage.text}</p>
        </Container>
      </section>

      <section className="pb-14 md:pb-28">
        <Container className="grid gap-5 sm:gap-6 lg:grid-cols-[1fr_1.5fr]">
          <Reveal className="flex flex-col gap-3 sm:gap-4 lg:gap-3">
            <ul className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:flex-1 lg:auto-rows-fr lg:grid-cols-1">
              {items.map(({ Icon, label, value, href, external }) => (
                <li key={label} className={`flex gap-3 bg-surface p-4 ring-1 ring-line ring-inset sm:flex-row sm:gap-4 sm:p-5 lg:items-center ${label === "Head Office" || label === "Email" ? "col-span-2 items-center sm:col-span-1 sm:items-start lg:items-center" : "flex-col"}`}>
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center bg-mint text-moss sm:h-11 sm:w-11"><Icon className="h-5 w-5" aria-hidden /></span>
                  <div className="min-w-0">
                    <p className="text-xs font-medium tracking-wide text-muted uppercase">{label}</p>
                    {href ? (
                      <a href={href} {...(external && { target: "_blank", rel: "noopener noreferrer" })} className="mt-0.5 flex min-h-11 items-center text-sm font-medium break-words hover:text-moss hover:underline sm:mt-1 sm:text-base lg:min-h-0">
                        {value}
                      </a>
                    ) : (
                      <p className="mt-0.5 flex min-h-11 items-center text-sm font-medium sm:mt-1 sm:text-base lg:min-h-0">{value}</p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
              <a href={directions} target="_blank" rel="noopener noreferrer" className={buttonClass("primary", "lg", "max-sm:min-h-11 max-sm:px-3 max-sm:text-sm")}>
                <Navigation className="h-4 w-4" aria-hidden /> Get Directions
              </a>
              <a href={waHref(c.whatsapp)} target="_blank" rel="noopener noreferrer" className={buttonClass("secondary", "lg", "max-sm:min-h-11 max-sm:px-3 max-sm:text-sm")}>
                <MessageCircle className="h-4 w-4" aria-hidden /> WhatsApp
              </a>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <div id="enquire" className="h-full scroll-mt-28 bg-surface p-5 ring-1 ring-line ring-inset sm:p-8">
              <h2 className="font-display text-2xl sm:text-3xl">Send an Enquiry</h2>
              <p className="mt-1 mb-5 text-xs text-muted sm:mb-6 sm:text-sm">Fields marked * are required.</p>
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
            <h2 id="map-heading" className="font-display text-[1.7rem] leading-tight sm:text-4xl">Visit Our Head Office</h2>
            <p className="mt-2 text-sm text-muted sm:text-base">Come and talk to us about any AKSB project.</p>
          </Reveal>
          <Reveal delay={80} className="mt-6 sm:mt-8">
            <OfficeMap office={{ lat: c.lat, lng: c.lng, address: c.address, mapsUrl: c.mapsUrl }} />
          </Reveal>
        </Container>
      </section>
    </>
  );
}
