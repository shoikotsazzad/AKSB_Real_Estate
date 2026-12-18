import type { Metadata } from "next";

/** Set NEXT_PUBLIC_SITE_URL to the real domain. On Vercel it falls back to the project's production URL. */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000")
).replace(/\/+$/, "");
export const SITE_NAME = "AKSB Properties Ltd.";
const DEFAULT_DESC =
  "AKSB Properties Ltd. is a trusted real estate developer in Dhaka with 35+ years of building apartments and workspaces. Explore ongoing, upcoming and completed projects.";

type Meta = { title?: string; description?: string; path?: string; image?: string; absolute?: boolean };

/** Per-page metadata: title, description, canonical, Open Graph, Twitter. */
export function buildMetadata({ title, description = DEFAULT_DESC, path = "/", image = "/images/og.jpg", absolute }: Meta): Metadata {
  const t = title ?? SITE_NAME;
  return {
    title: absolute ? { absolute: t } : t,
    description,
    alternates: { canonical: path },
    openGraph: { title: t, description, url: path, siteName: SITE_NAME, locale: "en_US", type: "website", images: [{ url: image }] },
    twitter: { card: "summary_large_image", title: t, description, images: [image] },
  };
}

export const rootMetadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_NAME, template: `%s | ${SITE_NAME}` },
  description: DEFAULT_DESC,
};
