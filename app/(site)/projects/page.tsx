import { getContent } from "@/lib/repo/content";
import { buildMetadata } from "@/lib/seo";
import { sortByOrder } from "@/lib/format";
import { Container, Eyebrow } from "@/components/ui/Container";
import { ProjectsExplorer } from "@/components/site/ProjectsExplorer";

export const metadata = buildMetadata({
  title: "Projects",
  description: "Explore ongoing, upcoming and completed apartment projects by AKSB Properties Ltd. in ECB, Kalshi, Bashundhara R/A and across Dhaka.",
  path: "/projects",
});

export default async function ProjectsPage({ searchParams }: PageProps<"/projects">) {
  const content = await getContent();
  const sp = await searchParams;
  const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : "");
  // Every location managed in the dashboard appears in the filter (empty ones show the empty state).
  const locations = sortByOrder(content.locations);
  const page = content.pages.projectsPage;

  return (
    <>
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
