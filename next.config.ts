import type { NextConfig } from "next";

/** Same as CANONICAL_URL in lib/seo.ts. */
const CANONICAL_URL = "https://www.aksbpropertiesltd.com";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Photos are served as right-sized WebP (a 280px card no longer downloads a 1,600px JPEG): faster pages rank better.
  // Sources: seed photos (/images), local uploads (/media) and Vercel Blob uploads. Upload URLs never change content
  // (each upload gets a new random name), so optimized copies can be cached for 31 days.
  images: {
    localPatterns: [{ pathname: "/images/**" }, { pathname: "/media/**" }],
    remotePatterns: [{ protocol: "https", hostname: "*.public.blob.vercel-storage.com", pathname: "/uploads/**" }],
    deviceSizes: [640, 828, 1080, 1600, 2048],
    imageSizes: [128, 256, 384],
    qualities: [75],
    minimumCacheTTL: 2678400,
  },
  redirects: async () => [
    // The separate enquiry page was removed; keep old links working (?project= is passed on).
    { source: "/enquire", destination: "/contact", permanent: true },
    // One address for Google: the Vercel address of the live site forwards to the real domain (no duplicate site in search).
    ...(process.env.VERCEL_ENV === "production"
      ? [{ source: "/:path*", has: [{ type: "host" as const, value: "aksb-real-estate.vercel.app" }], destination: `${CANONICAL_URL}/:path*`, permanent: true }]
      : []),
  ],
  // Baseline security headers (Vercel adds HSTS itself).
  headers: async () => [
    {
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "SAMEORIGIN" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Content-Security-Policy", value: "frame-ancestors 'self'; base-uri 'self'; object-src 'none'; form-action 'self'" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      ],
    },
    { source: "/admin/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
    { source: "/api/:path*", headers: [{ key: "Cache-Control", value: "no-store" }] },
  ],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
