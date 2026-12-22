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

/** Shoots of the two founders themselves. */
export function getFounderProjects(data: SiteData) {
  return getPublishedProjects(data).filter((p) => p.role === "founders");
}

/** Client work, largest story first. */
export function getClientProjects(data: SiteData) {
  const size = (p: Project) => getProjectMedia(data, p).length;
  return getPublishedProjects(data)
    .filter((p) => p.role !== "founders")
    .sort((a, b) => size(b) - size(a) || b.date.localeCompare(a.date));
}

/** A photo's own categories, or those of its shoot when it has none. */
export function mediaCategoryIds(data: SiteData, item: MediaItem): string[] {
  if (item.tagIds?.length) return item.tagIds;
  return data.projects.find((p) => p.id === item.projectId)?.categoryIds ?? [];
}

/** Published photos from the portfolio category a service draws on. */
export function serviceMedia(data: SiteData, service: Service) {
  const cat = data.categories.find((c) => c.slug === service.category);
  if (!cat) return [];
  const live = new Set(getPublishedProjects(data).map((p) => p.id));
  return data.media
    .filter((m) => m.published && live.has(m.projectId) && mediaCategoryIds(data, m).includes(cat.id))
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

/** Hand-picked cover per service: the photo that comes closest to the occasion. */
const SERVICE_COVERS: Record<string, string> = {
  "paarshooting-berlin": "gender-reveal-picnic/17",
  "verlobungsshooting-berlin": "gender-reveal-picnic/07",
  "heiratsantrag-fotograf-berlin": "gender-reveal-picnic/11",
  "standesamt-fotograf-berlin": "gender-reveal-picnic/05",
  "jahrestag-fotoshooting-berlin": "gender-reveal-picnic/09",
  "gender-reveal-fotograf-berlin": "gender-reveal-picnic/13",
  "babyparty-fotograf-berlin": "gender-reveal-picnic/16",
  "babybauch-shooting-berlin": "gender-reveal-picnic/08",
  "familienshooting-berlin": "autumn-family/01",
  "taufe-fotograf-berlin": "autumn-family/11",
  "geburtstag-fotograf-berlin": "gender-reveal-picnic/14",
  "kindergeburtstag-fotograf-berlin": "autumn-family/08",
  "runder-geburtstag-fotograf-berlin": "gender-reveal-picnic/12",
  "jga-fotograf-berlin": "oktoberfest/01",
  "dinnerparty-fotograf-berlin": "oktoberfest/03",
  "firmenfeier-fotograf-berlin": "festival-of-lights/02",
  "henna-abend-fotograf-berlin": "gender-reveal-picnic/10",
  "einschulung-fotograf-berlin": "autumn-family/16",
  "abschluss-fotoshooting-berlin": "museum-island-portraits/10",
  "outdoor-fotoshooting-berlin": "museum-island-portraits/06",
};

/** One cover per service, falling back to its category, then to any photo. */
export function serviceCovers(data: SiteData): Record<string, MediaItem | undefined> {
  return Object.fromEntries(
    SERVICES.map((s) => [
      s.slug,
      mediaByUrl(data, `/work/${SERVICE_COVERS[s.slug]}.jpg`) ??
        serviceMedia(data, s)[0] ??
        data.media.find((m) => m.published),
    ]),
  );
}

/**
 * Photos of the two founders (the couple behind the studio), used for the
 * brand-facing spots: hero collage, about, contact, craft and process.
 * Paths point at shoots in public/work; missing ones are skipped.
 */
export const FOUNDER_PHOTOS = {
  // One lens each: colour on the left, black and white on the right.
  // focus = object-position that keeps the face in frame, also in a narrow crop.
  left: [
    { url: "/work/museum-island-portraits/01.jpg", focus: "53% 40%" },
    { url: "/work/museum-island-portraits/04.jpg", focus: "50% 28%" },
    { url: "/work/festival-of-lights/06.jpg", focus: "53% 35%" },
    { url: "/work/museum-island-portraits/08.jpg", focus: "50% 32%" },
  ],
  right: [
    { url: "/work/black-white-portraits/01.jpg", focus: "50% 25%" },
    { url: "/work/black-white-portraits/05.jpg", focus: "50% 15%" },
    { url: "/work/black-white-portraits/08.jpg", focus: "52% 22%" },
    { url: "/work/black-white-portraits/06.jpg", focus: "46% 40%" },
  ],
  about: "/work/museum-island-portraits/04.jpg",
  aboutSecondary: "/work/black-white-portraits/08.jpg",
  // The Brandenburg Gate with "Love" on it: what both lenses open into.
  finale: { url: "/work/festival-of-lights/01.jpg", focus: "50% 42%" },
  // Tighter portraits for the round crops.
  lenses: [
    { url: "/work/museum-island-portraits/08.jpg", focus: "50% 24%" },
    { url: "/work/black-white-portraits/06.jpg", focus: "45% 50%" },
  ],
  craft: "/work/museum-island-portraits/06.jpg",
  inquire: "/work/festival-of-lights/05.jpg",
  contact: "/work/museum-island-portraits/09.jpg",
  // Alternates colour and black and white.
  strip: [
    "/work/museum-island-portraits/02.jpg",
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
