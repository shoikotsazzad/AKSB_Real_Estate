"use client";

import { useState } from "react";
import { MapPin as MapPinIcon } from "lucide-react";
import { MapView, type MapPin } from "@/components/map/MapView";

export type MapProject = { id: string; name: string; slug: string; location: string; status: string; lat: number; lng: number };

/** Map + side list. Selecting a project in the list highlights its pin. */
export function ProjectsMapSection({
  projects,
  office,
  height = "h-[420px] md:h-[520px]",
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
    <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
      <div className={`overflow-hidden rounded-3xl ring-1 ring-line ${height}`}>
        <MapView pins={pins} />
      </div>
      <ul className="no-scrollbar flex gap-3 overflow-x-auto lg:max-h-[520px] lg:flex-col lg:overflow-y-auto">
        {projects.map((p) => (
          <li key={p.id} className="shrink-0 basis-[72%] sm:basis-[45%] lg:basis-auto">
            <button
              type="button"
              onClick={() => setActive(p.id === active ? null : p.id)}
              aria-pressed={p.id === active}
              className={`flex w-full items-start gap-3 rounded-2xl p-4 text-left ring-1 transition ${
                p.id === active ? "bg-ink text-white ring-ink" : "bg-surface ring-line hover:ring-ink/30"
              }`}
            >
              <MapPinIcon className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
              <span>
                <span className="block font-medium">{p.name}</span>
                <span className={`text-sm ${p.id === active ? "text-white/70" : "text-muted"}`}>
                  {p.status} · {p.location}
                </span>
              </span>
            </button>
          </li>
        ))}
        {office && (
          <li className="shrink-0 basis-[72%] sm:basis-[45%] lg:basis-auto">
            <a href={office.mapsUrl} target="_blank" rel="noopener noreferrer" className="flex items-start gap-3 rounded-2xl border border-dashed border-ink/25 p-4 text-sm">
              <span className="font-medium">Head Office</span>
              <span className="text-muted">{office.address}</span>
            </a>
          </li>
        )}
      </ul>
    </div>
  );
}
