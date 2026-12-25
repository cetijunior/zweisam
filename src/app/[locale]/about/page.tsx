import { ClosingCta } from "@/components/home/ClosingCta";
import { FOUNDER_PHOTOS, mediaByUrl } from "@/lib/data/selectors";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { AboutContent } from "@/components/about/AboutContent";
import {
  getAboutBody,
  getAboutHeadline,
  getFounderProjects,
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
  const t = await getTranslations({ locale: loc, namespace: "about" });
  return pageMetadata({
    locale: loc,
    path: "/about",
    title: `${t("metaTitle")} | ${data.settings.studioName}`,
    description: `${getAboutHeadline(data.settings, loc)} ${getAboutBody(data.settings, loc)}`,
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

  return (
    <>
    <AboutContent
      headline={getAboutHeadline(data.settings, loc)}
      body={getAboutBody(data.settings, loc)}
      left={left}
      right={right}
      strip={strip}
      stripTitle={t("strip")}
      shoots={getFounderProjects(data).map((p) => ({
        href: `/work/${projectSlug(p)}`,
        label: projectTitle(p, loc),
      }))}
    />
    <ClosingCta />
    </>
  );
}
