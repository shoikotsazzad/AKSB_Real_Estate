import { terms } from "@/data/legal";
import { buildMetadata } from "@/lib/seo";
import { LegalPage } from "@/components/site/LegalPage";

export const metadata = buildMetadata({ title: "Terms of Use", path: "/terms" });

export default function TermsPage() {
  return <LegalPage title="Terms of Use" sections={terms} />;
}
