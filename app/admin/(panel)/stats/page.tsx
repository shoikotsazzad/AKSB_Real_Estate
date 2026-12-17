import { getContent } from "@/lib/repo/content";
import { PageHeaderStatic } from "@/components/admin/PageHeaderStatic";
import { StatsForm } from "@/components/admin/forms";

export const metadata = { title: "Statistics" };

export default async function StatsAdmin() {
  const { stats } = await getContent();
  return (
    <div className="max-w-3xl">
      <PageHeaderStatic title="Statistics" text="Numbers shown on the home and about pages." />
      <StatsForm stats={stats} />
    </div>
  );
}
