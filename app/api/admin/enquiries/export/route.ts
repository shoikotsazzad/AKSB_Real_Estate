import { requireAdmin } from "@/lib/auth";
import { listEnquiries } from "@/lib/repo/enquiries";

const cell = (v: unknown) => {
  let t = String(v ?? "");
  if (/^[=+\-@\t\r]/.test(t)) t = `'${t}`; // stop spreadsheet formula injection
  return `"${t.replace(/"/g, '""')}"`;
};

/** All enquiries as CSV (opens in Excel / Google Sheets). */
export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  const list = await listEnquiries();
  const head = ["Date", "Name", "Phone", "Email", "Project", "Message", "Status", "Notes", "Email sent", "Page"];
  const rows = list.map((e) => [e.createdAt, e.name, e.phone, e.email, e.projectName ?? "General", e.message, e.status, e.notes, e.emailSent ? "yes" : "no", e.source]);
  const csv = "﻿" + [head, ...rows].map((r) => r.map(cell).join(",")).join("\r\n");
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="aksb-enquiries-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
