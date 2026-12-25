import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { WorkGallery } from "@/components/work/WorkGallery";
import { readPublicSiteData } from "@/lib/data/store";
import { getClientProjects, projectTitle } from "@/lib/data/selectors";
import type { AppLocale } from "@/i18n/routing";
import { pageMetadata } from "@/lib/site";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const data = await readPublicSiteData();
  const { locale } = await params;
  const loc = locale as AppLocale;
  const t = await getTranslations({ locale: loc, namespace: "work" });
  return pageMetadata({
    locale: loc,
    path: "/work",
    title: `${t("metaTitle")} | ${data.settings.studioName}`,
    description: t("metaDescription", {
      stories: getClientProjects(data).slice(0, 3).map((p) => projectTitle(p, loc)).join(", "),
    }),
    settings: data.settings,
  });
}

export default async function WorkPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const data = await readPublicSiteData();

  return <WorkGallery data={data} />;
}
