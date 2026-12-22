import { getContent } from "@/lib/repo/content";
import { SITE_URL } from "@/lib/seo";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { BottomNav } from "@/components/site/BottomNav";
import { FloatingActions } from "@/components/site/FloatingActions";
import { OfferBanner } from "@/components/site/OfferBanner";
import { JsonLd } from "@/components/site/JsonLd";

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const content = await getContent();
  const { settings } = content;
  const c = settings.contact;

  return (
    <>
      <a href="#main" className="sr-only z-[100] bg-ink px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        Skip to content
      </a>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "RealEstateAgent",
          name: settings.companyName,
          description: settings.tagline,
          url: SITE_URL,
          telephone: c.phone,
          email: c.email,
          address: { "@type": "PostalAddress", streetAddress: c.address, addressLocality: "Dhaka", addressCountry: "BD" },
          geo: { "@type": "GeoCoordinates", latitude: c.lat, longitude: c.lng },
          hasMap: c.mapsUrl,
          // Only stated while the dashboard text says so; free text cannot be turned into schema hours.
          ...(/full time|24\s*(\/|hours|x)/i.test(c.hours) && { openingHours: "Mo-Su 00:00-23:59" }),
          sameAs: Object.values(c.socials).filter(Boolean),
        }}
      />
      <Navbar name={settings.companyName} logo={settings.logo} phone={c.phone} />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer content={content} />
      <FloatingActions phone={c.phone} whatsapp={c.whatsapp} />
      <BottomNav whatsapp={c.whatsapp} />
      <OfferBanner banner={content.banner} />
    </>
  );
}
