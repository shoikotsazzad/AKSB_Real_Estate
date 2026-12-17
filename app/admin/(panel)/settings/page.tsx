import { getContent } from "@/lib/repo/content";
import { PageHeaderStatic } from "@/components/admin/PageHeaderStatic";
import { SettingsForm } from "@/components/admin/forms";

export const metadata = { title: "Site settings" };

export default async function SettingsAdmin() {
  const { settings, updatedAt } = await getContent();
  return (
    <div className="max-w-6xl">
      <PageHeaderStatic title="Site settings" text="Brand, colours, language and backups." />
      <SettingsForm key={updatedAt} settings={settings} />
    </div>
  );
}
