import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] flex-1 items-center justify-center px-4 py-24">
      <div className="text-center">
        <p className="bg-gradient-to-br from-moss to-sage bg-clip-text font-display text-7xl text-transparent">404</p>
        <h1 className="mt-2 font-display text-3xl md:text-5xl">Page not found</h1>
        <p className="mt-4 text-muted">The page you are looking for doesn&apos;t exist or has moved.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="inline-flex min-h-11 items-center rounded-full bg-accent px-5 text-sm font-medium text-white transition hover:bg-accent-hover">Go home</Link>
          <Link href="/projects" className="inline-flex min-h-11 items-center rounded-full border border-soft bg-surface px-5 text-sm font-medium transition hover:border-moss hover:text-moss">View projects</Link>
        </div>
      </div>
    </main>
  );
}
