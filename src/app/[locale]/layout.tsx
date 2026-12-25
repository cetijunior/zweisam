import type { Metadata } from "next";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Analytics } from "@/components/consent/Analytics";
import { BrandProvider } from "@/components/brand/BrandProvider";
import {
  FloatingActions,
  SiteFooter,
  SiteHeader,
} from "@/components/layout/SiteChrome";
import { baseMetadata, baseViewport, Document } from "@/components/layout/Document";
import { routing } from "@/i18n/routing";
import { readSiteData } from "@/lib/data/store";
import { serviceLinks } from "@/lib/services";

export const viewport = baseViewport;

/** Occasions with photos to show, linked from every page footer. */
const FOOTER_SERVICES = [
  "paarshooting-berlin",
  "gender-reveal-fotograf-berlin",
  "familienshooting-berlin",
  "babybauch-shooting-berlin",
  "outdoor-fotoshooting-berlin",
];

/** Pages set their own title and description; these stand in where one has none, such as the 404 page. */
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return baseMetadata;
  const t = await getTranslations({ locale, namespace: "home" });
  const { settings } = await readSiteData();
  return {
    ...baseMetadata,
    title: `${settings.studioName} – ${t("metaTitle")}`,
    description: t("metaDescription"),
    applicationName: settings.studioName,
  };
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const [messages, data] = await Promise.all([getMessages(), readSiteData()]);

  return (
    <Document lang={locale}>
    <NextIntlClientProvider messages={messages}>
      <BrandProvider settings={data.settings}>
        <SiteHeader />
        <main id="main" tabIndex={-1} className="min-h-screen outline-none">
          {children}
        </main>
        <SiteFooter services={serviceLinks(locale, FOOTER_SERVICES)} />
        <FloatingActions />
        <Analytics />
      </BrandProvider>
    </NextIntlClientProvider>
    </Document>
  );
}
