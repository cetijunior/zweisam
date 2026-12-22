import Image from "next/image";
import { ViewTransition } from "react";
import { Link } from "@/i18n/navigation";
import { Aperture } from "@/components/motion/lens";
import { ScrollWords } from "@/components/motion/primitives";
import {
  getClientProjects,
  getCover,
  getProjectMedia,
  mediaAlt,
  projectSlug,
  projectStory,
  projectTitle,
} from "@/lib/data/selectors";
import { storyTone } from "@/lib/storyTones";
import type { Locale, SiteData } from "@/lib/data/types";

/**
 * Client stories as full-screen sheets that slide over one another. Each sheet
 * takes its colour from its own photos.
 */
export function Stories({
  data,
  locale,
  labels,
}: {
  data: SiteData;
  locale: Locale;
  labels: { title: string; all: string; cta: string };
}) {
  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1 px-5 pb-5 md:px-8 md:pb-7">
        <ScrollWords text={labels.title} className="display text-[clamp(2.3rem,5vw,5rem)]" />
        <Link href="/work" className="py-2 underline decoration-1 underline-offset-[6px]">
          {labels.all}
        </Link>
      </div>
      {getClientProjects(data).map((project, i) => {
        const cover = getCover(data, project);
        if (!cover) return null;
        const tone = storyTone(project.id);
        const rest = getProjectMedia(data, project).filter((m) => m.id !== cover.id);
        const picked = (tone.photos ?? [])
          .map((url) => rest.find((m) => m.url === url))
          .filter((m) => m !== undefined);
        const side = (picked.length === 2 ? picked : rest).slice(0, 2);
        const flip = i % 2 === 1;
        return (
          <article
            key={project.id}
            className="grid md:sticky md:top-14 md:h-[calc(100svh-3.5rem)] md:min-h-[540px] md:grid-cols-12"
            style={{ background: tone.bg, color: tone.fg }}
          >
            <Link
              href={`/work/${projectSlug(project)}`}
              aria-label={projectTitle(project, locale)}
              className={`group relative block aspect-[5/4] md:col-span-7 md:aspect-auto ${flip ? "md:order-2" : ""}`}
            >
              <ViewTransition name={`cover-${project.id}`} share="cover" default="none">
                <Aperture className="absolute inset-0">
                  <Image
                    src={cover.url}
                    alt={mediaAlt(cover, locale)}
                    fill
                    sizes="(max-width:768px) 100vw, 58vw"
                    className="object-cover transition-transform duration-[1.4s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                    style={{ objectPosition: tone.focus }}
                  />
                </Aperture>
              </ViewTransition>
            </Link>
            <div className="flex min-h-0 flex-col md:col-span-5">
              <div className="flex-1 px-5 pb-6 pt-6 md:px-9 md:pt-10">
                <h3 className="display text-[clamp(2.1rem,3.7vw,3.9rem)]">{projectTitle(project, locale)}</h3>
                <p className="mt-4 max-w-md leading-relaxed md:text-lg">{projectStory(project, locale)}</p>
                <Link
                  href={`/work/${projectSlug(project)}`}
                  className="mt-3 inline-block py-3 underline decoration-1 underline-offset-[6px]"
                >
                  {labels.cta}
                </Link>
              </div>
              <div className="grid grid-cols-2 md:h-[54%]">
                {side.map((m, j) => (
                  <Aperture key={m.id} delay={0.12 + j * 0.1} className="relative aspect-square md:aspect-auto">
                    <Image src={m.url} alt={mediaAlt(m, locale)} fill sizes="(max-width:768px) 50vw, 21vw" className="object-cover" />
                  </Aperture>
                ))}
              </div>
            </div>
          </article>
        );
      })}
    </section>
  );
}
