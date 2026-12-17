import Link from "next/link";
import { ArrowUpRight, Building2, CalendarClock, CheckCircle2, Clock, Megaphone, MessageSquareText, Plus } from "lucide-react";
import { getContent } from "@/lib/repo/content";
import { listEnquiries } from "@/lib/repo/enquiries";
import { STATUS_LABEL, fmtDateTime, locationName, sortByOrder } from "@/lib/format";
import { storageKind } from "@/lib/store";
import { mailConfigured } from "@/lib/mail";
import { WeekChart } from "@/components/admin/WeekChart";

export const metadata = { title: "Overview" };

const ENQ_TONE = { new: "bg-moss text-white", contacted: "bg-warn/10 text-warn", closed: "bg-success/10 text-success" } as const;

export default async function Overview() {
  const [content, enquiries] = await Promise.all([getContent(), listEnquiries()]);
  const projects = sortByOrder(content.projects);
  const count = (s: string) => projects.filter((p) => p.status === s).length;
  const newCount = enquiries.filter((e) => e.status === "new").length;

  // Last 7 days, Dhaka time.
  const dayKey = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });
  const today = new Date();
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today.getTime() - (6 - i) * 86400000);
    const key = dayKey(d);
    return {
      date: d.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "Asia/Dhaka" }),
      label: d.toLocaleDateString("en-GB", { weekday: "short", timeZone: "Asia/Dhaka" }).slice(0, 2),
      count: enquiries.filter((e) => dayKey(new Date(e.createdAt)) === key).length,
    };
  });
  const byProject = projects
    .map((p) => ({ p, n: enquiries.filter((e) => e.projectId === p.id).length }))
    .sort((a, b) => b.n - a.n)
    .slice(0, 5);
  const maxByProject = Math.max(1, ...byProject.map((x) => x.n));
  const samples = projects.filter((p) => p.isSample).length + content.reviews.filter((r) => r.isSample).length;

  const cards = [
    { label: "Total Projects", value: projects.length, note: `${content.locations.length} locations`, href: "/admin/projects", dark: true },
    { label: "Ongoing", value: count("ongoing"), note: "Under construction", href: "/admin/projects?status=ongoing" },
    { label: "Upcoming", value: count("upcoming"), note: "Launching soon", href: "/admin/projects?status=upcoming" },
    { label: "Completed", value: count("completed"), note: "Handed over", href: "/admin/projects?status=completed" },
  ];

  return (
    <div className="space-y-6">
      <div className="relative isolate overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-deep via-forest to-moss p-6 text-white sm:p-8">
        <div aria-hidden className="absolute -top-20 -right-16 -z-10 h-64 w-64 animate-float rounded-full bg-sage/30 blur-3xl" />
        <div aria-hidden className="absolute -bottom-24 left-1/3 -z-10 h-56 w-56 rounded-full bg-mint/10 blur-3xl" />
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm text-sage">{new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "Asia/Dhaka" })}</p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight sm:text-4xl">Welcome back</h1>
            <p className="mt-1 text-sm text-white/70">
              {newCount > 0 ? `You have ${newCount} new enquir${newCount > 1 ? "ies" : "y"} waiting.` : "Projects, enquiries and website content at a glance."}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/admin/projects/new" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-mint px-5 text-sm font-semibold text-deep shadow-lg shadow-black/20 transition hover:-translate-y-0.5 hover:bg-white">
              <Plus className="h-4 w-4" aria-hidden /> Add Project
            </Link>
            <Link href="/admin/enquiries" className="inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-sm font-medium text-white ring-1 ring-white/30 transition hover:bg-white/10">
              View Enquiries
            </Link>
          </div>
        </div>
      </div>

      {samples > 0 && (
        <p className="rounded-2xl bg-warn/10 px-4 py-3 text-sm text-warn">
          {samples} sample item{samples > 1 ? "s are" : " is"} still on the site (marked “Sample”). Replace or delete them before launch.
        </p>
      )}

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {cards.map((c) => (
          <Link key={c.label} href={c.href}
            className={`group relative overflow-hidden rounded-3xl p-5 transition duration-300 hover:-translate-y-1 hover:shadow-[0_20px_40px_-24px_rgba(5,31,32,0.5)] ${c.dark ? "bg-gradient-to-br from-moss to-pine text-white" : "bg-surface ring-1 ring-line hover:ring-sage"}`}>
            <span aria-hidden className={`absolute -right-8 -bottom-10 h-28 w-28 rounded-full transition-transform duration-500 group-hover:scale-125 ${c.dark ? "bg-sage/25" : "bg-mint"}`} />
            <span className="flex items-start justify-between gap-2">
              <span className={`text-sm ${c.dark ? "text-white/80" : "text-ink/80"}`}>{c.label}</span>
              <span className={`inline-flex h-8 w-8 items-center justify-center rounded-full transition group-hover:rotate-45 ${c.dark ? "bg-mint text-deep" : "bg-mist text-moss ring-1 ring-sage/50"}`}>
                <ArrowUpRight className="h-4 w-4" aria-hidden />
              </span>
            </span>
            <span className="relative mt-4 block text-4xl font-semibold tabular-nums sm:text-5xl">{c.value}</span>
            <span className={`relative mt-2 block text-xs ${c.dark ? "text-white/70" : "text-muted"}`}>{c.note}</span>
          </Link>
        ))}
      </div>

      <div className="grid gap-3 lg:grid-cols-3">
        <section className="rounded-3xl bg-surface p-5 ring-1 ring-line transition-shadow hover:shadow-[0_18px_40px_-28px_rgba(5,31,32,0.35)] lg:col-span-2">
          <div className="mb-6 flex items-start justify-between gap-3">
            <div>
              <h2 className="font-semibold">Enquiries this week</h2>
              <p className="text-sm text-muted">{days.reduce((a, d) => a + d.count, 0)} in the last 7 days · {enquiries.length} total</p>
            </div>
            <span className="rounded-full bg-mint px-3 py-1 text-xs font-semibold text-moss">{newCount} new</span>
          </div>
          <WeekChart days={days} />
        </section>

        <section className="rounded-3xl bg-surface p-5 ring-1 ring-line transition-shadow hover:shadow-[0_18px_40px_-28px_rgba(5,31,32,0.35)]">
          <h2 className="font-semibold">Quick summary</h2>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex items-center gap-3"><span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-mist text-moss"><MessageSquareText className="h-4 w-4" aria-hidden /></span> <span className="flex-1">New enquiries</span><b>{newCount}</b></li>
            <li className="flex items-center gap-3"><span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-mist text-moss"><Clock className="h-4 w-4" aria-hidden /></span> <span className="flex-1">Contacted</span><b>{enquiries.filter((e) => e.status === "contacted").length}</b></li>
            <li className="flex items-center gap-3"><span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-mist text-moss"><CheckCircle2 className="h-4 w-4" aria-hidden /></span> <span className="flex-1">Closed</span><b>{enquiries.filter((e) => e.status === "closed").length}</b></li>
            <li className="flex items-center gap-3"><span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-mist text-moss"><Building2 className="h-4 w-4" aria-hidden /></span> <span className="flex-1">Visible reviews</span><b>{content.reviews.filter((r) => r.visible).length}</b></li>
            <li className="flex items-center gap-3"><span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-mist text-moss"><Megaphone className="h-4 w-4" aria-hidden /></span> <span className="flex-1">Offer banner</span><b>{content.banner.enabled ? "On" : "Off"}</b></li>
          </ul>
          <div className="mt-5 space-y-1 border-t border-line pt-4 text-xs text-muted">
            <p>Storage: <b className="text-ink">{storageKind()}</b></p>
            <p>Enquiry email: <b className={mailConfigured() ? "text-success" : "text-warn"}>{mailConfigured() ? "Connected" : "Not set up (see README)"}</b></p>
          </div>
        </section>
      </div>

      <div className="grid gap-3 lg:grid-cols-3">
        <section className="rounded-3xl bg-surface p-5 ring-1 ring-line transition-shadow hover:shadow-[0_18px_40px_-28px_rgba(5,31,32,0.35)] lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold">Recent enquiries</h2>
            <Link href="/admin/enquiries" className="text-sm font-medium underline-offset-4 hover:underline">See all</Link>
          </div>
          {enquiries.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-ink/20 py-10 text-center text-sm text-muted">No enquiries yet. They appear here when visitors use the website forms.</p>
          ) : (
            <ul className="divide-y divide-line">
              {enquiries.slice(0, 6).map((e) => (
                <li key={e.id}>
                  <Link href={`/admin/enquiries?open=${e.id}`} className="flex items-center gap-3 rounded-2xl py-3 transition hover:bg-mist sm:px-2">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-mint text-xs font-semibold text-moss">
                      {e.name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase()}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{e.name}</span>
                      <span className="block truncate text-xs text-muted">{e.projectName ?? "General enquiry"} · {fmtDateTime(e.createdAt)}</span>
                    </span>
                    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium capitalize ${ENQ_TONE[e.status]}`}>{e.status}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-3xl bg-surface p-5 ring-1 ring-line transition-shadow hover:shadow-[0_18px_40px_-28px_rgba(5,31,32,0.35)]">
          <h2 className="font-semibold">Enquiries by project</h2>
          <ul className="mt-4 space-y-3">
            {byProject.map(({ p, n }) => (
              <li key={p.id} className="text-sm">
                <div className="flex justify-between gap-2">
                  <Link href={`/admin/projects/${p.id}`} className="truncate hover:underline">{p.name}</Link>
                  <span className="tabular-nums text-muted">{n}</span>
                </div>
                <div className="mt-1.5 h-2 rounded-full bg-mist">
                  <div className="h-2 rounded-full bg-gradient-to-r from-moss to-sage" style={{ width: `${(n / maxByProject) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-6 border-t border-line pt-4">
            <h3 className="text-sm font-semibold">Projects</h3>
            <ul className="mt-2 space-y-2 text-sm">
              {projects.slice(0, 5).map((p) => (
                <li key={p.id} className="flex items-center gap-2">
                  <CalendarClock className="h-4 w-4 shrink-0 text-muted" aria-hidden />
                  <Link href={`/admin/projects/${p.id}`} className="flex-1 truncate hover:underline">{p.name}</Link>
                  <span className="text-xs text-muted">{STATUS_LABEL[p.status]} · {locationName(content, p.locationId)}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
}
