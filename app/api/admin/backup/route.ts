import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { getContent, resetContent, saveSections, withDefaults } from "@/lib/repo/content";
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
  const body = (await request.json().catch(() => ({})) ?? {}) as { action?: string; content?: Partial<Content> };

  if (body.action === "reset") {
    await resetContent();
    revalidatePath("/", "layout");
    return Response.json({ ok: true });
  }

  if (body.action === "import" && body.content && typeof body.content === "object") {
    const given = CONTENT_SECTIONS.filter((k) => k in body.content!);
    if (!given.length) return Response.json({ ok: false, error: "That file is not an AKSB content backup." }, { status: 400 });

    // Check everything against the backup itself first, then save once: a bad file changes nothing.
    // Older backups get defaults for fields added since. Locations go first so projects can refer to them.
    const incoming = withDefaults(body.content);
    let next = await getContent();
    for (const section of [...given].sort((a, b) => Number(b === "locations") - Number(a === "locations"))) {
      const against = section === "locations" && given.includes("projects") ? { ...next, projects: [] } : next;
      const result = sanitizeSection(section, incoming[section], against);
      if (!result.ok) return Response.json({ ok: false, error: `${section}: ${result.error}` }, { status: 400 });
      next = { ...next, [section]: result.value };
    }
    await saveSections(Object.fromEntries(given.map((k) => [k, next[k]])));
    revalidatePath("/", "layout");
    return Response.json({ ok: true });
  }

  return Response.json({ ok: false, error: "Unknown action." }, { status: 400 });
}
