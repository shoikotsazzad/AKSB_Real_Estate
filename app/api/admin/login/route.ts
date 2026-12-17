import { cookies } from "next/headers";
import { createSessionToken, sessionCookie, verifyPassword } from "@/lib/auth";
import { getPasswordHash } from "@/lib/repo/admin";

// Slow down guessing: 8 attempts per IP per 15 minutes (per server instance).
const attempts = new Map<string, number[]>();
const WINDOW = 15 * 60 * 1000;

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  const now = Date.now();
  const recent = (attempts.get(ip) ?? []).filter((t) => now - t < WINDOW);
  if (recent.length >= 8) {
    return Response.json({ ok: false, error: "Too many attempts. Wait 15 minutes and try again." }, { status: 429 });
  }

  const body = (await request.json().catch(() => ({}))) as { password?: unknown };
  const password = typeof body.password === "string" ? body.password : "";
  if (!password || !(await verifyPassword(password, await getPasswordHash()))) {
    recent.push(now);
    attempts.set(ip, recent);
    return Response.json({ ok: false, error: "Incorrect password." }, { status: 401 });
  }

  attempts.delete(ip);
  (await cookies()).set(sessionCookie(createSessionToken()));
  return Response.json({ ok: true });
}
