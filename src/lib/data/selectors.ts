import { createDefaultData } from "./defaults";
import { SERVICES, type Service } from "@/lib/services";
import type { Locale, MediaItem, Project, PublicSiteData, SiteData } from "./types";

export function getTagline(settings: SiteData["settings"], locale: Locale) {
  return locale === "de" ? settings.taglineDe : settings.taglineEn;
}

export function getAboutHeadline(
  settings: SiteData["settings"],
  locale: Locale,
) {
  return locale === "de"
    ? settings.aboutHeadlineDe
    : settings.aboutHeadlineEn;
}

export function getAboutBody(settings: SiteData["settings"], locale: Locale) {
  return locale === "de" ? settings.aboutBodyDe : settings.aboutBodyEn;
}

export function getPhotographersLine(
  settings: SiteData["settings"],
  locale: Locale,
) {
  return locale === "de"
    ? settings.photographersDe
    : settings.photographersEn;
}

export function categoryName(
  cat: SiteData["categories"][number],
  locale: Locale,
) {
  return locale === "de" ? cat.nameDe : cat.nameEn;
}

export function projectTitle(project: Project, locale: Locale) {
  return locale === "de" ? project.titleDe : project.titleEn;
}

export function mediaAlt(item: MediaItem, locale: Locale) {
  return locale === "de" ? item.altDe : item.altEn;
}

export function getCover(
  data: PublicSiteData,
  project: Project,
): MediaItem | undefined {
  if (project.coverMediaId) {
    return data.media.find((m) => m.id === project.coverMediaId);
  }
  return data.media
    .filter((m) => m.projectId === project.id && m.published)
    .sort((a, b) => a.sortOrder - b.sortOrder)[0];
}

export function getPublishedProjects(data: PublicSiteData) {
  return data.projects
    .filter((p) => p.published)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function getFeaturedProjects(data: PublicSiteData) {
  return getPublishedProjects(data).filter((p) => p.featured);
}

export function getHeroImage(data: PublicSiteData): MediaItem {
  const featured = getFeaturedProjects(data)[0];
  if (featured) {
    const cover = getCover(data, featured);
    if (cover) return cover;
  }
  return data.media[0] ?? createDefaultData().media[0];
}

/** URL-safe slug for a shoot page, derived from its English title. */
export function projectSlug(project: Project) {
  const base = project.titleEn
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/ß/g, "ss")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return base || project.id;
}

export function getProjectBySlug(data: PublicSiteData, slug: string) {
  return getPublishedProjects(data).find(
    (p) => projectSlug(p) === slug || p.id === slug,
  );
}

export function getProjectMedia(data: PublicSiteData, project: Project) {
  return data.media
    .filter((m) => m.projectId === project.id && m.published)
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export function projectStory(project: Project, locale: Locale) {
  return (locale === "de" ? project.storyDe : project.storyEn) ?? "";
}

/** Shoots of the two founders themselves. */
export function getFounderProjects(data: PublicSiteData) {
  return getPublishedProjects(data).filter((p) => p.role === "founders");
}

/** Client work, largest story first. */
export function getClientProjects(data: PublicSiteData) {
  const size = (p: Project) => getProjectMedia(data, p).length;
  return getPublishedProjects(data)
    .filter((p) => p.role !== "founders")
    .sort((a, b) => size(b) - size(a) || b.date.localeCompare(a.date));
}

/** A photo's own categories, or those of its shoot when it has none. */
export function mediaCategoryIds(data: PublicSiteData, item: MediaItem): string[] {
  if (item.tagIds?.length) return item.tagIds;
  return data.projects.find((p) => p.id === item.projectId)?.categoryIds ?? [];
}

/**
 * Real photos of a service: from the shoots listed as an example of it, narrowed
 * to its own category when the shoot has photos tagged that way.
 */
export function serviceMedia(data: PublicSiteData, service: Service) {
  const cat = data.categories.find((c) => c.slug === service.category);
  const all = getPublishedProjects(data)
    .filter((p) => p.serviceSlugs?.includes(service.slug))
    .flatMap((p) => getProjectMedia(data, p));
  const own = cat ? all.filter((m) => mediaCategoryIds(data, m).includes(cat.id)) : [];
  return own.length ? own : all;
}

/** Services with photos to show, and those still waiting for their first shoot. */
export function splitServices(data: PublicSiteData) {
  const shown = SERVICES.filter((s) => serviceMedia(data, s).length > 0);
  return { shown, open: SERVICES.filter((s) => !shown.includes(s)) };
}

const SERVICE_COVERS: Record<string, string> = {
  "paarshooting-berlin": "gender-reveal-picnic/17",
  "gender-reveal-fotograf-berlin": "gender-reveal-picnic/13",
  "babybauch-shooting-berlin": "gender-reveal-picnic/11",
  "familienshooting-berlin": "autumn-family/01",
  "dinnerparty-fotograf-berlin": "oktoberfest/01",
  "outdoor-fotoshooting-berlin": "museum-island-portraits/06",
};

/** The photo that leads a service, or nothing when it has not been photographed yet. */
export function serviceCover(data: PublicSiteData, service: Service): MediaItem | undefined {
  const own = serviceMedia(data, service);
  return own.find((m) => m.url === `/work/${SERVICE_COVERS[service.slug]}.jpg`) ?? own[0];
}

/** Lead photo per category; strip = the part (0-100%) shown while its door is closed. */
const CATEGORY_COVERS: Record<string, { photo: string; strip: number }> = {
  couples: { photo: "gender-reveal-picnic/17", strip: 58 },
  "gender-reveal": { photo: "gender-reveal-picnic/13", strip: 52 },
  family: { photo: "autumn-family/01", strip: 45 },
  kids: { photo: "autumn-family/08", strip: 51 },
  portraits: { photo: "museum-island-portraits/06", strip: 40 },
  gatherings: { photo: "oktoberfest/01", strip: 50 },
  "berlin-night": { photo: "festival-of-lights/01", strip: 51 },
};

/** Categories that hold photos, in order. "Details" is a filter, not something people book. */
export function categoryDoors(data: PublicSiteData, locale: Locale) {
  const client = new Set(getClientProjects(data).map((p) => p.id));
  const live = new Set(getPublishedProjects(data).map((p) => p.id));
  return [...data.categories]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .filter((c) => c.slug !== "details")
    .flatMap((c) => {
      const media = data.media.filter(
        (m) => m.published && live.has(m.projectId) && mediaCategoryIds(data, m).includes(c.id),
      );
      if (!media.length) return [];
      const pick = CATEGORY_COVERS[c.slug];
      const cover = media.find((m) => m.url === `/work/${pick?.photo}.jpg`) ?? media[0];
      const inPortfolio = media.some((m) => client.has(m.projectId));
      return [{
        slug: c.slug as string,
        name: categoryName(c, locale),
        count: media.length,
        src: cover.url,
        alt: mediaAlt(cover, locale),
        strip: pick?.strip ?? 50,
        // The portfolio leaves out the founders' own portraits; those live on the service page.
        href: inPortfolio ? `/work?c=${c.slug}` : "/services/outdoor-fotoshooting-berlin",
      }];
    });
}

/**
 * Photos of the two founders (the couple behind the studio), used for the
 * brand-facing spots: home and about.
 * Paths point at shoots in public/work; missing ones are skipped.
 */
export const FOUNDER_PHOTOS = {
  // One side each: colour on the left, black and white on the right.
  // focus = object-position that keeps the face in frame, also in a narrow crop.
  left: [
    { url: "/work/museum-island-portraits/08.jpg", focus: "50% 22%" },
    { url: "/work/museum-island-portraits/04.jpg", focus: "50% 28%" },
    { url: "/work/museum-island-portraits/11.jpg", focus: "45% 30%" },
    { url: "/work/museum-island-portraits/03.jpg", focus: "50% 45%" },
  ],
  right: [
    { url: "/work/black-white-portraits/01.jpg", focus: "50% 25%" },
    { url: "/work/black-white-portraits/05.jpg", focus: "50% 15%" },
    { url: "/work/black-white-portraits/08.jpg", focus: "52% 22%" },
    { url: "/work/black-white-portraits/06.jpg", focus: "46% 40%" },
  ],
  pair: [
    { url: "/work/museum-island-portraits/06.jpg", focus: "33% 30%" },
    { url: "/work/black-white-portraits/05.jpg", focus: "49% 20%" },
  ],
  // The Brandenburg Gate in gold: what the hero opens onto.
  finale: { url: "/work/festival-of-lights/03.jpg", focus: "50% 42%" },
  // Tighter portraits.
  lenses: [
    { url: "/work/museum-island-portraits/08.jpg", focus: "50% 24%" },
    { url: "/work/black-white-portraits/06.jpg", focus: "45% 50%" },
  ],
  // Alternates colour and black and white.
  strip: [
    "/work/museum-island-portraits/04.jpg",
    "/work/black-white-portraits/04.jpg",
    "/work/museum-island-portraits/03.jpg",
    "/work/black-white-portraits/07.jpg",
    "/work/museum-island-portraits/10.jpg",
    "/work/black-white-portraits/02.jpg",
    "/work/festival-of-lights/07.jpg",
    "/work/black-white-portraits/03.jpg",
    "/work/museum-island-portraits/11.jpg",
    "/work/black-white-portraits/06.jpg",
  ],
} as const;

export function mediaByUrl(data: PublicSiteData, url: string): MediaItem | undefined {
  return data.media.find((m) => m.url === url && m.published);
}
