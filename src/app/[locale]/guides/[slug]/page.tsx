import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Reveal } from "@/components/motion/primitives";
import { ClosingCta } from "@/components/home/ClosingCta";
import { JsonLd, breadcrumbJsonLd } from "@/components/seo/StudioJsonLd";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { readSiteData } from "@/lib/data/store";
import { GUIDES, getGuide } from "@/lib/guides";
import { SERVICES } from "@/lib/services";
import { pageMetadata, siteUrl } from "@/lib/site";

type Params = Promise<{ locale: string; slug: string }>;

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, slug } = await params;
  const guide = getGuide(slug);
  if (!guide) return {};
  const loc = locale as AppLocale;
  const { settings } = await readSiteData();
  const text = loc === "de" ? guide.de : guide.en;
  return pageMetadata({
    locale: loc,
    path: `/guides/${guide.slug}`,
    title: `${text.metaTitle} | ${settings.studioName}`,
    description: text.description,
    settings,
    keywords: loc === "de" ? guide.keywordsDe : undefined,
  });
}

export default async function GuidePage({ params }: { params: Params }) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const guide = getGuide(slug);
  if (!guide) notFound();
  const loc = locale as AppLocale;
  const de = loc === "de";
  const t = await getTranslations("services");
  const { settings } = await readSiteData();
  const text = de ? guide.de : guide.en;
  const url = `${siteUrl}/${loc}/guides/${guide.slug}`;
  const services = guide.serviceSlugs
    .map((s) => SERVICES.find((svc) => svc.slug === s))
    .filter((s) => s !== undefined);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: text.title,
          description: text.description,
          dateModified: guide.dateModified,
          inLanguage: loc,
          mainEntityOfPage: url,
          author: { "@id": `${siteUrl}/#business`, name: settings.studioName },
          publisher: { "@id": `${siteUrl}/#business`, name: settings.studioName },
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: text.faq.map((f) => ({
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
          { name: text.title, url },
        ])}
      />

      <article className="mx-auto max-w-3xl px-5 pb-12 pt-24 md:px-8 md:pt-36">
        <Reveal now>
          <nav aria-label={t("breadcrumb")} className="text-sm text-muted">
            <Link href="/" className="hover:text-ink">{t("home")}</Link>
            <span className="mx-2">/</span>
            <Link href="/services" className="hover:text-ink">{t("eyebrow")}</Link>
            <span className="mx-2">/</span>
            <span className="text-ink">{t("guide")}</span>
          </nav>
          <h1 className="mt-6 display text-[clamp(2.4rem,5vw,4.6rem)]">
            {text.title}
          </h1>
          <p className="mt-6 border-l-2 border-accent pl-5 text-base leading-relaxed text-ink md:text-lg">
            {text.answer}
          </p>
        </Reveal>

        {text.sections.map((s) => (
          <section key={s.heading} className="mt-10">
            <h2 className="heading text-xl font-medium md:text-2xl">{s.heading}</h2>
            {s.paragraphs.map((p) => (
              <p key={p} className="mt-3 leading-relaxed text-ink-soft">{p}</p>
            ))}
            {s.bullets ? (
              <ul className="mt-4 space-y-2.5 leading-relaxed text-ink-soft">
                {s.bullets.map((b) => (
                  <li key={b} className="flex gap-2.5">
                    <span aria-hidden className="text-accent">—</span>
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            ) : null}
          </section>
        ))}

        <section className="mt-10">
          <h2 className="heading text-xl font-medium md:text-2xl">{t("faq")}</h2>
          {text.faq.map((f) => (
            <div key={f.q} className="mt-4 border-t border-line pt-4">
              <h3 className="font-medium">{f.q}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{f.a}</p>
            </div>
          ))}
        </section>

        {text.note ? <p className="mt-8 text-sm leading-relaxed text-muted">{text.note}</p> : null}

        {guide.sources.length ? (
          <section className="mt-8">
            <h2 className="text-sm text-muted">{t("sources")}</h2>
            <ul className="mt-3 space-y-1.5 text-sm">
              {guide.sources.map((src) => (
                <li key={src.url}>
                  <a href={src.url} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-accent">
                    {src.label}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </article>

      <section className="px-5 pb-12 md:px-8">
        <h2 className="sr-only">{t("related")}</h2>
        <div className="flex flex-wrap gap-2">
          {services.map((s) => (
            <Link key={s.slug} href={`/services/${s.slug}`} className="display bg-ink px-3 pb-2 pt-2.5 text-[clamp(1.3rem,2vw,2rem)] text-paper transition-colors hover:bg-accent">
              {de ? s.nameDe : s.nameEn}
            </Link>
          ))}
        </div>
      </section>

      <ClosingCta
        // Guide titles are questions, so the sentence needs no full stop of its own.
        waText={t("waText", { studio: settings.studioName, service: text.title }).replace("?.", "?")}
        type={guide.serviceSlugs[0]}
      />
    </>
  );
}
