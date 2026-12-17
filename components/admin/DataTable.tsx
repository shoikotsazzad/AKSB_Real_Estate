"use client";

// Generic table with search, column sort and pagination. Becomes stacked cards on phones.
import { useMemo, useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Search } from "lucide-react";
import { inputCls } from "./ui";

export type Column<T> = {
  key: string;
  label: string;
  render: (row: T) => ReactNode;
  sortValue?: (row: T) => string | number;
  className?: string;
  hideOnMobile?: boolean;
};

export function DataTable<T extends { id: string }>({
  rows,
  columns,
  searchText,
  searchPlaceholder = "Search…",
  pageSize = 10,
  toolbar,
  empty,
  onRowClick,
  initialSort,
}: {
  rows: T[];
  columns: Column<T>[];
  searchText: (row: T) => string;
  searchPlaceholder?: string;
  pageSize?: number;
  toolbar?: ReactNode;
  empty?: ReactNode;
  onRowClick?: (row: T) => void;
  initialSort?: { key: string; dir: "asc" | "desc" };
}) {
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<{ key: string; dir: "asc" | "desc" } | null>(initialSort ?? null);
  const [page, setPage] = useState(0);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    let list = term ? rows.filter((r) => searchText(r).toLowerCase().includes(term)) : rows;
    const col = sort && columns.find((c) => c.key === sort.key);
    if (col?.sortValue) {
      const get = col.sortValue;
      list = [...list].sort((a, b) => {
        const x = get(a);
        const y = get(b);
        const cmp = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y));
        return sort!.dir === "asc" ? cmp : -cmp;
      });
    }
    return list;
  }, [rows, q, sort, columns, searchText]);

  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const current = Math.min(page, pages - 1);
  const shown = filtered.slice(current * pageSize, current * pageSize + pageSize);

  const toggleSort = (key: string) =>
    setSort((s) => (s?.key === key ? { key, dir: s.dir === "asc" ? "desc" : "asc" } : { key, dir: "asc" }));

  return (
    <div className="rounded-3xl bg-surface ring-1 ring-line">
      <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row sm:items-center sm:justify-between">
        <label className="relative w-full sm:max-w-xs">
          <span className="sr-only">Search</span>
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
          <input className={`${inputCls} pl-10`} placeholder={searchPlaceholder} value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} />
        </label>
        {toolbar && <div className="flex flex-wrap gap-2">{toolbar}</div>}
      </div>

      {filtered.length === 0 ? (
        <div className="p-6">{empty ?? <p className="py-8 text-center text-sm text-muted">{q ? `Nothing matches “${q}”.` : "Nothing here yet."}</p>}</div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead className="text-xs text-muted">
                <tr>
                  {columns.map((c) => (
                    <th key={c.key} scope="col" className={`px-4 py-3 font-medium ${c.className ?? ""}`}
                      aria-sort={sort?.key === c.key ? (sort.dir === "asc" ? "ascending" : "descending") : undefined}>
                      {c.sortValue ? (
                        <button type="button" onClick={() => toggleSort(c.key)} className="inline-flex items-center gap-1 hover:text-ink">
                          {c.label}
                          {sort?.key === c.key && (sort.dir === "asc" ? <ArrowUp className="h-3 w-3" aria-hidden /> : <ArrowDown className="h-3 w-3" aria-hidden />)}
                        </button>
                      ) : (
                        c.label
                      )}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {shown.map((row) => (
                  <tr key={row.id} onClick={onRowClick ? () => onRowClick(row) : undefined}
                    className={`transition ${onRowClick ? "cursor-pointer hover:bg-bg" : ""}`}>
                    {columns.map((c) => (
                      <td key={c.key} className={`px-4 py-3 align-middle ${c.className ?? ""}`}>{c.render(row)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <ul className="divide-y divide-line md:hidden">
            {shown.map((row) => (
              <li key={row.id} onClick={onRowClick ? () => onRowClick(row) : undefined} className={`space-y-2 p-4 ${onRowClick ? "cursor-pointer active:bg-bg" : ""}`}>
                {columns.filter((c) => !c.hideOnMobile).map((c) => (
                  <div key={c.key} className="flex items-start justify-between gap-3 text-sm">
                    <span className="shrink-0 text-xs text-muted">{c.label}</span>
                    <span className="min-w-0 text-right">{c.render(row)}</span>
                  </div>
                ))}
              </li>
            ))}
          </ul>
        </>
      )}

      {filtered.length > pageSize && (
        <div className="flex items-center justify-between border-t border-line px-4 py-3 text-sm">
          <span className="text-muted">
            {current * pageSize + 1}–{Math.min(filtered.length, (current + 1) * pageSize)} of {filtered.length}
          </span>
          <div className="flex gap-1">
            <button type="button" onClick={() => setPage(current - 1)} disabled={current === 0} aria-label="Previous page"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full ring-1 ring-line disabled:opacity-40">
              <ChevronLeft className="h-4 w-4" aria-hidden />
            </button>
            <button type="button" onClick={() => setPage(current + 1)} disabled={current >= pages - 1} aria-label="Next page"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full ring-1 ring-line disabled:opacity-40">
              <ChevronRight className="h-4 w-4" aria-hidden />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
