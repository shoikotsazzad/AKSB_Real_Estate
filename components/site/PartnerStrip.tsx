import Image from "next/image";
import type { Partner } from "@/lib/types";

/** Partner logos (grayscale, colour on hover). Without a logo the name is shown as a wordmark. */
export function PartnerStrip({ partners }: { partners: Partner[] }) {
  return (
    <ul className="grid flex-1 grid-cols-2 gap-3 sm:grid-cols-4">
      {partners.map((p) => {
        const inner = p.logo ? (
          <span className="relative block h-10 w-full">
            <Image src={p.logo.url} alt={p.name} fill sizes="200px" className="object-contain grayscale transition duration-300 group-hover:grayscale-0" />
          </span>
        ) : (
          <span className="flex items-center gap-2.5 text-ink/75 transition group-hover:text-ink">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-ink/90 text-[11px] font-bold text-white" aria-hidden>
              {p.name.split(/\s+/).map((w) => w[0]).join("").slice(0, 2)}
            </span>
            <span className="text-sm leading-tight font-semibold">{p.name}</span>
          </span>
        );
        return (
          <li key={p.id}>
            {p.url ? (
              <a href={p.url} target="_blank" rel="noopener noreferrer" className="group flex min-h-16 items-center rounded-2xl bg-surface px-4 ring-1 ring-line transition hover:ring-ink/30">
                {inner}
              </a>
            ) : (
              <div className="group flex min-h-16 items-center rounded-2xl bg-surface px-4 ring-1 ring-line">{inner}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
