// Validation shared by browser forms and API routes. Dependency-free, client-safe.

/** Bangladesh mobile: 01XXXXXXXXX, optionally with +880 / 880 prefix. */
export const BD_PHONE = /^(?:\+?880|0)1[3-9]\d{8}$/;
export const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const normalizePhone = (v: string) => v.replace(/[\s()-]/g, "");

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
  if (!data.phone) errors.phone = "Please enter your phone number.";
  else if (!BD_PHONE.test(data.phone)) errors.phone = "Enter a valid Bangladeshi mobile number, e.g. 01712-345678.";
  if (!data.email) errors.email = "Please enter your email address.";
  else if (!EMAIL.test(data.email)) errors.email = "Enter a valid email address.";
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
