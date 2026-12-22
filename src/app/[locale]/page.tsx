import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CategoryDoors } from "@/components/home/CategoryDoors";
import { ClosingCta } from "@/components/home/ClosingCta";
import { FirstFrames } from "@/components/home/FirstFrames";
import { FounderPair } from "@/components/home/FounderPair";
import { CardHero } from "@/components/home/CardHero";
import {
  categoryDoors,
  FOUNDER_PHOTOS,
  getAboutHeadline,
  getHeroImage,
  mediaAlt,
  mediaByUrl,
  splitServices,
} from "@/lib/data/selectors";
import { serviceName } from "@/lib/services";
import type { AppLocale } from "@/i18n/routing";
import { pageMetadata } from "@/lib/site";
import { StudioJsonLd } from "@/components/seo/StudioJsonLd";
import { readSiteData } from "@/lib/data/store";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const data = await readSiteData();
  const { settings } = data;
  const loc = locale as AppLocale;
  return pageMetadata({
    locale: loc,
    path: "",
    title:
      loc === "de"
        ? `${settings.studioName} – Fotograf in Berlin für Paare, Gender Reveals & Feiern`
        : `${settings.studioName} – Photographer in Berlin for couples, gender reveals & celebrations`,
    description:
      loc === "de"
        ? `${settings.studioName}: Fotografen-Paar in Berlin. Porträts, Paarshootings, Gender Reveals, Familien- und Babyfotos, Geburtstage und Feiern – über 20 Anlässe, drinnen und draußen. Natürlich, nah, ohne steifes Posieren.`
        : `${settings.studioName}: a photographer couple in Berlin. Portraits, couple shoots, gender reveals, family and baby photos, birthdays and celebrations – 20+ occasions, indoors and out. Natural, close, never stiff.`,
    settings,
  });
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("home");
  const data = await readSiteData();
  const loc = locale as "de" | "en";
  const photos = (list: readonly { url: string; focus: string }[]) =>
    list.flatMap(({ url, focus }) => {
      const m = mediaByUrl(data, url);
      return m ? [{ ...m, focus }] : [];
    });

  return (
    <>
      <StudioJsonLd settings={data.settings} locale={loc} image={getHeroImage(data).url} />
      <CardHero
        left={photos(FOUNDER_PHOTOS.left)}
        right={photos(FOUNDER_PHOTOS.right)}
        finale={photos([FOUNDER_PHOTOS.finale])[0]}
      />
      <CategoryDoors doors={categoryDoors(data, loc)} title={t("doorsTitle")} photos={t("photos")} />
      <FirstFrames
        title={t("firstTitle")}
        body={t("firstBody")}
        cta={t("firstCta")}
        items={splitServices(data).open.map((s) => ({ href: `/services/${s.slug}`, name: serviceName(s, loc) }))}
      />
      <FounderPair
        headline={getAboutHeadline(data.settings, loc)}
        cta={t("aboutCta")}
        photos={photos(FOUNDER_PHOTOS.pair).map((m) => ({ src: m.url, alt: mediaAlt(m, loc), focus: m.focus }))}
      />
      <ClosingCta />
    </>
  );
}
