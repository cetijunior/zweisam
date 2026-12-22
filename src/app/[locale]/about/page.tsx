import { FOUNDER_PHOTOS, mediaByUrl } from "@/lib/data/selectors";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { AboutContent } from "@/components/about/AboutContent";
import {
  getAboutBody,
  getAboutHeadline,
  getFounderProjects,
  getPhotographersLine,
  mediaAlt,
  projectSlug,
  projectTitle,
} from "@/lib/data/selectors";
import type { AppLocale } from "@/i18n/routing";
import type { MediaItem } from "@/lib/data/types";
import { pageMetadata } from "@/lib/site";
import { readSiteData } from "@/lib/data/store";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const data = await readSiteData();
  const loc = locale as AppLocale;
  return pageMetadata({
    locale: loc,
    path: "/about",
    title: `${loc === "de" ? "Über uns" : "About"} — ${data.settings.studioName}`,
    description: getAboutHeadline(data.settings, loc),
    settings: data.settings,
  });
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("about");
  const data = await readSiteData();
  const loc = locale as "de" | "en";
  const photo = (m: MediaItem) => ({
    src: m.url,
    alt: mediaAlt(m, loc),
    ratio: m.width / m.height,
  });
  const [left, right] = FOUNDER_PHOTOS.lenses.map(({ url, focus }, i) => ({
    ...photo(mediaByUrl(data, url) ?? data.media[i]),
    focus,
  }));
  const strip = FOUNDER_PHOTOS.strip.flatMap((url) => {
    const m = mediaByUrl(data, url);
    return m ? [photo(m)] : [];
  });

  const values = [
    { label: t("values.v1.label"), text: t("values.v1.text") },
    { label: t("values.v2.label"), text: t("values.v2.text") },
    { label: t("values.v3.label"), text: t("values.v3.text") },
  ];

  return (
    <AboutContent
      headline={getAboutHeadline(data.settings, loc)}
      photographers={getPhotographersLine(data.settings, loc)}
      body={getAboutBody(data.settings, loc)}
      left={left}
      right={right}
      strip={strip}
      stripTitle={t("strip")}
      shoots={getFounderProjects(data).map((p) => ({
        href: `/work/${projectSlug(p)}`,
        label: projectTitle(p, loc),
      }))}
      values={values}
      cta={t("cta")}
    />
  );
}
