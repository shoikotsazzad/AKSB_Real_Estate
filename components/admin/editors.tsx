"use client";

// Section editors built on ListEditor: locations, reviews, partners, leadership.
import Image from "next/image";
import { Eye, EyeOff, Star } from "lucide-react";
import type { Leader, Location, Partner, Project, Review } from "@/lib/types";
import { initials } from "@/lib/format";
import { EMAIL } from "@/lib/validate";
import { ListEditor } from "./ListEditor";
import { ImageField } from "./ImageField";
import { Badge, Field, TextArea, TextField, Toggle, inputCls, uid } from "./ui";

export function LocationsEditor({ locations, projects }: { locations: Location[]; projects: Pick<Project, "id" | "name" | "locationId">[] }) {
  return (
    <ListEditor<Location>
      section="locations"
      items={locations}
      noun="Location"
      newItem={() => ({ id: uid("loc"), name: "", city: "Dhaka", order: locations.length })}
      validate={(d) => ({
        name: !d.name.trim() ? "Name is required." : locations.some((l) => l.id !== d.id && l.name.trim().toLowerCase() === d.name.trim().toLowerCase()) ? "This location already exists." : undefined,
      })}
      canDelete={(l) => {
        const used = projects.filter((p) => p.locationId === l.id);
        return used.length ? `${l.name} is used by ${used.map((p) => p.name).join(", ")}. Change those projects first.` : null;
      }}
      summary={(l) => {
        const n = projects.filter((p) => p.locationId === l.id).length;
        return (
          <span className="flex items-center justify-between gap-2">
            <span><span className="font-medium">{l.name}</span> <span className="text-sm text-muted">· {l.city}</span></span>
            <Badge>{n} project{n === 1 ? "" : "s"}</Badge>
          </span>
        );
      }}
      form={(d, set, e) => (
        <>
          <TextField label="Location name" required value={d.name} error={e.name} onChange={(v) => set({ name: v })} placeholder="e.g. Bashundhara R/A" />
          <TextField label="City" value={d.city} onChange={(v) => set({ city: v })} />
        </>
      )}
      emptyText="Locations appear in the project location filter."
    />
  );
}

function StarInput({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-medium">Rating</legend>
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n} className="cursor-pointer">
            <input type="radio" name="rating" value={n} checked={value === n} onChange={() => onChange(n)} className="peer sr-only" />
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl ring-1 ring-line peer-focus-visible:ring-2 peer-focus-visible:ring-ink" aria-label={`${n} star${n > 1 ? "s" : ""}`}>
              <Star className={`h-5 w-5 ${n <= value ? "fill-sage text-sage" : "text-soft"}`} aria-hidden />
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function ReviewsEditor({ reviews }: { reviews: Review[] }) {
  return (
    <ListEditor<Review>
      section="reviews"
      items={reviews}
      noun="Review"
      newItem={() => ({ id: uid("rev"), name: "", rating: 5, comment: "", date: new Date().toISOString().slice(0, 10), visible: true, isSample: false, order: reviews.length })}
      validate={(d) => ({
        name: d.name.trim() ? undefined : "Customer name is required.",
        comment: d.comment.trim().length >= 10 ? undefined : "Write at least 10 characters.",
      })}
      summary={(r) => (
        <span className={`block ${r.visible ? "" : "opacity-50"}`}>
          <span className="flex flex-wrap items-center gap-2">
            <span className="font-medium">{r.name}</span>
            <span className="flex" aria-label={`${r.rating} stars`}>{Array.from({ length: r.rating }, (_, i) => <Star key={i} className="h-3.5 w-3.5 fill-sage text-sage" aria-hidden />)}</span>
            {!r.visible && <Badge>Hidden</Badge>}
            {r.isSample && <Badge tone="amber">Sample</Badge>}
          </span>
          <span className="line-clamp-1 text-sm text-muted">{r.comment}</span>
        </span>
      )}
      rowActions={(r, saveItem) => (
        <button type="button" onClick={() => saveItem({ ...r, visible: !r.visible }, r.visible ? "Review hidden" : "Review shown")}
          aria-label={r.visible ? `Hide review by ${r.name}` : `Show review by ${r.name}`} title={r.visible ? "Hide" : "Show"}
          className="inline-flex h-9 w-9 items-center justify-center rounded-full hover:bg-mist">
          {r.visible ? <Eye className="h-4 w-4" aria-hidden /> : <EyeOff className="h-4 w-4" aria-hidden />}
        </button>
      )}
      form={(d, set, e) => (
        <>
          <TextField label="Customer name" required value={d.name} error={e.name} onChange={(v) => set({ name: v })} />
          <StarInput value={d.rating} onChange={(rating) => set({ rating })} />
          <TextArea label="Comment" required rows={5} value={d.comment} error={e.comment} onChange={(v) => set({ comment: v })} />
          <TextField label="Date" type="date" value={d.date} onChange={(v) => set({ date: v })} />
          <Toggle label="Visible on website" checked={d.visible} onChange={(visible) => set({ visible })} />
          <Toggle label="Sample review" hint="Marks demo content to replace" checked={d.isSample} onChange={(isSample) => set({ isSample })} />
        </>
      )}
      emptyText="Add real customer reviews. Only visible ones appear on the home page."
    />
  );
}

export function PartnersEditor({ partners }: { partners: Partner[] }) {
  return (
    <ListEditor<Partner>
      section="partners"
      items={partners}
      noun="Partner"
      newItem={() => ({ id: uid("par"), name: "", order: partners.length })}
      validate={(d) => ({
        name: d.name.trim() ? undefined : "Company name is required.",
        url: d.url && !/^https?:\/\//.test(d.url) ? "Start with https://" : undefined,
      })}
      summary={(p) => (
        <span className="flex items-center gap-3">
          <span className="relative inline-flex h-10 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-mist text-xs font-semibold">
            {p.logo ? <Image src={p.logo.url} alt="" fill sizes="64px" className="object-contain p-1" /> : initials(p.name)}
          </span>
          <span className="min-w-0">
            <span className="block truncate font-medium">{p.name}</span>
            {p.url && <span className="block truncate text-xs text-muted">{p.url}</span>}
          </span>
        </span>
      )}
      form={(d, set, e) => (
        <>
          <TextField label="Company name" required value={d.name} error={e.name} onChange={(v) => set({ name: v })} />
          <TextField label="Website (optional)" value={d.url ?? ""} error={e.url} onChange={(v) => set({ url: v || undefined })} placeholder="https://" />
          <ImageField label="Logo (optional)" value={d.logo} onChange={(logo) => set({ logo })} aspect="aspect-[3/1]" fit="contain" maxSide={800} alt={`${d.name} logo`}
            hint="PNG with transparent background works best. Without a logo the name is shown." />
        </>
      )}
    />
  );
}

export function TeamEditor({ leaders }: { leaders: Leader[] }) {
  return (
    <ListEditor<Leader>
      section="leaders"
      items={leaders}
      noun="Team member"
      newItem={() => ({ id: uid("ldr"), name: "", title: "", email: "", phone: "", order: leaders.length })}
      validate={(d) => ({
        name: d.name.trim() ? undefined : "Name is required.",
        title: d.title.trim() ? undefined : "Title is required.",
        email: d.email && !EMAIL.test(d.email) ? "Enter a valid email." : undefined,
        phone: d.phone && !/\d{6,}/.test(d.phone.replace(/\D/g, "")) ? "Enter a valid phone number." : undefined,
      })}
      summary={(l) => (
        <span className="flex items-center gap-3">
          <span className="relative inline-flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-mist text-xs font-semibold">
            {l.photo ? <Image src={l.photo.url} alt="" fill sizes="44px" className="object-cover" /> : initials(l.name)}
          </span>
          <span className="min-w-0">
            <span className="block truncate font-medium">{l.name}</span>
            <span className="block truncate text-xs text-muted">{l.title} · {l.phone}</span>
          </span>
        </span>
      )}
      form={(d, set, e) => (
        <>
          <ImageField label="Photo" value={d.photo} onChange={(photo) => set({ photo })} aspect="aspect-[4/3]" maxSide={1000} alt={d.name} hint="Without a photo, initials are shown." />
          <TextField label="Full name" required value={d.name} error={e.name} onChange={(v) => set({ name: v })} />
          <TextField label="Title" required value={d.title} error={e.title} onChange={(v) => set({ title: v })} placeholder="e.g. Managing Director" />
          <Field label="Email" error={e.email}>{(p) => <input {...p} type="email" className={inputCls} value={d.email} onChange={(ev) => set({ email: ev.target.value })} />}</Field>
          <Field label="Phone" error={e.phone}>{(p) => <input {...p} type="tel" className={inputCls} value={d.phone} onChange={(ev) => set({ phone: ev.target.value })} />}</Field>
        </>
      )}
    />
  );
}
