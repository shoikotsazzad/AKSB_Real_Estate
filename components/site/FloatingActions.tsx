import { Phone } from "lucide-react";
import { telHref, waHref } from "@/lib/format";

export function WhatsAppIcon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35zM12.04 21.8h-.01a9.8 9.8 0 0 1-5-1.37l-.36-.21-3.72.98 1-3.63-.24-.37a9.77 9.77 0 0 1-1.5-5.2c0-5.4 4.4-9.8 9.82-9.8a9.74 9.74 0 0 1 6.93 2.88 9.73 9.73 0 0 1 2.87 6.93c0 5.41-4.4 9.8-9.8 9.8zm8.35-18.14A11.75 11.75 0 0 0 12.04.2C5.5.2.2 5.5.2 12.03c0 2.09.55 4.12 1.58 5.92L.1 24l6.2-1.63a11.8 11.8 0 0 0 5.73 1.46h.01c6.53 0 11.84-5.3 11.84-11.83 0-3.16-1.23-6.13-3.47-8.37z" />
    </svg>
  );
}

/** WhatsApp + Call buttons, bottom right on tablet / desktop. On phones WhatsApp is in the bottom bar. */
export function FloatingActions({ phone, whatsapp }: { phone: string; whatsapp: string }) {
  const btn =
    "flex h-14 w-14 items-center justify-center shadow-lg ring-1 ring-black/5 transition duration-200 hover:-translate-y-0.5 hover:shadow-xl";
  return (
    <aside aria-label="Quick contact" className="fixed right-6 bottom-6 z-40 hidden flex-col gap-3 md:flex">
      <a href={waHref(whatsapp)} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp" className={`${btn} bg-[#1f7a4d] text-white`}>
        <WhatsAppIcon />
      </a>
      <a href={telHref(phone)} aria-label={`Call ${phone}`} className={`${btn} bg-accent text-white hover:bg-accent-hover`}>
        <Phone className="h-5 w-5" aria-hidden />
      </a>
    </aside>
  );
}
