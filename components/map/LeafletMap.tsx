"use client";

// Leaflet + OpenStreetMap (no API key). Loaded only in the browser via MapView.
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect } from "react";
import { MapContainer, Marker, Popup, TileLayer, useMap, useMapEvents } from "react-leaflet";

export type MapPin = {
  id: string;
  lat: number;
  lng: number;
  title: string;
  subtitle?: string;
  href?: string;
  kind?: "project" | "office";
  active?: boolean;
};

const pinSvg = (fill: string, ring: string, size: number) => `
<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size * 1.3}" viewBox="0 0 30 39">
  <path d="M15 38s13-12.6 13-23A13 13 0 0 0 2 15c0 10.4 13 23 13 23z" fill="${fill}" stroke="${ring}" stroke-width="2"/>
  <circle cx="15" cy="15" r="5" fill="${ring}"/>
</svg>`;

const officeSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="38" height="44" viewBox="0 0 38 44">
  <rect x="1" y="1" width="36" height="34" rx="10" fill="#ffffff" stroke="#051f20" stroke-width="2"/>
  <path d="M19 43l-6-8h12z" fill="#051f20"/>
  <g fill="#051f20"><rect x="10" y="15" width="5" height="13" rx="1"/><rect x="16.5" y="9" width="5" height="19" rx="1"/><rect x="23" y="12" width="5" height="16" rx="1"/></g>
</svg>`;

function icon(pin: MapPin) {
  if (pin.kind === "office") {
    return L.divIcon({ className: "aksb-pin", html: officeSvg, iconSize: [38, 44], iconAnchor: [19, 43], popupAnchor: [0, -40] });
  }
  const size = pin.active ? 36 : 28;
  return L.divIcon({
    className: "aksb-pin",
    html: pinSvg(pin.active ? "#051f20" : "#235347", "#ffffff", size),
    iconSize: [size, size * 1.3],
    iconAnchor: [size / 2, size * 1.3],
    popupAnchor: [0, -size * 1.2],
  });
}

function FitBounds({ pins, zoom }: { pins: MapPin[]; zoom: number }) {
  const map = useMap();
  const key = pins.map((p) => `${p.lat},${p.lng}`).join("|");
  useEffect(() => {
    if (pins.length === 0) return;
    if (pins.length === 1) map.setView([pins[0].lat, pins[0].lng], map.getZoom() || zoom); // keep the user's zoom
    else map.fitBounds(L.latLngBounds(pins.map((p) => [p.lat, p.lng] as [number, number])), { padding: [48, 48], maxZoom: 15 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, map, zoom]);
  return null;
}

function ClickHandler({ onPick }: { onPick: (lat: number, lng: number) => void }) {
  useMapEvents({ click: (e) => onPick(e.latlng.lat, e.latlng.lng) });
  return null;
}

export default function LeafletMap({
  pins,
  zoom = 14,
  onPick,
  className = "",
}: {
  pins: MapPin[];
  zoom?: number;
  onPick?: (lat: number, lng: number) => void;
  className?: string;
}) {
  const center: [number, number] = pins[0] ? [pins[0].lat, pins[0].lng] : [23.8103, 90.4125];
  return (
    <MapContainer center={center} zoom={zoom} scrollWheelZoom={false} className={`h-full w-full ${className}`} attributionControl>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        maxZoom={19}
      />
      <FitBounds pins={pins} zoom={zoom} />
      {onPick && <ClickHandler onPick={onPick} />}
      {pins.map((pin) => (
        <Marker
          key={pin.id}
          position={[pin.lat, pin.lng]}
          icon={icon(pin)}
          title={pin.title}
          draggable={Boolean(onPick)}
          eventHandlers={onPick ? { dragend: (e) => { const ll = (e.target as L.Marker).getLatLng(); onPick(ll.lat, ll.lng); } } : undefined}
        >
          {!onPick && (
            <Popup>
              <div style={{ minWidth: 160 }}>
                <strong style={{ display: "block", fontSize: 14 }}>{pin.title}</strong>
                {pin.subtitle && <span style={{ color: "#4b6660", fontSize: 12 }}>{pin.subtitle}</span>}
                {pin.href && (
                  <a href={pin.href} style={{ display: "block", marginTop: 6, color: "#051f20", fontWeight: 600 }}>
                    {pin.kind === "office" ? "Get directions →" : "View project →"}
                  </a>
                )}
              </div>
            </Popup>
          )}
        </Marker>
      ))}
    </MapContainer>
  );
}
