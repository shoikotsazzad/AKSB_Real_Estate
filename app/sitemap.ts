import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";
import { getContent } from "@/lib/repo/content";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { projects } = await getContent();
  const url = (p: string) => new URL(p, SITE_URL).toString();
  return [
    { url: url("/"), priority: 1, changeFrequency: "weekly" },
    { url: url("/projects"), priority: 0.9, changeFrequency: "weekly" },
    ...projects.map((p) => ({ url: url(`/projects/${p.slug}`), lastModified: p.updatedAt, priority: 0.8, changeFrequency: "monthly" as const })),
    { url: url("/about"), priority: 0.6, changeFrequency: "monthly" },
    { url: url("/contact"), priority: 0.7, changeFrequency: "monthly" },
    { url: url("/enquire"), priority: 0.6, changeFrequency: "monthly" },
    { url: url("/privacy"), priority: 0.2, changeFrequency: "yearly" },
    { url: url("/terms"), priority: 0.2, changeFrequency: "yearly" },
  ];
}
