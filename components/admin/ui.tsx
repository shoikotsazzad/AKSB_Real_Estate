"use client";

// Small form + layout primitives for the dashboard.
import { useRouter } from "next/navigation";
import { useCallback, useId, useState, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import type { ContentSection } from "@/lib/types";
import { useFeedback } from "./Feedback";

export const inputCls =
  "w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink outline-none transition placeholder:text-muted/60 focus:border-moss focus:ring-4 focus:ring-sage/25 aria-[invalid=true]:border-danger disabled:opacity-60";

export function PageHeader({ title, text, actions }: { title: string; text?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
        {text && <p className="mt-1 text-sm text-muted">{text}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Card({ title, text, children, className = "", actions }: { title?: string; text?: string; children: ReactNode; className?: string; actions?: ReactNode }) {
  return (
    <section className={`rounded-3xl bg-surface p-5 ring-1 ring-line transition-shadow duration-300 hover:shadow-[0_18px_40px_-28px_rgba(5,31,32,0.35)] sm:p-6 ${className}`}>
      {(title || actions) && (
        <div className="mb-5 flex items-start justify-between gap-3">
          <div>
            {title && <h2 className="font-semibold">{title}</h2>}
            {text && <p className="mt-0.5 text-sm text-muted">{text}</p>}
          </div>
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

/** Label + control + hint/error. Pass a render function to receive the id. */
export function Field({
  label,
  hint,
  error,
  required,
  className = "",
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  className?: string;
  children: (p: { id: string; "aria-invalid": boolean; "aria-describedby"?: string }) => ReactNode;
}) {
  const id = useId();
  const desc = error ? `${id}-err` : hint ? `${id}-hint` : undefined;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label} {required && <span className="text-danger" aria-hidden>*</span>}
      </label>
      {children({ id, "aria-invalid": Boolean(error), "aria-describedby": desc })}
      {error ? (
        <p id={`${id}-err`} className="mt-1 text-xs text-danger">{error}</p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1 text-xs text-muted">{hint}</p>
      ) : null}
    </div>
  );
}

export function TextField({ label, value, onChange, hint, error, required, type = "text", placeholder, className, maxLength }: {
  label: string; value: string; onChange: (v: string) => void; hint?: string; error?: string; required?: boolean; type?: string; placeholder?: string; className?: string; maxLength?: number;
}) {
  return (
    <Field label={label} hint={hint} error={error} required={required} className={className}>
      {(p) => <input {...p} type={type} className={inputCls} value={value} placeholder={placeholder} maxLength={maxLength} onChange={(e) => onChange(e.target.value)} />}
    </Field>
  );
}

export function TextArea({ label, value, onChange, hint, error, required, rows = 4, className }: {
  label: string; value: string; onChange: (v: string) => void; hint?: string; error?: string; required?: boolean; rows?: number; className?: string;
}) {
  return (
    <Field label={label} hint={hint} error={error} required={required} className={className}>
      {(p) => <textarea {...p} rows={rows} className={inputCls} value={value} onChange={(e) => onChange(e.target.value)} />}
    </Field>
  );
}

export function Toggle({ checked, onChange, label, hint }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string }) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4">
      <span>
        <span className="block text-sm font-medium">{label}</span>
        {hint && <span className="block text-xs text-muted">{hint}</span>}
      </span>
      <span className="relative mt-0.5 inline-flex shrink-0">
        <input type="checkbox" className="peer sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
        <span className="h-6 w-11 rounded-full bg-soft transition peer-checked:bg-accent peer-focus-visible:ring-2 peer-focus-visible:ring-moss peer-focus-visible:ring-offset-2" />
        <span className="absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition peer-checked:translate-x-5" />
      </span>
    </label>
  );
}

export function Btn({
  children, onClick, variant = "primary", type = "button", disabled, loading, className = "", size = "md", ...rest
}: {
  children: ReactNode; onClick?: () => void; variant?: "primary" | "secondary" | "danger" | "ghost"; type?: "button" | "submit";
  disabled?: boolean; loading?: boolean; className?: string; size?: "sm" | "md"; "aria-label"?: string; title?: string;
}) {
  const v = {
    primary: "bg-accent text-white hover:bg-accent-hover",
    secondary: "bg-surface text-ink ring-1 ring-line hover:ring-ink/30",
    danger: "bg-danger/10 text-danger hover:bg-danger hover:text-white",
    ghost: "text-ink hover:bg-mist",
  }[variant];
  return (
    <button type={type} onClick={onClick} disabled={disabled || loading} {...rest}
      className={`inline-flex items-center justify-center gap-2 rounded-full font-medium transition active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 ${
        size === "sm" ? "min-h-9 px-3 text-xs" : "min-h-11 px-4 text-sm"} ${v} ${className}`}>
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
      {children}
    </button>
  );
}

export function Badge({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "dark" | "green" | "amber" | "red" }) {
  const t = {
    neutral: "bg-mist text-ink/80",
    dark: "bg-ink text-white",
    green: "bg-success/10 text-success",
    amber: "bg-warn/10 text-warn",
    red: "bg-danger/10 text-danger",
  }[tone];
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${t}`}>{children}</span>;
}

export function EmptyState({ title, text, action }: { title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-3xl border border-dashed border-ink/20 px-6 py-14 text-center">
      <p className="font-semibold">{title}</p>
      {text && <p className="mt-1 max-w-sm text-sm text-muted">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

/** Save a whole content section; shows a toast and refreshes server data. */
export function useSaveSection<T>(section: ContentSection) {
  const router = useRouter();
  const { toast } = useFeedback();
  const [saving, setSaving] = useState(false);
  const save = useCallback(
    async (value: T, message = "Saved") => {
      setSaving(true);
      try {
        const res = await fetch(`/api/admin/content/${section}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ value }),
        });
        const json = await res.json().catch(() => ({}));
        if (res.status === 401) {
          toast("Your session expired. Please sign in again.", "error");
          router.push("/admin/login");
          return null;
        }
        if (!res.ok || !json.ok) throw new Error(json.error || "Could not save.");
        toast(message);
        router.refresh();
        return json.value as T;
      } catch (e) {
        toast(e instanceof Error ? e.message : "Could not save.", "error");
        return null;
      } finally {
        setSaving(false);
      }
    },
    [section, router, toast],
  );
  return { save, saving };
}

/** Sticky save bar for long forms. */
export function SaveBar({ dirty, saving, onSave, onReset, label = "Save changes" }: { dirty: boolean; saving: boolean; onSave: () => void; onReset?: () => void; label?: string }) {
  return (
    <div className={`sticky bottom-3 z-20 mt-6 flex items-center justify-between gap-3 rounded-2xl bg-ink px-4 py-3 text-white shadow-xl transition ${dirty ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-2 opacity-0"}`}>
      <span className="text-sm text-white/80">You have unsaved changes</span>
      <div className="flex gap-2">
        {onReset && <button type="button" onClick={onReset} className="min-h-10 rounded-full px-4 text-sm text-white/80 hover:bg-white/10">Discard</button>}
        <button type="button" onClick={onSave} disabled={saving} className="inline-flex min-h-10 items-center gap-2 rounded-full bg-white px-4 text-sm font-medium text-ink disabled:opacity-60">
          {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />} {label}
        </button>
      </div>
    </div>
  );
}

export const uid = (prefix: string) => `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
