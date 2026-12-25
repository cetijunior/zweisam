import type { Metadata } from "next";
import { routing, type AppLocale } from "@/i18n/routing";
import type { MediaItem, SiteSettings } from "@/lib/data/types";
import SHARE_PICTURES from "@/lib/share-pictures.json";

export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000")
).replace(/\/$/, "");

/**
 * Branded 1200×630 link-preview image: the studio name on sand between the founders' portraits.
 * /brand/ is served with an immutable one-year cache, so a new image needs a new filename.
 */
export const DEFAULT_OG_IMAGE = {
  url: "/brand/og-card.jpg",
  width: 1200,
  height: 630,
  alt: "Klick Berlin — the two photographers behind the studio, portraits in Berlin",
};

/**
 * The link-preview picture for a page led by this photo: its 1200×630 cut if there is one
 * (scripts/share-pictures.mjs), else the photo. Messengers skip pictures of several megabytes.
 */
export function shareImage(photo: MediaItem, alt: string) {
  const name = photo.url.match(/^\/work\/(.+)\.jpg$/)?.[1];
  return name && name in SHARE_PICTURES
    ? { url: `/share/${name.replace("/", "-")}.jpg`, alt, width: 1200, height: 630 }
    : { url: photo.url, alt, width: photo.width, height: photo.height };
}

/** Adds the first ending that still fits: search engines cut descriptions at about 160 characters. */
export function fitDescription(text: string, endings: string[]) {
  const end = endings.find((e) => text.length + e.length < 160);
  return end ? `${text} ${end}` : text;
}

export const PUBLIC_PATHS = [
  "",
  "/work",
  "/about",
  "/contact",
  "/services",
  "/impressum",
  "/datenschutz",
] as const;

export type PublicPath =
  | (typeof PUBLIC_PATHS)[number]
  | `/work/${string}`
  | `/services/${string}`
  | `/guides/${string}`;

/** Canonical + hreflang alternates + OpenGraph for one localized public page. */
export function pageMetadata({
  locale,
  path,
  title,
  description,
  settings,
  image,
  noindex,
  keywords,
}: {
  locale: AppLocale;
  path: PublicPath;
  title: string;
  description: string;
  settings: SiteSettings;
  image?: { url: string; alt: string; width: number; height: number };
  noindex?: boolean;
  keywords?: string[];
}): Metadata {
  const languages = Object.fromEntries(
    routing.locales.map((l) => [l, `/${l}${path}`]),
  );
  return {
    title,
    description,
    keywords,
    alternates: {
      canonical: `/${locale}${path}`,
      languages: { ...languages, "x-default": `/${routing.defaultLocale}${path}` },
    },
    openGraph: {
      type: "website",
      siteName: settings.studioName,
      title,
      description,
      url: `/${locale}${path}`,
      locale: locale === "de" ? "de_DE" : "en_GB",
      images: [image ?? DEFAULT_OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image ? image.url : DEFAULT_OG_IMAGE.url],
    },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  };
}
