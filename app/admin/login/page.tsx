import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { LoginForm } from "./LoginForm";

export const metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  const sp = await searchParams;
  const next = typeof sp.next === "string" && sp.next.startsWith("/admin") ? sp.next : "/admin";
  if (await isAdmin()) redirect(next);
  return (
    <main className="flex min-h-dvh items-center justify-center bg-mist p-4">
      <div className="w-full max-w-sm animate-pop-in rounded-3xl bg-bg p-6 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.3)] sm:p-8">
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-moss to-pine text-white">
          <svg width="22" height="22" viewBox="0 0 18 18" aria-hidden><g fill="currentColor"><rect x="2" y="7" width="3.5" height="9" rx=".8" /><rect x="7.25" y="2" width="3.5" height="14" rx=".8" /><rect x="12.5" y="5" width="3.5" height="11" rx=".8" /></g></svg>
        </span>
        <h1 className="mt-5 text-2xl font-semibold tracking-tight">Admin sign in</h1>
        <p className="mt-1 text-sm text-muted">Manage projects, enquiries and website content.</p>
        <LoginForm next={next} />
      </div>
    </main>
  );
}
