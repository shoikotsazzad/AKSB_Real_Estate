import { cookies } from "next/headers";
import { createSessionToken, sessionCookie } from "@/lib/auth";
import { verifyPassword } from "@/lib/password";
import { clientIp, rateLimiter } from "@/lib/rateLimit";
import { getPasswordHash } from "@/lib/repo/admin";

// Slow down guessing: 8 wrong attempts per IP per 15 minutes.
const attempts = rateLimiter(8, 15 * 60 * 1000);

export async function POST(request: Request) {
  const ip = clientIp(request);
  if (attempts.blocked(ip)) {
    return Response.json({ ok: false, error: "Too many attempts. Wait 15 minutes and try again." }, { status: 429 });
  }

  const body = (await request.json().catch(() => ({}))) as { password?: unknown } | null;
  const password = typeof body?.password === "string" ? body.password : "";
  try {
    const hash = await getPasswordHash();
    if (!password || !(await verifyPassword(password, hash))) {
      attempts.hit(ip);
      return Response.json({ ok: false, error: "Incorrect password." }, { status: 401 });
    }
    const token = createSessionToken(hash);
    attempts.clear(ip);
    (await cookies()).set(sessionCookie(token));
    return Response.json({ ok: true });
  } catch (err) {
    // Production refuses to run without its own ADMIN_SECRET and first password (lib/auth.ts, lib/repo/admin.ts).
    console.error("[login]", err);
    return Response.json(
      { ok: false, error: "Dashboard login is not set up on this server yet. Check ADMIN_SECRET, ADMIN_PASSWORD and the storage token in the hosting settings (see README → Hosting)." },
      { status: 503 },
    );
  }
}
