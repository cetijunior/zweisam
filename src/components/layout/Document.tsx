import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { siteUrl } from "@/lib/site";
import "@/app/globals.css";

// One pairing across the site: Cormorant Garamond for headings and
// accents (editorial, photographic), Inter for body copy and UI labels.
const heading = Cormorant_Garamond({
  variable: "--font-heading",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600"],
});

const body = Inter({
  variable: "--font-body",
  subsets: ["latin", "latin-ext"],
});

export const baseMetadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Klick Berlin — Celebration Photography",
    template: "%s",
  },
  description:
    "Celebration photography in Berlin — couples, gender reveals, birthdays, kids parties, gatherings.",
  applicationName: "Klick Berlin",
  formatDetection: { telephone: false },
};

export const baseViewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#efeae4" },
    { media: "(prefers-color-scheme: dark)", color: "#161613" },
  ],
  viewportFit: "cover",
};

/**
 * <html> and <body> for both root layouts (public site and dashboard). There is
 * no shared app/layout.tsx: it could only learn the language from the request,
 * which would stop every page from being prebuilt.
 */
export function Document({ lang, children }: { lang: string; children: React.ReactNode }) {
  return (
    <html lang={lang} suppressHydrationWarning>
      <body className={`${heading.variable} ${body.variable} antialiased`}>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
