// Public enquiry endpoint: validate → save → email (Gmail SMTP). Email failure never loses the enquiry.
import { randomUUID } from "node:crypto";
import { after } from "next/server";
import { validateEnquiry } from "@/lib/validate";
import { getContent } from "@/lib/repo/content";
import { addEnquiry, updateEnquiry } from "@/lib/repo/enquiries";
import { sendEnquiryEmail } from "@/lib/mail";
import { clientIp, rateLimiter } from "@/lib/rateLimit";
import { SITE_URL } from "@/lib/seo";
import type { Enquiry } from "@/lib/types";

// 5 enquiries per IP per 10 minutes.
const sends = rateLimiter(5, 10 * 60 * 1000);

export async function POST(request: Request) {
  const ip = clientIp(request);
  if (sends.blocked(ip)) {
    return Response.json({ ok: false, error: "Too many enquiries. Please try again later or call us." }, { status: 429 });
  }

  sends.hit(ip);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const result = validateEnquiry(body);
  if (!result.ok) return Response.json({ ok: false, errors: result.errors, error: "Please check the highlighted fields." }, { status: 400 });
  const d = result.data;
  if (d.website) return Response.json({ ok: true }); // honeypot: pretend success for bots

  const { projects } = await getContent();
  const project = projects.find((p) => p.id === d.projectId);
  const now = new Date().toISOString();
  const enquiry: Enquiry = {
    id: randomUUID(),
    name: d.name,
    phone: d.phone,
    email: d.email || undefined,
    projectId: project?.id,
    projectName: project?.name,
    message: d.message,
    source: d.source,
    status: "new",
    notes: "",
    emailSent: false,
    createdAt: now,
    updatedAt: now,
  };

  try {
    await addEnquiry(enquiry);
  } catch (err) {
    console.error("[enquiries] save failed", err);
    return Response.json({ ok: false, error: "We could not save your enquiry right now." }, { status: 500 });
  }

  // Send the email after responding, so the visitor is not kept waiting.
  after(async () => {
    const sent = await sendEnquiryEmail(enquiry, SITE_URL);
    if (sent) await updateEnquiry(enquiry.id, { emailSent: true }).catch(() => {});
  });

  return Response.json({ ok: true });
}
