import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Fold } from "@/components/contact/Faq";
import { ClosingCta } from "@/components/home/ClosingCta";
import { FirstFrames } from "@/components/home/FirstFrames";
import { KineticWords } from "@/components/motion/primitives";
import { ServiceTile } from "@/components/services/ServiceTile";
import { JsonLd, breadcrumbJsonLd } from "@/components/seo/StudioJsonLd";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { mediaAlt, serviceCover, splitServices } from "@/lib/data/selectors";
import { readSiteData } from "@/lib/data/store";
import { GUIDES } from "@/lib/guides";
import { BERLIN_AREAS, SERVICES, serviceName } from "@/lib/services";
import { pageMetadata, siteUrl } from "@/lib/site";

type Params = Promise<{ locale: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params;
  const loc = locale as AppLocale;
  const t = await getTranslations({ locale: loc, namespace: "services" });
  const { settings } = await readSiteData();
  return pageMetadata({
    locale: loc,
    path: "/services",
    title: `${loc === "de" ? "Leistungen – Fotograf für Feiern in Berlin" : "Services – celebration photographer in Berlin"} | ${settings.studioName}`,
    description: t("metaIndex"),
    settings,
    keywords: loc === "en" ? undefined : SERVICES.flatMap((s) => s.keywordsDe.slice(0, 1)),
  });
}

export default async function ServicesPage({ params }: { params: Params }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const loc = locale as AppLocale;
  const t = await getTranslations("services");
  const data = await readSiteData();
  const { shown, open } = splitServices(data);
  const tHome = await getTranslations("home");

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: t("home"), url: `${siteUrl}/${loc}` },
          { name: t("eyebrow"), url: `${siteUrl}/${loc}/services` },
        ])}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          itemListElement: SERVICES.map((s, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: loc === "de" ? s.titleDe : s.titleEn,
            url: `${siteUrl}/${loc}/services/${s.slug}`,
          })),
        }}
      />
      <div className="px-5 pb-5 pt-20 md:px-8 md:pb-7 md:pt-24">
        <KineticWords text={t("title")} className="display text-[clamp(2.9rem,7vw,7.5rem)]" />
      </div>
      <div className="grid gap-1 md:grid-cols-3">
        {shown.map((s, i) => {
          const cover = serviceCover(data, s)!;
          return (
            <ServiceTile key={s.slug} href={`/services/${s.slug}`} name={serviceName(s, loc)} src={cover.url} alt={mediaAlt(cover, loc)} delay={(i % 3) * 0.1} first={i === 0} now={i < 3} />
          );
        })}
      </div>
      <FirstFrames
        title={tHome("firstTitle")}
        body={tHome("firstBody")}
        cta={tHome("firstCta")}
        items={open.map((s) => ({ href: `/services/${s.slug}`, name: serviceName(s, loc) }))}
      />
      <section className="px-5 py-8 md:px-8 md:py-12">
        <Fold title={t("areasTitle")}>
          <p>{t("areasBody")}</p>
          <p className="mt-3">{BERLIN_AREAS.join(", ")}</p>
        </Fold>
        <Fold title={t("guides")}>
          <ul className="space-y-3">
            {GUIDES.map((g) => (
              <li key={g.slug}>
                <Link href={`/guides/${g.slug}`} className="underline underline-offset-4">
                  {loc === "de" ? g.de.title : g.en.title}
                </Link>
              </li>
            ))}
          </ul>
        </Fold>
      </section>
      <ClosingCta />
    </>
  );
}
