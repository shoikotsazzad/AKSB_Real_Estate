"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Copy, ExternalLink, Pencil, Plus, Star, Trash2 } from "lucide-react";
import { STATUSES, type Location, type Project, type Status } from "@/lib/types";
import { STATUS_LABEL, coverOf, sizeRange } from "@/lib/format";
import { colorVars } from "@/lib/projectColors";
import { DataTable, type Column } from "./DataTable";
import { useFeedback } from "./Feedback";
import { Badge, Btn, EmptyState, inputCls, useSaveSection } from "./ui";
import { SortableList } from "./Sortable";

export function ProjectsTable({ projects, locations, initialStatus }: { projects: Project[]; locations: Location[]; initialStatus: string }) {
  const router = useRouter();
  const { confirm } = useFeedback();
  const { save, saving } = useSaveSection<Project[]>("projects");
  const [filter, setFilter] = useState<"all" | Status>((STATUSES as string[]).includes(initialStatus) ? (initialStatus as Status) : "all");
  const [reorder, setReorder] = useState<Project[] | null>(null);
  const loc = (id: string) => locations.find((l) => l.id === id)?.name ?? "—";

  const rows = filter === "all" ? projects : projects.filter((p) => p.status === filter);

  const setStatus = (p: Project, status: Status) =>
    save(projects.map((x) => (x.id === p.id ? { ...x, status, dateLabel: status === "upcoming" ? "launch" : "handover", updatedAt: new Date().toISOString() } : x)), `${p.name} is now ${STATUS_LABEL[status]}`);

  const duplicate = async (p: Project) => {
    const now = new Date().toISOString();
    let slug = `${p.slug}-copy`;
    let i = 2;
    while (projects.some((x) => x.slug === slug)) slug = `${p.slug}-copy-${i++}`;
    const copy: Project = { ...p, id: `prj-${crypto.randomUUID().slice(0, 8)}`, slug, name: `${p.name} (Copy)`, featured: false, createdAt: now, updatedAt: now };
    const idx = projects.findIndex((x) => x.id === p.id);
    const next = [...projects.slice(0, idx + 1), copy, ...projects.slice(idx + 1)];
    const saved = await save(next, `Duplicated ${p.name}`);
    if (saved) router.push(`/admin/projects/${copy.id}`);
  };

  const remove = async (p: Project) => {
    if (!(await confirm({ title: `Delete ${p.name}?`, text: "The project page and its photos are removed from the website. This cannot be undone.", confirm: "Delete project", danger: true }))) return;
    await save(projects.filter((x) => x.id !== p.id), `${p.name} deleted`);
  };

  const columns: Column<Project>[] = [
    {
      key: "name",
      label: "Project",
      sortValue: (p) => p.name,
      render: (p) => (
        <span className="flex items-center gap-3 text-left">
          <span className="relative hidden h-12 w-12 shrink-0 overflow-hidden bg-mist sm:block">
            <Image src={coverOf(p).url} alt="" fill sizes="48px" className="object-cover" />
          </span>
          <span className="min-w-0">
            <Link href={`/admin/projects/${p.id}`} className="block truncate font-medium hover:underline">{p.name}</Link>
            <span className="flex flex-wrap items-center gap-1.5 text-xs text-muted">
              /{p.slug}
              {p.featured && <span className="inline-flex items-center gap-0.5"><Star className="h-3 w-3 fill-current" aria-hidden />Featured</span>}
              {p.isSample && <Badge tone="amber">Sample</Badge>}
            </span>
          </span>
        </span>
      ),
    },
    { key: "location", label: "Location", sortValue: (p) => loc(p.locationId), render: (p) => loc(p.locationId) },
    {
      key: "status",
      label: "Status",
      sortValue: (p) => p.status,
      render: (p) => (
        <span className="inline-flex items-center gap-2">
          <span style={colorVars(p)} title="Label colour" className="h-4 w-4 shrink-0 bg-(--pc) ring-1 ring-(--pc-edge)" aria-hidden />
          <select aria-label={`Status of ${p.name}`} className={`${inputCls.replace("w-full", "")} w-auto py-1.5`} value={p.status} disabled={saving}
            onClick={(e) => e.stopPropagation()} onChange={(e) => setStatus(p, e.target.value as Status)}>
            {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
          </select>
        </span>
      ),
    },
    { key: "size", label: "Size", sortValue: (p) => p.sizeMin, render: (p) => <span className="whitespace-nowrap">{sizeRange(p)}</span>, hideOnMobile: true },
    { key: "date", label: "Handover / Launch", render: (p) => <span className="whitespace-nowrap">{p.date}</span>, hideOnMobile: true },
    { key: "photos", label: "Photos", sortValue: (p) => p.photos.length, render: (p) => p.photos.length, hideOnMobile: true },
    {
      key: "actions",
      label: "Actions",
      className: "text-right",
      render: (p) => (
        <span className="inline-flex gap-1">
          <Link href={`/admin/projects/${p.id}`} aria-label={`Edit ${p.name}`} title="Edit" className="inline-flex h-9 w-9 items-center justify-center hover:bg-mist"><Pencil className="h-4 w-4" aria-hidden /></Link>
          <button type="button" onClick={() => duplicate(p)} disabled={saving} aria-label={`Duplicate ${p.name}`} title="Duplicate" className="inline-flex h-9 w-9 items-center justify-center hover:bg-mist"><Copy className="h-4 w-4" aria-hidden /></button>
          <a href={`/projects/${p.slug}`} target="_blank" aria-label={`View ${p.name} on website`} title="View on website" className="inline-flex h-9 w-9 items-center justify-center hover:bg-mist"><ExternalLink className="h-4 w-4" aria-hidden /></a>
          <button type="button" onClick={() => remove(p)} disabled={saving} aria-label={`Delete ${p.name}`} title="Delete" className="inline-flex h-9 w-9 items-center justify-center text-danger hover:bg-danger/10"><Trash2 className="h-4 w-4" aria-hidden /></button>
        </span>
      ),
    },
  ];

  if (reorder) {
    return (
      <div className="bg-surface p-5 ring-1 ring-line">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold">Reorder projects</h2>
            <p className="text-sm text-muted">Drag to set the order used on the website (“Recommended” sort, carousel, footer).</p>
          </div>
          <div className="flex gap-2">
            <Btn variant="secondary" onClick={() => setReorder(null)}>Cancel</Btn>
            <Btn loading={saving} onClick={async () => { if (await save(reorder, "Order saved")) setReorder(null); }}>Save order</Btn>
          </div>
        </div>
        <SortableList items={reorder} onChange={setReorder} className="space-y-2">
          {(p, handle, i) => (
            <div className="flex items-center gap-3 bg-bg p-2 pr-4 ring-1 ring-line">
              {handle}
              <span className="w-6 text-sm text-muted tabular-nums">{i + 1}</span>
              <span className="flex-1 truncate font-medium">{p.name}</span>
              <span className="text-xs text-muted">{STATUS_LABEL[p.status]}</span>
            </div>
          )}
        </SortableList>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div role="tablist" aria-label="Filter by status" className="no-scrollbar flex gap-2 overflow-x-auto">
        {(["all", ...STATUSES] as const).map((s) => (
          <button key={s} role="tab" aria-selected={filter === s} onClick={() => setFilter(s)}
            className={`inline-flex min-h-10 shrink-0 items-center gap-2 px-4 text-sm font-medium transition ${filter === s ? "bg-accent text-white" : "bg-surface ring-1 ring-line hover:ring-ink/30"}`}>
            {s === "all" ? "All" : STATUS_LABEL[s]}
            <span className={`px-1.5 text-xs ${filter === s ? "bg-white/20" : "bg-mist"}`}>{s === "all" ? projects.length : projects.filter((p) => p.status === s).length}</span>
          </button>
        ))}
      </div>
      <DataTable
        rows={rows}
        columns={columns}
        searchText={(p) => `${p.name} ${loc(p.locationId)} ${p.slug} ${p.address ?? ""}`}
        searchPlaceholder="Search projects…"
        onRowClick={(p) => router.push(`/admin/projects/${p.id}`)}
        toolbar={
          <>
            <Btn variant="secondary" onClick={() => setReorder(projects)} disabled={projects.length < 2}>Reorder</Btn>
            <Link href="/admin/projects/new" className="inline-flex min-h-11 items-center gap-2 bg-accent px-4 text-sm font-medium text-white hover:bg-accent-hover">
              <Plus className="h-4 w-4" aria-hidden /> Add Project
            </Link>
          </>
        }
        empty={<EmptyState title="No projects here" text="Add your first project with photos, details and a map pin." action={<Link href="/admin/projects/new" className="inline-flex min-h-11 items-center bg-accent px-5 text-sm font-medium text-white hover:bg-accent-hover">Add Project</Link>} />}
      />
    </div>
  );
}
