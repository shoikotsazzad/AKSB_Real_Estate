import { getContent } from "@/lib/repo/content";
import { sortByOrder } from "@/lib/format";
import { PageHeaderStatic } from "@/components/admin/PageHeaderStatic";
import { LocationsEditor } from "@/components/admin/editors";

export const metadata = { title: "Locations" };

export default async function LocationsAdmin() {
  const { locations, projects } = await getContent();
  return (
    <div className="max-w-3xl">
      <PageHeaderStatic title="Locations" text="Areas shown in the project location filter. A location used by a project cannot be deleted." />
      <LocationsEditor locations={sortByOrder(locations)} projects={projects.map(({ id, name, locationId }) => ({ id, name, locationId }))} />
    </div>
  );
}
