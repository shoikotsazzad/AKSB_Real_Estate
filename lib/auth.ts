// Admin auth: scrypt password hash + HMAC-signed session cookie. Server only.
import "server-only";
import { createHmac, randomBytes, scrypt as _scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { SESSION_COOKIE } from "./auth-cookie";

export { SESSION_COOKIE };

const scrypt = promisify(_scrypt) as (pw: string, salt: Buffer, len: number) => Promise<Buffer>;
const MAX_AGE = 60 * 60 * 24 * 7; // 7 days

const PLACEHOLDER_SECRET = "change-me-to-a-long-random-string"; // the value in .env.example

function secret() {
  const s = process.env.ADMIN_SECRET;
  if (s && s.length >= 16 && s !== PLACEHOLDER_SECRET) return s;
  if (process.env.NODE_ENV === "production") {
    // A known or missing secret would let anyone forge an admin login, so refuse to run.
    throw new Error("ADMIN_SECRET is missing, too short or still the example value. Set a long random value (e.g. `openssl rand -hex 32`).");
  }
  return s || "dev-only-insecure-secret-change-me";
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  const key = await scrypt(password, salt, 64);
  return `scrypt$${salt.toString("hex")}$${key.toString("hex")}`;
}

export async function verifyPassword(password: string, stored: string) {
  const [alg, saltHex, keyHex] = stored.split("$");
  if (alg !== "scrypt" || !saltHex || !keyHex) return false;
  const key = await scrypt(password, Buffer.from(saltHex, "hex"), 64);
  const expected = Buffer.from(keyHex, "hex");
  return expected.length === key.length && timingSafeEqual(expected, key);
}

const sign = (payload: string) => createHmac("sha256", secret()).update(payload).digest("base64url");

export function createSessionToken() {
  const payload = `admin.${Date.now() + MAX_AGE * 1000}`;
  return `${payload}.${sign(payload)}`;
}

export function verifySessionToken(token: string | undefined) {
  if (!token) return false;
  const i = token.lastIndexOf(".");
  if (i < 0) return false;
  const payload = token.slice(0, i);
  const sig = Buffer.from(token.slice(i + 1));
  const good = Buffer.from(sign(payload));
  if (sig.length !== good.length || !timingSafeEqual(sig, good)) return false;
  const exp = Number(payload.split(".")[1]);
  return Number.isFinite(exp) && exp > Date.now();
}

export const sessionCookie = (value: string, maxAge = MAX_AGE) => ({
  name: SESSION_COOKIE,
  value,
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge,
});

/** For server components and route handlers. */
export async function isAdmin() {
  const jar = await cookies();
  return verifySessionToken(jar.get(SESSION_COOKIE)?.value);
}

/** Route handler guard: returns a 401 Response when not signed in, else null. */
export async function requireAdmin(): Promise<Response | null> {
  return (await isAdmin()) ? null : Response.json({ ok: false, error: "Not signed in" }, { status: 401 });
}
