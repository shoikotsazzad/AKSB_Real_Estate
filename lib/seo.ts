import type { Metadata } from "next";

/** The one address Google should index. Every other host (aksb-real-estate.vercel.app, the bare domain) redirects here. */
export const CANONICAL_URL = "https://www.aksbpropertiesltd.com";

/**
 * Base URL for canonical links, the sitemap and structured data.
 * NEXT_PUBLIC_SITE_URL wins, unless it is a *.vercel.app address: those must never become the canonical.
 * The live (production) deployment always falls back to the real domain.
 */
function resolveSiteUrl() {
  const env = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (env && !/\.vercel\.app/i.test(env)) return env;
  if (process.env.VERCEL_ENV === "production") return CANONICAL_URL;
  if (env) return env;
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "http://localhost:3000";
}

export const SITE_URL = resolveSiteUrl().replace(/\/+$/, "");
export const SITE_NAME = "AKSB Properties Ltd.";
/** Shorter names people type into Google; used for the site name in search results. */
export const ALT_NAMES = ["AKSB Properties", "AKSB Properties Limited", "AKSB"];
/** Only a live production deployment may be indexed; previews and local builds tell crawlers to stay away. */
export const INDEXABLE = process.env.VERCEL_ENV ? process.env.VERCEL_ENV === "production" : process.env.NODE_ENV === "production";

const DEFAULT_DESC =
  "AKSB Properties Ltd. is a real estate developer in Dhaka, Bangladesh with 35+ years and 40+ projects. Apartments and flats for sale in ECB, Kalshi and Bashundhara.";

/** Searches the site should be found for (Bing reads this; Google ignores it but it does no harm). */
const KEYWORDS = [
  "AKSB Properties",
  "AKSB Properties Ltd",
  "real estate company in Bangladesh",
  "real estate developer in Dhaka",
  "real estate company in Dhaka",
  "property developer Bangladesh",
  "apartment for sale in Dhaka",
  "flat for sale in Dhaka",
  "apartment project Dhaka",
  "ongoing apartment projects Dhaka",
  "flat for sale in Bashundhara",
  "flat for sale in Kalshi",
  "apartment in ECB Chattar",
  "Mirpur DOHS real estate",
];

/** Absolute URL for a path or an already absolute URL (photos may live on Vercel Blob). */
export const abs = (u: string) => (/^https?:\/\//i.test(u) ? u : `${SITE_URL}${u.startsWith("/") ? "" : "/"}${u}`);

/** Trims a description to Google's ~160 characters at a word boundary. */
export function clip(text: string, max = 160) {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1);
  // Prefer ending on a full sentence when that still leaves a useful description.
  const sentence = cut.lastIndexOf(". ");
  if (sentence >= 110) return cut.slice(0, sentence + 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:.\-–]+$/, "")}…`;
}

type Meta = { title?: string; description?: string; path?: string; image?: string; absolute?: boolean; noindex?: boolean };

/** Per-page metadata: title, description, canonical, Open Graph, Twitter. */
export function buildMetadata({ title, description = DEFAULT_DESC, path = "/", image = "/images/og.jpg", absolute, noindex }: Meta): Metadata {
  const t = title ?? SITE_NAME;
  const shareTitle = absolute ? t : `${t} | ${SITE_NAME}`;
  const desc = clip(description);
  return {
    title: absolute ? { absolute: t } : t,
    description: desc,
    alternates: { canonical: path },
    ...(noindex && { robots: { index: false, follow: true } }),
    openGraph: { title: shareTitle, description: desc, url: path, siteName: SITE_NAME, locale: "en_US", type: "website", images: [{ url: image, alt: t }] },
    twitter: { card: "summary_large_image", title: shareTitle, description: desc, images: [image] },
  };
}

export const rootMetadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_NAME, template: `%s | ${SITE_NAME}` },
  description: DEFAULT_DESC,
  applicationName: SITE_NAME,
  keywords: KEYWORDS,
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  category: "Real Estate",
  robots: INDEXABLE
    ? { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } }
    : { index: false, follow: false },
  // Search Console / Bing Webmaster ownership tags, only when the codes are set in the environment.
  verification: {
    ...(process.env.GOOGLE_SITE_VERIFICATION && { google: process.env.GOOGLE_SITE_VERIFICATION }),
    ...(process.env.BING_SITE_VERIFICATION && { other: { "msvalidate.01": process.env.BING_SITE_VERIFICATION } }),
  },
  other: { "geo.region": "BD-13", "geo.placename": "Dhaka" },
};

/* ---------- Structured data (JSON-LD) ---------- */

export const ORG_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

/** BreadcrumbList for a page: Home is added in front. */
export function breadcrumbLd(trail: { name: string; path: string }[]) {
  const items = [{ name: "Home", path: "/" }, ...trail];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: abs(it.path) })),
  };
}

/** Splits "House 1152, Road 9/A, Avenue 11, Mirpur DOHS, Dhaka 1216, Bangladesh" into schema.org PostalAddress parts. */
export function postalAddress(address: string) {
  const parts = address.split(",").map((s) => s.trim()).filter(Boolean);
  const postalCode = address.match(/\b(\d{4})\b(?=[^\d]*$)/)?.[1];
  const street = parts.filter((s) => !/^bangladesh$/i.test(s) && !/^dhaka(\s+\d{4})?$/i.test(s));
  return {
    "@type": "PostalAddress",
    streetAddress: street.join(", ") || address,
    addressLocality: "Dhaka",
    addressRegion: "Dhaka Division",
    ...(postalCode && { postalCode }),
    addressCountry: "BD",
  };
}
