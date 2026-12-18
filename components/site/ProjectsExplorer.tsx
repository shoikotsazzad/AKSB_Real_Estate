"use client";

import { usePathname, useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { ChevronDown, SearchX } from "lucide-react";
import { STATUSES, type Location, type Project, type Status } from "@/lib/types";
import { STATUS_LABEL } from "@/lib/format";
import { ProjectCard } from "./ProjectCards";

type Tab = "all" | Status;
type Sort = "featured" | "newest" | "name" | "size";

const SORTS: { value: Sort; label: string }[] = [
  { value: "featured", label: "Recommended" },
  { value: "newest", label: "Newest first" },
  { value: "name", label: "Name A–Z" },
  { value: "size", label: "Largest size" },
];

export function ProjectsExplorer({
  projects,
  locations,
  initial,
}: {
  projects: Project[];
  locations: Location[];
  initial: { status: string; location: string; sort: string };
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [, startTransition] = useTransition();
  const [tab, setTab] = useState<Tab>((["all", ...STATUSES] as string[]).includes(initial.status) ? (initial.status as Tab) : "all");
  const [location, setLocation] = useState(locations.some((l) => l.id === initial.location) ? initial.location : "");
  const [sort, setSort] = useState<Sort>(SORTS.some((s) => s.value === initial.sort) ? (initial.sort as Sort) : "featured");

  const sync = (next: { status?: Tab; location?: string; sort?: Sort }) => {
    const q = new URLSearchParams();
    const s = next.status ?? tab;
    const l = next.location ?? location;
    const o = next.sort ?? sort;
    if (s !== "all") q.set("status", s);
    if (l) q.set("location", l);
    if (o !== "featured") q.set("sort", o);
    startTransition(() => router.replace(`${pathname}${q.size ? `?${q}` : ""}`, { scroll: false }));
  };

  const byLocation = useMemo(() => (location ? projects.filter((p) => p.locationId === location) : projects), [projects, location]);
  const counts = useMemo(() => {
    const c: Record<Tab, number> = { all: byLocation.length, ongoing: 0, upcoming: 0, completed: 0 };
    byLocation.forEach((p) => c[p.status]++);
    return c;
  }, [byLocation]);

  const shown = useMemo(() => {
    const list = tab === "all" ? byLocation : byLocation.filter((p) => p.status === tab);
    const sorted = [...list];
    if (sort === "featured") sorted.sort((a, b) => Number(b.featured) - Number(a.featured) || a.order - b.order);
    if (sort === "newest") sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt) || a.order - b.order);
    if (sort === "name") sorted.sort((a, b) => a.name.localeCompare(b.name));
    if (sort === "size") sorted.sort((a, b) => b.sizeMax - a.sizeMax);
    return sorted;
  }, [byLocation, tab, sort]);

  const locName = (id: string) => locations.find((l) => l.id === id)?.name ?? "Dhaka";
  const select = "h-11 w-full appearance-none rounded-full border border-line bg-surface pr-9 pl-4 text-[13px] font-medium outline-none transition focus:border-moss sm:h-12 sm:pr-10 sm:pl-5 sm:text-sm";

  return (
    <div>
      <div className="flex flex-col gap-2.5 sm:gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div role="tablist" aria-label="Project status" className="grid grid-cols-4 gap-1.5 sm:flex sm:gap-2">
          {(["all", ...STATUSES] as Tab[]).map((t) => (
            <button
              key={t}
              role="tab"
              aria-selected={tab === t}
              aria-controls="projects-grid"
              onClick={() => {
                setTab(t);
                sync({ status: t });
              }}
              className={`inline-flex min-h-11 min-w-0 shrink-0 flex-col items-center justify-center gap-0.5 rounded-2xl px-1 py-1.5 text-[11.5px] leading-tight font-medium transition sm:flex-row sm:gap-2 sm:rounded-full sm:px-5 sm:py-0 sm:text-sm ${
                tab === t ? "bg-accent text-white shadow-sm" : "bg-surface text-ink/75 ring-1 ring-line hover:text-moss hover:ring-sage"
              }`}
            >
              {t === "all" ? "All" : STATUS_LABEL[t]}
              <span className={`rounded-full px-1.5 text-[10px] tabular-nums sm:px-2 sm:py-0.5 sm:text-xs ${tab === t ? "bg-white/15" : "bg-mist"}`}>{counts[t]}</span>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-1.5 sm:gap-3 lg:w-[440px]">
          <label className="relative">
            <span className="sr-only">Filter by location</span>
            <select
              className={select}
              value={location}
              onChange={(e) => {
                setLocation(e.target.value);
                sync({ location: e.target.value });
              }}
            >
              <option value="">All locations</option>
              {locations.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-4 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
          </label>
          <label className="relative">
            <span className="sr-only">Sort projects</span>
            <select
              className={select}
              value={sort}
              onChange={(e) => {
                setSort(e.target.value as Sort);
                sync({ sort: e.target.value as Sort });
              }}
            >
              {SORTS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-4 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
          </label>
        </div>
      </div>

      <p className="mt-4 text-xs text-muted sm:mt-6 sm:text-sm" aria-live="polite">
        Showing {shown.length} {shown.length === 1 ? "project" : "projects"}
        {location ? ` in ${locName(location)}` : ""}
      </p>

      {shown.length === 0 ? (
        <div className="mt-6 flex flex-col items-center rounded-[2rem] border border-dashed border-ink/20 bg-surface px-6 py-16 text-center">
          <SearchX className="h-10 w-10 text-muted" aria-hidden />
          <h2 className="mt-4 font-display text-2xl">No projects match these filters</h2>
          <p className="mt-2 max-w-md text-muted">Try another status or location, or see every project.</p>
          <button
            type="button"
            className="mt-6 inline-flex min-h-11 items-center rounded-full bg-accent px-5 text-sm font-medium text-white hover:bg-accent-hover"
            onClick={() => {
              setTab("all");
              setLocation("");
              sync({ status: "all", location: "" });
            }}
          >
            Show all projects
          </button>
        </div>
      ) : (
        <div id="projects-grid" role="tabpanel" className="mt-4 grid gap-x-5 gap-y-8 sm:mt-6 sm:grid-cols-2 sm:gap-y-10 lg:grid-cols-3 xl:grid-cols-4">
          {shown.map((p, i) => (
            <div key={p.id} className="animate-slide-up" style={{ animationDelay: `${Math.min(i, 8) * 50}ms` }}>
              <ProjectCard project={p} location={locName(p.locationId)} priority={i < 4} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
