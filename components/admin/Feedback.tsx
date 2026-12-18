"use client";

// Toasts + confirmation dialog for the dashboard. Wrap the admin shell in <FeedbackProvider>.
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from "lucide-react";

type ToastKind = "success" | "error" | "info";
type Toast = { id: number; kind: ToastKind; text: string };
type ConfirmOpts = { title: string; text?: string; confirm?: string; danger?: boolean };

const Ctx = createContext<{
  toast: (text: string, kind?: ToastKind) => void;
  confirm: (o: ConfirmOpts) => Promise<boolean>;
} | null>(null);

export function useFeedback() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useFeedback must be used inside FeedbackProvider");
  return c;
}

export function FeedbackProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [dialog, setDialog] = useState<(ConfirmOpts & { resolve: (v: boolean) => void }) | null>(null);
  const seq = useRef(0);
  const confirmBtn = useRef<HTMLButtonElement>(null);

  const toast = useCallback((text: string, kind: ToastKind = "success") => {
    const id = ++seq.current;
    setToasts((t) => [...t.slice(-3), { id, kind, text }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), kind === "error" ? 6000 : 3500);
  }, []);

  const confirm = useCallback((o: ConfirmOpts) => new Promise<boolean>((resolve) => setDialog({ ...o, resolve })), []);

  const close = (v: boolean) => {
    dialog?.resolve(v);
    setDialog(null);
  };

  useEffect(() => {
    if (!dialog) return;
    confirmBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        dialog.resolve(false);
        setDialog(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [dialog]);

  const icons = { success: CheckCircle2, error: XCircle, info: Info };

  return (
    <Ctx.Provider value={{ toast, confirm }}>
      {children}

      <div className="pointer-events-none fixed inset-x-3 bottom-3 z-[100] flex flex-col items-center gap-2 sm:inset-x-auto sm:right-5 sm:bottom-5 sm:items-end" aria-live="polite">
        {toasts.map((t) => {
          const Icon = icons[t.kind];
          return (
            <div key={t.id} role={t.kind === "error" ? "alert" : "status"}
              className={`pointer-events-auto flex w-full max-w-sm animate-slide-up items-start gap-3 rounded-2xl px-4 py-3 text-sm shadow-xl ring-1 ${
                t.kind === "error" ? "bg-white text-danger ring-danger/20" : "bg-ink text-white ring-black/10"
              }`}>
              <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              <span className="flex-1">{t.text}</span>
              <button type="button" onClick={() => setToasts((x) => x.filter((y) => y.id !== t.id))} aria-label="Dismiss" className="-m-1 rounded p-1 opacity-70 hover:opacity-100">
                <X className="h-4 w-4" aria-hidden />
              </button>
            </div>
          );
        })}
      </div>

      {dialog && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          <div className="absolute inset-0 animate-fade-in bg-ink/40 backdrop-blur-sm" onClick={() => close(false)} aria-hidden />
          <div role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" aria-describedby="confirm-text"
            className="relative w-full max-w-sm animate-pop-in rounded-3xl bg-surface p-6 shadow-2xl">
            <span className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl ${dialog.danger ? "bg-danger/10 text-danger" : "bg-mist"}`}>
              <AlertTriangle className="h-5 w-5" aria-hidden />
            </span>
            <h2 id="confirm-title" className="mt-4 text-lg font-semibold">{dialog.title}</h2>
            {dialog.text && <p id="confirm-text" className="mt-1 text-sm text-muted">{dialog.text}</p>}
            <div className="mt-6 grid grid-cols-2 gap-2">
              <button type="button" onClick={() => close(false)} className="min-h-11 rounded-full border border-line text-sm font-medium hover:bg-mist">Cancel</button>
              <button ref={confirmBtn} type="button" onClick={() => close(true)}
                className={`min-h-11 rounded-full text-sm font-medium text-white ${dialog.danger ? "bg-danger hover:brightness-110" : "bg-accent hover:bg-accent-hover"}`}>
                {dialog.confirm ?? "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}
    </Ctx.Provider>
  );
}
