import type { MetadataRoute } from "next";
import { abs } from "@/lib/seo";
import { getContent } from "@/lib/repo/content";
import { coverOf, orderedPhotos } from "@/lib/format";

/** Every public page, with photos (Google Images) and real last-changed dates. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const content = await getContent();
  const { updatedAt } = content;
  // Sample (demo) projects stay out of Google until they are deleted.
  const projects = content.projects.filter((p) => !p.isSample);
  const latest = [updatedAt, ...projects.map((p) => p.updatedAt)].filter(Boolean).sort().at(-1);
  const photo = (u: string) => abs(u).replace(/&/g, "&amp;");
  return [
    { url: abs("/"), lastModified: latest, priority: 1, changeFrequency: "weekly", images: [photo("/images/og.jpg"), ...projects.slice(0, 6).map((p) => photo(coverOf(p).url))] },
    { url: abs("/projects"), lastModified: latest, priority: 0.9, changeFrequency: "weekly" },
    ...projects.map((p) => ({
      url: abs(`/projects/${p.slug}`),
      lastModified: p.updatedAt,
      priority: 0.8,
      changeFrequency: "monthly" as const,
      images: orderedPhotos(p).slice(0, 10).map((x) => photo(x.url)),
    })),
    { url: abs("/about"), lastModified: updatedAt, priority: 0.7, changeFrequency: "monthly" },
    { url: abs("/contact"), lastModified: updatedAt, priority: 0.7, changeFrequency: "monthly" },
    { url: abs("/privacy"), priority: 0.2, changeFrequency: "yearly" },
    { url: abs("/terms"), priority: 0.2, changeFrequency: "yearly" },
  ];
}
