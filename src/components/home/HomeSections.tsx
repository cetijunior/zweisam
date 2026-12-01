"use client";

import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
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
  const mobile = useIsMobile();
  const ref = useRef<HTMLElement>(null);
  // Desktop: the hero is pinned while the page scrolls through it. Mobile: no pin
  // (pinning fights touch momentum and Safari's collapsing toolbar); progress then
  // runs while the hero scrolls away.
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: mobile ? ["start start", "end start"] : ["start start", "end end"],
  });
  const textY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -40]);
  const veil = useTransform(scrollYProgress, [0.85, 1], [0, reduce || mobile ? 0 : 0.4]);
  // Pointer parallax (desktop): smoothed -1..1 offsets from the section centre.
  const px = useSpring(useMotionValue(0), { stiffness: 60, damping: 18 });
  const py = useSpring(useMotionValue(0), { stiffness: 60, damping: 18 });

  const tagline = getTagline(brand, locale);
  const parts = tagline.split(/[.。]/).filter(Boolean);
  const primary = (parts[0] ?? tagline).trim();
  const accent = (parts[1] ?? "").trim();

  const tiles: (MediaItem & { focus?: string })[] = (collage.length ? collage : [cover]).slice(0, 6);
  // Mobile shows four tiles as a 2x2, reordered so her and him sit diagonally.
  const mobileOrder = ["", "", "order-4 md:order-none", "order-3 md:order-none", "hidden md:block", "hidden md:block"];

  return (
    <section ref={ref} className="relative bg-[#0f0e0d] md:h-[175svh]">
      <div
        className="relative flex h-[100svh] min-h-[600px] flex-col overflow-hidden sm:min-h-[660px] md:sticky md:top-0"
        onPointerMove={(e) => {
          if (reduce || e.pointerType !== "mouse") return;
          const r = e.currentTarget.getBoundingClientRect();
          px.set(((e.clientX - r.left) / r.width) * 2 - 1);
          py.set(((e.clientY - r.top) / r.height) * 2 - 1);
        }}
        onPointerLeave={() => {
          px.set(0);
          py.set(0);
        }}
      >
      <div className="relative min-h-0 flex-1 px-4 pt-20 md:px-10 md:pt-24">
        <div className="grid h-full grid-cols-2 grid-rows-2 gap-3 md:grid-cols-6 md:grid-rows-1 md:gap-4">
          {tiles.map((m, i) => (
            <HeroTile
              key={m.id}
              media={m}
              index={i}
              count={mobile ? 2 : tiles.length}
              column={mobile ? [0, 1, 1, 0][i] ?? 0 : i}
              progress={scrollYProgress}
              px={px}
              py={py}
              reduce={Boolean(reduce)}
              mobile={mobile}
              alt={mediaAlt(m, locale)}
              className={mobileOrder[i]}
            />
          ))}
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/5 bg-gradient-to-t from-[#0f0e0d] to-transparent" />
      </div>
      <motion.div
        aria-hidden
        style={{ opacity: veil }}
        className="pointer-events-none absolute inset-0 z-20 bg-[#0f0e0d]"
      />

      <motion.div style={{ y: textY }} className="relative z-10 shrink-0 px-5 text-white md:px-8">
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
      </motion.div>
      </div>
    </section>
  );
}

/**
 * One collage frame. Reveals with a wipe on load; on scroll the frames fan out
 * from the centre, tilt and counter-drift; on desktop they follow the pointer at
 * different depths. Zoom is anchored on the subject's focal point so faces stay in frame.
 */
function HeroTile({
  media,
  index,
  count,
  column,
  progress,
  px,
  py,
  reduce,
  mobile,
  alt,
  className,
}: {
  media: MediaItem & { focus?: string };
  index: number;
  count: number;
  column: number;
  progress: MotionValue<number>;
  px: MotionValue<number>;
  py: MotionValue<number>;
  reduce: boolean;
  mobile: boolean;
  alt: string;
  className?: string;
}) {
  const focus = media.focus ?? "50% 35%";
  const spread = column - (count - 1) / 2;
  const odd = index % 2 === 1;
  const depth = reduce ? 0 : 6 + (index % 3) * 7;
  const fan = reduce || mobile ? 0 : spread * 30;
  const lift = reduce ? 0 : odd ? (mobile ? -16 : 40) : mobile ? -36 : -55;
  const tilt = reduce ? 0 : (odd ? 1 : -1) * (mobile ? 1 : 1.5 + Math.abs(spread) * 0.9);

  const scrollX = useTransform(progress, [0, 1], [0, fan]);
  const scrollY = useTransform(progress, [0, 1], [0, lift]);
  const x = useTransform([scrollX, px], ([a, b]: number[]) => a + b * depth);
  const y = useTransform([scrollY, py], ([a, b]: number[]) => a + b * depth * 0.6);
  const rotate = useTransform(progress, [0, 1], [0, tilt]);
  const scale = useTransform(progress, [0, 1], [1, reduce || mobile ? 1 : 0.94]);
  const inner = useTransform(progress, [0, 1], [1, reduce ? 1 : 1.12]);

  return (
    <motion.div
      style={{ x, y, rotate, scale }}
      className={`relative min-h-0 will-change-transform ${odd ? "md:mt-[7%]" : "md:mb-[5%]"} ${className ?? ""}`}
    >
      <motion.div
        initial={reduce ? false : { clipPath: "inset(100% 0% 0% 0%)" }}
        animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
        transition={{ duration: 1.2, delay: 0.15 + index * 0.11, ease: [0.76, 0, 0.24, 1] }}
        whileHover={reduce ? undefined : { scale: 1.03 }}
        className="group absolute inset-0 overflow-hidden rounded-[4px] bg-white/5 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.8)] ring-1 ring-white/10"
      >
        <motion.div
          initial={reduce ? false : { scale: 1.25 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.8, delay: 0.15 + index * 0.11, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformOrigin: focus }}
          className="absolute inset-0"
        >
          <motion.div style={{ scale: inner, transformOrigin: focus }} className="absolute inset-0">
            <Image
              src={media.url}
              alt={alt}
              fill
              priority={index < 4}
              className="object-cover transition-[filter] duration-500 group-hover:brightness-110"
              style={{ objectPosition: focus }}
              sizes="(max-width: 768px) 50vw, 17vw"
            />
          </motion.div>
        </motion.div>
      </motion.div>
    </motion.div>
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
