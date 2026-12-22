import Link from "next/link";
import { ArrowRight, Building, CalendarDays, MapPin, Ruler } from "lucide-react";
import type { Project } from "@/lib/types";
import { STATUS_LABEL, coverOf, sizeRange } from "@/lib/format";
import { colorVars } from "@/lib/projectColors";
import { Img } from "@/components/ui/Img";
import { TiltCard } from "@/components/ui/TiltCard";

type CardProps = { project: Project; location: string; priority?: boolean };

const dateWord = (p: Project) => (p.dateLabel === "launch" ? "Launch" : "Handover");

/** Projects grid card: photo, specs and "View Details" joined in one bordered card. */
export function ProjectCard({ project: p, location, priority }: CardProps) {
  const specs = [
    { Icon: Ruler, label: "Size (sft)", value: sizeRange(p).replace(" sq ft", "") },
    { Icon: Building, label: "Storeys", value: p.storeys },
    { Icon: CalendarDays, label: dateWord(p), value: p.date },
  ];
  return (
    <article style={colorVars(p)} className="group relative flex h-full flex-col bg-surface shadow-[0_18px_40px_-30px_rgba(5,31,32,0.5)] ring-1 ring-line transition duration-500 hover:-translate-y-1 hover:shadow-[0_28px_50px_-28px_rgba(5,31,32,0.55)] hover:ring-sage">
      <div className="relative aspect-[4/3] overflow-hidden bg-mist min-[480px]:aspect-[1/1]">
        <Img photo={coverOf(p)} sizes="(min-width:1280px) 25vw, (min-width:768px) 33vw, (min-width:640px) 50vw, 100vw" priority={priority}
          className="transition-transform duration-700 ease-out group-hover:scale-[1.04]" />
        <span className="absolute top-0 left-4 rotate-180 border-t-2 border-(--pc-edge) bg-(--pc) px-2 py-4 text-[11px] font-semibold tracking-[0.15em] text-(--pc-fg) uppercase shadow-lg [writing-mode:vertical-rl]">
          {STATUS_LABEL[p.status]}
        </span>
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-deep/80 via-deep/45 to-transparent p-4 pt-16 text-white">
          <h3 className="font-display text-xl leading-tight">
            {/* The whole card is the link. */}
            <Link href={`/projects/${p.slug}`} className="after:absolute after:inset-0 after:z-10">{p.name}</Link>
          </h3>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-white/85">
            <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden /> {location}, Dhaka
          </p>
        </div>
      </div>
      <dl className="grid flex-1 grid-cols-[1.35fr_1fr_1.05fr] divide-x divide-line">
        {specs.map(({ Icon, label, value }) => (
          <div key={label} className="min-w-0 px-2.5 py-3.5 sm:px-3">
            <dt className="flex items-center gap-1 text-[11px] text-muted"><Icon className="h-3.5 w-3.5 shrink-0 text-moss" aria-hidden /> {label}</dt>
            <dd className="mt-1 text-[13px] leading-snug font-semibold text-ink">{value}</dd>
          </div>
        ))}
      </dl>
      <span className="flex min-h-12 items-center justify-between border-t border-line px-4 text-sm font-semibold text-moss transition-colors duration-300 group-hover:bg-(--pc) group-hover:text-(--pc-fg)" aria-hidden>
        View Details <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
      </span>
    </article>
  );
}

/** Featured Projects bento card: full-bleed photo, tilt + spotlight + sheen, details rise on hover. */
export function FeaturedCard({ project: p, location, large = false }: CardProps & { large?: boolean }) {
  return (
    <TiltCard className="h-full" max={large ? 4 : 7}>
      <article style={colorVars(p)} className="group relative isolate h-full min-h-[20rem] overflow-hidden bg-forest shadow-[0_24px_60px_-30px_rgba(5,31,32,0.65)] ring-1 ring-deep/10 transition-shadow duration-500 hover:shadow-[0_40px_80px_-30px_rgba(5,31,32,0.8)]">
        <Img photo={coverOf(p)} sizes={large ? "(min-width:1024px) 58vw, 100vw" : "(min-width:1024px) 42vw, 100vw"}
          className="-z-10 transition-transform duration-[1.4s] ease-out group-hover:scale-[1.08] group-hover:rotate-[0.6deg]" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-deep via-deep/35 to-deep/5 transition-opacity duration-500 group-hover:opacity-95" aria-hidden />
        {/* Cursor spotlight (TiltCard sets --mx / --my) */}
        <div className="absolute inset-0 -z-10 opacity-0 transition-opacity duration-500 group-hover:opacity-100 [background:radial-gradient(420px_circle_at_var(--mx,50%)_var(--my,50%),rgb(142_182_155/0.35),transparent_60%)]" aria-hidden />
        <div className="sheen absolute inset-0" aria-hidden />

        <div className="flex h-full flex-col justify-between p-5 sm:p-7">
          <div className="flex items-start justify-between gap-3">
            <span className="border-l-[3px] border-(--pc-edge) bg-(--pc) px-3 py-1.5 text-xs font-semibold tracking-wide text-(--pc-fg) uppercase">{STATUS_LABEL[p.status]}</span>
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
                  <li className="flex items-center gap-1.5 bg-white/12 px-3 py-1.5 backdrop-blur"><Ruler className="h-3.5 w-3.5" aria-hidden />{sizeRange(p)}</li>
                  <li className="flex items-center gap-1.5 bg-white/12 px-3 py-1.5 backdrop-blur"><Building className="h-3.5 w-3.5" aria-hidden />{p.storeys}</li>
                  <li className="flex items-center gap-1.5 bg-white/12 px-3 py-1.5 backdrop-blur"><CalendarDays className="h-3.5 w-3.5" aria-hidden />{dateWord(p)} {p.date}</li>
                </ul>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-3 sm:mt-5">
              <span className="h-px flex-1 origin-left scale-x-[0.35] bg-sage/70 transition-transform duration-700 group-hover:scale-x-100" aria-hidden />
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center bg-(--pc) text-(--pc-fg) sm:h-12 sm:w-12 transition duration-500 group-hover:-rotate-45" aria-hidden>
                <ArrowRight className="h-5 w-5" />
              </span>
            </div>
          </div>
        </div>
      </article>
    </TiltCard>
  );
}
