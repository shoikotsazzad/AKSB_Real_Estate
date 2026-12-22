"use client";

// Enquiry form (Contact page and project pages). "Book a Site Visit" buttons call the office directly.
import { usePathname } from "next/navigation";
import { useId, useRef, useState } from "react";
import { Check, CheckCircle2, Loader2, MessageCircle } from "lucide-react";
import { emailError, normalizePhone, phoneError, validateEnquiry, type EnquiryErrors } from "@/lib/validate";
import { waHref } from "@/lib/format";
import { buttonClass } from "@/components/ui/Button";

export type ProjectOption = { id: string; name: string };

const field =
  "peer w-full border border-line bg-surface px-4 py-3 text-base text-ink outline-none transition placeholder:text-muted/70 focus:border-moss focus:ring-4 focus:ring-sage/25 aria-[invalid=true]:border-danger";

export function EnquiryForm({
  projects,
  defaultProjectId = "",
  note,
  whatsapp,
  tone = "light",
}: {
  projects: ProjectOption[];
  defaultProjectId?: string;
  note: string;
  whatsapp: string;
  tone?: "light" | "dark";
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

  // Phone and email are checked when the visitor leaves the field, then live until fixed.
  const check = { phone: phoneError, email: emailError };
  const setChecked = (k: "phone" | "email", value: string) => {
    setValues((v) => ({ ...v, [k]: value }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: check[k](value) }));
  };
  const onPhone = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = normalizePhone(e.target.value).replace(/\D/g, "");
    // Typing stops at 11 digits. A longer pasted number is kept so the error can explain it.
    if (next.length > 11 && values.phone.length === 11) return;
    setChecked("phone", next);
  };
  const leave = (k: "phone" | "email") => () => {
    if (values[k].trim()) setErrors((er) => ({ ...er, [k]: check[k](values[k]) }));
  };
  const okMark = (k: "phone" | "email") =>
    !check[k](values[k]) && <Check className="pointer-events-none absolute top-1/2 right-3.5 h-5 w-5 -translate-y-1/2 text-success" aria-hidden />;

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
  const errDark = dark ? "bg-white px-2 py-1 inline-block" : "";

  if (state === "sent") {
    const projectName = projects.find((p) => p.id === values.projectId)?.name;
    return (
      <div className={`animate-pop-in p-6 text-center ${dark ? "bg-white/5 text-white" : "bg-mist"}`} role="status">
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

      <div className="grid gap-4 sm:grid-cols-2">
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
          <div className="relative">
            <input id={`${id}-phone`} name="phone" type="tel" inputMode="numeric" autoComplete="tel" className={`${field} pr-11`} value={values.phone} onChange={onPhone} onBlur={leave("phone")}
              aria-invalid={!!errors.phone} aria-describedby={`${id}-phone-${errors.phone ? "err" : "hint"}`} required placeholder="01XXXXXXXXX" />
            {okMark("phone")}
          </div>
          {errors.phone ? (
            <p id={`${id}-phone-err`} className={`${errCls} ${errDark}`}>{errors.phone}</p>
          ) : (
            <p id={`${id}-phone-hint`} className={`mt-1.5 text-xs ${dark ? "text-white/60" : "text-muted"}`}>11 digits, starting with 013 to 019</p>
          )}
        </div>
        <div>
          <label htmlFor={`${id}-email`} className={labelCls}>
            Email <span aria-hidden>*</span>
          </label>
          <div className="relative">
            <input id={`${id}-email`} name="email" type="email" inputMode="email" autoComplete="email" className={`${field} pr-11`} value={values.email} onChange={(e) => setChecked("email", e.target.value)} onBlur={leave("email")}
              aria-invalid={!!errors.email} aria-describedby={errors.email ? `${id}-email-err` : undefined} required placeholder="name@gmail.com" />
            {okMark("email")}
          </div>
          {errors.email && <p id={`${id}-email-err`} className={`${errCls} ${errDark}`}>{errors.email}</p>}
        </div>
        <div>
          <label htmlFor={`${id}-project`} className={labelCls}>
            Interested Project
          </label>
          <select id={`${id}-project`} name="projectId" className={`${field} min-h-[50px]`} value={values.projectId} onChange={set("projectId")}>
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
        <textarea id={`${id}-message`} name="message" rows={4} className={field} value={values.message} onChange={set("message")}
          aria-invalid={!!errors.message} aria-describedby={errors.message ? `${id}-message-err` : undefined} required
          placeholder="I would like to book a site visit / know the price / see floor plans…" />
        {errors.message && <p id={`${id}-message-err`} className={`${errCls} ${errDark}`}>{errors.message}</p>}
      </div>

      {state === "error" && (
        <p role="alert" className="border border-danger/30 bg-danger/5 px-4 py-3 text-sm text-danger">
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
