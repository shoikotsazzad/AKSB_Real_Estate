// Small display helpers, client-safe.
import type { Content, Photo, Project, Status } from "./types";

export const STATUS_LABEL: Record<Status, string> = {
  ongoing: "Ongoing",
  upcoming: "Upcoming",
  completed: "Completed",
};

export const PLACEHOLDER: Photo = {
  id: "placeholder",
  url: "/images/placeholders/building-1.svg",
  alt: "Placeholder image",
  w: 800,
  h: 1000,
};

export const fmtNum = (n: number) => n.toLocaleString("en-US");

export const sizeRange = (p: Pick<Project, "sizeMin" | "sizeMax">) =>
  p.sizeMin === p.sizeMax || !p.sizeMax ? `${fmtNum(p.sizeMin)} sq ft` : `${fmtNum(p.sizeMin)} – ${fmtNum(p.sizeMax)} sq ft`;

export const dateLine = (p: Pick<Project, "dateLabel" | "date">) =>
  `${p.dateLabel === "launch" ? "Launch" : "Handover"}: ${p.date}`;

export const coverOf = (p: Project): Photo =>
  p.photos.find((ph) => ph.id === p.coverPhotoId) ?? p.photos[0] ?? { ...PLACEHOLDER, alt: p.name };

/** Photos with the cover first. */
export const orderedPhotos = (p: Project): Photo[] => {
  const cover = coverOf(p);
  const rest = p.photos.filter((ph) => ph.id !== cover.id);
  return p.photos.length ? [cover, ...rest] : [cover];
};

export const locationName = (c: Pick<Content, "locations">, id: string) =>
  c.locations.find((l) => l.id === id)?.name ?? "Dhaka";

export const sortByOrder = <T extends { order: number }>(list: T[]) => [...list].sort((a, b) => a.order - b.order);

export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;
export const waHref = (digits: string, text = "Hello AKSB Properties, I would like to know more about your projects.") =>
  `https://wa.me/${digits.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;

export const initials = (name: string) =>
  name
    .replace(/^(md\.?|mr\.?|mrs\.?|dr\.?)\s+/i, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");

export const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Dhaka" });

export const fmtDateTime = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Dhaka" });

/** Parse "2,500+" → { value: 2500, prefix: "", suffix: "+" }, "4.9" → decimals 1. */
export function parseStat(s: string) {
  const m = s.match(/^([^\d]*)([\d,]+(?:\.\d+)?)(.*)$/);
  if (!m) return null;
  const raw = m[2].replace(/,/g, "");
  return {
    prefix: m[1],
    value: Number(raw),
    decimals: raw.includes(".") ? raw.split(".")[1].length : 0,
    comma: m[2].includes(","),
    suffix: m[3],
  };
}

/** "Dec 2026" from a YYYY-MM-DD date. */
export const monthYear = (iso: string) => {
  const d = new Date(`${iso}T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });
};

/** "Today", "3 days ago", "2 weeks ago", "5 months ago", "1 year ago" from a YYYY-MM-DD date. */
export const timeAgo = (iso: string, now = new Date()) => {
  const days = Math.floor((now.getTime() - new Date(`${iso}T00:00:00Z`).getTime()) / 86_400_000);
  if (Number.isNaN(days)) return "";
  if (days < 1) return "Today";
  const [n, unit] = days < 7 ? [days, "day"] : days < 30 ? [Math.floor(days / 7), "week"] : days < 365 ? [Math.floor(days / 30), "month"] : [Math.floor(days / 365), "year"];
  return `${n} ${unit}${n === 1 ? "" : "s"} ago`;
};
