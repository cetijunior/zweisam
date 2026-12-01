"use client";

import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { useRef } from "react";
import { Link } from "@/i18n/navigation";
import { useBrand } from "@/components/brand/BrandProvider";
import {
  ImageReveal,
  KineticWords,
  ParallaxFrame,
  Reveal,
  ScrollWords,
  useHorizontalDrift,
} from "@/components/motion/primitives";
import { useIsMobile } from "@/lib/useIsMobile";
import {
  getTagline,
  mediaAlt,
  projectSlug,
  projectTitle,
} from "@/lib/data/selectors";
import type { MediaItem, Project, SiteData } from "@/lib/data/types";

export function Hero({
  cover,
  collage = [],
}: {
  cover: MediaItem;
  collage?: (MediaItem & { focus?: string })[];
}) {
  const brand = useBrand();
  const locale = useLocale() as "de" | "en";
  const t = useTranslations("home");
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  // Collage fades and lifts slightly on scroll; no zoom, so subjects never get cropped.
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, reduce ? 1 : 0.35]);
  const driftA = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -60]);
  const driftB = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -25]);

  const tagline = getTagline(brand, locale);
  const parts = tagline.split(/[.。]/).filter(Boolean);
  const primary = (parts[0] ?? tagline).trim();
  const accent = (parts[1] ?? "").trim();

  const tiles: (MediaItem & { focus?: string })[] = (collage.length ? collage : [cover]).slice(0, 6);
  // Desktop: one row of tall portraits with staggered tops (a contact-strip feel).
  // Mobile: first four as a staggered 2x2, reordered so the founders sit diagonally.
  const stagger = ["0%", "7%", "2%", "9%", "3%", "6%"];
  const mobileOrder = ["", "", "order-4 md:order-none", "order-3 md:order-none", "hidden md:block", "hidden md:block"];

  return (
    <section
      ref={ref}
      className="relative flex h-[100svh] min-h-[600px] flex-col overflow-hidden bg-[#0f0e0d] sm:min-h-[660px]"
    >
      <motion.div
        style={{ opacity: fade }}
        className="relative min-h-0 flex-1 px-3 pt-20 md:px-6 md:pt-24"
      >
        <div className="grid h-full grid-cols-2 grid-rows-2 gap-2 md:grid-cols-6 md:grid-rows-1 md:gap-3">
          {tiles.map((m, i) => (
            <motion.div
              key={m.id}
              style={{
                y: i % 2 ? driftB : driftA,
                ["--stagger" as string]: stagger[i],
              }}
              initial={reduce ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.1 + i * 0.08, ease: [0.22, 1, 0.36, 1] }}
              className={`relative min-h-0 overflow-hidden rounded-[3px] bg-white/5 ${mobileOrder[i]} ${i % 2 ? "mt-[8%] md:mt-0" : "mb-[8%] md:mb-0"} md:mt-[var(--stagger)] md:h-[88%]`}
            >
              <Image
                src={m.url}
                alt={mediaAlt(m, locale)}
                fill
                priority={i < 4}
                className="object-cover"
                style={{ objectPosition: m.focus ?? "50% 35%" }}
                sizes="(max-width: 768px) 50vw, 17vw"
              />
            </motion.div>
          ))}
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-[#0f0e0d] to-transparent" />
      </motion.div>

      <div className="relative z-10 shrink-0 px-5 text-white md:px-8">
        <div
          className="mx-auto w-full max-w-7xl pb-8 pt-2 sm:pb-10 md:pb-12"
          style={{
            paddingBottom: "max(2.75rem, calc(1.75rem + var(--safe-bottom)))",
          }}
        >
          <motion.p
            initial={reduce ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
            className="mb-4 text-[0.62rem] font-medium uppercase tracking-[0.26em] text-white/70 sm:mb-5 sm:text-[0.68rem] sm:tracking-[0.28em]"
          >
            {brand.studioName}
            <span className="mx-2 text-white/35 sm:mx-3">/</span>
            {t("kicker")}
          </motion.p>

          <KineticWords
            text={primary}
            className="max-w-4xl font-[family-name:var(--font-syne)] text-[clamp(2.15rem,9.5vw,5.5rem)] font-medium leading-[1.05] tracking-[-0.03em] text-white"
          />
          {accent ? (
            <motion.p
              initial={reduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.85,
                delay: 0.4,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="mt-4 max-w-xl font-[family-name:var(--font-instrument)] text-[clamp(1.15rem,4.2vw,1.85rem)] italic text-white/75 sm:mt-5"
            >
              {accent}.
            </motion.p>
          ) : null}

          <motion.div
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.7 }}
            className="mt-8 flex flex-col gap-4 sm:mt-12 sm:flex-row sm:flex-wrap sm:items-center sm:gap-8"
          >
            <Link
              href="/work"
              className="btn-line btn-line-light w-full justify-center sm:w-auto"
            >
              {t("cta")}
            </Link>
            <Link
              href="/contact"
              className="btn-ghost justify-center text-white sm:justify-start"
            >
              {t("ctaSecondary")}
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

export function MomentsRail({
  data,
  projects,
}: {
  data: SiteData;
  projects: Project[];
}) {
  const locale = useLocale() as "de" | "en";
  const t = useTranslations("home");
  const mobile = useIsMobile();
  const { ref, x } = useHorizontalDrift(mobile ? 120 : 220);

  return (
    <section className="overflow-hidden border-t border-line pb-20 pt-16 md:pb-32 md:pt-28">
      <div className="mb-8 flex items-end justify-between gap-4 px-5 md:mb-12 md:px-8">
        <Reveal>
          <ScrollWords
            text={t("moments")}
            className="font-[family-name:var(--font-syne)] text-[1.85rem] font-medium tracking-tight sm:text-3xl md:text-5xl"
          />
        </Reveal>
        <Reveal delay={0.08}>
          <Link href="/work" className="btn-ghost shrink-0 text-[0.7rem]">
            {t("viewAllWork")}
          </Link>
        </Reveal>
      </div>

      <div ref={ref} className="px-5 md:px-8">
        <motion.div style={{ x }} className="flex gap-4 md:gap-7">
          {projects.map((project, i) => {
            const cover = data.media.find((m) => m.id === project.coverMediaId);
            if (!cover) return null;
            return (
              <div
                key={project.id}
                className="w-[78vw] max-w-[320px] shrink-0 sm:w-[60vw] md:w-[360px]"
              >
                <Link href={`/work/${projectSlug(project)}`} className="group block">
                  <ImageReveal delay={Math.min(i, 4) * 0.05}>
                    <ParallaxFrame
                      className="relative aspect-[3/4] bg-line"
                      strength={mobile ? 32 : 48}
                    >
                      <Image
                        src={cover.url}
                        alt={mediaAlt(cover, locale)}
                        fill
                        className="scale-110 object-cover transition duration-[1.1s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.14] group-active:scale-[1.14]"
                        sizes="(max-width:768px) 80vw, 360px"
                      />
                    </ParallaxFrame>
                  </ImageReveal>
                  <Reveal delay={0.08}>
                    <p className="mt-4 font-[family-name:var(--font-syne)] text-[0.95rem] font-medium tracking-tight sm:mt-5 sm:text-base">
                      {projectTitle(project, locale)}
                    </p>
                    <p className="mt-1 text-sm text-muted">{project.location}</p>
                  </Reveal>
                </Link>
              </div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
