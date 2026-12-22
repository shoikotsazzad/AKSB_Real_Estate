import { privacy } from "@/data/legal";
import { buildMetadata } from "@/lib/seo";
import { LegalPage } from "@/components/site/LegalPage";

export const metadata = buildMetadata({ title: "Privacy Policy", description: "How AKSB Properties Ltd. collects, uses and protects the details you send through this website.", path: "/privacy" });

export default function PrivacyPage() {
  return <LegalPage title="Privacy Policy" sections={privacy} />;
}
