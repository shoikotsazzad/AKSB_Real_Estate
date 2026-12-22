// Validation shared by browser forms and API routes. Dependency-free, client-safe.

/** Bangladesh mobile: 11 digits, 013 to 019. Run normalizePhone first. */
export const BD_PHONE = /^01[3-9]\d{8}$/;
/** name@domain.tld: one @, no spaces, no stray or double dots, letters-only ending. */
export const EMAIL = /^[A-Za-z0-9_%+'-]+(?:\.[A-Za-z0-9_%+'-]+)*@(?:[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?\.)+[A-Za-z]{2,}$/;

/** To plain local digits: "+880 1712-345678", "8801712345678" and Bangla digits all become "01712345678". */
export const normalizePhone = (v: string) => {
  const d = v.replace(/[০-৯]/g, (c) => String(c.charCodeAt(0) - 0x09e6)).replace(/[\s().+-]/g, "");
  return d.replace(/^(?:00)?880/, "0").replace(/^00(?=1)/, "0").replace(/^1/, "01");
};

/** Message for a phone number, or undefined when it is a valid Bangladeshi mobile. */
export function phoneError(v: string): string | undefined {
  const d = normalizePhone(v);
  if (!d) return "Please enter your phone number.";
  if (/\D/.test(d)) return "Use numbers only, e.g. 01712345678.";
  if (!d.startsWith("01")) return "A mobile number starts with 01, e.g. 01712345678.";
  if (d.length > 2 && !/^01[3-9]/.test(d)) return "Start with 013, 014, 015, 016, 017, 018 or 019.";
  if (d.length !== 11) return `A mobile number has 11 digits. You entered ${d.length}.`;
  return undefined;
}

/** Message for an email address, or undefined when it is valid. */
export function emailError(v: string): string | undefined {
  const e = v.trim();
  if (!e) return "Please enter your email address.";
  if (/\s/.test(e)) return "An email address has no spaces.";
  const at = e.split("@").length - 1;
  if (at === 0) return "Your email must include @, e.g. name@gmail.com.";
  if (at > 1) return "Use only one @ in the email address.";
  const [name, domain] = e.split("@");
  if (!name) return "Add your name before the @, e.g. name@gmail.com.";
  if (!domain || !domain.includes(".")) return "Add the full ending after @, e.g. gmail.com.";
  return EMAIL.test(e) ? undefined : "Enter a valid email address, e.g. name@gmail.com.";
}

export type EnquiryInput = {
  name: string;
  phone: string;
  email: string;
  projectId: string;
  message: string;
  source: string;
  website: string; // honeypot, must stay empty
};
export type EnquiryErrors = Partial<Record<keyof EnquiryInput, string>>;

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export function validateEnquiry(body: unknown): { ok: true; data: EnquiryInput } | { ok: false; errors: EnquiryErrors } {
  const b = (body ?? {}) as Record<string, unknown>;
  const data: EnquiryInput = {
    name: str(b.name, 100),
    phone: normalizePhone(str(b.phone, 25)),
    email: str(b.email, 120),
    projectId: str(b.projectId, 80),
    message: str(b.message, 2000),
    source: str(b.source, 200),
    website: str(b.website, 200),
  };
  const errors: EnquiryErrors = {};
  if (data.name.length < 2) errors.name = "Please enter your full name.";
  const phone = phoneError(data.phone);
  if (phone) errors.phone = phone;
  const email = emailError(data.email);
  if (email) errors.email = email;
  if (data.message.length < 5) errors.message = "Please write a short message (at least 5 characters).";
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, data };
}

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");

export const isLat = (n: number) => Number.isFinite(n) && n >= -90 && n <= 90;
export const isLng = (n: number) => Number.isFinite(n) && n >= -180 && n <= 180;
