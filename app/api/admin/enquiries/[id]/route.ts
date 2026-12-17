import { requireAdmin } from "@/lib/auth";
import { removeEnquiry, updateEnquiry } from "@/lib/repo/enquiries";
import { ENQUIRY_STATUSES, type EnquiryStatus } from "@/lib/types";

export async function PATCH(request: Request, { params }: RouteContext<"/api/admin/enquiries/[id]">) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { id } = await params;
  const body = (await request.json().catch(() => ({}))) as { status?: unknown; notes?: unknown };
  const patch: { status?: EnquiryStatus; notes?: string } = {};
  if (body.status !== undefined) {
    if (!ENQUIRY_STATUSES.includes(body.status as EnquiryStatus)) return Response.json({ ok: false, error: "Invalid status." }, { status: 400 });
    patch.status = body.status as EnquiryStatus;
  }
  if (body.notes !== undefined) patch.notes = String(body.notes).slice(0, 5000);
  const updated = await updateEnquiry(id, patch);
  if (!updated) return Response.json({ ok: false, error: "Enquiry not found." }, { status: 404 });
  return Response.json({ ok: true, value: updated });
}

export async function DELETE(_request: Request, { params }: RouteContext<"/api/admin/enquiries/[id]">) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { id } = await params;
  const ok = await removeEnquiry(id);
  return ok ? Response.json({ ok: true }) : Response.json({ ok: false, error: "Enquiry not found." }, { status: 404 });
}
