import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Fold } from "@/components/contact/Faq";
import { ClosingCta } from "@/components/home/ClosingCta";
import { HowItWorks } from "@/components/home/HowItWorks";
import { Viewfinder } from "@/components/home/FirstFrames";
import { KineticWords } from "@/components/motion/primitives";
import { Unveil } from "@/components/motion/unveil";
import { JsonLd, breadcrumbJsonLd } from "@/components/seo/StudioJsonLd";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { whatsappUrl } from "@/lib/contact";
import { mediaAlt, serviceCover, serviceMedia } from "@/lib/data/selectors";
import { readSiteData } from "@/lib/data/store";
import { GUIDES } from "@/lib/guides";
import { BERLIN_AREAS, SERVICES, getService, serviceName, serviceSpots, softHyphens } from "@/lib/services";
import { fitDescription, pageMetadata, shareImage, siteUrl } from "@/lib/site";

type Params = Promise<{ locale: string; slug: string }>;

export function generateStaticParams() {
  return SERVICES.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, slug } = await params;
  const svc = getService(slug);
  if (!svc) return {};
  const loc = locale as AppLocale;
  const data = await readSiteData();
  const { settings } = data;
  const t = await getTranslations({ locale: loc, namespace: "services" });
  const cover = serviceCover(data, svc);
  return pageMetadata({
    locale: loc,
    path: `/services/${svc.slug}`,
    title: `${loc === "de" ? svc.metaDe ?? svc.titleDe : svc.titleEn} | ${settings.studioName}`,
    description: fitDescription(loc === "de" ? svc.shortDe : svc.shortEn, [t("metaEnd"), t("metaEndShort")]),
    settings,
    image: cover ? shareImage(cover, mediaAlt(cover, loc)) : undefined,
    keywords: loc === "de" ? svc.keywordsDe : undefined,
  });
}

export default async function ServicePage({ params }: { params: Params }) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const svc = getService(slug);
  if (!svc) notFound();
  const loc = locale as AppLocale;
  const de = loc === "de";
  const t = await getTranslations("services");
  const data = await readSiteData();
  const { settings } = data;

  const name = de ? svc.nameDe : svc.nameEn;
  const title = de ? svc.titleDe : svc.titleEn;
  const more = (de ? svc.moreFaqDe : svc.moreFaqEn) ?? [];
  const faqs = [de ? svc.faqDe : svc.faqEn, ...more];
  const body = de ? svc.bodyDe : svc.bodyEn;
  const related = SERVICES.filter((s) => s.group === svc.group && s !== svc);
  const url = `${siteUrl}/${loc}/services/${svc.slug}`;
  const waText = t("waText", { studio: settings.studioName, service: name });

  // No photos means the service has not been shot yet: the page says so instead of borrowing pictures.
  const cover = serviceCover(data, svc);
  const photos = serviceMedia(data, svc).filter((m) => m.id !== cover?.id).slice(0, 8);
  const guides = GUIDES.filter((g) => g.serviceSlugs.includes(svc.slug));

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: title,
          serviceType: name,
          description: body,
          url,
          image: cover ? new URL(shareImage(cover, "").url, siteUrl).toString() : undefined,
          provider: { "@id": `${siteUrl}/#business`, name: settings.studioName },
          areaServed: [
            { "@type": "City", name: "Berlin" },
            ...BERLIN_AREAS.map((a) => ({ "@type": "Place", name: a })),
          ],
          availableChannel: settings.whatsapp
            ? { "@type": "ServiceChannel", serviceUrl: whatsappUrl(settings.whatsapp) }
            : undefined,
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }}
      />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: t("home"), url: `${siteUrl}/${loc}` },
          { name: t("eyebrow"), url: `${siteUrl}/${loc}/services` },
          { name, url },
        ])}
      />

      <section className="grid pt-[calc(3.5rem+var(--safe-top))] md:min-h-[88svh] md:grid-cols-2">
        {cover ? (
          <Unveil now className="relative h-[50svh] md:order-2 md:h-full">
            <Image src={cover.url} alt={`${mediaAlt(cover, loc)} – ${title}`} fill priority sizes="(max-width:768px) 130vw, 75vw" className="object-cover object-[50%_35%]" />
          </Unveil>
        ) : (
          <div className="relative flex h-[38svh] items-center justify-center bg-sand p-10 text-center text-ink md:order-2 md:h-full">
            <Viewfinder />
            <p className="display text-[clamp(1.9rem,3.2vw,3.4rem)]">{t("firstLabel").split(/(?<=\.)\s+/).map((line) => (
                <span key={line} className="block">{line}</span>
              ))}</p>
          </div>
        )}
        <div className="flex flex-col justify-between gap-8 px-5 py-8 md:px-8 md:py-10">
          <div>
            <KineticWords text={softHyphens(title)} className="display text-[clamp(2.5rem,4.4vw,5rem)]" />
            <p className="mt-5 max-w-lg text-lg leading-snug md:text-xl">{de ? svc.shortDe : svc.shortEn}</p>
            <Link href={{ pathname: "/contact", query: { type: svc.slug } }} className="btn-solid mt-6">
              {t("ctaRequest")}
            </Link>
          </div>
          <div className="border-t border-line-strong">
            <Fold title={t("includes")}>
              {more.length ? null : <p className="mb-3">{body}</p>}
              <ul className="list-disc space-y-1 pl-5">
                {(de ? svc.includesDe : svc.includesEn).map((i) => (
                  <li key={i}>{i}</li>
                ))}
              </ul>
            </Fold>
            <Fold title={t("spots")}>{serviceSpots(svc, loc).join(", ")}</Fold>
            {more.length ? null : <Fold title={faqs[0].q}>{faqs[0].a}</Fold>}
            {guides.map((g) => (
              <Link key={g.slug} href={`/guides/${g.slug}`} className="heading flex items-center justify-between gap-6 border-b border-line-strong py-4 text-xl md:text-2xl">
                {de ? g.de.title : g.en.title} <span aria-hidden>→</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {photos.length ? (
        <div className="grid grid-cols-2 gap-1 py-1 md:grid-cols-4">
          {photos.map((m, i) => (
            <Unveil key={m.id} delay={(i % 4) * 0.08} className="relative aspect-[4/5]">
              <Image src={m.url} alt={`${mediaAlt(m, loc)} – ${title}`} fill sizes="(max-width:768px) 90vw, 45vw" className="object-cover object-[50%_35%]" />
            </Unveil>
          ))}
        </div>
      ) : null}

      {more.length ? (
        <section className="grid gap-6 px-5 pt-12 md:grid-cols-12 md:px-8 md:pt-20">
          <div className="md:col-span-5">
            <h2 className="display text-[clamp(2.5rem,4.4vw,4.6rem)]">{t("before")}</h2>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-ink-soft">{body}</p>
          </div>
          <div className="md:col-span-7">
            {faqs.map((f) => (
              <Fold key={f.q} title={f.q}>{f.a}</Fold>
            ))}
          </div>
        </section>
      ) : null}

      <HowItWorks />
      <nav aria-label={t("related")} className="px-5 pb-12 md:px-8 md:pb-20">
        <h2 className="text-muted">{t("related")}</h2>
        <ul className="mt-3 flex flex-wrap gap-x-7 gap-y-1">
          {related.map((s) => (
            <li key={s.slug}>
              <Link href={`/services/${s.slug}`} className="link-line inline-block py-2">{serviceName(s, loc)}</Link>
            </li>
          ))}
        </ul>
      </nav>
      <ClosingCta waText={waText} type={svc.slug} />
    </>
  );
}
