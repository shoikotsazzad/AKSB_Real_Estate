import { getContent } from "@/lib/repo/content";
import { sortByOrder } from "@/lib/format";
import { PageHeaderStatic } from "@/components/admin/PageHeaderStatic";
import { TeamEditor } from "@/components/admin/editors";

export const metadata = { title: "Leadership" };

export default async function TeamAdmin() {
  const { leaders } = await getContent();
  return (
    <div className="max-w-3xl">
      <PageHeaderStatic title="Leadership Team" text="Shown on the About page with clickable email and phone." />
      <TeamEditor leaders={sortByOrder(leaders)} />
    </div>
  );
}
