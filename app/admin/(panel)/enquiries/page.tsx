import { getContent } from "@/lib/repo/content";
import { listEnquiries } from "@/lib/repo/enquiries";
import { sortByOrder } from "@/lib/format";
import { PageHeaderStatic } from "@/components/admin/PageHeaderStatic";
import { EnquiriesManager } from "@/components/admin/EnquiriesManager";

export const metadata = { title: "Enquiries" };

export default async function EnquiriesAdmin({ searchParams }: PageProps<"/admin/enquiries">) {
  const [enquiries, { projects }, sp] = await Promise.all([listEnquiries(), getContent(), searchParams]);
  return (
    <>
      <PageHeaderStatic title="Enquiries" text="Every website enquiry, newest first. Open one to call, reply, change its status or add notes." />
      <EnquiriesManager enquiries={enquiries} projects={sortByOrder(projects).map((p) => ({ id: p.id, name: p.name }))} openId={typeof sp.open === "string" ? sp.open : undefined} />
    </>
  );
}
