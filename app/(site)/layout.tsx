import { getImageProps } from "next/image";
import { preload } from "react-dom";
import { getContent } from "@/lib/repo/content";
import type { Banner } from "@/lib/types";
import { ALT_NAMES, ORG_ID, SITE_URL, WEBSITE_ID, abs, postalAddress } from "@/lib/seo";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { BottomNav } from "@/components/site/BottomNav";
import { FloatingActions } from "@/components/site/FloatingActions";
import { OfferBanner } from "@/components/site/OfferBanner";
import { JsonLd } from "@/components/site/JsonLd";

/**
 * The offer pop-up opens right after the page loads and covers it, so its photo is what visitors (and Google's
 * speed test) see first. Start downloading it with the HTML instead of after the page script has run.
 * Same image props as in OfferBanner, so the browser reuses this download.
 */
function preloadBannerPhoto(b: Banner) {
  if (!b.enabled || !b.image) return;
  const d = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });
  if ((b.startsAt && d < b.startsAt) || (b.endsAt && d > b.endsAt)) return;
  const { props } = getImageProps({ src: b.image.url, alt: "", fill: true, sizes: "448px" });
  preload(props.src, { as: "image", imageSrcSet: props.srcSet, imageSizes: props.sizes, fetchPriority: "high" });
}

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const content = await getContent();
  const { settings } = content;
  const c = settings.contact;
  preloadBannerPhoto(content.banner);

  return (
    <>
      <a href="#main" className="sr-only z-[100] bg-ink px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        Skip to content
      </a>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": ["RealEstateAgent", "Organization"],
              "@id": ORG_ID,
              name: settings.companyName,
              alternateName: ALT_NAMES,
              description: settings.tagline,
              slogan: settings.tagline,
              url: SITE_URL,
              logo: { "@type": "ImageObject", url: abs(settings.logo?.url || "/icon.png"), ...(!settings.logo && { width: 512, height: 512 }) },
              image: abs("/images/og.jpg"),
              telephone: c.phone,
              email: c.email,
              address: postalAddress(c.address),
              geo: { "@type": "GeoCoordinates", latitude: c.lat, longitude: c.lng },
              hasMap: c.mapsUrl,
              areaServed: [
                { "@type": "City", name: "Dhaka" },
                { "@type": "Country", name: "Bangladesh" },
              ],
              knowsAbout: ["Real estate development", "Apartment construction", "Residential apartments", "Commercial workspaces"],
              contactPoint: [{ "@type": "ContactPoint", telephone: c.phone, email: c.email, contactType: "sales", areaServed: "BD" }],
              // Only stated while the dashboard text says so; free text cannot be turned into schema hours.
              ...(/full time|24\s*(\/|hours|x)/i.test(c.hours) && {
                openingHoursSpecification: {
                  "@type": "OpeningHoursSpecification",
                  dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
                  opens: "00:00",
                  closes: "23:59",
                },
              }),
              sameAs: Object.values(c.socials).filter(Boolean),
            },
            {
              "@type": "WebSite",
              "@id": WEBSITE_ID,
              url: SITE_URL,
              name: settings.companyName,
              alternateName: ALT_NAMES,
              inLanguage: "en-BD",
              publisher: { "@id": ORG_ID },
            },
          ],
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
