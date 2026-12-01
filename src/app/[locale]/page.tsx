import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { AboutTeaser } from "@/components/about/AboutContent";
import { InquireTeaser } from "@/components/contact/ContactForm";
import { Hero, MomentsRail } from "@/components/home/HomeSections";
import { Faq, Services } from "@/components/home/InfoSections";
import { FAQ_KEYS } from "@/lib/faq";
import { BusinessCard } from "@/components/features/BusinessCard";
import { CraftSection } from "@/components/features/CraftSection";
import { ProcessShowcase } from "@/components/features/ProcessShowcase";
import { ShootFinder } from "@/components/features/ShootFinder";
import { WorkFragments } from "@/components/home/WorkFragments";
import {
  getAboutBody,
  getAboutHeadline,
  FOUNDER_PHOTOS,
  getHeroImage,
  mediaByUrl,
  getPhotographersLine,
  getPublishedProjects,
  mediaAlt,
  serviceCovers,
} from "@/lib/data/selectors";
import type { AppLocale } from "@/i18n/routing";
import { pageMetadata } from "@/lib/site";
import { FaqJsonLd, StudioJsonLd } from "@/components/seo/StudioJsonLd";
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
  const tAbout = await getTranslations("about");
  const tHome = await getTranslations("home");
  const tFaq = await getTranslations("faq");
  const faq = FAQ_KEYS.map((k) => ({
    q: tFaq(`items.${k}.q`),
    a: tFaq(`items.${k}.a`),
  }));
  const data = await readSiteData();
  const loc = locale as "de" | "en";
  const hero = getHeroImage(data);
  const projects = getPublishedProjects(data);
  const heroCollage = FOUNDER_PHOTOS.heroCollage.flatMap(({ url, focus }) => {
    const m = mediaByUrl(data, url);
    return m ? [{ ...m, focus }] : [];
  });
  const aboutImage =
    mediaByUrl(data, FOUNDER_PHOTOS.about) ?? data.media[0];
  const inquireImage =
    mediaByUrl(data, FOUNDER_PHOTOS.inquire) ?? hero;
  const processImages = FOUNDER_PHOTOS.process
    .map((url) => mediaByUrl(data, url)?.url)
    .filter((u): u is string => Boolean(u));
  const serviceImages = Object.fromEntries(
    Object.entries(serviceCovers(data))
      .filter(([, m]) => m)
      .map(([slug, m]) => [slug, { src: m!.url, alt: mediaAlt(m!, loc) }]),
  );
  const craftImage =
    mediaByUrl(data, FOUNDER_PHOTOS.craft) ?? hero;

  return (
    <>
      <StudioJsonLd settings={data.settings} locale={loc} image={hero.url} />
      <FaqJsonLd items={faq} />
      <Hero cover={hero} collage={heroCollage} />
      <WorkFragments data={data} />
      <Services images={serviceImages} />
      <ShootFinder />
      <AboutTeaser
        title={tAbout("title")}
        headline={getAboutHeadline(data.settings, loc)}
        photographers={getPhotographersLine(data.settings, loc)}
        body={getAboutBody(data.settings, loc)}
        location={data.settings.location}
        imageUrl={aboutImage.url}
        imageAlt={loc === "de" ? aboutImage.altDe : aboutImage.altEn}
        cta={tHome("aboutCta")}
      />
      <ProcessShowcase images={processImages} />
      <CraftSection
        imageUrl={craftImage.url}
        imageAlt={loc === "de" ? craftImage.altDe : craftImage.altEn}
      />
      <MomentsRail data={data} projects={projects} />
      <Faq />
      <BusinessCard />
      <InquireTeaser
        imageUrl={inquireImage.url}
        imageAlt={loc === "de" ? inquireImage.altDe : inquireImage.altEn}
      />
    </>
  );
}
