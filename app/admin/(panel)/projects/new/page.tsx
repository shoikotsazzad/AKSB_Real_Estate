import { getContent } from "@/lib/repo/content";
import { sortByOrder } from "@/lib/format";
import { ProjectForm } from "@/components/admin/ProjectForm";

export const metadata = { title: "Add project" };

export default async function NewProject() {
  const { projects, locations } = await getContent();
  return <ProjectForm projects={sortByOrder(projects)} locations={sortByOrder(locations)} />;
}
