// Content repository. The only module that reads/writes site content.
// Replace the bodies with database calls later; signatures stay the same.
import "server-only";
import { cache } from "react";
import { connection } from "next/server";
import { storage } from "@/lib/store";
import { seed } from "@/data/seed";
import type { Content } from "@/lib/types";

const KEY = "content";

/** Fill keys added after the store was first written, so old stores keep working. */
export function withDefaults(c: Partial<Content>): Content {
  return {
    ...seed,
    ...c,
    stats: { ...seed.stats, ...c.stats },
    banner: { ...seed.banner, ...c.banner },
    pages: Object.fromEntries(
      Object.entries(seed.pages).map(([k, v]) => [k, { ...v, ...c.pages?.[k as keyof Content["pages"]] }]),
    ) as unknown as Content["pages"],
    settings: {
      ...seed.settings,
      ...c.settings,
      contact: { ...seed.settings.contact, ...c.settings?.contact },
    } as Content["settings"],
  };
}

async function load(): Promise<Content> {
  const store = await storage();
  const saved = await store.readJSON<Content>(KEY);
  if (saved) return withDefaults(saved);
  await store.updateJSON<Content>(KEY, (current) => (current ? undefined : seed)); // first run only
  return structuredClone(seed);
}

/** One storage read per request, however many layouts / pages / metadata ask for it. */
const loadOnce = cache(load);

/** Public read. Always request-time, so dashboard edits show immediately. */
export async function getContent(): Promise<Content> {
  await connection();
  return loadOnce();
}

/** Replace one or more sections in a single save. Used by the dashboard API only. */
export async function saveSections(sections: Partial<Omit<Content, "updatedAt">>): Promise<Content> {
  const store = await storage();
  let saved!: Content;
  await store.updateJSON<Content>(KEY, (current) => {
    saved = { ...withDefaults(current ?? seed), ...sections, updatedAt: new Date().toISOString() };
    return saved;
  });
  return saved;
}

/** Reset everything to the seed (dashboard → Settings → Reset). */
export async function resetContent(): Promise<void> {
  const store = await storage();
  await store.writeJSON(KEY, { ...seed, updatedAt: new Date().toISOString() });
}
