import { getContent } from "@/lib/repo/content";
import { sortByOrder } from "@/lib/format";
import { PageHeaderStatic } from "@/components/admin/PageHeaderStatic";
import { ProjectsTable } from "@/components/admin/ProjectsTable";

export const metadata = { title: "Projects" };

export default async function ProjectsAdmin({ searchParams }: PageProps<"/admin/projects">) {
  const [{ projects, locations }, sp] = await Promise.all([getContent(), searchParams]);
  return (
    <>
      <PageHeaderStatic title="Projects" text="Add, edit, duplicate, reorder or delete projects. Change status straight from the table." />
      <ProjectsTable projects={sortByOrder(projects)} locations={sortByOrder(locations)} initialStatus={typeof sp.status === "string" ? sp.status : "all"} />
    </>
  );
}
