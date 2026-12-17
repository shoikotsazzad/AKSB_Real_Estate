import { requireAdmin, verifyPassword } from "@/lib/auth";
import { getPasswordHash, setPassword } from "@/lib/repo/admin";

export async function POST(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const body = (await request.json().catch(() => ({}))) as { current?: unknown; next?: unknown };
  const current = typeof body.current === "string" ? body.current : "";
  const next = typeof body.next === "string" ? body.next : "";
  if (!(await verifyPassword(current, await getPasswordHash()))) {
    return Response.json({ ok: false, error: "Current password is incorrect." }, { status: 400 });
  }
  if (next.length < 8) return Response.json({ ok: false, error: "New password must be at least 8 characters." }, { status: 400 });
  await setPassword(next);
  return Response.json({ ok: true });
}
