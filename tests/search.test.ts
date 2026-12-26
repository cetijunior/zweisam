import { existsSync } from "node:fs";
import type { Metadata } from "next";
import { createTranslator } from "next-intl";
import { expect, test, vi } from "vitest";
import * as about from "@/app/[locale]/about/page";
import * as contact from "@/app/[locale]/contact/page";
import * as home from "@/app/[locale]/page";
import * as service from "@/app/[locale]/services/[slug]/page";
import * as services from "@/app/[locale]/services/page";
import * as shoot from "@/app/[locale]/work/[slug]/page";
import * as work from "@/app/[locale]/work/page";
import { SERVICES, serviceSpots } from "@/lib/services";
import { messages, type Locale } from "./setup";

vi.mock("next-intl/server", () => ({
  setRequestLocale: () => {},
  getTranslations: async ({ locale, namespace }: { locale: Locale; namespace: "home" }) =>
    createTranslator({ locale, namespace, messages: messages[locale] }),
}));
vi.stubEnv("NEXT_PHASE", "phase-production-build");

type Page = { generateMetadata: (p: { params: Promise<{ locale: string; slug: string }> }) => Promise<Metadata> };

test.each<Locale>(["de", "en"])("every page has its own title, a full description and a light preview picture (%s)", async (locale) => {
  const shoots = await shoot.generateStaticParams();
  const pages: [Page, string][] = [
    ...[home, work, about, contact, services].map((p) => [p as Page, ""] as [Page, string]),
    ...SERVICES.map((s) => [service as Page, s.slug] as [Page, string]),
    ...shoots.map((s) => [shoot as Page, s.slug] as [Page, string]),
  ];
  const metas = await Promise.all(pages.map(([p, slug]) => p.generateMetadata({ params: Promise.resolve({ locale, slug }) })));
  const titles = metas.map((m) => String(m.title));
  const descriptions = metas.map((m) => String(m.description));
  expect(new Set(titles).size).toBe(titles.length);
  expect(new Set(descriptions).size).toBe(descriptions.length);
  for (const m of metas) {
    expect(String(m.title)).toContain("Klick Berlin");
    expect(String(m.description).length, String(m.description)).toBeGreaterThan(60);
    expect(String(m.description).length, String(m.description)).toBeLessThanOrEqual(165);
    // Each language names itself as the original and the other as its twin.
    const { canonical, languages } = m.alternates as { canonical: string; languages: Record<string, string> };
    expect(languages[locale]).toBe(canonical);
    expect(languages[locale === "de" ? "en" : "de"]).toBe(canonical.replace(`/${locale}`, locale === "de" ? "/en" : "/de"));
    const [image] = m.openGraph!.images as { url: string; width: number; height: number }[];
    expect([image.width, image.height], image.url).toEqual([1200, 630]);
    expect(existsSync(`public${image.url}`), image.url).toBe(true);
  }
});

test("English pages name kinds of places in English", () => {
  const spots = new Set(SERVICES.flatMap((s) => serviceSpots(s, "en")));
  for (const german of ["Zuhause", "Garten", "Kirche", "Büro", "Festsaal", "Eventlocation", "Dachterrasse", "Vor der Schule"]) {
    expect(spots).not.toContain(german);
  }
  expect(spots).toContain("Your home");
});

test("no two services compete for the same search words", () => {
  for (const words of [SERVICES.map((s) => s.metaDe ?? s.titleDe), SERVICES.map((s) => s.titleEn), SERVICES.map((s) => s.keywordsDe[0])]) {
    const heads = words.map((w) => w.toLowerCase().replace(/ (in )?berlin.*/, ""));
    expect(new Set(heads).size).toBe(heads.length);
  }
  const questions = SERVICES.flatMap((s) => [s.faqDe, ...(s.moreFaqDe ?? [])].map((f) => f.a));
  expect(new Set(questions).size).toBe(questions.length);
});

test("the pages people search for most answer five questions in both languages", () => {
  for (const slug of ["paarshooting-berlin", "familienshooting-berlin", "babybauch-shooting-berlin"]) {
    const s = SERVICES.find((x) => x.slug === slug)!;
    expect([s.moreFaqDe?.length, s.moreFaqEn?.length]).toEqual([4, 4]);
  }
});
