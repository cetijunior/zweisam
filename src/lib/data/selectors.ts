import { createDefaultData } from "./defaults";
import { SERVICES, type Service } from "@/lib/services";
import type { Locale, MediaItem, Project, SiteData } from "./types";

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
  data: SiteData,
  project: Project,
): MediaItem | undefined {
  if (project.coverMediaId) {
    return data.media.find((m) => m.id === project.coverMediaId);
  }
  return data.media
    .filter((m) => m.projectId === project.id && m.published)
    .sort((a, b) => a.sortOrder - b.sortOrder)[0];
}

export function getPublishedProjects(data: SiteData) {
  return data.projects
    .filter((p) => p.published)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function getFeaturedProjects(data: SiteData) {
  return getPublishedProjects(data).filter((p) => p.featured);
}

export function getHeroImage(data: SiteData): MediaItem {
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

export function getProjectBySlug(data: SiteData, slug: string) {
  return getPublishedProjects(data).find(
    (p) => projectSlug(p) === slug || p.id === slug,
  );
}

export function getProjectMedia(data: SiteData, project: Project) {
  return data.media
    .filter((m) => m.projectId === project.id && m.published)
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export function projectStory(project: Project, locale: Locale) {
  return (locale === "de" ? project.storyDe : project.storyEn) ?? "";
}

/** Published photos from the portfolio category a service draws on. */
export function serviceMedia(data: SiteData, service: Service) {
  const cat = data.categories.find((c) => c.slug === service.category);
  if (!cat) return [];
  const projectIds = new Set(
    getPublishedProjects(data)
      .filter((p) => p.categoryIds.includes(cat.id))
      .map((p) => p.id),
  );
  return data.media
    .filter((m) => m.published && m.projectId && projectIds.has(m.projectId))
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

/**
 * One cover per service, as varied as possible: each service takes the first
 * photo from its own category that no other service has used yet, falling back
 * to any unused published photo when its category has none.
 */
export function serviceCovers(data: SiteData): Record<string, MediaItem | undefined> {
  const used = new Set<string>();
  const perProject: Record<string, number> = {};
  const all = data.media.filter((m) => m.published && m.projectId);
  // Among unused photos, prefer the shoot used least so far, so covers spread across shoots.
  const best = (list: MediaItem[]) =>
    list
      .filter((m) => !used.has(m.id))
      .sort((a, b) => (perProject[a.projectId!] ?? 0) - (perProject[b.projectId!] ?? 0))[0];
  return Object.fromEntries(
    SERVICES.map((s) => {
      const pool = serviceMedia(data, s);
      const pick = best(pool) ?? best(all) ?? pool[0];
      if (pick) {
        used.add(pick.id);
        perProject[pick.projectId!] = (perProject[pick.projectId!] ?? 0) + 1;
      }
      return [s.slug, pick];
    }),
  );
}

/**
 * Photos of the two founders (the couple behind the studio), used for the
 * brand-facing spots: hero collage, about, contact, craft and process.
 * Paths point at shoots in public/work; missing ones are skipped.
 */
export const FOUNDER_PHOTOS = {
  // Alternates her / him; focus is the CSS object-position that keeps the face in frame.
  heroCollage: [
    { url: "/work/museum-island-portraits/03.jpg", focus: "50% 30%" },
    { url: "/work/black-white-portraits/08.jpg", focus: "45% 30%" },
    { url: "/work/festival-of-lights/05.jpg", focus: "62% 40%" },
    { url: "/work/black-white-portraits/01.jpg", focus: "50% 35%" },
    { url: "/work/museum-island-portraits/08.jpg", focus: "50% 25%" },
    { url: "/work/black-white-portraits/07.jpg", focus: "12% 30%" },
  ],
  about: "/work/museum-island-portraits/03.jpg",
  aboutSecondary: "/work/black-white-portraits/07.jpg",
  craft: "/work/black-white-portraits/02.jpg",
  inquire: "/work/festival-of-lights/05.jpg",
  contact: "/work/museum-island-portraits/09.jpg",
  process: [
    "/work/museum-island-portraits/02.jpg",
    "/work/black-white-portraits/05.jpg",
    "/work/museum-island-portraits/05.jpg",
    "/work/black-white-portraits/08.jpg",
    "/work/museum-island-portraits/10.jpg",
    "/work/festival-of-lights/07.jpg",
  ],
} as const;

export function mediaByUrl(data: SiteData, url: string): MediaItem | undefined {
  return data.media.find((m) => m.url === url && m.published);
}
