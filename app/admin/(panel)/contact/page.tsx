import { getContent } from "@/lib/repo/content";
import { PageHeaderStatic } from "@/components/admin/PageHeaderStatic";
import { ContactForm } from "@/components/admin/forms";

export const metadata = { title: "Contact details" };

export default async function ContactAdmin() {
  const { settings, updatedAt } = await getContent();
  return (
    <div className="max-w-6xl">
      <PageHeaderStatic title="Contact details" text="Used in the header, footer, contact page, call and WhatsApp buttons." />
      <ContactForm key={updatedAt} settings={settings} />
    </div>
  );
}
