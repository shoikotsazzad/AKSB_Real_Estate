import { getContent } from "@/lib/repo/content";
import { breadcrumbLd, buildMetadata, abs } from "@/lib/seo";
import { JsonLd } from "@/components/site/JsonLd";
import { STATUS_LABEL, coverOf, locationName, sortByOrder } from "@/lib/format";
import { Container, Eyebrow } from "@/components/ui/Container";
import { ProjectsExplorer } from "@/components/site/ProjectsExplorer";

export const metadata = buildMetadata({
  title: "Apartment Projects & Flats for Sale in Dhaka",
  description: "Ongoing, upcoming and completed apartment projects by AKSB Properties Ltd. Flats for sale in ECB, Kalshi, Bashundhara R/A and across Dhaka, Bangladesh.",
  path: "/projects",
});

export default async function ProjectsPage({ searchParams }: PageProps<"/projects">) {
  const content = await getContent();
  const sp = await searchParams;
  const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : "");
  // Every location managed in the dashboard appears in the filter (empty ones show the empty state).
  const locations = sortByOrder(content.locations);
  const page = content.pages.projectsPage;

  const all = sortByOrder(content.projects.filter((p) => !p.isSample));

  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "Projects", path: "/projects" }])} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "AKSB Properties apartment projects in Dhaka",
          numberOfItems: all.length,
          itemListElement: all.map((p, i) => ({
            "@type": "ListItem",
            position: i + 1,
            url: abs(`/projects/${p.slug}`),
            name: `${p.name} (${STATUS_LABEL[p.status]}), ${locationName(content, p.locationId)}`,
            image: abs(coverOf(p).url),
          })),
        }}
      />
      <section className="pt-6 pb-6 md:pt-16 md:pb-14">
        <Container>
          <span className="animate-slide-up"><Eyebrow>{page.eyebrow}</Eyebrow></span>
          <div className="mt-4 grid gap-3 sm:mt-5 sm:gap-4 lg:grid-cols-[1.4fr_1fr] lg:items-end">
            <h1 className="animate-slide-up font-display text-[1.95rem] leading-[1.1] font-bold tracking-[-0.035em] [animation-delay:80ms] sm:text-5xl lg:text-[3.4rem]">{page.heading}</h1>
            <p className="animate-slide-up text-sm text-muted [animation-delay:160ms] sm:text-lg">{page.text}</p>
          </div>
        </Container>
      </section>
      <section className="pb-8">
        <Container>
          <ProjectsExplorer
            projects={sortByOrder(content.projects)}
            locations={locations}
            initial={{ status: one(sp.status), location: one(sp.location), sort: one(sp.sort) }}
          />
        </Container>
      </section>
    </>
  );
}
