import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { ShootView } from "@/components/work/ShootView";
import type { AppLocale } from "@/i18n/routing";
import {
  getClientProjects,
  getCover,
  getFounderProjects,
  getProjectBySlug,
  getProjectMedia,
  mediaAlt,
  projectSlug,
  projectStory,
  projectTitle,
} from "@/lib/data/selectors";
import { readPublicSiteData } from "@/lib/data/store";
import { getService, serviceLinks } from "@/lib/services";
import { pageMetadata, shareImage } from "@/lib/site";

export async function generateStaticParams() {
  const data = await readPublicSiteData();
  return [...getClientProjects(data), ...getFounderProjects(data)].map((p) => ({ slug: projectSlug(p) }));
}

type Params = Promise<{ locale: string; slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, slug } = await params;
  const data = await readPublicSiteData();
  const project = getProjectBySlug(data, slug);
  if (!project) return {};
  const loc = locale as AppLocale;
  const cover = getCover(data, project);
  return pageMetadata({
    locale: loc,
    path: `/work/${projectSlug(project)}`,
    title: `${projectTitle(project, loc)} — ${data.settings.studioName}`,
    description:
      projectStory(project, loc) ||
      `${projectTitle(project, loc)} · ${project.location}`,
    settings: data.settings,
    image: cover ? shareImage(cover, mediaAlt(cover, loc)) : undefined,
  });
}

export default async function ShootPage({ params }: { params: Params }) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const data = await readPublicSiteData();
  const project = getProjectBySlug(data, slug);
  if (!project) notFound();
  const media = getProjectMedia(data, project);
  if (media.length === 0) notFound();

  // Client stories lead to client stories, founder portraits to each other.
  const all = project.role === "founders" ? getFounderProjects(data) : getClientProjects(data);
  const next = all[(all.findIndex((p) => p.id === project.id) + 1) % all.length];

  return (
    <ShootView
      data={data}
      project={project}
      media={media}
      services={serviceLinks(locale as AppLocale, project.serviceSlugs?.filter((s) => getService(s)) ?? [])}
      next={next && next.id !== project.id ? next : undefined}
    />
  );
}
