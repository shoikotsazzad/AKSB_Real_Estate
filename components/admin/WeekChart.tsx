"use client";

import { useState } from "react";

/** Enquiries per day, last 7 days. One series, one hue; hover/focus shows the value; table for screen readers. */
export function WeekChart({ days }: { days: { label: string; date: string; count: number }[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(1, ...days.map((d) => d.count));
  const total = days.reduce((a, d) => a + d.count, 0);
  return (
    <div>
      <div className="relative flex h-44 items-end gap-2 border-b border-line sm:gap-3" aria-hidden>
        {[0.5, 1].map((t) => (
          <div key={t} className="absolute inset-x-0 border-t border-dashed border-line" style={{ bottom: `${t * 100}%` }} />
        ))}
        {days.map((d, i) => (
          <div key={d.date} className="relative flex h-full flex-1 items-end justify-center"
            onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
            {hover === i && (
              <span className="absolute -top-1 z-10 -translate-y-full rounded-lg bg-ink px-2 py-1 text-[11px] whitespace-nowrap text-white shadow">
                {d.date}: {d.count}
              </span>
            )}
            {d.count > 0 && (
              <div
                className={`w-full max-w-10 rounded-t-[4px] transition-[height,background-color] duration-500 ${hover === i ? "bg-moss" : "bg-sage"}`}
                style={{ height: `${(d.count / max) * 100}%`, minHeight: 4 }}
              />
            )}
            {/* Zero days: short hatched stub so the day still reads as "measured, none". */}
            {!d.count &&<div className="absolute bottom-0 h-3 w-full max-w-10 rounded-t-[4px] bg-[repeating-linear-gradient(45deg,var(--color-soft)_0_2px,transparent_2px_7px)]" />}
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-2 sm:gap-3" aria-hidden>
        {days.map((d) => (
          <span key={d.date} className="flex-1 text-center text-xs text-muted">{d.label}</span>
        ))}
      </div>
      <table className="sr-only">
        <caption>Enquiries per day, last 7 days. Total {total}.</caption>
        <tbody>
          {days.map((d) => (
            <tr key={d.date}><th scope="row">{d.date}</th><td>{d.count}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
