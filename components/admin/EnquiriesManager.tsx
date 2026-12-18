"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Download, Mail, MessageCircle, Phone, Trash2, X } from "lucide-react";
import { ENQUIRY_STATUSES, type Enquiry, type EnquiryStatus } from "@/lib/types";
import { fmtDateTime, telHref, waHref } from "@/lib/format";
import { DataTable, type Column } from "./DataTable";
import { useFeedback } from "./Feedback";
import { Badge, Btn, EmptyState, inputCls } from "./ui";

const TONE: Record<EnquiryStatus, "dark" | "amber" | "green"> = { new: "dark", contacted: "amber", closed: "green" };
const LABEL: Record<EnquiryStatus, string> = { new: "New", contacted: "Contacted", closed: "Closed" };

const bdWa = (phone: string) => {
  const d = phone.replace(/\D/g, "");
  return d.startsWith("880") ? d : d.startsWith("0") ? `88${d}` : d;
};

export function EnquiriesManager({ enquiries, projects, openId }: { enquiries: Enquiry[]; projects: { id: string; name: string }[]; openId?: string }) {
  const router = useRouter();
  const { toast, confirm } = useFeedback();
  const [status, setStatus] = useState<"all" | EnquiryStatus>("all");
  const [project, setProject] = useState("");
  const [openKey, setOpenKey] = useState<string | null>(openId ?? null);
  const open = enquiries.find((e) => e.id === openKey) ?? null;
  const [notes, setNotes] = useState(open?.notes ?? "");
  const [busy, setBusy] = useState(false);

  // Reset the notes box when another enquiry opens or its saved notes change.
  const notesKey = `${open?.id}|${open?.notes}`;
  const [prevNotesKey, setPrevNotesKey] = useState(notesKey);
  if (notesKey !== prevNotesKey) {
    setPrevNotesKey(notesKey);
    setNotes(open?.notes ?? "");
  }
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenKey(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const rows = enquiries.filter((e) => (status === "all" || e.status === status) && (!project || (project === "general" ? !e.projectId : e.projectId === project)));

  async function patch(e: Enquiry, body: Partial<Pick<Enquiry, "status" | "notes">>, msg: string) {
    setBusy(true);
    const res = await fetch(`/api/admin/enquiries/${e.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const json = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok || !json.ok) return toast(json.error || "Could not update.", "error");
    toast(msg);
    router.refresh();
  }

  async function remove(e: Enquiry) {
    if (!(await confirm({ title: `Delete enquiry from ${e.name}?`, text: "This cannot be undone.", confirm: "Delete", danger: true }))) return;
    setBusy(true);
    const res = await fetch(`/api/admin/enquiries/${e.id}`, { method: "DELETE" });
    setBusy(false);
    if (!res.ok) return toast("Could not delete.", "error");
    setOpenKey(null);
    toast("Enquiry deleted");
    router.refresh();
  }

  const columns: Column<Enquiry>[] = [
    {
      key: "name", label: "Name", sortValue: (e) => e.name,
      render: (e) => (
        <span className="block text-left">
          <span className="block font-medium">{e.name}</span>
          <span className="block text-xs text-muted">{e.phone}</span>
        </span>
      ),
    },
    { key: "email", label: "Email", render: (e) => <span className="break-all text-muted">{e.email ?? "—"}</span>, hideOnMobile: true },
    { key: "project", label: "Project", sortValue: (e) => e.projectName ?? "", render: (e) => e.projectName ?? <span className="text-muted">General</span> },
    { key: "message", label: "Message", render: (e) => <span className="line-clamp-1 max-w-xs text-muted">{e.message}</span>, hideOnMobile: true },
    { key: "date", label: "Date", sortValue: (e) => e.createdAt, render: (e) => <span className="whitespace-nowrap text-muted">{fmtDateTime(e.createdAt)}</span> },
    { key: "status", label: "Status", sortValue: (e) => ENQUIRY_STATUSES.indexOf(e.status), render: (e) => <Badge tone={TONE[e.status]}>{LABEL[e.status]}</Badge> },
  ];

  return (
    <>
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div role="tablist" aria-label="Filter by status" className="no-scrollbar flex gap-2 overflow-x-auto">
          {(["all", ...ENQUIRY_STATUSES] as const).map((s) => (
            <button key={s} role="tab" aria-selected={status === s} onClick={() => setStatus(s)}
              className={`inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-medium transition ${status === s ? "bg-accent text-white" : "bg-surface ring-1 ring-line hover:ring-ink/30"}`}>
              {s === "all" ? "All" : LABEL[s]}
              <span className={`rounded-full px-1.5 text-xs ${status === s ? "bg-white/20" : "bg-mist"}`}>{s === "all" ? enquiries.length : enquiries.filter((e) => e.status === s).length}</span>
            </button>
          ))}
        </div>
        <label className="lg:w-64">
          <span className="sr-only">Filter by project</span>
          <select className={inputCls} value={project} onChange={(e) => setProject(e.target.value)}>
            <option value="">All projects</option>
            <option value="general">General enquiries</option>
            {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </label>
      </div>

      <DataTable
        rows={rows}
        columns={columns}
        initialSort={{ key: "date", dir: "desc" }}
        searchText={(e) => `${e.name} ${e.phone} ${e.email ?? ""} ${e.projectName ?? ""} ${e.message} ${e.notes}`}
        searchPlaceholder="Search name, phone, message…"
        onRowClick={(e) => setOpenKey(e.id)}
        toolbar={
          <a href="/api/admin/enquiries/export" download className="inline-flex min-h-11 items-center gap-2 rounded-full bg-surface px-4 text-sm font-medium ring-1 ring-line hover:ring-ink/30">
            <Download className="h-4 w-4" aria-hidden /> Export CSV
          </a>
        }
        empty={<EmptyState title="No enquiries" text={enquiries.length ? "Nothing matches these filters." : "Enquiries from the website forms appear here and are emailed to your inbox."} />}
      />

      {open && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 animate-fade-in bg-ink/40" onClick={() => setOpenKey(null)} aria-hidden />
          <aside role="dialog" aria-modal="true" aria-labelledby="enq-title"
            className="relative flex h-full w-full max-w-md animate-[slide-in-right_.28s_var(--ease-out-soft)_both] flex-col overflow-y-auto bg-bg shadow-2xl">
            <style>{`@keyframes slide-in-right{from{transform:translateX(100%)}to{transform:none}}`}</style>
            <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-line bg-bg/95 p-5 backdrop-blur">
              <div>
                <h2 id="enq-title" className="text-lg font-semibold">{open.name}</h2>
                <p className="text-xs text-muted">{fmtDateTime(open.createdAt)} · from {open.source || "website"}</p>
              </div>
              <button type="button" autoFocus onClick={() => setOpenKey(null)} aria-label="Close" className="inline-flex h-10 w-10 items-center justify-center rounded-full hover:bg-mist">
                <X className="h-5 w-5" aria-hidden />
              </button>
            </div>
            <div className="space-y-5 p-5">
              <div className="grid grid-cols-3 gap-2">
                <a href={telHref(open.phone)} className="flex flex-col items-center gap-1 rounded-2xl bg-surface p-3 text-xs ring-1 ring-line hover:ring-ink/30"><Phone className="h-4 w-4" aria-hidden />Call</a>
                <a href={waHref(bdWa(open.phone), `Hello ${open.name}, thank you for your enquiry${open.projectName ? ` about ${open.projectName}` : ""} with AKSB Properties.`)} target="_blank" rel="noopener noreferrer"
                  className="flex flex-col items-center gap-1 rounded-2xl bg-surface p-3 text-xs ring-1 ring-line hover:ring-ink/30"><MessageCircle className="h-4 w-4" aria-hidden />WhatsApp</a>
                {open.email ? (
                  <a href={`mailto:${open.email}?subject=${encodeURIComponent(`Your enquiry${open.projectName ? ` about ${open.projectName}` : ""} – AKSB Properties`)}`}
                    className="flex flex-col items-center gap-1 rounded-2xl bg-surface p-3 text-xs ring-1 ring-line hover:ring-ink/30"><Mail className="h-4 w-4" aria-hidden />Email</a>
                ) : <span className="flex flex-col items-center gap-1 rounded-2xl p-3 text-xs text-muted ring-1 ring-line"><Mail className="h-4 w-4" aria-hidden />No email</span>}
              </div>
              <dl className="divide-y divide-line rounded-2xl bg-surface px-4 text-sm ring-1 ring-line">
                {[
                  ["Phone", open.phone],
                  ["Email", open.email ?? "—"],
                  ["Project", open.projectName ?? "General enquiry"],
                  ["Email notification", open.emailSent ? "Sent" : "Not sent"],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 py-3"><dt className="text-muted">{k}</dt><dd className="text-right font-medium break-all">{v}</dd></div>
                ))}
              </dl>
              <div>
                <h3 className="mb-1.5 text-sm font-medium">Message</h3>
                <p className="rounded-2xl bg-surface p-4 text-sm whitespace-pre-wrap ring-1 ring-line">{open.message}</p>
              </div>
              <div>
                <label htmlFor="enq-status" className="mb-1.5 block text-sm font-medium">Status</label>
                <select id="enq-status" className={inputCls} value={open.status} disabled={busy}
                  onChange={(e) => patch(open, { status: e.target.value as EnquiryStatus }, `Marked as ${LABEL[e.target.value as EnquiryStatus]}`)}>
                  {ENQUIRY_STATUSES.map((s) => <option key={s} value={s}>{LABEL[s]}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="enq-notes" className="mb-1.5 block text-sm font-medium">Internal notes</label>
                <textarea id="enq-notes" rows={4} className={inputCls} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Only visible to admins, e.g. called on Sunday, site visit booked…" />
                <div className="mt-2 flex justify-end">
                  <Btn size="sm" loading={busy} disabled={notes === open.notes} onClick={() => patch(open, { notes }, "Notes saved")}>Save notes</Btn>
                </div>
              </div>
              <Btn variant="danger" className="w-full" onClick={() => remove(open)} disabled={busy}><Trash2 className="h-4 w-4" aria-hidden /> Delete enquiry</Btn>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
