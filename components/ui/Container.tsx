import type { ReactNode } from "react";

export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 ${className}`}>{children}</div>;
}

/** Small pill label above headings (dot + text), as in the design references. */
export function Eyebrow({ children, tone = "light" }: { children: ReactNode; tone?: "light" | "dark" }) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium tracking-wide ${
        tone === "dark" ? "bg-white/10 text-white/85" : "bg-mist text-ink/75"
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${tone === "dark" ? "bg-white/70" : "bg-ink/60"}`} aria-hidden />
      {children}
    </span>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  text,
  align = "left",
  tone = "light",
  as: Tag = "h2",
  children,
}: {
  eyebrow?: string;
  title: string;
  text?: string;
  align?: "left" | "center";
  tone?: "light" | "dark";
  as?: "h1" | "h2";
  children?: ReactNode;
}) {
  return (
    <div className={align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      {eyebrow && <Eyebrow tone={tone}>{eyebrow}</Eyebrow>}
      <Tag
        className={`mt-3 font-display text-[1.7rem] leading-[1.12] tracking-tight sm:mt-4 sm:text-4xl lg:text-[2.75rem] ${
          tone === "dark" ? "text-white" : "text-ink"
        }`}
      >
        {title}
      </Tag>
      {text && <p className={`mt-3 text-sm leading-relaxed sm:mt-4 sm:text-lg ${tone === "dark" ? "text-white/70" : "text-muted"}`}>{text}</p>}
      {children}
    </div>
  );
}
