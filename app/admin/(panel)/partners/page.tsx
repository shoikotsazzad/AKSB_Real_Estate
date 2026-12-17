import { getContent } from "@/lib/repo/content";
import { sortByOrder } from "@/lib/format";
import { PageHeaderStatic } from "@/components/admin/PageHeaderStatic";
import { PartnersEditor } from "@/components/admin/editors";

export const metadata = { title: "Partners" };

export default async function PartnersAdmin() {
  const { partners } = await getContent();
  return (
    <div className="max-w-3xl">
      <PageHeaderStatic title="Clients & Partners" text="Companies shown in the “Worked With” strip on the home page." />
      <PartnersEditor partners={sortByOrder(partners)} />
    </div>
  );
}
