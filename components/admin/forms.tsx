"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Download, RotateCcw, Upload, X } from "lucide-react";
import type { Banner, Palette, Settings, Stats } from "@/lib/types";
import { EMAIL } from "@/lib/validate";
import { Btn, Card, Field, SaveBar, TextArea, TextField, Toggle, inputCls, useSaveSection } from "./ui";
import { ImageField } from "./ImageField";
import { MapPicker } from "./MapPicker";
import { useFeedback } from "./Feedback";

/** Shared local-state + dirty tracking for a single-object section. */
function useDraft<T>(initial: T) {
  const [v, setV] = useState(initial);
  const [base, setBase] = useState(initial);
  const dirty = JSON.stringify(v) !== JSON.stringify(base);
  return { v, setV, dirty, reset: () => setV(base), commit: (n: T) => { setV(n); setBase(n); } };
}

/* ---------------- Statistics ---------------- */

const STAT_FIELDS: { key: keyof Stats; label: string; hint: string }[] = [
  { key: "years", label: "Years in business", hint: "e.g. 35+" },
  { key: "projectsDelivered", label: "Projects delivered on time", hint: "e.g. 40+" },
  { key: "happyFamilies", label: "Happy families", hint: "Home page reviews strip" },
  { key: "apartmentsHanded", label: "Apartments handed over", hint: "e.g. 2,500+" },
  { key: "recommendFamilies", label: "Families who would recommend us", hint: "e.g. 1,200+" },
  { key: "recommendPct", label: "Would recommend us (%)", hint: "e.g. 98%" },
  { key: "rating", label: "Customer rating (out of 5)", hint: "e.g. 4.9" },
  { key: "reviewCount", label: "Number of reviews", hint: "e.g. 600+" },
];

export function StatsForm({ stats }: { stats: Stats }) {
  const d = useDraft(stats);
  const { save, saving } = useSaveSection<Stats>("stats");
  const [err, setErr] = useState<Partial<Record<keyof Stats, string>>>({});
  const submit = async () => {
    const e: typeof err = {};
    STAT_FIELDS.forEach((f) => { if (!d.v[f.key].trim()) e[f.key] = "Required"; });
    setErr(e);
    if (Object.keys(e).length) return;
    const saved = await save(d.v, "Statistics saved");
    if (saved) d.commit(saved);
  };
  return (
    <>
      <Card text="Numbers animate on the website. Keep the format simple: digits with optional + or %.">
        <div className="grid gap-4 sm:grid-cols-2">
          {STAT_FIELDS.map((f) => (
            <TextField key={f.key} label={f.label} hint={f.hint} required error={err[f.key]} value={d.v[f.key]} onChange={(val) => d.setV({ ...d.v, [f.key]: val })} />
          ))}
        </div>
      </Card>
      <SaveBar dirty={d.dirty} saving={saving} onSave={submit} onReset={d.reset} />
    </>
  );
}

/* ---------------- Offer banner ---------------- */

export function BannerForm({ banner }: { banner: Banner }) {
  const d = useDraft(banner);
  const { save, saving } = useSaveSection<Banner>("banner");
  const [err, setErr] = useState<{ ctaHref?: string; dates?: string }>({});
  const b = d.v;
  const set = (p: Partial<Banner>) => d.setV({ ...b, ...p });

  const submit = async () => {
    const e: typeof err = {};
    if (b.ctaHref && !/^(\/|https?:\/\/|tel:|mailto:)/.test(b.ctaHref)) e.ctaHref = "Start with /, https://, tel: or mailto:";
    if (b.startsAt && b.endsAt && b.endsAt < b.startsAt) e.dates = "End date is before the start date.";
    setErr(e);
    if (Object.keys(e).length) return;
    const saved = await save(b, b.enabled ? "Banner saved and live" : "Banner saved (turned off)");
    if (saved) d.commit(saved);
  };

  return (
    <div className="grid gap-4 xl:grid-cols-[1.3fr_1fr]">
      <div className="space-y-4">
        <Card>
          <Toggle label="Show the offer banner" hint="Pops up when the website is opened, closes itself after the set time, and has an X button." checked={b.enabled} onChange={(enabled) => set({ enabled })} />
        </Card>
        <Card title="Banner content">
          <div className="grid gap-4">
            <ImageField label="Offer image" value={b.image} onChange={(image) => set({ image })} aspect="aspect-[4/5]" fit="contain" maxSide={1400} alt={b.title || "Latest offer"}
              hint="Portrait or square works best on phones. Text in the image should be large." />
            <TextField label="Title (optional)" value={b.title} onChange={(title) => set({ title })} maxLength={120} />
            <TextArea label="Short text (optional)" rows={3} value={b.text} onChange={(text) => set({ text })} />
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField label="Button text (optional)" value={b.ctaLabel} onChange={(ctaLabel) => set({ ctaLabel })} placeholder="e.g. Book a Site Visit" />
              <TextField label="Button link" value={b.ctaHref} error={err.ctaHref} onChange={(ctaHref) => set({ ctaHref })} placeholder="/projects/ecb-tower" />
            </div>
          </div>
        </Card>
        <Card title="Timing">
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Auto-close after (seconds)" hint="2 to 60">
              {(p) => <input {...p} type="number" min={2} max={60} className={inputCls} value={b.seconds} onChange={(e) => set({ seconds: Number(e.target.value) })} />}
            </Field>
            <TextField label="Show from (optional)" type="date" value={b.startsAt} onChange={(startsAt) => set({ startsAt })} />
            <TextField label="Show until (optional)" type="date" value={b.endsAt} error={err.dates} onChange={(endsAt) => set({ endsAt })} />
          </div>
        </Card>
      </div>

      <Card title="Preview" className="h-fit xl:sticky xl:top-4">
        <div className="relative mx-auto max-w-xs overflow-hidden rounded-3xl bg-surface shadow-xl ring-1 ring-line">
          <span className="absolute top-2 right-2 z-10 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/90 shadow"><X className="h-4 w-4" aria-hidden /></span>
          {b.image ? (
            <div className="relative bg-mist" style={{ aspectRatio: `${b.image.w} / ${b.image.h}` }}>
              <Image src={b.image.url} alt="" fill sizes="320px" className="object-contain" />
            </div>
          ) : (
            <div className="flex h-28 items-end bg-gradient-to-br from-ink to-[#235347] p-4"><span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] text-white">Latest Offer</span></div>
          )}
          {(b.title || b.text || b.ctaLabel) && (
            <div className="p-4">
              {b.title && <p className="font-display text-lg leading-tight">{b.title}</p>}
              {b.text && <p className="mt-1 text-xs text-muted">{b.text}</p>}
              {b.ctaLabel && <span className="mt-3 flex min-h-9 items-center justify-center rounded-full bg-accent text-xs font-medium text-white">{b.ctaLabel}</span>}
            </div>
          )}
          <div className="h-1 bg-mist"><div className="h-1 w-2/3 bg-gradient-to-r from-moss to-sage" /></div>
        </div>
        <p className="mt-4 text-center text-xs text-muted">{b.enabled ? `Live · closes after ${b.seconds}s` : "Turned off"}</p>
      </Card>
      <div className="xl:col-span-2"><SaveBar dirty={d.dirty} saving={saving} onSave={submit} onReset={d.reset} /></div>
    </div>
  );
}

/* ---------------- Contact details ---------------- */

export function ContactForm({ settings }: { settings: Settings }) {
  const d = useDraft(settings);
  const { save, saving } = useSaveSection<Settings>("settings");
  const [err, setErr] = useState<Record<string, string | undefined>>({});
  const c = d.v.contact;
  const set = (p: Partial<Settings["contact"]>) => d.setV({ ...d.v, contact: { ...c, ...p } });

  const submit = async () => {
    const e: Record<string, string | undefined> = {};
    if (!c.address.trim()) e.address = "Required";
    if (!/\d{6,}/.test(c.phone.replace(/\D/g, ""))) e.phone = "Enter a valid phone number.";
    if (c.whatsapp.replace(/\D/g, "").length < 10) e.whatsapp = "Digits with country code, e.g. 8801722009211";
    if (!EMAIL.test(c.email)) e.email = "Enter a valid email.";
    for (const k of ["facebook", "instagram", "youtube", "linkedin"] as const) if (c.socials[k] && !/^https?:\/\//.test(c.socials[k])) e[k] = "Start with https://";
    setErr(e);
    if (Object.values(e).some(Boolean)) return;
    const saved = await save(d.v, "Contact details saved");
    if (saved) d.commit(saved);
  };

  return (
    <>
      <div className="grid gap-4 xl:grid-cols-2">
        <Card title="Head office">
          <div className="grid gap-4">
            <TextArea label="Address" required rows={2} value={c.address} error={err.address} onChange={(address) => set({ address })} />
            <TextField label="Google Maps link" value={c.mapsUrl} onChange={(mapsUrl) => set({ mapsUrl })} hint="Used by “Get Directions” style links" />
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField label="Phone (shown on site)" required value={c.phone} error={err.phone} onChange={(phone) => set({ phone })} />
              <TextField label="WhatsApp number" required value={c.whatsapp} error={err.whatsapp} onChange={(whatsapp) => set({ whatsapp })} hint="Digits only, with 880" />
              <TextField label="Email" required type="email" value={c.email} error={err.email} onChange={(email) => set({ email })} />
              <TextField label="Office hours" value={c.hours} onChange={(hours) => set({ hours })} />
            </div>
          </div>
        </Card>
        <Card title="Head office map pin">
          <MapPicker lat={c.lat} lng={c.lng} onChange={(lat, lng) => set({ lat, lng })} />
        </Card>
        <Card title="Social links" text="Leave empty to hide." className="xl:col-span-2">
          <div className="grid gap-4 sm:grid-cols-2">
            {(["facebook", "instagram", "youtube", "linkedin"] as const).map((k) => (
              <TextField key={k} label={k[0].toUpperCase() + k.slice(1)} value={c.socials[k]} error={err[k]} placeholder="https://"
                onChange={(v) => set({ socials: { ...c.socials, [k]: v } })} />
            ))}
          </div>
        </Card>
      </div>
      <SaveBar dirty={d.dirty} saving={saving} onSave={submit} onReset={d.reset} />
    </>
  );
}

/* ---------------- Site settings ---------------- */

const PALETTES: { id: Palette; name: string; colors: string[] }[] = [
  { id: "stone", name: "Forest (default)", colors: ["#daf1de", "#8eb69b", "#235347", "#051f20"] },
  { id: "graphite", name: "Sage", colors: ["#e8f5ea", "#8eb69b", "#2c6656", "#051f20"] },
  { id: "charcoal", name: "Deep Pine", colors: ["#dcece0", "#163832", "#0b2b26", "#051f20"] },
];

export function SettingsForm({ settings }: { settings: Settings }) {
  const d = useDraft(settings);
  const router = useRouter();
  const { save, saving } = useSaveSection<Settings>("settings");
  const { confirm, toast } = useFeedback();
  const [err, setErr] = useState<string>();
  const [busy, setBusy] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const s = d.v;

  const submit = async () => {
    if (!s.companyName.trim()) return setErr("Company name is required.");
    setErr(undefined);
    const saved = await save(s, "Site settings saved");
    if (saved) d.commit(saved);
  };

  async function backup(action: "reset" | "import", content?: unknown) {
    setBusy(true);
    const res = await fetch("/api/admin/backup", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, content }) });
    const json = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok || !json.ok) return toast(json.error || "Failed", "error");
    toast(action === "reset" ? "Content reset to the starting data" : "Backup restored");
    router.refresh();
  }

  return (
    <>
      <div className="grid gap-4 xl:grid-cols-2">
        <Card title="Brand">
          <div className="grid gap-4">
            <TextField label="Company name" required value={s.companyName} error={err} onChange={(companyName) => d.setV({ ...s, companyName })} />
            <TextArea label="Tagline" rows={2} value={s.tagline} onChange={(tagline) => d.setV({ ...s, tagline })} hint="Shown in the footer and search results" />
            <ImageField label="Logo" value={s.logo} onChange={(logo) => d.setV({ ...s, logo })} aspect="aspect-[3/1]" fit="contain" maxSide={800} alt={s.companyName}
              hint="Wide PNG or SVG-like image with transparent background. Without a logo a neutral wordmark is shown." />
          </div>
        </Card>
        <div className="space-y-4">
          <Card title="Colour palette" text="Variations within the brand's green reference palette.">
            <div role="radiogroup" aria-label="Colour palette" className="grid gap-2 sm:grid-cols-3">
              {PALETTES.map((p) => (
                <label key={p.id} className={`cursor-pointer rounded-2xl p-3 ring-1 transition ${s.palette === p.id ? "ring-2 ring-ink" : "ring-line hover:ring-ink/30"}`}>
                  <input type="radio" name="palette" className="sr-only" checked={s.palette === p.id} onChange={() => d.setV({ ...s, palette: p.id })} />
                  <span className="flex overflow-hidden rounded-lg">{p.colors.map((c) => <span key={c} className="h-8 flex-1" style={{ background: c }} />)}</span>
                  <span className="mt-2 block text-sm font-medium">{p.name}</span>
                </label>
              ))}
            </div>
          </Card>
          <Card title="Language">
            <Field label="Default language" hint="The website is English-only for now.">
              {(p) => (
                <select {...p} className={inputCls} value={s.language} onChange={() => d.setV({ ...s, language: "en" })}>
                  <option value="en">English</option>
                </select>
              )}
            </Field>
          </Card>
          <Card title="Backup & data" text="There is no database: download a backup before big changes or before moving hosting.">
            <div className="flex flex-wrap gap-2">
              <a href="/api/admin/backup" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-surface px-4 text-sm font-medium ring-1 ring-line hover:ring-ink/30">
                <Download className="h-4 w-4" aria-hidden /> Download backup
              </a>
              <Btn variant="secondary" onClick={() => file.current?.click()} loading={busy}><Upload className="h-4 w-4" aria-hidden /> Restore backup</Btn>
              <Btn variant="danger" disabled={busy} onClick={async () => {
                if (await confirm({ title: "Reset all content?", text: "Projects, reviews, page text and settings go back to the starting (sample) data. Enquiries and the password are kept.", confirm: "Reset", danger: true })) backup("reset");
              }}><RotateCcw className="h-4 w-4" aria-hidden /> Reset content</Btn>
            </div>
            <input ref={file} type="file" accept="application/json" className="sr-only" tabIndex={-1} aria-label="Backup file"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (!f) return;
                try {
                  const content = JSON.parse(await f.text());
                  if (await confirm({ title: "Restore this backup?", text: "Current content is replaced by the backup file.", confirm: "Restore", danger: true })) backup("import", content);
                } catch {
                  toast("That file is not a valid backup.", "error");
                }
              }} />
          </Card>
        </div>
      </div>
      <SaveBar dirty={d.dirty} saving={saving} onSave={submit} onReset={d.reset} />
    </>
  );
}

/* ---------------- Account ---------------- */

export function AccountForm() {
  const { toast } = useFeedback();
  const [v, setV] = useState({ current: "", next: "", confirm: "" });
  const [err, setErr] = useState<Record<string, string | undefined>>({});
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const er: typeof err = {};
    if (!v.current) er.current = "Enter your current password.";
    if (v.next.length < 8) er.next = "Use at least 8 characters.";
    else if (!/[a-z]/i.test(v.next) || !/\d/.test(v.next)) er.next = "Use letters and numbers.";
    if (v.confirm !== v.next) er.confirm = "Passwords do not match.";
    setErr(er);
    if (Object.values(er).some(Boolean)) return;
    setBusy(true);
    const res = await fetch("/api/admin/password", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ current: v.current, next: v.next }) });
    const json = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok || !json.ok) {
      setErr({ current: json.error });
      return toast(json.error || "Could not change password.", "error");
    }
    setV({ current: "", next: "", confirm: "" });
    toast("Password changed");
  }

  return (
    <Card title="Change password" className="max-w-lg">
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Field label="Current password" required error={err.current}>
          {(p) => <input {...p} type="password" autoComplete="current-password" className={inputCls} value={v.current} onChange={(e) => setV({ ...v, current: e.target.value })} />}
        </Field>
        <Field label="New password" required error={err.next} hint="At least 8 characters, letters and numbers.">
          {(p) => <input {...p} type="password" autoComplete="new-password" className={inputCls} value={v.next} onChange={(e) => setV({ ...v, next: e.target.value })} />}
        </Field>
        <Field label="Confirm new password" required error={err.confirm}>
          {(p) => <input {...p} type="password" autoComplete="new-password" className={inputCls} value={v.confirm} onChange={(e) => setV({ ...v, confirm: e.target.value })} />}
        </Field>
        <Btn type="submit" loading={busy}>Change password</Btn>
      </form>
    </Card>
  );
}
