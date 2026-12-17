import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Photos are compressed in the browser before upload, and may live on local disk
  // (served by /media/*) or Vercel Blob, so the built-in optimizer is not needed.
  images: { unoptimized: true },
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
