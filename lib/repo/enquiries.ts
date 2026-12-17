import "server-only";
import { connection } from "next/server";
import { storage } from "@/lib/store";
import type { Enquiry } from "@/lib/types";

const KEY = "enquiries";

async function all(): Promise<Enquiry[]> {
  const store = await storage();
  return (await store.readJSON<Enquiry[]>(KEY)) ?? [];
}

async function write(list: Enquiry[]) {
  const store = await storage();
  await store.writeJSON(KEY, list);
}

export async function listEnquiries(): Promise<Enquiry[]> {
  await connection();
  const list = await all();
  return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function addEnquiry(e: Enquiry): Promise<void> {
  const list = await all();
  list.push(e);
  await write(list);
}

export async function updateEnquiry(id: string, patch: Partial<Pick<Enquiry, "status" | "notes" | "emailSent">>) {
  const list = await all();
  const i = list.findIndex((e) => e.id === id);
  if (i < 0) return null;
  list[i] = { ...list[i], ...patch, updatedAt: new Date().toISOString() };
  await write(list);
  return list[i];
}

export async function removeEnquiry(id: string): Promise<boolean> {
  const list = await all();
  const next = list.filter((e) => e.id !== id);
  if (next.length === list.length) return false;
  await write(next);
  return true;
}
