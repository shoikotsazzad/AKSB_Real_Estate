import type { MetadataRoute } from "next";
import { SITE_NAME } from "@/lib/seo";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_NAME,
    short_name: "AKSB",
    description: "Real estate developer in Dhaka, Bangladesh: ongoing, upcoming and completed apartment projects.",
    start_url: "/",
    display: "standalone",
    background_color: "#f1f6f2",
    theme_color: "#f1f6f2",
    icons: [
      { src: "/icon.png", sizes: "512x512", type: "image/png" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
