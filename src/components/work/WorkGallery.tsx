"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { useLocale, useTranslations } from "next-intl";
import { useMemo, useState, ViewTransition } from "react";
import { Link } from "@/i18n/navigation";
import { Aperture } from "@/components/motion/lens";
import { KineticWords } from "@/components/motion/primitives";
import { Lightbox, type LightboxItem } from "@/components/work/Lightbox";
import { PhotoRows } from "@/components/work/PhotoRows";
import {
  categoryName,
  FOUNDER_PHOTOS,
  getClientProjects,
  getCover,
  getProjectMedia,
  mediaAlt,
  mediaByUrl,
  mediaCategoryIds,
  projectSlug,
  projectTitle,
} from "@/lib/data/selectors";
import { useQueryParam } from "@/lib/useQueryParam";
import { storyTone } from "@/lib/storyTones";
import type { MediaItem, SiteData } from "@/lib/data/types";

/** Takes one photo from each shoot in turn, so neighbouring photos differ. */
function interleave(lists: MediaItem[][]) {
  const longest = Math.max(0, ...lists.map((l) => l.length));
  return Array.from({ length: longest }, (_, i) => lists.flatMap((l) => l[i] ?? [])).flat();
}

export function WorkGallery({ data }: { data: SiteData }) {
  const t = useTranslations("work");
  const locale = useLocale() as "de" | "en";
  const [lightbox, setLightbox] = useState<number | null>(null);

  const projects = useMemo(() => getClientProjects(data), [data]);
  const photos = useMemo(
    () => interleave(projects.map((p) => getProjectMedia(data, p))),
    [data, projects],
  );
  // Only categories that actually hold client photos get a filter.
  const filters = useMemo(
    () =>
      [...data.categories]
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map((c) => ({
          slug: c.slug as string,
          label: categoryName(c, locale),
          media: photos.filter((m) => mediaCategoryIds(data, m).includes(c.id)),
        }))
        .filter((f) => f.media.length > 0),
    [data, locale, photos],
  );
  const linked = useQueryParam("c");
  const [picked, setPicked] = useState<string | null>(null);
  const active = picked ?? (filters.some((f) => f.slug === linked) ? linked! : "all");
  const shown = filters.find((f) => f.slug === active)?.media ?? photos;
  const options = [{ slug: "all", label: t("all"), media: photos }, ...filters];

  const pick = (slug: string) => {
    setPicked(slug);
    setLightbox(null);
  };

  const items: LightboxItem[] = shown.map((m) => {
    const project = projects.find((p) => p.id === m.projectId)!;
    return {
      id: m.id,
      url: m.url,
      width: m.width,
      height: m.height,
      alt: mediaAlt(m, locale),
      caption: projectTitle(project, locale),
      href: `/work/${projectSlug(project)}`,
    };
  });

  const us = FOUNDER_PHOTOS.lenses.flatMap(({ url, focus }) => {
    const m = mediaByUrl(data, url);
    return m ? [{ ...m, focus }] : [];
  });

  return (
    <div className="pt-20 md:pt-24">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3 px-5 pb-6 md:px-8 md:pb-8">
        <KineticWords text={t("title")} className="display text-[clamp(4rem,13vw,12rem)] !leading-[0.8]" />
        <p className="max-w-sm leading-relaxed md:text-lg">{t("intro")}</p>
      </div>

      {/* Stories */}
      <div className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] md:grid md:grid-cols-4 md:overflow-visible">
        {projects.map((p, i) => {
          const cover = getCover(data, p);
          if (!cover) return null;
          const tone = storyTone(p.id);
          return (
            <Link
              key={p.id}
              href={`/work/${projectSlug(p)}`}
              className="group flex w-[74vw] shrink-0 snap-start flex-col sm:w-[44vw] md:w-auto"
              style={{ background: tone.bg, color: tone.fg }}
            >
              <ViewTransition name={`cover-${p.id}`} share="cover" default="none">
                <Aperture delay={i * 0.09} className="relative aspect-[4/5]">
                  <Image
                    src={cover.url}
                    alt={mediaAlt(cover, locale)}
                    fill
                    priority={i < 2}
                    sizes="(max-width:768px) 74vw, 25vw"
                    className="object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                    style={{ objectPosition: tone.focus }}
                  />
                </Aperture>
              </ViewTransition>
              <span className="display block p-4 pb-6 text-[1.7rem] md:p-5 md:pb-7 md:text-[clamp(1.5rem,2.2vw,2.2rem)]">
                {projectTitle(p, locale)}
              </span>
            </Link>
          );
        })}
      </div>

      {/* Every photo */}
      <div className="sticky top-14 z-20 bg-paper px-5 py-3 md:px-8 md:py-4">
        <label className="relative block md:hidden">
          <span className="sr-only">{t("filter")}</span>
          <select
            value={active}
            onChange={(e) => pick(e.target.value)}
            className="w-full appearance-none rounded-full border border-line-strong bg-transparent py-2.5 pl-5 pr-10 text-base text-ink"
          >
            {options.map((o) => (
              <option key={o.slug} value={o.slug}>
                {o.label} ({o.media.length})
              </option>
            ))}
          </select>
          <span aria-hidden className="pointer-events-none absolute right-5 top-1/2 -translate-y-1/2">
            ▾
          </span>
        </label>
        <div role="group" aria-label={t("filter")} className="hidden flex-wrap gap-1 md:flex">
          {options.map((o) => (
            <button
              key={o.slug}
              type="button"
              aria-pressed={active === o.slug}
              onClick={() => pick(o.slug)}
              className={`relative rounded-full px-4 py-2 transition-colors duration-300 ${
                active === o.slug ? "text-paper" : "hover:bg-line"
              }`}
            >
              {active === o.slug ? (
                <motion.span
                  layoutId="work-filter"
                  className="absolute inset-0 rounded-full bg-ink"
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                />
              ) : null}
              <span className="relative">
                {o.label} <span className="tabular-nums opacity-65">{o.media.length}</span>
              </span>
            </button>
          ))}
        </div>
      </div>
      <div className="px-1 md:px-2">
        <PhotoRows key={active} media={shown} onOpen={setLightbox} />
      </div>

      {/* The founders are not client work: they get a door to their own page. */}
      <Link href="/about" className="group mt-10 grid items-center gap-5 px-5 md:mt-16 md:grid-cols-2 md:gap-10 md:px-8">
        <span className="flex justify-center md:justify-end">
          {us.map((m, i) => (
            <Aperture key={m.id} delay={i * 0.12} className={`relative w-[44%] max-w-[260px] ${i ? "-ml-[8%]" : "z-10"}`}>
              <span className="relative block aspect-square overflow-hidden rounded-full">
                <Image src={m.url} alt={mediaAlt(m, locale)} fill sizes="260px" className="object-cover" style={{ objectPosition: m.focus }} />
              </span>
            </Aperture>
          ))}
        </span>
        <span>
          <span className="display block text-[clamp(2.1rem,4vw,4rem)]">{t("us")}</span>
          <span className="mt-3 inline-block underline decoration-1 underline-offset-[6px]">{t("usCta")}</span>
        </span>
      </Link>

      <Lightbox items={items} index={lightbox} onChange={setLightbox} />
    </div>
  );
}
