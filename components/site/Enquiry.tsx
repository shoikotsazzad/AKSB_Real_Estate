"use client";

// Enquiry form + global "Book a Site Visit" modal.
// Any component can open the modal with <EnquireButton> or openEnquiry(projectId).
// On phones (below md) it opens the /enquire page instead, like an app screen.
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { CheckCircle2, Loader2, MessageCircle, X } from "lucide-react";
import { validateEnquiry, type EnquiryErrors } from "@/lib/validate";
import { waHref } from "@/lib/format";
import { buttonClass } from "@/components/ui/Button";

export type ProjectOption = { id: string; name: string; slug?: string };

const EVENT = "aksb:enquire";

export function openEnquiry(projectId?: string) {
  window.dispatchEvent(new CustomEvent(EVENT, { detail: { projectId } }));
}

export function EnquireButton({
  projectId,
  className,
  children,
}: {
  projectId?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <button type="button" className={className ?? buttonClass("primary")} onClick={() => openEnquiry(projectId)}>
      {children}
    </button>
  );
}

const field =
  "peer w-full rounded-xl border border-line bg-surface px-4 py-3 text-base text-ink outline-none transition placeholder:text-muted/70 focus:border-moss focus:ring-4 focus:ring-sage/25 aria-[invalid=true]:border-danger";

export function EnquiryForm({
  projects,
  defaultProjectId = "",
  note,
  whatsapp,
  tone = "light",
  compact = false,
  onDone,
}: {
  projects: ProjectOption[];
  defaultProjectId?: string;
  note: string;
  whatsapp: string;
  tone?: "light" | "dark";
  compact?: boolean;
  onDone?: () => void;
}) {
  const id = useId();
  const pathname = usePathname();
  const [values, setValues] = useState({ name: "", phone: "", email: "", projectId: defaultProjectId, message: "", website: "" });
  const [errors, setErrors] = useState<EnquiryErrors>({});
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [serverError, setServerError] = useState("");
  const formRef = useRef<HTMLFormElement>(null);

  const set = (k: keyof typeof values) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setValues((v) => ({ ...v, [k]: e.target.value }));
    if (errors[k as keyof EnquiryErrors]) setErrors((er) => ({ ...er, [k]: undefined }));
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const result = validateEnquiry({ ...values, source: pathname });
    if (!result.ok) {
      setErrors(result.errors);
      const first = Object.keys(result.errors)[0];
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setState("sending");
    setServerError("");
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(result.data),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.ok) {
        if (json.errors) setErrors(json.errors);
        throw new Error(json.error || "Could not send your enquiry.");
      }
      setState("sent");
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Could not send your enquiry.");
      setState("error");
    }
  }

  const dark = tone === "dark";
  const labelCls = `mb-1.5 block text-sm font-medium ${dark ? "text-white/85" : "text-ink"}`;
  const errCls = "mt-1.5 text-sm text-danger";
  const errDark = dark ? "rounded-md bg-white px-2 py-1 inline-block" : "";

  if (state === "sent") {
    const projectName = projects.find((p) => p.id === values.projectId)?.name;
    return (
      <div className={`animate-pop-in rounded-2xl p-6 text-center ${dark ? "bg-white/5 text-white" : "bg-mist"}`} role="status">
        <CheckCircle2 className="mx-auto h-12 w-12" strokeWidth={1.5} aria-hidden />
        <h3 className="mt-3 font-display text-2xl">Thank you, {values.name.split(" ")[0]}!</h3>
        <p className={`mt-2 ${dark ? "text-white/70" : "text-muted"}`}>
          We received your enquiry{projectName ? ` about ${projectName}` : ""} and will contact you soon.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <a
            href={waHref(whatsapp, `Hello AKSB Properties, I just sent an enquiry${projectName ? ` about ${projectName}` : ""}. My name is ${values.name}.`)}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClass(dark ? "light" : "primary")}
          >
            <MessageCircle className="h-4 w-4" aria-hidden /> Chat on WhatsApp
          </a>
          {onDone && (
            <button type="button" onClick={onDone} className={buttonClass(dark ? "ghost" : "secondary", "md", dark ? "text-white hover:bg-white/10" : "")}>
              Close
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <form ref={formRef} onSubmit={submit} noValidate className="space-y-4">
      {/* Honeypot: hidden from people, bots fill it. */}
      <div className="hidden" aria-hidden>
        <label>
          Website <input name="website" tabIndex={-1} autoComplete="off" value={values.website} onChange={set("website")} />
        </label>
      </div>

      <div className={compact ? "grid gap-4" : "grid gap-4 sm:grid-cols-2"}>
        <div>
          <label htmlFor={`${id}-name`} className={labelCls}>
            Full Name <span aria-hidden>*</span>
          </label>
          <input id={`${id}-name`} name="name" autoComplete="name" className={field} value={values.name} onChange={set("name")}
            aria-invalid={!!errors.name} aria-describedby={errors.name ? `${id}-name-err` : undefined} required placeholder="Your full name" />
          {errors.name && <p id={`${id}-name-err`} className={`${errCls} ${errDark}`}>{errors.name}</p>}
        </div>
        <div>
          <label htmlFor={`${id}-phone`} className={labelCls}>
            Phone <span aria-hidden>*</span>
          </label>
          <input id={`${id}-phone`} name="phone" type="tel" inputMode="tel" autoComplete="tel" className={field} value={values.phone} onChange={set("phone")}
            aria-invalid={!!errors.phone} aria-describedby={errors.phone ? `${id}-phone-err` : undefined} required placeholder="01XXX-XXXXXX" />
          {errors.phone && <p id={`${id}-phone-err`} className={`${errCls} ${errDark}`}>{errors.phone}</p>}
        </div>
        <div>
          <label htmlFor={`${id}-email`} className={labelCls}>
            Email <span aria-hidden>*</span>
          </label>
          <input id={`${id}-email`} name="email" type="email" inputMode="email" autoComplete="email" className={field} value={values.email} onChange={set("email")}
            aria-invalid={!!errors.email} aria-describedby={errors.email ? `${id}-email-err` : undefined} required placeholder="you@example.com" />
          {errors.email && <p id={`${id}-email-err`} className={`${errCls} ${errDark}`}>{errors.email}</p>}
        </div>
        <div>
          <label htmlFor={`${id}-project`} className={labelCls}>
            Interested Project
          </label>
          <select id={`${id}-project`} name="projectId" className={field} value={values.projectId} onChange={set("projectId")}>
            <option value="">General enquiry / not sure yet</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <label htmlFor={`${id}-message`} className={labelCls}>
          Message <span aria-hidden>*</span>
        </label>
        <textarea id={`${id}-message`} name="message" rows={compact ? 3 : 4} className={field} value={values.message} onChange={set("message")}
          aria-invalid={!!errors.message} aria-describedby={errors.message ? `${id}-message-err` : undefined} required
          placeholder="I would like to book a site visit / know the price / see floor plans…" />
        {errors.message && <p id={`${id}-message-err`} className={`${errCls} ${errDark}`}>{errors.message}</p>}
      </div>

      {state === "error" && (
        <p role="alert" className="rounded-xl border border-danger/30 bg-danger/5 px-4 py-3 text-sm text-danger">
          {serverError} You can also call or WhatsApp us.
        </p>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className={`text-sm ${dark ? "text-white/60" : "text-muted"}`}>{note}</p>
        <button type="submit" disabled={state === "sending"} className={buttonClass(dark ? "light" : "primary", "lg", "w-full shrink-0 sm:w-auto")}>
          {state === "sending" ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Sending…
            </>
          ) : (
            "Send Enquiry"
          )}
        </button>
      </div>
    </form>
  );
}

/** Mounted once in the site layout. */
export function EnquiryModal({ projects, note, whatsapp }: { projects: ProjectOption[]; note: string; whatsapp: string }) {
  const [open, setOpen] = useState(false);
  const [projectId, setProjectId] = useState("");
  const [key, setKey] = useState(0);
  const dialogRef = useRef<HTMLDivElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const router = useRouter();

  const close = useCallback(() => {
    setOpen(false);
    lastFocus.current?.focus?.();
  }, []);

  useEffect(() => {
    const onOpen = (e: Event) => {
      const id = (e as CustomEvent<{ projectId?: string }>).detail?.projectId ?? "";
      if (window.matchMedia("(max-width: 767px)").matches) {
        const slug = projects.find((p) => p.id === id)?.slug;
        router.push(slug ? `/enquire?project=${slug}` : "/enquire");
        return;
      }
      lastFocus.current = document.activeElement as HTMLElement;
      setProjectId(id);
      setKey((k) => k + 1);
      setOpen(true);
    };
    window.addEventListener(EVENT, onOpen);
    return () => window.removeEventListener(EVENT, onOpen);
  }, [projects, router]);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const t = setTimeout(() => dialogRef.current?.querySelector<HTMLElement>("input,select,textarea")?.focus(), 50);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "Tab" && dialogRef.current) {
        const els = dialogRef.current.querySelectorAll<HTMLElement>("button,input,select,textarea,a[href]");
        const list = Array.from(els).filter((el) => !el.closest(".hidden"));
        const first = list[0];
        const last = list[list.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center sm:p-6" role="presentation">
      <div className="absolute inset-0 animate-fade-in bg-ink/50 backdrop-blur-sm" onClick={close} aria-hidden />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="enquiry-title"
        className="relative max-h-[92dvh] w-full max-w-2xl animate-slide-up overflow-y-auto rounded-t-3xl bg-bg p-5 shadow-2xl sm:rounded-3xl sm:p-8"
      >
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-soft sm:hidden" aria-hidden />
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2 id="enquiry-title" className="font-display text-2xl sm:text-3xl">Book a Site Visit</h2>
            <p className="mt-1 text-sm text-muted">Tell us a little about what you are looking for. We will call you back.</p>
          </div>
          <button type="button" onClick={close} className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface transition hover:bg-mist" aria-label="Close">
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>
        <EnquiryForm key={key} projects={projects} defaultProjectId={projectId} note={note} whatsapp={whatsapp} onDone={close} />
      </div>
    </div>
  );
}
