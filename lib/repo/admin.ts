import "server-only";
import { storage } from "@/lib/store";
import { hashPassword } from "@/lib/auth";

const KEY = "admin";
type AdminDoc = { passwordHash: string; updatedAt: string };

export const DEFAULT_PASSWORD = "aksb-admin-2026";

/** Stored hash, or a hash of ADMIN_PASSWORD on first run. */
export async function getPasswordHash(): Promise<string> {
  const store = await storage();
  const doc = await store.readJSON<AdminDoc>(KEY);
  if (doc?.passwordHash) return doc.passwordHash;
  const hash = await hashPassword(process.env.ADMIN_PASSWORD || DEFAULT_PASSWORD);
  await store.writeJSON(KEY, { passwordHash: hash, updatedAt: new Date().toISOString() });
  return hash;
}

export async function setPassword(password: string) {
  const store = await storage();
  await store.writeJSON(KEY, { passwordHash: await hashPassword(password), updatedAt: new Date().toISOString() });
}
