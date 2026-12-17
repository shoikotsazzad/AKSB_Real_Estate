import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import type { Storage } from "./index";

export const STORAGE_DIR = path.join(process.cwd(), "storage");
export const UPLOAD_DIR = path.join(STORAGE_DIR, "uploads");

const safeKey = (key: string) => key.replace(/[^a-z0-9_-]/gi, "");

export function fsStorage(): Storage {
  return {
    async readJSON<T>(key: string) {
      try {
        const raw = await fs.readFile(path.join(STORAGE_DIR, `${safeKey(key)}.json`), "utf8");
        return JSON.parse(raw) as T;
      } catch (err) {
        if ((err as NodeJS.ErrnoException).code === "ENOENT") return null;
        throw err;
      }
    },
    async writeJSON(key, value) {
      await fs.mkdir(STORAGE_DIR, { recursive: true });
      const file = path.join(STORAGE_DIR, `${safeKey(key)}.json`);
      const tmp = `${file}.${process.pid}.${Date.now()}.tmp`;
      await fs.writeFile(tmp, JSON.stringify(value, null, 2), "utf8");
      await fs.rename(tmp, file); // atomic replace
    },
    async putFile(name, data) {
      await fs.mkdir(UPLOAD_DIR, { recursive: true });
      const file = path.basename(name);
      await fs.writeFile(path.join(UPLOAD_DIR, file), data);
      return `/media/${file}`;
    },
    async deleteFile(url) {
      if (!url.startsWith("/media/")) return;
      const file = path.basename(url);
      await fs.rm(path.join(UPLOAD_DIR, file), { force: true });
    },
  };
}
