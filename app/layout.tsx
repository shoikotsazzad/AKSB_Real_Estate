import type { Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { rootMetadata } from "@/lib/seo";
import { getContent } from "@/lib/repo/content";

const body = Inter({ subsets: ["latin"], variable: "--font-body" });

export const metadata = rootMetadata;
export const viewport: Viewport = { themeColor: "#f1f6f2", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const { settings } = await getContent();
  return (
    <html lang="en" data-palette={settings.palette} className={`${body.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
