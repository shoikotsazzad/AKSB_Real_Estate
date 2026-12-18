// Server-side checks for dashboard saves. Coerces each section to the expected shape
// and returns readable errors. Never trust the browser.
import type { Banner, Content, ContentSection, Leader, Location, PageContent, Partner, Photo, Project, Review, Settings, Stats } from "./types";
import { STATUSES } from "./types";
import { EMAIL, isLat, isLng, slugify } from "./validate";
import { seed } from "@/data/seed";

type Result<T> = { ok: true; value: T } | { ok: false; error: string };

const s = (v: unknown, max = 500) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const n = (v: unknown) => (typeof v === "number" ? v : Number(v));
const b = (v: unknown) => v === true;
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const obj = (v: unknown): Record<string, unknown> => (v && typeof v === "object" ? (v as Record<string, unknown>) : {});

const URL_OK = /^(\/|https?:\/\/)/;

function photo(v: unknown): Photo | undefined {
  const o = obj(v);
  const url = s(o.url, 1000);
  if (!url || !URL_OK.test(url)) return undefined;
  return { id: s(o.id, 100) || url, url, alt: s(o.alt, 200), w: n(o.w) || 1200, h: n(o.h) || 800 };
}

function projects(v: unknown, c: Content): Result<Project[]> {
  const list = arr(v);
  const slugs = new Set<string>();
  const out: Project[] = [];
  const locIds = new Set(c.locations.map((l) => l.id));
  for (const [i, raw] of list.entries()) {
    const o = obj(raw);
    const name = s(o.name, 120);
    if (!name) return { ok: false, error: `Project ${i + 1}: name is required.` };
    const slug = slugify(s(o.slug, 120) || name);
    if (!slug) return { ok: false, error: `${name}: the URL slug is invalid.` };
    if (slugs.has(slug)) return { ok: false, error: `Two projects use the URL "${slug}". Each project needs a unique URL.` };
    slugs.add(slug);
    const status = s(o.status) as Project["status"];
    if (!STATUSES.includes(status)) return { ok: false, error: `${name}: choose a status.` };
    const locationId = s(o.locationId, 100);
    if (!locIds.has(locationId)) return { ok: false, error: `${name}: choose a location.` };
    const sizeMin = Math.round(n(o.sizeMin));
    const sizeMax = Math.round(n(o.sizeMax) || sizeMin);
    if (!(sizeMin > 0) || sizeMax < sizeMin) return { ok: false, error: `${name}: size range is invalid.` };
    const lat = n(o.lat);
    const lng = n(o.lng);
    if (!isLat(lat) || !isLng(lng)) return { ok: false, error: `${name}: map coordinates are invalid.` };
    const photos = arr(o.photos).map(photo).filter(Boolean) as Photo[];
    const coverPhotoId = s(o.coverPhotoId, 100);
    const now = new Date().toISOString();
    out.push({
      id: s(o.id, 100) || `prj-${Date.now()}-${i}`,
      slug,
      name,
      locationId,
      address: s(o.address, 200),
      status,
      sizeMin,
      sizeMax,
      storeys: s(o.storeys, 40) || "—",
      dateLabel: o.dateLabel === "launch" ? "launch" : "handover",
      date: s(o.date, 40) || "TBA",
      description: s(o.description, 3000),
      features: arr(o.features).map((f) => s(f, 120)).filter(Boolean).slice(0, 40),
      photos,
      coverPhotoId: photos.some((p) => p.id === coverPhotoId) ? coverPhotoId : photos[0]?.id,
      lat: Math.round(lat * 1e6) / 1e6,
      lng: Math.round(lng * 1e6) / 1e6,
      featured: b(o.featured),
      isSample: b(o.isSample),
      order: i,
      createdAt: s(o.createdAt, 40) || now,
      updatedAt: s(o.updatedAt, 40) || now,
    });
  }
  return { ok: true, value: out };
}

function locations(v: unknown, c: Content): Result<Location[]> {
  const out: Location[] = [];
  const names = new Set<string>();
  for (const [i, raw] of arr(v).entries()) {
    const o = obj(raw);
    const name = s(o.name, 80);
    if (!name) return { ok: false, error: `Location ${i + 1}: name is required.` };
    if (names.has(name.toLowerCase())) return { ok: false, error: `"${name}" is listed twice.` };
    names.add(name.toLowerCase());
    out.push({ id: s(o.id, 100) || `loc-${slugify(name)}-${Date.now()}`, name, city: s(o.city, 80) || "Dhaka", order: i });
  }
  const ids = new Set(out.map((l) => l.id));
  const used = c.projects.find((p) => !ids.has(p.locationId));
  if (used) return { ok: false, error: `"${c.locations.find((l) => l.id === used.locationId)?.name}" is used by ${used.name}. Move that project first.` };
  return { ok: true, value: out };
}

function reviews(v: unknown): Result<Review[]> {
  const out: Review[] = [];
  for (const [i, raw] of arr(v).entries()) {
    const o = obj(raw);
    const name = s(o.name, 80);
    const comment = s(o.comment, 1500);
    const rating = Math.round(n(o.rating));
    if (!name || !comment) return { ok: false, error: `Review ${i + 1}: name and comment are required.` };
    if (!(rating >= 1 && rating <= 5)) return { ok: false, error: `Review by ${name}: rating must be 1–5.` };
    out.push({ id: s(o.id, 100) || `rev-${Date.now()}-${i}`, name, comment, rating, date: s(o.date, 20), visible: b(o.visible), isSample: b(o.isSample), order: i });
  }
  return { ok: true, value: out };
}

function partners(v: unknown): Result<Partner[]> {
  const out: Partner[] = [];
  for (const [i, raw] of arr(v).entries()) {
    const o = obj(raw);
    const name = s(o.name, 100);
    if (!name) return { ok: false, error: `Partner ${i + 1}: name is required.` };
    const url = s(o.url, 300);
    if (url && !/^https?:\/\//.test(url)) return { ok: false, error: `${name}: website must start with http:// or https://` };
    out.push({ id: s(o.id, 100) || `par-${Date.now()}-${i}`, name, url: url || undefined, logo: photo(o.logo), order: i });
  }
  return { ok: true, value: out };
}

function leaders(v: unknown): Result<Leader[]> {
  const out: Leader[] = [];
  for (const [i, raw] of arr(v).entries()) {
    const o = obj(raw);
    const name = s(o.name, 100);
    const email = s(o.email, 120);
    if (!name) return { ok: false, error: `Team member ${i + 1}: name is required.` };
    if (email && !EMAIL.test(email)) return { ok: false, error: `${name}: email is invalid.` };
    out.push({ id: s(o.id, 100) || `ldr-${Date.now()}-${i}`, name, title: s(o.title, 100), email, phone: s(o.phone, 30), photo: photo(o.photo), order: i });
  }
  return { ok: true, value: out };
}

function stats(v: unknown): Result<Stats> {
  const o = obj(v);
  const keys: (keyof Stats)[] = ["years", "projectsDelivered", "happyFamilies", "apartmentsHanded", "recommendFamilies", "recommendPct", "rating", "reviewCount"];
  const out = {} as Stats;
  for (const k of keys) {
    out[k] = s(o[k], 20);
    if (!out[k]) return { ok: false, error: "All statistics need a value." };
  }
  return { ok: true, value: out };
}

function banner(v: unknown, c: Content): Result<Banner> {
  const o = obj(v);
  const ctaHref = s(o.ctaHref, 300);
  if (ctaHref && !/^(\/|https?:\/\/|tel:|mailto:)/.test(ctaHref)) return { ok: false, error: "Button link must start with /, http(s)://, tel: or mailto:" };
  const startsAt = s(o.startsAt, 10);
  const endsAt = s(o.endsAt, 10);
  if (startsAt && endsAt && endsAt < startsAt) return { ok: false, error: "End date is before start date." };
  return {
    ok: true,
    value: {
      enabled: b(o.enabled),
      image: photo(o.image),
      title: s(o.title, 120),
      text: s(o.text, 500),
      ctaLabel: s(o.ctaLabel, 40),
      ctaHref,
      seconds: Math.min(60, Math.max(2, Math.round(n(o.seconds) || 6))),
      startsAt,
      endsAt,
      version: (c.banner.version || 0) + 1, // show the updated offer again to returning visitors
    },
  };
}

/** Deep-copy page content keeping the seed's shape: strings stay strings, lists stay lists. */
function shape(template: unknown, input: unknown): unknown {
  if (typeof template === "string") return s(input, 3000);
  if (Array.isArray(template)) {
    const item = template[0] ?? "";
    return arr(input).slice(0, 20).map((x) => shape(item, x)).filter((x) => x !== "");
  }
  if (template && typeof template === "object") {
    const t = template as Record<string, unknown>;
    const o = obj(input);
    const out: Record<string, unknown> = {};
    for (const k of Object.keys(t)) out[k] = shape(t[k], o[k]);
    return out;
  }
  return input;
}

function pages(v: unknown): Result<PageContent> {
  // The seed is the template, so emptied lists keep their item type.
  const value = shape(seed.pages, v) as PageContent;
  const o = obj(v);
  // Optional images that the seed template does not carry.
  value.hero.image = photo(obj(o.hero).image);
  value.about.image = photo(obj(o.about).image);
  value.blocks.care.image = photo(obj(obj(o.blocks).care).image);
  value.blocks.quality.image = photo(obj(obj(o.blocks).quality).image);
  if (!value.hero.headline) return { ok: false, error: "The hero headline cannot be empty." };
  if (value.about.story.length === 0) return { ok: false, error: "Our Story needs at least one paragraph." };
  return { ok: true, value };
}

function settings(v: unknown): Result<Settings> {
  const o = obj(v);
  const c = obj(o.contact);
  const so = obj(c.socials);
  const companyName = s(o.companyName, 100);
  if (!companyName) return { ok: false, error: "Company name is required." };
  const email = s(c.email, 120);
  if (!EMAIL.test(email)) return { ok: false, error: "Enter a valid contact email." };
  const phone = s(c.phone, 30);
  if (!/\d{6,}/.test(phone.replace(/\D/g, ""))) return { ok: false, error: "Enter a valid phone number." };
  const whatsapp = s(c.whatsapp, 20).replace(/\D/g, "");
  if (whatsapp.length < 10) return { ok: false, error: "WhatsApp number must include the country code, e.g. 8801XXXXXXXXX." };
  const mapsUrl = s(c.mapsUrl, 500);
  if (mapsUrl && !/^https?:\/\//.test(mapsUrl)) return { ok: false, error: "Google Maps link must start with https://" };
  const lat = n(c.lat);
  const lng = n(c.lng);
  if (!isLat(lat) || !isLng(lng)) return { ok: false, error: "Head office coordinates are invalid." };
  const socials = { facebook: s(so.facebook, 300), instagram: s(so.instagram, 300), youtube: s(so.youtube, 300), linkedin: s(so.linkedin, 300) };
  for (const [k, u] of Object.entries(socials)) if (u && !/^https?:\/\//.test(u)) return { ok: false, error: `${k} link must start with https://` };
  const palette = (["stone", "graphite", "charcoal"] as const).find((p) => p === o.palette) ?? "stone";
  return {
    ok: true,
    value: {
      companyName,
      tagline: s(o.tagline, 300),
      logo: photo(o.logo),
      palette,
      language: "en",
      contact: { address: s(c.address, 300), mapsUrl, phone, whatsapp, email, hours: s(c.hours, 120), lat, lng, socials },
    },
  };
}

export function sanitizeSection(section: ContentSection, value: unknown, current: Content): Result<Content[ContentSection]> {
  switch (section) {
    case "projects": return projects(value, current);
    case "locations": return locations(value, current);
    case "reviews": return reviews(value);
    case "partners": return partners(value);
    case "leaders": return leaders(value);
    case "stats": return stats(value);
    case "banner": return banner(value, current);
    case "pages": return pages(value);
    case "settings": return settings(value);
  }
}

/** Every uploaded-file URL referenced in a JSON value (used to clean up removed photos). */
export function fileUrls(value: unknown): Set<string> {
  const found = new Set<string>();
  const re = /"(\/media\/[^"]+|https:\/\/[^"]+\.blob\.vercel-storage\.com\/[^"]+)"/g;
  for (const m of JSON.stringify(value ?? null).matchAll(re)) found.add(m[1]);
  return found;
}
