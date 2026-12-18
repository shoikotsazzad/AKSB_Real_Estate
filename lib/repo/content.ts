// Content repository. The only module that reads/writes site content.
// Replace the bodies with database calls later; signatures stay the same.
import "server-only";
import { cache } from "react";
import { connection } from "next/server";
import { storage } from "@/lib/store";
import { seed } from "@/data/seed";
import type { Content, ContentSection } from "@/lib/types";

const KEY = "content";

/** Fill keys added after the store was first written, so old stores keep working. */
function withDefaults(c: Partial<Content>): Content {
  return {
    ...seed,
    ...c,
    stats: { ...seed.stats, ...c.stats },
    banner: { ...seed.banner, ...c.banner },
    pages: { ...seed.pages, ...c.pages } as Content["pages"],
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
  await store.writeJSON(KEY, seed);
  return structuredClone(seed);
}

/** One storage read per request, however many layouts / pages / metadata ask for it. */
const loadOnce = cache(load);

/** Public read. Always request-time, so dashboard edits show immediately. */
export async function getContent(): Promise<Content> {
  await connection();
  return loadOnce();
}

/** Replace one section. Used by the dashboard API only. */
export async function saveSection<K extends ContentSection>(section: K, value: Content[K]): Promise<Content> {
  const store = await storage();
  const current = await load();
  const next: Content = { ...current, [section]: value, updatedAt: new Date().toISOString() };
  await store.writeJSON(KEY, next);
  return next;
}

/** Reset everything to the seed (dashboard → Settings → Reset). */
export async function resetContent(): Promise<void> {
  const store = await storage();
  await store.writeJSON(KEY, { ...seed, updatedAt: new Date().toISOString() });
}
