import "server-only";
import { connection } from "next/server";
import { storage } from "@/lib/store";
import type { Enquiry } from "@/lib/types";

const KEY = "enquiries";

export async function listEnquiries(): Promise<Enquiry[]> {
  await connection();
  const list = (await (await storage()).readJSON<Enquiry[]>(KEY)) ?? [];
  return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function addEnquiry(e: Enquiry): Promise<void> {
  await (await storage()).updateJSON<Enquiry[]>(KEY, (list) => [...(list ?? []), e]);
}

export async function updateEnquiry(id: string, patch: Partial<Pick<Enquiry, "status" | "notes" | "emailSent">>) {
  let updated: Enquiry | null = null;
  await (await storage()).updateJSON<Enquiry[]>(KEY, (list) => {
    updated = null;
    const found = list?.find((e) => e.id === id);
    if (!list || !found) return undefined;
    const next: Enquiry = { ...found, ...patch, updatedAt: new Date().toISOString() };
    updated = next;
    return list.map((e) => (e.id === id ? next : e));
  });
  return updated as Enquiry | null;
}

export async function removeEnquiry(id: string): Promise<boolean> {
  let removed = false;
  await (await storage()).updateJSON<Enquiry[]>(KEY, (list) => {
    removed = Boolean(list?.some((e) => e.id === id));
    return removed ? list!.filter((e) => e.id !== id) : undefined;
  });
  return removed;
}
