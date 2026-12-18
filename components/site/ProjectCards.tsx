import Link from "next/link";
import { ArrowRight, ArrowUpRight, Building, CalendarDays, MapPin, Ruler } from "lucide-react";
import type { Project } from "@/lib/types";
import { STATUS_LABEL, coverOf, sizeRange } from "@/lib/format";
import { Img } from "@/components/ui/Img";
import { TiltCard } from "@/components/ui/TiltCard";

type CardProps = { project: Project; location: string; priority?: boolean };

const dateWord = (p: Project) => (p.dateLabel === "launch" ? "Launch" : "Handover");

/** Portrait card for the projects grid (overlay bar + vertical status ribbon). */
export function ProjectCard({ project: p, location, priority }: CardProps) {
  return (
    <article className="group relative flex h-full flex-col transition duration-500 hover:-translate-y-1.5">
      <Link href={`/projects/${p.slug}`} className="relative block aspect-[4/3] overflow-hidden rounded-[1.75rem] bg-mist min-[480px]:aspect-[4/5] sm:rounded-3xl shadow-[0_18px_40px_-28px_rgba(5,31,32,0.6)] transition-shadow duration-500 group-hover:shadow-[0_30px_60px_-28px_rgba(5,31,32,0.75)]" aria-label={`${p.name}, ${location}`}>
        <Img photo={coverOf(p)} sizes="(min-width:1280px) 25vw, (min-width:768px) 33vw, (min-width:640px) 50vw, 100vw" priority={priority}
          className="transition-transform duration-700 ease-out group-hover:scale-[1.05]" />
        <span className="absolute top-0 left-5 rounded-b-xl bg-moss px-2 py-4 text-[11px] font-medium tracking-[0.15em] text-white uppercase [writing-mode:vertical-rl] rotate-180">
          {STATUS_LABEL[p.status]}
        </span>
        <span className="absolute top-4 right-4 inline-flex h-10 w-10 translate-y-1 items-center justify-center rounded-full bg-white/90 opacity-0 shadow-sm backdrop-blur transition duration-300 group-hover:translate-y-0 group-hover:opacity-100" aria-hidden>
          <ArrowUpRight className="h-4 w-4" />
        </span>
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-deep/75 via-deep/45 to-transparent p-5 pt-16 text-white">
          <h3 className="font-display text-xl leading-tight sm:text-2xl">{p.name}</h3>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-white/85">
            <span className="font-medium">{STATUS_LABEL[p.status]}</span>
            <span aria-hidden>•</span>
            <span>{location}</span>
          </p>
        </div>
      </Link>
      <dl className="mt-3 grid grid-cols-3 gap-2 text-xs text-muted sm:mt-4">
        <div className="rounded-2xl bg-surface p-3 ring-1 ring-line transition-colors group-hover:ring-sage">
          <dt className="flex items-center gap-1"><Ruler className="h-3.5 w-3.5" aria-hidden /> Size</dt>
          <dd className="mt-1 font-medium text-ink">{sizeRange(p).replace(" sq ft", "")}<span className="text-muted"> sft</span></dd>
        </div>
        <div className="rounded-2xl bg-surface p-3 ring-1 ring-line transition-colors group-hover:ring-sage">
          <dt className="flex items-center gap-1"><Building className="h-3.5 w-3.5" aria-hidden /> Storeys</dt>
          <dd className="mt-1 font-medium text-ink">{p.storeys}</dd>
        </div>
        <div className="rounded-2xl bg-surface p-3 ring-1 ring-line transition-colors group-hover:ring-sage">
          <dt className="flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5" aria-hidden /> {dateWord(p)}</dt>
          <dd className="mt-1 font-medium text-ink">{p.date}</dd>
        </div>
      </dl>
      <Link href={`/projects/${p.slug}`} className="mt-3 inline-flex min-h-11 items-center gap-2 self-start text-sm font-medium text-moss underline-offset-4 hover:underline">
        View Details <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden />
        <span className="sr-only">for {p.name}</span>
      </Link>
    </article>
  );
}

/** Featured Projects bento card: full-bleed photo, tilt + spotlight + sheen, details rise on hover. */
export function FeaturedCard({ project: p, location, index = 0, large = false }: CardProps & { index?: number; large?: boolean }) {
  return (
    <TiltCard className="h-full" max={large ? 4 : 7}>
      <article className="group relative isolate h-full min-h-[20rem] overflow-hidden rounded-[1.75rem] bg-forest sm:rounded-[2rem] shadow-[0_24px_60px_-30px_rgba(5,31,32,0.65)] ring-1 ring-deep/10 transition-shadow duration-500 hover:shadow-[0_40px_80px_-30px_rgba(5,31,32,0.8)]">
        <Img photo={coverOf(p)} sizes={large ? "(min-width:1024px) 58vw, 100vw" : "(min-width:1024px) 42vw, 100vw"}
          className="-z-10 transition-transform duration-[1.4s] ease-out group-hover:scale-[1.08] group-hover:rotate-[0.6deg]" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-deep via-deep/35 to-deep/5 transition-opacity duration-500 group-hover:opacity-95" aria-hidden />
        {/* Cursor spotlight (TiltCard sets --mx / --my) */}
        <div className="absolute inset-0 -z-10 opacity-0 transition-opacity duration-500 group-hover:opacity-100 [background:radial-gradient(420px_circle_at_var(--mx,50%)_var(--my,50%),rgb(142_182_155/0.35),transparent_60%)]" aria-hidden />
        <div className="sheen absolute inset-0" aria-hidden />

        <div className="flex h-full flex-col justify-between p-5 sm:p-7">
          <div className="flex items-start justify-between gap-3">
            <span className="rounded-full bg-mint px-3 py-1 text-xs font-semibold text-deep">{STATUS_LABEL[p.status]}</span>
            <span className="font-display text-sm text-white/60 tabular-nums">{String(index + 1).padStart(2, "0")}</span>
          </div>

          <div className="text-white">
            <p className="flex items-center gap-1.5 text-sm text-mint/90"><MapPin className="h-4 w-4" aria-hidden /> {location}, Dhaka</p>
            <h3 className={`mt-2 font-display leading-[1.05] ${large ? "text-[1.7rem] sm:text-4xl lg:text-5xl" : "text-2xl sm:text-3xl"}`}>
              <Link href={`/projects/${p.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">{p.name}</Link>
            </h3>
            {large && <p className="mt-2 line-clamp-2 max-w-md text-[13px] leading-relaxed text-white/75 sm:mt-3 sm:text-sm">{p.description}</p>}

            {/* Specs: always shown on touch; rise in on hover where hover exists. */}
            <div className="grid transition-[grid-template-rows,opacity,margin] duration-500 ease-out [@media(hover:hover)]:grid-rows-[0fr] [@media(hover:hover)]:opacity-0 group-hover:grid-rows-[1fr] group-hover:opacity-100 group-focus-within:grid-rows-[1fr] group-focus-within:opacity-100 grid-rows-[1fr] mt-3 sm:mt-4">
              <div className="overflow-hidden">
                <ul className="flex flex-wrap gap-1.5 pt-1 text-[11px] sm:gap-2 sm:text-xs">
                  <li className="flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1.5 backdrop-blur"><Ruler className="h-3.5 w-3.5" aria-hidden />{sizeRange(p)}</li>
                  <li className="flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1.5 backdrop-blur"><Building className="h-3.5 w-3.5" aria-hidden />{p.storeys}</li>
                  <li className="flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1.5 backdrop-blur"><CalendarDays className="h-3.5 w-3.5" aria-hidden />{dateWord(p)} {p.date}</li>
                </ul>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-3 sm:mt-5">
              <span className="h-px flex-1 origin-left scale-x-[0.35] bg-sage/70 transition-transform duration-700 group-hover:scale-x-100" aria-hidden />
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-mint text-deep sm:h-12 sm:w-12 transition duration-500 group-hover:-rotate-45 group-hover:bg-white" aria-hidden>
                <ArrowRight className="h-5 w-5" />
              </span>
            </div>
          </div>
        </div>
      </article>
    </TiltCard>
  );
}
