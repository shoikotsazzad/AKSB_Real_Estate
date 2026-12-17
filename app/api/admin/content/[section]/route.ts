import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { getContent, saveSection } from "@/lib/repo/content";
import { fileUrls, sanitizeSection } from "@/lib/sanitize";
import { storage } from "@/lib/store";
import { CONTENT_SECTIONS, type ContentSection } from "@/lib/types";

/** Replace one content section (projects, reviews, settings, …). */
export async function PUT(request: Request, { params }: RouteContext<"/api/admin/content/[section]">) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const { section } = await params;
  if (!CONTENT_SECTIONS.includes(section as ContentSection)) {
    return Response.json({ ok: false, error: "Unknown section." }, { status: 404 });
  }

  const body = (await request.json().catch(() => null)) as { value?: unknown } | null;
  if (!body || !("value" in body)) return Response.json({ ok: false, error: "Nothing to save." }, { status: 400 });

  const current = await getContent();
  const result = sanitizeSection(section as ContentSection, body.value, current);
  if (!result.ok) return Response.json({ ok: false, error: result.error }, { status: 400 });

  const next = await saveSection(section as ContentSection, result.value as never);

  // Delete uploaded files no longer referenced anywhere in the content.
  const before = fileUrls(current);
  const after = fileUrls(next);
  const removed = [...before].filter((u) => !after.has(u));
  if (removed.length) {
    const store = await storage();
    await Promise.all(removed.map((u) => store.deleteFile(u).catch((e) => console.warn("[media] delete failed", u, e))));
  }

  revalidatePath("/", "layout");
  return Response.json({ ok: true, value: next[section as ContentSection] });
}
