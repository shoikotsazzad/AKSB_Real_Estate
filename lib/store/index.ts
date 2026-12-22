// Storage abstraction. No database: JSON documents + photo files.
// - Local disk (default): ./storage/*.json and ./storage/uploads/*, served by /media/*.
// - Vercel Blob: used automatically when BLOB_READ_WRITE_TOKEN is set.
// Swap this module (or lib/repo/*) for a real database later; UI code never touches it.
import "server-only";

export interface Storage {
  readJSON<T>(key: string): Promise<T | null>;
  writeJSON(key: string, value: unknown): Promise<void>;
  /** Safe read-change-write: saves at the same moment never lose each other. Return undefined to leave it unchanged. */
  updateJSON<T>(key: string, change: (current: T | null) => T | undefined): Promise<void>;
  /** Save a file and return its public URL. */
  putFile(name: string, data: Buffer, contentType: string): Promise<string>;
  /** Delete a file previously returned by putFile (ignores unknown URLs). */
  deleteFile(url: string): Promise<void>;
}

let instance: Promise<Storage> | null = null;

export function storage(): Promise<Storage> {
  if (!instance) {
    instance = process.env.BLOB_READ_WRITE_TOKEN
      ? import("./blob").then((m) => m.blobStorage())
      : import("./fs").then((m) => m.fsStorage());
  }
  return instance;
}

export const storageKind = () => (process.env.BLOB_READ_WRITE_TOKEN ? "Vercel Blob" : "Local disk");
