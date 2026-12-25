import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CategoryDoors } from "@/components/home/CategoryDoors";
import { ClosingCta } from "@/components/home/ClosingCta";
import { FirstFrames } from "@/components/home/FirstFrames";
import { FounderPair } from "@/components/home/FounderPair";
import { HowItWorks } from "@/components/home/HowItWorks";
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

/** Four big occasions; the others wait on the services page. */
const HOME_FRAMES = ["heiratsantrag-fotograf-berlin", "standesamt-fotograf-berlin", "geburtstag-fotograf-berlin", "babyparty-fotograf-berlin"];

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const data = await readSiteData();
  const { settings } = data;
  const loc = locale as AppLocale;
  const t = await getTranslations({ locale: loc, namespace: "home" });
  return pageMetadata({
    locale: loc,
    path: "",
    title: `${settings.studioName} – ${t("metaTitle")}`,
    description: t("metaDescription"),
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
      <StudioJsonLd settings={data.settings} locale={loc} description={t("metaDescription")} image={getHeroImage(data).url} />
      <CardHero
        headline={`${data.settings.studioName} – ${t("metaTitle")}`}
        left={photos(FOUNDER_PHOTOS.left)}
        right={photos(FOUNDER_PHOTOS.right)}
        finale={photos([FOUNDER_PHOTOS.finale])[0]}
      />
      <CategoryDoors doors={categoryDoors(data, loc)} title={t("doorsTitle")} photos={t("photos")} />
      <FirstFrames
        title={t("firstTitle")}
        body={t("firstBody")}
        cta={t("firstCta")}
        more={t("allOccasions")}
        items={HOME_FRAMES.flatMap((slug) => splitServices(data).open.filter((s) => s.slug === slug)).map((s) => ({ href: `/services/${s.slug}`, name: serviceName(s, loc) }))}
      />
      <FounderPair
        headline={getAboutHeadline(data.settings, loc)}
        cta={t("aboutCta")}
        photos={photos(FOUNDER_PHOTOS.pair).map((m) => ({ src: m.url, alt: mediaAlt(m, loc), focus: m.focus }))}
      />
      <HowItWorks />
      <ClosingCta />
    </>
  );
}
