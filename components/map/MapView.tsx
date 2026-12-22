"use client";

import dynamic from "next/dynamic";
import type { MapPin } from "./LeafletMap";

export type { MapPin };

const LeafletMap = dynamic(() => import("./LeafletMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full animate-pulse items-center justify-center bg-mist text-sm text-muted" role="status">
      Loading map…
    </div>
  ),
});

/** Client-only map. Give the parent a height. */
export function MapView(props: { pins: MapPin[]; zoom?: number; onPick?: (lat: number, lng: number) => void; onSelect?: (id: string) => void; className?: string }) {
  return <LeafletMap {...props} />;
}
