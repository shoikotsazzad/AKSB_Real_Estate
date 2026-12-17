import { notFound } from "next/navigation";
import { getContent } from "@/lib/repo/content";
import { sortByOrder } from "@/lib/format";
import { ProjectForm } from "@/components/admin/ProjectForm";

export const metadata = { title: "Edit project" };

export default async function EditProject({ params }: PageProps<"/admin/projects/[id]">) {
  const [{ id }, { projects, locations }] = await Promise.all([params, getContent()]);
  const project = projects.find((p) => p.id === id);
  if (!project) notFound();
  return <ProjectForm key={project.id + project.updatedAt} project={project} projects={sortByOrder(projects)} locations={sortByOrder(locations)} />;
}
