"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ArrowLeft, Check, ExternalLink, Plus, Trash2 } from "lucide-react";
import { PROJECT_COLORS, STATUSES, type Location, type Project, type Status } from "@/lib/types";
import { STATUS_LABEL } from "@/lib/format";
import { PROJECT_COLOR, STATUS_COLOR, colorVars } from "@/lib/projectColors";
import { isLat, isLng, slugify } from "@/lib/validate";
import { Badge, Btn, Card, Field, SaveBar, TextArea, TextField, Toggle, inputCls, useSaveSection } from "./ui";
import { GalleryManager } from "./GalleryManager";
import { MapPicker } from "./MapPicker";
import { useFeedback } from "./Feedback";
import { SortableList } from "./Sortable";

type Errors = Partial<Record<"name" | "slug" | "locationId" | "sizeMin" | "sizeMax" | "storeys" | "date" | "description" | "coords", string>>;

const blank = (locationId: string): Project => {
  const now = new Date().toISOString();
  return {
    id: `prj-${crypto.randomUUID().slice(0, 8)}`,
    slug: "",
    name: "",
    locationId,
    address: "",
    status: "upcoming",
    sizeMin: 0,
    sizeMax: 0,
    storeys: "",
    dateLabel: "launch",
    date: "",
    description: "",
    features: [],
    photos: [],
    lat: 23.8103,
    lng: 90.4125,
    featured: false,
    isSample: false,
    order: 999,
    createdAt: now,
    updatedAt: now,
  };
};

export function ProjectForm({ project, projects, locations }: { project?: Project; projects: Project[]; locations: Location[] }) {
  const router = useRouter();
  const { confirm, toast } = useFeedback();
  const isNew = !project;
  const initial = useMemo(() => project ?? blank(locations[0]?.id ?? ""), [project, locations]);
  const [p, setP] = useState<Project>(initial);
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [errors, setErrors] = useState<Errors>({});
  const [feature, setFeature] = useState("");
  const { save, saving } = useSaveSection<Project[]>("projects");
  const dirty = JSON.stringify(p) !== JSON.stringify(initial);
  const featureItems = p.features.map((f, i) => ({ id: `${i}-${f}`, f }));

  const set = <K extends keyof Project>(k: K, v: Project[K]) => {
    setP((x) => ({ ...x, [k]: v }));
    setErrors((e) => ({ ...e, [k]: undefined }));
  };

  function validate(): Errors {
    const e: Errors = {};
    if (!p.name.trim()) e.name = "Project name is required.";
    const slug = slugify(p.slug || p.name);
    if (!slug) e.slug = "Enter a URL name (letters and numbers).";
    else if (projects.some((x) => x.id !== p.id && x.slug === slug)) e.slug = "Another project already uses this URL.";
    if (!locations.some((l) => l.id === p.locationId)) e.locationId = "Choose a location.";
    if (!(p.sizeMin > 0)) e.sizeMin = "Enter the smallest apartment size.";
    if (p.sizeMax && p.sizeMax < p.sizeMin) e.sizeMax = "Must be at least the minimum size.";
    if (!p.storeys.trim()) e.storeys = "Enter storeys, e.g. 12 or B+G+13.";
    if (!p.date.trim()) e.date = "Enter a date, e.g. Dec 2030 or Q1 2028.";
    if (!p.description.trim()) e.description = "Add a short description.";
    if (!isLat(p.lat) || !isLng(p.lng)) e.coords = "Set the map pin.";
    return e;
  }

  async function submit() {
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      toast("Please fix the highlighted fields.", "error");
      document.querySelector("[aria-invalid=true]")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    const final: Project = { ...p, slug: slugify(p.slug || p.name), sizeMax: p.sizeMax || p.sizeMin, updatedAt: new Date().toISOString() };
    const next = isNew ? [...projects, final] : projects.map((x) => (x.id === p.id ? final : x));
    const saved = await save(next, isNew ? `${final.name} added` : `${final.name} saved`);
    if (saved) {
      const stored = saved.find((x) => x.id === final.id);
      if (stored) setP(stored);
      if (isNew) router.replace(`/admin/projects/${final.id}`);
    }
  }

  async function remove() {
    if (!(await confirm({ title: `Delete ${p.name}?`, text: "The project page and its photos are removed. This cannot be undone.", confirm: "Delete project", danger: true }))) return;
    if (await save(projects.filter((x) => x.id !== p.id), `${p.name} deleted`)) router.push("/admin/projects");
  }

  const addFeature = () => {
    const f = feature.trim();
    if (!f) return;
    set("features", [...p.features, f]);
    setFeature("");
  };

  const num = (v: string) => (v === "" ? 0 : Math.max(0, Math.round(Number(v))));

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link href="/admin/projects" className="mb-2 inline-flex items-center gap-1 text-sm text-muted hover:text-ink">
            <ArrowLeft className="h-4 w-4" aria-hidden /> All projects
          </Link>
          <h1 className="flex flex-wrap items-center gap-2 text-2xl font-semibold tracking-tight sm:text-3xl">
            {isNew ? "Add Project" : p.name || "Untitled project"}
            {p.isSample && <Badge tone="amber">Sample</Badge>}
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {!isNew && (
            <>
              <a href={`/projects/${initial.slug}`} target="_blank" className="inline-flex min-h-11 items-center gap-2 px-4 text-sm font-medium ring-1 ring-line hover:bg-surface">
                <ExternalLink className="h-4 w-4" aria-hidden /> View
              </a>
              <Btn variant="danger" onClick={remove} disabled={saving}><Trash2 className="h-4 w-4" aria-hidden /> Delete</Btn>
            </>
          )}
          <Btn onClick={submit} loading={saving}>{isNew ? "Create project" : "Save changes"}</Btn>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        <div className="space-y-4">
          <Card title="Details">
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField label="Project name" required value={p.name} error={errors.name} className="sm:col-span-2"
                onChange={(v) => { set("name", v); if (!slugTouched) set("slug", slugify(v)); }} />
              <Field label="Page URL" required error={errors.slug} hint={`/projects/${slugify(p.slug || p.name) || "…"}`}>
                {(a) => <input {...a} className={inputCls} value={p.slug} onChange={(e) => { setSlugTouched(true); set("slug", e.target.value); }} />}
              </Field>
              <Field label="Location" required error={errors.locationId} hint={locations.length ? undefined : "Add a location first"}>
                {(a) => (
                  <div className="flex gap-2">
                    <select {...a} className={inputCls} value={p.locationId} onChange={(e) => set("locationId", e.target.value)}>
                      <option value="" disabled>Choose…</option>
                      {locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
                    </select>
                    <Link href="/admin/locations" className="inline-flex min-h-11 shrink-0 items-center px-3 text-xs ring-1 ring-line hover:bg-mist" title="Manage locations">Manage</Link>
                  </div>
                )}
              </Field>
              <TextField label="Full address" value={p.address ?? ""} onChange={(v) => set("address", v)} className="sm:col-span-2" placeholder="e.g. Plot 12, Road 3, Kalshi, Dhaka" />
              <Field label="Status" required>
                {(a) => (
                  <select {...a} className={inputCls} value={p.status}
                    onChange={(e) => { const s = e.target.value as Status; setP((x) => ({ ...x, status: s, dateLabel: s === "upcoming" ? "launch" : "handover" })); }}>
                    {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
                  </select>
                )}
              </Field>
              <Field label={p.dateLabel === "launch" ? "Launch date" : "Handover date"} required error={errors.date} hint="e.g. Dec 2030 or Q1 2028">
                {(a) => (
                  <div className="flex gap-2">
                    <select aria-label="Date type" className={`${inputCls.replace("w-full", "")} w-32 shrink-0`} value={p.dateLabel} onChange={(e) => set("dateLabel", e.target.value as Project["dateLabel"])}>
                      <option value="handover">Handover</option>
                      <option value="launch">Launch</option>
                    </select>
                    <input {...a} className={`${inputCls} min-w-0 flex-1`} value={p.date} onChange={(e) => set("date", e.target.value)} />
                  </div>
                )}
              </Field>
              <ColorPicker project={p} onChange={(color) => set("color", color)} />
              <Field label="Size from (sq ft)" required error={errors.sizeMin}>
                {(a) => <input {...a} type="number" inputMode="numeric" min={0} className={inputCls} value={p.sizeMin || ""} onChange={(e) => set("sizeMin", num(e.target.value))} />}
              </Field>
              <Field label="Size to (sq ft)" error={errors.sizeMax} hint="Leave empty if one size">
                {(a) => <input {...a} type="number" inputMode="numeric" min={0} className={inputCls} value={p.sizeMax || ""} onChange={(e) => set("sizeMax", num(e.target.value))} />}
              </Field>
              <TextField label="Storeys" required value={p.storeys} error={errors.storeys} onChange={(v) => set("storeys", v)} hint="e.g. 20 or B+G+13" />
              <div className="flex flex-col justify-end gap-3 sm:pb-1">
                <Toggle label="Featured on home page" checked={p.featured} onChange={(v) => set("featured", v)} />
                <Toggle label="Sample (demo) project" hint="Shown with a Sample tag here only" checked={p.isSample} onChange={(v) => set("isSample", v)} />
              </div>
              <TextArea label="Short description" required rows={4} value={p.description} error={errors.description} onChange={(v) => set("description", v)} className="sm:col-span-2" />
            </div>
          </Card>

          <Card title="Photo gallery" text="Upload from your device. Drag to reorder, pick a cover, add a short description for each photo.">
            <GalleryManager photos={p.photos} coverId={p.coverPhotoId} altPrefix={p.name || "Project"}
              onChange={(photos, coverPhotoId) => setP((x) => ({ ...x, photos, coverPhotoId }))} />
          </Card>
        </div>

        <div className="space-y-4">
          <Card title="Features & amenities" text="Shown as a grid on the project page.">
            <div className="flex gap-2">
              <label htmlFor="new-feature" className="sr-only">New feature</label>
              <input id="new-feature" className={inputCls} placeholder="e.g. Rooftop garden" value={feature} onChange={(e) => setFeature(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addFeature(); } }} />
              <Btn variant="secondary" onClick={addFeature} aria-label="Add feature"><Plus className="h-4 w-4" aria-hidden /></Btn>
            </div>
            {p.features.length === 0 ? (
              <p className="mt-3 text-sm text-muted">No features yet.</p>
            ) : (
              <SortableList items={featureItems} onChange={(items) => set("features", items.map((x) => x.f))} className="mt-3 space-y-1.5">
                {(item, handle, i) => (
                  <div className="flex items-center gap-1 bg-bg pr-1 ring-1 ring-line">
                    {handle}
                    <span className="flex-1 truncate text-sm">{item.f}</span>
                    <button type="button" aria-label={`Remove ${item.f}`} onClick={() => set("features", p.features.filter((_, j) => j !== i))}
                      className="inline-flex h-8 w-8 items-center justify-center text-danger hover:bg-danger/10">
                      <Trash2 className="h-3.5 w-3.5" aria-hidden />
                    </button>
                  </div>
                )}
              </SortableList>
            )}
          </Card>

          <Card title="Map location">
            <MapPicker lat={p.lat} lng={p.lng} onChange={(lat, lng) => { setP((x) => ({ ...x, lat, lng })); setErrors((e) => ({ ...e, coords: undefined })); }} />
            {errors.coords && <p className="mt-2 text-sm text-danger">{errors.coords}</p>}
          </Card>
        </div>
      </div>

      <SaveBar dirty={dirty} saving={saving} onSave={submit} onReset={() => { setP(initial); setErrors({}); }} label={isNew ? "Create project" : "Save changes"} />
    </div>
  );
}

/** Five label colours, each shown exactly as it looks on the website. */
function ColorPicker({ project: p, onChange }: { project: Project; onChange: (c: Project["color"]) => void }) {
  const auto = STATUS_COLOR[p.status];
  const current = p.color ?? auto;
  return (
    <fieldset className="sm:col-span-2">
      <legend className="mb-1.5 text-sm font-medium">Label colour</legend>
      <div className="grid grid-cols-2 gap-2 min-[480px]:grid-cols-3 lg:grid-cols-5">
        {PROJECT_COLORS.map((c) => (
          <label key={c} style={colorVars({ status: p.status, color: c })}
            className="relative flex cursor-pointer flex-col items-start gap-2.5 bg-surface p-3 ring-1 ring-line transition hover:ring-sage has-checked:bg-mist has-checked:ring-2 has-checked:ring-moss has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-moss">
            <input type="radio" name="project-color" value={c} checked={current === c} onChange={() => onChange(c)} className="sr-only" />
            <span className="border-l-[3px] border-(--pc-edge) bg-(--pc) px-2.5 py-1 text-[11px] font-semibold tracking-wide text-(--pc-fg) uppercase">{STATUS_LABEL[p.status]}</span>
            <span className="flex w-full items-start justify-between gap-1 text-xs leading-snug font-medium">
              {PROJECT_COLOR[c].label}
              {current === c && <Check className="h-4 w-4 shrink-0 text-moss" aria-hidden />}
            </span>
          </label>
        ))}
      </div>
      <p className="mt-1.5 text-xs text-muted">
        {p.color ? (
          <>
            Your own choice for this project.{" "}
            <button type="button" onClick={() => onChange(undefined)} className="min-h-6 font-medium text-moss underline">Go back to the {STATUS_LABEL[p.status]} colour</button>
          </>
        ) : (
          <>Set automatically: Ongoing is yellow, Upcoming is green, Completed is blue. Pick any colour to change it for this project.</>
        )}
      </p>
    </fieldset>
  );
}
