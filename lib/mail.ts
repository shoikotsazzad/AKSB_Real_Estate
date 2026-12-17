// Enquiry email via SMTP (Gmail App Password by default). Server only.
import "server-only";
import type { Enquiry } from "./types";

export const mailConfigured = () => Boolean(process.env.SMTP_USER && process.env.SMTP_PASS);

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Returns true when sent, false when not configured or failed (never throws). */
export async function sendEnquiryEmail(e: Enquiry, siteUrl: string): Promise<boolean> {
  if (!mailConfigured()) {
    console.info("[mail] SMTP not configured; enquiry saved without email.");
    return false;
  }
  try {
    const nodemailer = (await import("nodemailer")).default;
    const port = Number(process.env.SMTP_PORT || 465);
    const transport = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.gmail.com",
      port,
      secure: port === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
    const rows: [string, string][] = [
      ["Name", e.name],
      ["Phone", e.phone],
      ["Email", e.email ?? "—"],
      ["Interested project", e.projectName ?? "General enquiry"],
      ["Message", e.message],
      ["Page", e.source || "—"],
      ["Received", new Date(e.createdAt).toLocaleString("en-GB", { timeZone: "Asia/Dhaka" })],
    ];
    const html = `<div style="font-family:Arial,sans-serif;color:#1e1e1e">
<h2 style="margin:0 0 12px">New website enquiry</h2>
<table cellpadding="8" style="border-collapse:collapse;border:1px solid #e3e3e0">
${rows.map(([k, v]) => `<tr><td style="background:#f4f4f2;font-weight:bold;border:1px solid #e3e3e0">${k}</td><td style="border:1px solid #e3e3e0;white-space:pre-wrap">${esc(v)}</td></tr>`).join("")}
</table>
<p style="margin-top:16px"><a href="${esc(siteUrl)}/admin/enquiries">Open in dashboard</a></p></div>`;
    await transport.sendMail({
      from: `"AKSB Website" <${process.env.SMTP_USER}>`,
      to: process.env.ENQUIRY_TO || process.env.SMTP_USER,
      replyTo: e.email || undefined,
      subject: `New enquiry: ${e.name}${e.projectName ? ` – ${e.projectName}` : ""}`,
      text: rows.map(([k, v]) => `${k}: ${v}`).join("\n"),
      html,
    });
    return true;
  } catch (err) {
    console.error("[mail] Sending failed", err);
    return false;
  }
}
