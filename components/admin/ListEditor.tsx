"use client";

// Reusable CRUD list: add / edit in a modal, drag to reorder, delete with confirmation.
// Every change saves the whole section immediately and shows a toast.
import { useEffect, useState, type ReactNode } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import type { ContentSection } from "@/lib/types";
import { useFeedback } from "./Feedback";
import { SortableList } from "./Sortable";
import { Btn, EmptyState, useSaveSection } from "./ui";

export type FormErrors = Record<string, string | undefined>;

export function ListEditor<T extends { id: string; order: number }>({
  section,
  items,
  noun,
  newItem,
  summary,
  form,
  validate,
  rowActions,
  canDelete,
  emptyText,
}: {
  section: ContentSection;
  items: T[];
  noun: string;
  newItem: () => T;
  summary: (item: T) => ReactNode;
  form: (draft: T, set: (patch: Partial<T>) => void, errors: FormErrors) => ReactNode;
  validate: (draft: T) => FormErrors;
  rowActions?: (item: T, saveItem: (next: T, msg: string) => void) => ReactNode;
  canDelete?: (item: T) => string | null; // returns a reason when deleting is blocked
  emptyText?: string;
}) {
  const { save, saving } = useSaveSection<T[]>(section);
  const { confirm, toast } = useFeedback();
  const [list, setList] = useState(items);
  const [draft, setDraft] = useState<T | null>(null);
  const [errors, setErrors] = useState<FormErrors>({});
  const isNew = draft ? !list.some((x) => x.id === draft.id) : false;

  // Take fresh server data after a refresh.
  const [prevItems, setPrevItems] = useState(items);
  if (items !== prevItems) {
    setPrevItems(items);
    setList(items);
  }
  useEffect(() => {
    if (!draft) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setDraft(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [draft]);

  const persist = async (next: T[], msg: string) => {
    const ordered = next.map((x, i) => ({ ...x, order: i }));
    const prev = list;
    setList(ordered);
    const saved = await save(ordered, msg);
    if (!saved) setList(prev);
    return saved;
  };

  async function submit() {
    if (!draft) return;
    const e = validate(draft);
    setErrors(e);
    if (Object.values(e).some(Boolean)) return;
    const next = isNew ? [...list, draft] : list.map((x) => (x.id === draft.id ? draft : x));
    if (await persist(next, isNew ? `${noun} added` : `${noun} saved`)) setDraft(null);
  }

  async function remove(item: T) {
    const blocked = canDelete?.(item);
    if (blocked) return toast(blocked, "error");
    if (!(await confirm({ title: `Delete this ${noun.toLowerCase()}?`, text: "This cannot be undone.", confirm: "Delete", danger: true }))) return;
    await persist(list.filter((x) => x.id !== item.id), `${noun} deleted`);
  }

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <Btn onClick={() => { setErrors({}); setDraft(newItem()); }}><Plus className="h-4 w-4" aria-hidden /> Add {noun.toLowerCase()}</Btn>
      </div>

      {list.length === 0 ? (
        <EmptyState title={`No ${noun.toLowerCase()}s yet`} text={emptyText} />
      ) : (
        <SortableList items={list} onChange={(next) => persist(next, "Order saved")} className="space-y-2">
          {(item, handle) => (
            <div className="flex items-center gap-2 rounded-2xl bg-surface p-2 pr-3 ring-1 ring-line sm:gap-3">
              {handle}
              <div className="min-w-0 flex-1">{summary(item)}</div>
              <div className="flex shrink-0 items-center gap-1">
                {rowActions?.(item, (next, msg) => persist(list.map((x) => (x.id === next.id ? next : x)), msg))}
                <button type="button" onClick={() => { setErrors({}); setDraft(item); }} disabled={saving} aria-label={`Edit ${noun.toLowerCase()}`} title="Edit"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full hover:bg-mist">
                  <Pencil className="h-4 w-4" aria-hidden />
                </button>
                <button type="button" onClick={() => remove(item)} disabled={saving} aria-label={`Delete ${noun.toLowerCase()}`} title="Delete"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full text-danger hover:bg-danger/10">
                  <Trash2 className="h-4 w-4" aria-hidden />
                </button>
              </div>
            </div>
          )}
        </SortableList>
      )}
      <p className="mt-3 text-xs text-muted">Drag the handle to reorder. The order is used on the website.</p>

      {draft && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
          <div className="absolute inset-0 animate-fade-in bg-ink/40 backdrop-blur-sm" onClick={() => setDraft(null)} aria-hidden />
          <div role="dialog" aria-modal="true" aria-labelledby="list-editor-title"
            className="relative max-h-[92dvh] w-full max-w-lg animate-slide-up overflow-y-auto rounded-t-3xl bg-bg p-5 shadow-2xl sm:rounded-3xl sm:p-6">
            <div className="mb-5 flex items-center justify-between">
              <h2 id="list-editor-title" className="text-lg font-semibold">{isNew ? `Add ${noun.toLowerCase()}` : `Edit ${noun.toLowerCase()}`}</h2>
              <button type="button" onClick={() => setDraft(null)} aria-label="Close" className="inline-flex h-10 w-10 items-center justify-center rounded-full hover:bg-mist">
                <X className="h-5 w-5" aria-hidden />
              </button>
            </div>
            <form onSubmit={(e) => { e.preventDefault(); submit(); }} noValidate className="space-y-4">
              {form(draft, (patch) => { setDraft((d) => (d ? { ...d, ...patch } : d)); setErrors((er) => { const n = { ...er }; Object.keys(patch).forEach((k) => delete n[k]); return n; }); }, errors)}
              <div className="flex justify-end gap-2 pt-2">
                <Btn variant="secondary" onClick={() => setDraft(null)}>Cancel</Btn>
                <Btn type="submit" loading={saving}>{isNew ? "Add" : "Save"}</Btn>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
