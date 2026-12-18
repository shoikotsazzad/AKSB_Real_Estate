"use client";

import { useState } from "react";
import { MapPin as MapPinIcon } from "lucide-react";
import { MapView, type MapPin } from "@/components/map/MapView";

export type MapProject = { id: string; name: string; slug: string; location: string; status: string; lat: number; lng: number };

/** Map + side list. Selecting a project in the list highlights its pin. */
export function ProjectsMapSection({
  projects,
  office,
  height = "h-[300px] sm:h-[420px] md:h-[520px]",
}: {
  projects: MapProject[];
  office?: { lat: number; lng: number; address: string; mapsUrl: string };
  height?: string;
}) {
  const [active, setActive] = useState<string | null>(null);
  const pins: MapPin[] = [
    ...projects.map((p) => ({
      id: p.id,
      lat: p.lat,
      lng: p.lng,
      title: p.name,
      subtitle: `${p.status} · ${p.location}`,
      href: `/projects/${p.slug}`,
      active: p.id === active,
    })),
    ...(office ? [{ id: "office", lat: office.lat, lng: office.lng, title: "Head Office", subtitle: office.address, href: office.mapsUrl, kind: "office" as const }] : []),
  ];

  return (
    <div className="grid gap-3 sm:gap-4 lg:grid-cols-[1fr_320px]">
      <div className={`overflow-hidden rounded-[1.75rem] ring-1 ring-line sm:rounded-3xl ${height}`}>
        <MapView pins={pins} />
      </div>
      <ul className="no-scrollbar grid grid-cols-2 gap-2 sm:flex sm:gap-3 sm:overflow-x-auto lg:max-h-[520px] lg:flex-col lg:overflow-y-auto">
        {projects.map((p) => (
          <li key={p.id} className="min-w-0 sm:shrink-0 sm:basis-[45%] lg:basis-auto">
            <button
              type="button"
              onClick={() => setActive(p.id === active ? null : p.id)}
              aria-pressed={p.id === active}
              className={`flex h-full w-full items-start gap-2 rounded-2xl p-3 text-left text-[13px] ring-1 transition sm:gap-3 sm:p-4 sm:text-base ${
                p.id === active ? "bg-accent text-white ring-accent" : "bg-surface ring-line hover:ring-sage"
              }`}
            >
              <MapPinIcon className={`mt-0.5 h-4 w-4 shrink-0 sm:h-5 sm:w-5 ${p.id === active ? "text-mint" : "text-moss"}`} aria-hidden />
              <span className="min-w-0">
                <span className="block leading-tight font-medium">{p.name}</span>
                <span className={`mt-0.5 block text-[11px] sm:text-sm ${p.id === active ? "text-white/70" : "text-muted"}`}>
                  {p.status} · {p.location}
                </span>
              </span>
            </button>
          </li>
        ))}
        {office && (
          <li className="col-span-2 min-w-0 sm:col-span-1 sm:shrink-0 sm:basis-[45%] lg:basis-auto">
            <a href={office.mapsUrl} target="_blank" rel="noopener noreferrer" className="flex h-full flex-col gap-0.5 rounded-2xl border border-dashed border-sage p-3 text-[13px] sm:p-4 sm:text-sm">
              <span className="font-medium">Head Office</span>
              <span className="text-muted">{office.address}</span>
            </a>
          </li>
        )}
      </ul>
    </div>
  );
}
