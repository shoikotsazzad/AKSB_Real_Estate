import { getContent } from "@/lib/repo/content";
import { PageHeaderStatic } from "@/components/admin/PageHeaderStatic";
import { BannerForm } from "@/components/admin/forms";

export const metadata = { title: "Offer banner" };

export default async function BannerAdmin() {
  const { banner } = await getContent();
  return (
    <div className="max-w-6xl">
      <PageHeaderStatic title="Offer banner" text="A popup with your latest offer, shown each time someone opens the website." />
      <BannerForm banner={banner} />
    </div>
  );
}
