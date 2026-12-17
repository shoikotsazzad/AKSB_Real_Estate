import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { getContent, resetContent, saveSection } from "@/lib/repo/content";
import { sanitizeSection } from "@/lib/sanitize";
import { CONTENT_SECTIONS, type Content } from "@/lib/types";

/** Download all site content as JSON (photos are referenced by URL). */
export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  const content = await getContent();
  return new Response(JSON.stringify(content, null, 2), {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="aksb-content-${new Date().toISOString().slice(0, 10)}.json"`,
    },
  });
}

/** Restore from a backup file ({ action: "import", content }) or reset to the starting data ({ action: "reset" }). */
export async function POST(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const body = (await request.json().catch(() => ({}))) as { action?: string; content?: Partial<Content> };

  if (body.action === "reset") {
    await resetContent();
    revalidatePath("/", "layout");
    return Response.json({ ok: true });
  }

  if (body.action === "import" && body.content && typeof body.content === "object") {
    // Locations first so project locations validate; then the rest.
    const order = ["locations", ...CONTENT_SECTIONS.filter((s) => s !== "locations")] as const;
    for (const section of order) {
      if (!(section in body.content)) continue;
      const current = await getContent();
      const result = sanitizeSection(section, body.content[section], current);
      if (!result.ok) return Response.json({ ok: false, error: `${section}: ${result.error}` }, { status: 400 });
      await saveSection(section, result.value as never);
    }
    revalidatePath("/", "layout");
    return Response.json({ ok: true });
  }

  return Response.json({ ok: false, error: "Unknown action." }, { status: 400 });
}
