"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Building2, MapPin as MapPinIcon } from "lucide-react";
import type { Project } from "@/lib/types";
import { STATUS_LABEL } from "@/lib/format";
import { MapView, type MapPin } from "@/components/map/MapView";

export type MapProject = { id: string; name: string; slug: string; location: string; status: Project["status"]; lat: number; lng: number };

export type Office = { lat: number; lng: number; address: string; mapsUrl: string };

export const officePin = (o: Office): MapPin => ({ id: "office", lat: o.lat, lng: o.lng, title: "Head Office", subtitle: o.address, href: o.mapsUrl, kind: "office" });

/** Head office tile: gold on dark green, matching the gold pin on the map. */
export function OfficeCard({ office }: { office: Office }) {
  return (
    <a href={office.mapsUrl} target="_blank" rel="noopener noreferrer"
      className="group flex h-full w-full items-start gap-3 border-l-4 border-gold bg-forest p-3.5 text-left transition hover:bg-pine sm:p-4">
      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center bg-gold text-white"><Building2 className="h-[18px] w-[18px]" aria-hidden /></span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] leading-tight font-bold text-gold-light sm:text-base">Head Office</span>
        <span className="mt-1 block text-[11.5px] leading-snug text-white/75 sm:text-[13px]">{office.address}</span>
      </span>
      <ArrowUpRight className="h-4 w-4 shrink-0 text-gold-light transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
    </a>
  );
}

/** Map + side list. Head office is pinned on top in gold; the green project list scrolls under it. Pins here are green (label colours are not used). Selecting a project (list or pin) brings its pin in front of the office pin; otherwise the office stays in front. */
export function ProjectsMapSection({
  projects,
  office,
  height = "h-[300px] sm:h-[420px] md:h-[520px] lg:h-[590px]",
}: {
  projects: MapProject[];
  office?: Office;
  height?: string;
}) {
  const [active, setActive] = useState<string | null>(null);
  const list = useRef<HTMLUListElement>(null);

  // A pin picked on the map may be further down the list: scroll the list (not the page) to it.
  useEffect(() => {
    const ul = list.current;
    const li = ul?.querySelector("[aria-pressed=true]")?.parentElement;
    if (!ul || !li) return;
    const box = ul.getBoundingClientRect();
    const item = li.getBoundingClientRect();
    if (item.top < box.top) ul.scrollBy({ top: item.top - box.top, behavior: "smooth" });
    else if (item.bottom > box.bottom) ul.scrollBy({ top: item.bottom - box.bottom, behavior: "smooth" });
  }, [active]);

  const pins: MapPin[] = [
    ...projects.map((p) => ({
      id: p.id,
      lat: p.lat,
      lng: p.lng,
      title: p.name,
      subtitle: `${STATUS_LABEL[p.status]} · ${p.location}`,
      href: `/projects/${p.slug}`,
      active: p.id === active,
    })),
    ...(office ? [officePin(office)] : []),
  ];

  return (
    <div className="grid gap-3 sm:gap-4 lg:grid-cols-[1fr_320px]">
      <div className={`overflow-hidden ring-1 ring-line ${height}`}>
        <MapView pins={pins} onSelect={(id) => setActive(id === "office" ? null : id)} />
      </div>
      <div className="flex min-w-0 flex-col gap-2 sm:gap-3 lg:h-[590px]">
        {office && <div className="shrink-0"><OfficeCard office={office} /></div>}
        <ul ref={list} aria-label="Projects on the map"
          className="thin-scrollbar grid max-h-[17.5rem] min-h-0 grid-cols-2 gap-2 overflow-y-auto sm:max-h-[20rem] sm:grid-cols-3 sm:gap-3 lg:flex lg:max-h-none lg:flex-1 lg:flex-col">
        {projects.map((p) => (
          <li key={p.id} className="min-w-0 lg:flex-[1_0_auto]">
            <button
              type="button"
              onClick={() => setActive(p.id === active ? null : p.id)}
              aria-pressed={p.id === active}
              className={`flex h-full w-full items-start gap-2 p-3 text-left text-[13px] ring-1 ring-inset transition sm:gap-3 sm:p-4 sm:text-base lg:py-3 ${
                p.id === active ? "bg-accent text-white ring-accent" : "bg-surface ring-line hover:ring-sage"
              }`}
            >
              <MapPinIcon className={`mt-0.5 h-4 w-4 shrink-0 sm:h-5 sm:w-5 ${p.id === active ? "text-mint" : "text-moss"}`} aria-hidden />
              <span className="min-w-0">
                <span className="block leading-tight font-medium">{p.name}</span>
                <span className={`mt-0.5 block text-[11px] sm:text-sm ${p.id === active ? "text-white/70" : "text-muted"}`}>
                  {STATUS_LABEL[p.status]} · {p.location}
                </span>
              </span>
            </button>
          </li>
        ))}
        </ul>
      </div>
    </div>
  );
}

/** Contact page: the head office only. */
export function OfficeMap({ office }: { office: Office }) {
  return (
    <div className="ring-1 ring-line">
      <div className="h-[300px] overflow-hidden sm:h-[420px] md:h-[460px]">
        <MapView pins={[officePin(office)]} zoom={15} />
      </div>
      <OfficeCard office={office} />
    </div>
  );
}
