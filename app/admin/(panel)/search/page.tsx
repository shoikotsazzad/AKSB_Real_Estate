import Link from "next/link";
import { getContent } from "@/lib/repo/content";
import { listEnquiries } from "@/lib/repo/enquiries";
import { STATUS_LABEL, fmtDate, locationName } from "@/lib/format";
import { PageHeaderStatic } from "@/components/admin/PageHeaderStatic";

export const metadata = { title: "Search" };

type Hit = { href: string; title: string; meta: string };

export default async function SearchAdmin({ searchParams }: PageProps<"/admin/search">) {
  const raw = (await searchParams).q;
  const q = (Array.isArray(raw) ? raw[0] : raw ?? "").trim().slice(0, 100);
  const needle = q.toLowerCase();
  const has = (...xs: (string | undefined)[]) => xs.some((x) => x?.toLowerCase().includes(needle));

  const groups: { label: string; hits: Hit[] }[] = [];
  if (needle) {
    const c = await getContent();
    const enquiries = await listEnquiries();
    groups.push(
      {
        label: "Projects",
        hits: c.projects
          .filter((p) => has(p.name, p.slug, p.address, p.description, locationName(c, p.locationId)))
          .map((p) => ({ href: `/admin/projects/${p.id}`, title: p.name, meta: `${STATUS_LABEL[p.status]} · ${locationName(c, p.locationId)}` })),
      },
      {
        label: "Enquiries",
        hits: enquiries
          .filter((e) => has(e.name, e.phone, e.email, e.message, e.projectName, e.notes))
          .map((e) => ({ href: `/admin/enquiries?open=${e.id}`, title: e.name, meta: `${e.phone} · ${e.projectName || "General"} · ${fmtDate(e.createdAt)}` })),
      },
      {
        label: "Reviews",
        hits: c.reviews.filter((r) => has(r.name, r.comment)).map((r) => ({ href: "/admin/reviews", title: r.name, meta: r.comment.slice(0, 90) })),
      },
      {
        label: "Leadership",
        hits: c.leaders.filter((l) => has(l.name, l.title, l.email, l.phone)).map((l) => ({ href: "/admin/team", title: l.name, meta: l.title })),
      },
      {
        label: "Partners",
        hits: c.partners.filter((p) => has(p.name)).map((p) => ({ href: "/admin/partners", title: p.name, meta: "Partner" })),
      },
      {
        label: "Locations",
        hits: c.locations.filter((l) => has(l.name, l.city)).map((l) => ({ href: "/admin/locations", title: l.name, meta: l.city })),
      },
    );
  }
  const total = groups.reduce((n, g) => n + g.hits.length, 0);

  return (
    <div className="max-w-3xl">
      <PageHeaderStatic title="Search" text={q ? `${total} result${total === 1 ? "" : "s"} for “${q}”` : "Type in the search bar at the top."} />
      {q && total === 0 && (
        <div className="rounded-3xl border border-dashed border-ink/20 px-6 py-14 text-center text-sm text-muted">Nothing matched. Try a name, phone number or area.</div>
      )}
      <div className="space-y-4">
        {groups.filter((g) => g.hits.length).map((g) => (
          <section key={g.label} className="rounded-3xl bg-surface p-5 ring-1 ring-line">
            <h2 className="mb-3 text-sm font-semibold">{g.label} <span className="text-muted">({g.hits.length})</span></h2>
            <ul className="divide-y divide-line">
              {g.hits.slice(0, 25).map((h, i) => (
                <li key={i}>
                  <Link href={h.href} className="flex min-h-12 flex-col justify-center rounded-xl px-2 py-2 hover:bg-mist">
                    <span className="text-sm font-medium">{h.title}</span>
                    <span className="truncate text-xs text-muted">{h.meta}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
