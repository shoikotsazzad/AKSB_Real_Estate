"use client";

import { MapView } from "@/components/map/MapView";
import { isLat, isLng } from "@/lib/validate";
import { Field, inputCls } from "./ui";

/** Click the map (or drag the pin) to set coordinates, or type them. */
export function MapPicker({ lat, lng, onChange, label = "Map pin" }: { lat: number; lng: number; onChange: (lat: number, lng: number) => void; label?: string }) {
  const valid = isLat(lat) && isLng(lng);
  const round = (n: number) => Math.round(n * 1e6) / 1e6;
  return (
    <div>
      <p className="mb-1.5 text-sm font-medium">{label}</p>
      <p className="mb-3 text-xs text-muted">Click anywhere on the map or drag the pin to the exact spot. You can also type coordinates (e.g. from Google Maps: right-click → copy the numbers).</p>
      <div className="h-72 overflow-hidden rounded-2xl ring-1 ring-line sm:h-80">
        <MapView zoom={15} pins={valid ? [{ id: "pick", lat, lng, title: "Selected location", active: true }] : []} onPick={(a, b) => onChange(round(a), round(b))} />
      </div>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <Field label="Latitude" error={valid || !Number.isFinite(lat) ? undefined : "Between -90 and 90"}>
          {(p) => <input {...p} type="number" step="0.000001" inputMode="decimal" className={inputCls} value={Number.isFinite(lat) ? lat : ""} onChange={(e) => onChange(parseFloat(e.target.value), lng)} />}
        </Field>
        <Field label="Longitude" error={valid || !Number.isFinite(lng) ? undefined : "Between -180 and 180"}>
          {(p) => <input {...p} type="number" step="0.000001" inputMode="decimal" className={inputCls} value={Number.isFinite(lng) ? lng : ""} onChange={(e) => onChange(lat, parseFloat(e.target.value))} />}
        </Field>
      </div>
    </div>
  );
}
