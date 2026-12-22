import "server-only";
import { storage } from "@/lib/store";
import { hashPassword, verifyPassword } from "@/lib/password";

const KEY = "admin";
type AdminDoc = { passwordHash: string; updatedAt: string };

/** The example password from .env.example. Public knowledge, so only a local fallback. */
const EXAMPLE_PASSWORD = "aksb-admin-2026";

/** Stored hash, or a hash of ADMIN_PASSWORD on first run. */
export async function getPasswordHash(): Promise<string> {
  const store = await storage();
  const doc = await store.readJSON<AdminDoc>(KEY);
  if (doc?.passwordHash) return doc.passwordHash;
  const first = process.env.ADMIN_PASSWORD;
  if (!first && process.env.NODE_ENV === "production") throw new Error("ADMIN_PASSWORD is missing. Set the first dashboard password in the hosting settings.");
  const hash = await hashPassword(first || EXAMPLE_PASSWORD);
  await store.writeJSON(KEY, { passwordHash: hash, updatedAt: new Date().toISOString() });
  return hash;
}

/** Saves the new password and returns its hash. */
export async function setPassword(password: string) {
  const store = await storage();
  const passwordHash = await hashPassword(password);
  await store.writeJSON(KEY, { passwordHash, updatedAt: new Date().toISOString() });
  return passwordHash;
}

/** True while the dashboard still uses the example password (shown as a warning). */
export const usesExamplePassword = async () => verifyPassword(EXAMPLE_PASSWORD, await getPasswordHash());
