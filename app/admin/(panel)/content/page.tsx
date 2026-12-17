import { getContent } from "@/lib/repo/content";
import { PageHeaderStatic } from "@/components/admin/PageHeaderStatic";
import { PagesForm } from "@/components/admin/PagesForm";

export const metadata = { title: "Page content" };

export default async function ContentAdmin() {
  const { pages, updatedAt } = await getContent();
  return (
    <div className="max-w-5xl">
      <PageHeaderStatic title="Page content" text="Headings, text, buttons and images for each page." />
      <PagesForm key={updatedAt} pages={pages} />
    </div>
  );
}
