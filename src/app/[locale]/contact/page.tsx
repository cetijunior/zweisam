import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { AppLocale } from "@/i18n/routing";
import { pageMetadata } from "@/lib/site";
import { ContactForm } from "@/components/contact/ContactForm";
import { Faq } from "@/components/contact/Faq";
import { BusinessCard } from "@/components/features/BusinessCard";
import { serviceLinks } from "@/lib/services";
import { readSiteData } from "@/lib/data/store";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const data = await readSiteData();
  const loc = locale as AppLocale;
  const t = await getTranslations({ locale: loc, namespace: "contact" });
  return pageMetadata({
    locale: loc,
    path: "/contact",
    title: `${t("metaTitle")} | ${data.settings.studioName}`,
    description: t("intro"),
    settings: data.settings,
  });
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <>
      <ContactForm services={serviceLinks(locale as AppLocale)} />
      <Faq />
      <BusinessCard />
    </>
  );
}
