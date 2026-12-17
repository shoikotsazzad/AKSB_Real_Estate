import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { getContent } from "@/lib/repo/content";
import { listEnquiries } from "@/lib/repo/enquiries";
import { AdminShell } from "@/components/admin/AdminShell";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  if (!(await isAdmin())) redirect("/admin/login");
  const [{ settings }, enquiries] = await Promise.all([getContent(), listEnquiries()]);
  return (
    <AdminShell companyName={settings.companyName} newEnquiries={enquiries.filter((e) => e.status === "new").length}>
      {children}
    </AdminShell>
  );
}
