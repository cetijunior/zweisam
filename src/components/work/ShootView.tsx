"use client";

import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { useState, ViewTransition } from "react";
import { Link } from "@/i18n/navigation";
import { Unveil } from "@/components/motion/unveil";
import { KineticWords, Reveal } from "@/components/motion/primitives";
import { PhotoRows } from "@/components/work/PhotoRows";
import { storyTone } from "@/lib/storyTones";
import { Lightbox, type LightboxItem } from "@/components/work/Lightbox";
import {
  getCover,
  mediaAlt,
  projectSlug,
  projectStory,
  projectTitle,
} from "@/lib/data/selectors";
import type { ServiceLink } from "@/lib/services";
import type { MediaItem, Project, PublicSiteData } from "@/lib/data/types";

/** One photoshoot as a story: cover, details, full gallery, and the next shoot. */
export function ShootView({
  data,
  project,
  media,
  services,
  next,
}: {
  data: PublicSiteData;
  project: Project;
  media: MediaItem[];
  /** What was booked here, each with its own page. */
  services: ServiceLink[];
  next?: Project;
}) {
  const t = useTranslations("shoot");
  const locale = useLocale() as "de" | "en";
  const [open, setOpen] = useState<number | null>(null);
  const cover = getCover(data, project) ?? media[0];
  const title = projectTitle(project, locale);
  const story = projectStory(project, locale);
  const nextCover = next ? getCover(data, next) : undefined;
  const date = new Date(project.date).toLocaleDateString(
    locale === "de" ? "de-DE" : "en-GB",
    { month: "long", year: "numeric" },
  );

  const items: LightboxItem[] = media.map((m) => ({
    id: m.id,
    url: m.url,
    width: m.width,
    height: m.height,
    alt: mediaAlt(m, locale),
    caption: title,
  }));

  const tone = storyTone(project.id);

  return (
    <article>
      <section className="pt-14" style={{ background: tone.bg, color: tone.fg }}>
        {cover ? (
          <ViewTransition name={`cover-${project.id}`} share="cover" default="none">
            <div className="relative h-[52svh] overflow-hidden md:h-[62svh]">
              <Image
                src={cover.url}
                alt={mediaAlt(cover, locale)}
                fill
                priority
                sizes="100vw"
                className="object-cover"
                style={{ objectPosition: "50% 38%" }}
              />
            </div>
          </ViewTransition>
        ) : null}
        <div className="grid gap-x-10 gap-y-5 px-5 pb-10 pt-6 md:grid-cols-12 md:px-8 md:pb-14 md:pt-8">
          <div className="md:col-span-7">
            <KineticWords text={title} className="display text-[clamp(2.5rem,4.8vw,5.2rem)]" />
          </div>
          <div className="md:col-span-5 md:pt-3">
            {story ? <p className="text-lg leading-relaxed md:text-xl">{story}</p> : null}
            <p className="mt-4">
              {project.location}, {date} · {t("photos", { count: media.length })}
            </p>
            {services.length ? (
              <ul className="mt-2 flex flex-wrap gap-x-6">
                {services.map((s) => (
                  <li key={s.slug}>
                    <Link href={`/services/${s.slug}`} className="inline-block py-2 underline decoration-1 underline-offset-[6px]">
                      {s.name}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : null}
            <Link
              href={project.role === "founders" ? "/about" : "/work"}
              className="mt-1 inline-block py-3 underline decoration-1 underline-offset-[6px]"
            >
              {project.role === "founders" ? t("backAbout") : t("back")}
            </Link>
          </div>
        </div>
      </section>

      <section className="px-1 pt-1 md:px-2 md:pt-2">
        <PhotoRows media={media} onOpen={setOpen} />
      </section>

      <section className="mt-1 grid md:mt-2 md:grid-cols-2">
        <div className="flex flex-col justify-center px-5 py-12 md:px-8 md:py-16">
          <Reveal>
            <p className="display text-[clamp(2.1rem,3.6vw,3.8rem)]">{t("cta")}</p>
            <Link
              href={project.serviceSlugs?.length ? { pathname: "/contact", query: { type: project.serviceSlugs[0] } } : "/contact"}
              className="btn-solid mt-6"
            >
              {t("ctaButton")}
            </Link>
          </Reveal>
        </div>
        {next && nextCover ? (
          <Link
            href={`/work/${projectSlug(next)}`}
            className="group block"
            style={{ background: storyTone(next.id).bg, color: storyTone(next.id).fg }}
          >
            <ViewTransition name={`cover-${next.id}`} share="cover" default="none">
              <Unveil className="relative aspect-[3/2]">
                <Image
                  src={nextCover.url}
                  alt={mediaAlt(nextCover, locale)}
                  fill
                  sizes="(max-width:768px) 100vw, 50vw"
                  className="object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                />
              </Unveil>
            </ViewTransition>
            <p className="px-5 pt-4 md:px-6">{t("next")}</p>
            <p className="display px-5 pb-6 pt-1 text-[clamp(1.8rem,3vw,3rem)] md:px-6">{projectTitle(next, locale)}</p>
          </Link>
        ) : null}
      </section>

      <Lightbox items={items} index={open} onChange={setOpen} />
    </article>
  );
}
