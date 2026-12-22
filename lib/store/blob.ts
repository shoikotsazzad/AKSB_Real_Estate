import "server-only";
import { createHash } from "node:crypto";
import { BlobNotFoundError, del, get, head, put } from "@vercel/blob";
import type { Storage } from "./index";
import { withLock } from "./lock";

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

const JSON_OPTIONS = { access: "public", contentType: "application/json", addRandomSuffix: false, cacheControlMaxAge: 60 } as const;
const TRIES = 6;

export function blobStorage(): Storage {
  const store: Storage = {
    async readJSON<T>(key: string) {
      const res = await get(pathFor(key), { access: "public", useCache: false });
      if (!res) return null; // not created yet
      // Never treat a read problem as "empty": the caller would save over the real data.
      if (res.statusCode !== 200) throw new Error(`Reading ${key} from Blob failed (${res.statusCode}).`);
      const text = await new Response(res.stream).text();
      return JSON.parse(text) as T;
    },
    async writeJSON(key, value) {
      await put(pathFor(key), JSON.stringify(value), { ...JSON_OPTIONS, allowOverwrite: true });
    },
    updateJSON<T>(key: string, change: (current: T | null) => T | undefined) {
      return withLock(key, async () => {
        // Other server instances may save at the same time. The write only goes through if the
        // document is still the version we read; otherwise read again and re-apply the change.
        for (let i = 1; ; i++) {
          const version = await head(pathFor(key)).catch((e) => {
            if (e instanceof BlobNotFoundError) return null;
            throw e;
          });
          const next = change(version ? await store.readJSON<T>(key) : null);
          if (next === undefined) return;
          try {
            await put(pathFor(key), JSON.stringify(next), { ...JSON_OPTIONS, ...(version ? { ifMatch: version.etag } : { allowOverwrite: false }) });
            return;
          } catch (e) {
            if (i < TRIES) await new Promise((r) => setTimeout(r, 60 * i + Math.random() * 120));
            else {
              console.error(`[store] ${key}: conditional save kept failing, saving directly`, e);
              return store.writeJSON(key, next); // better than losing an enquiry
            }
          }
        }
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
  return store;
}
