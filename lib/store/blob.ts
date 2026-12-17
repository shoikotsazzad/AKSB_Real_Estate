import "server-only";
import { createHash } from "node:crypto";
import { del, get, put } from "@vercel/blob";
import type { Storage } from "./index";

// Public store: photos need public URLs. JSON documents are read with useCache:false
// so admin edits show at once. Private documents (enquiries, admin password hash) live
// under a folder name derived from ADMIN_SECRET, so their URL cannot be guessed.
const PRIVATE_KEYS = new Set(["enquiries", "admin"]);

function prefixFor(key: string) {
  if (!PRIVATE_KEYS.has(key)) return "data";
  const secret = process.env.ADMIN_SECRET ?? "";
  // Enquiries hold buyers' personal details: never store them under a guessable path.
  if (secret.length < 16) throw new Error("Set a long random ADMIN_SECRET before using Vercel Blob storage.");
  return `data/p-${createHash("sha256").update(`aksb:${secret}`).digest("hex").slice(0, 32)}`;
}

const pathFor = (key: string) => `${prefixFor(key)}/${key.replace(/[^a-z0-9_-]/gi, "")}.json`;

export function blobStorage(): Storage {
  return {
    async readJSON<T>(key: string) {
      const res = await get(pathFor(key), { access: "public", useCache: false });
      if (!res || res.statusCode !== 200) return null;
      const text = await new Response(res.stream).text();
      return JSON.parse(text) as T;
    },
    async writeJSON(key, value) {
      await put(pathFor(key), JSON.stringify(value), {
        access: "public",
        contentType: "application/json",
        addRandomSuffix: false,
        allowOverwrite: true,
        cacheControlMaxAge: 60,
      });
    },
    async putFile(name, data, contentType) {
      const res = await put(`uploads/${name}`, data, {
        access: "public",
        contentType,
        addRandomSuffix: true,
      });
      return res.url;
    },
    async deleteFile(url) {
      if (!/\.blob\.vercel-storage\.com\//.test(url)) return;
      await del(url);
    },
  };
}
