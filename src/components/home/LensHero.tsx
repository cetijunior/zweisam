"use client";

import Image from "next/image";
import {
  motion,
  useInView,
  useMotionTemplate,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
import { useBrand } from "@/components/brand/BrandProvider";
import { shutterEase } from "@/components/motion/lens";
import { getTagline, mediaAlt } from "@/lib/data/selectors";
import type { MediaItem } from "@/lib/data/types";
import { useIsMobile } from "@/lib/useIsMobile";

export type LensPhoto = MediaItem & { focus: string };

const FULL = 71; // circle radius (%) that covers the whole panel
const LENS = 40; // radius once the panel has become a lens
const HOLD_MS = 2800;

/**
 * Two photographers, two lenses: one in colour, one in black and white, set as a
 * step with the headline running from top left to bottom right. On desktop,
 * scrolling levels the step, turns both panels into lenses that meet, and opens
 * one shared picture out of the middle. Phones get the same step, stacked and
 * without scroll-linked motion.
 *
 * The load animation is plain CSS (.lens-open, .line-rise), so it runs before
 * and independently of hydration.
 */
export function LensHero({
  left,
  right,
  finale,
}: {
  left: LensPhoto[];
  right: LensPhoto[];
  finale?: LensPhoto;
}) {
  const t = useTranslations("home");
  const locale = useLocale() as "de" | "en";
  const brand = useBrand();
  const reduce = useReducedMotion();
  const mobile = useIsMobile();
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref);
  const [shots, setShots] = useState<[number, number]>([0, 0]);
  const [paused, setPaused] = useState(false);
  const running = inView && !paused && !reduce;

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const still = Boolean(reduce) || mobile;
  const morph = useTransform(scrollYProgress, [0.02, 0.45], [0, still ? 0 : 1]);
  const textOpacity = useTransform(scrollYProgress, [0.02, 0.2], [1, still ? 1 : 0]);
  const textVisibility = useTransform(textOpacity, (o) => (o < 0.02 ? "hidden" : "visible"));
  const finaleRadius = useTransform(scrollYProgress, [0.45, 0.88], [0, 75]);
  const finaleClip = useMotionTemplate`circle(${finaleRadius}% at 50% 50%)`;
  const finaleScale = useTransform(scrollYProgress, [0.45, 1], [1.18, 1]);

  const advance = (side: 0 | 1) =>
    setShots(([a, b]) => (side === 0 ? [a + 1, b] : [a, b + 1]));

  useEffect(() => {
    if (!running) return;
    // The side that has changed least goes next, so both get equal time.
    const id = setInterval(() => {
      // No photo changes while hidden or while the scroll sequence is playing.
      if (document.hidden || (!mobile && scrollYProgress.get() > 0.02)) return;
      setShots(([a, b]) => (a <= b ? [a + 1, b] : [a, b + 1]));
    }, HOLD_MS);
    return () => clearInterval(id);
  }, [running, mobile, scrollYProgress]);

  const [first, second = ""] = getTagline(brand, locale)
    .split(".")
    .map((x) => x.trim())
    .filter(Boolean);
  const textStyle = { opacity: textOpacity, visibility: textVisibility };
  const line = "line-rise block";

  return (
    <section ref={ref} className="relative motion-safe:md:h-[270svh]">
      <div
        className="flex h-[100svh] min-h-[540px] flex-col overflow-hidden md:sticky md:top-0"
        style={{ paddingTop: "calc(3.5rem + var(--safe-top))" }}
      >
        <div className="relative flex min-h-0 flex-1 flex-col md:block">
          {/* One heading for readers and search engines; the two visible lines sit apart. */}
          <h1 className="sr-only">{`${first}. ${second}.`}</h1>

          <motion.div
            style={textStyle}
            className="flex shrink-0 flex-col justify-end px-5 pb-1 pt-2 md:absolute md:left-0 md:top-0 md:h-[25%] md:w-1/2 md:px-8 md:pb-3"
          >
            <p className="hidden text-ink-soft md:mb-auto md:block md:pt-5">{t("kicker")}</p>
            <p aria-hidden className="display overflow-hidden pb-[0.14em] whitespace-nowrap text-[clamp(1.9rem,11.2vw,4.4rem)] md:text-[min(6.1vw,13svh)]">
              <span className={line}>{first}.</span>
            </p>
          </motion.div>

          <Lens photos={left} shot={shots[0]} side={0} morph={morph} onShoot={() => advance(0)} label={t("nextPhoto")} />
          <Lens photos={right} shot={shots[1]} side={1} morph={morph} onShoot={() => advance(1)} label={t("nextPhoto")} />

          <motion.div
            style={textStyle}
            className="flex shrink-0 flex-col justify-between px-5 pb-4 pt-2 md:absolute md:bottom-0 md:right-0 md:h-[25%] md:w-1/2 md:px-8 md:pb-5 md:pt-3"
          >
            <p aria-hidden className="display overflow-hidden pb-[0.14em] text-right whitespace-nowrap text-[clamp(1.9rem,11.2vw,4.4rem)] md:text-left md:text-[min(6.1vw,13svh)]">
              <span className={line} style={{ animationDelay: "0.3s" }}>
                {second}.
              </span>
            </p>
            <div className="mt-1 flex items-center gap-x-6 md:mt-0">
              <Link href="/contact" className="btn-signal">
                {t("ctaSecondary")}
              </Link>
              <Link href="/work" className="py-3 underline decoration-1 underline-offset-[6px]">
                {t("cta")}
              </Link>
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                aria-label={paused ? t("play") : t("pause")}
                className="ml-auto flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line-strong motion-reduce:hidden"
              >
                <svg aria-hidden viewBox="0 0 12 12" className="h-3 w-3 fill-current">
                  <path d={paused ? "M2 0L11 6L2 12Z" : "M1 0H4V12H1ZM8 0H11V12H8Z"} />
                </svg>
              </button>
            </div>
          </motion.div>

          {finale ? (
            <motion.div
              style={{ clipPath: finaleClip }}
              className="pointer-events-none absolute inset-0 z-20 hidden motion-safe:md:block"
            >
              <motion.div style={{ scale: finaleScale }} className="absolute inset-0 will-change-transform">
                <Image
                  src={finale.url}
                  alt={mediaAlt(finale, locale)}
                  fill
                  sizes="(max-width:768px) 1px, 100vw"
                  className="object-cover"
                  style={{ objectPosition: finale.focus }}
                />
              </motion.div>
            </motion.div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

function Lens({
  photos,
  shot,
  side,
  morph,
  onShoot,
  label,
}: {
  photos: LensPhoto[];
  shot: number;
  side: 0 | 1;
  morph: MotionValue<number>;
  onShoot: () => void;
  label: string;
}) {
  const locale = useLocale() as "de" | "en";
  const reduce = useReducedMotion();
  const radius = useTransform(morph, [0, 1], [FULL, LENS]);
  const clipPath = useMotionTemplate`circle(${radius}% at 50% 50%)`;
  const x = useTransform(morph, [0, 1], ["0%", side === 0 ? "24%" : "-24%"]);
  // Panels are 75% of the stage: a sixth of their height brings both to the middle.
  const y = useTransform(morph, [0, 1], ["0%", side === 0 ? "-16.67%" : "16.67%"]);

  // Only the visible photo loads during the opening; the next one follows once
  // it is over, so decoding never competes with the animation.
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setSettled(true), 1900);
    return () => clearTimeout(id);
  }, []);

  if (!photos.length) return null;
  const n = photos.length;
  const current = shot % n;
  const previous = (shot - 1 + n) % n;

  return (
    <motion.button
      type="button"
      onClick={onShoot}
      aria-label={`${label}: ${mediaAlt(photos[current], locale)}`}
      style={{ x, y, clipPath }}
      className={`relative min-h-0 w-full flex-1 cursor-pointer overflow-hidden will-change-transform md:absolute md:h-3/4 md:w-1/2 ${
        side === 0 ? "md:bottom-0 md:left-0" : "md:right-0 md:top-0"
      }`}
    >
      <span className="lens-open absolute inset-0 block" style={{ animationDelay: side ? "0.28s" : "0.1s" }}>
      {photos.map((p, i) => {
        const role = i === current ? "current" : shot > 0 && i === previous ? "previous" : "idle";
        const at = `at ${p.focus}`;
        const upNext = settled && i === (current + 1) % n;
        if (role === "idle" && !upNext) return null;
        return (
          <motion.span
            key={p.id}
            className="absolute inset-0"
            style={{ zIndex: role === "current" ? 2 : role === "previous" ? 1 : 0 }}
            initial={false}
            animate={{
              clipPath:
                role === "current" && shot > 0 && !reduce
                  ? [`circle(0% ${at})`, `circle(150% ${at})`]
                  : role === "idle"
                    ? `circle(0% ${at})`
                    : `circle(150% ${at})`,
            }}
            transition={role === "current" ? { duration: 1.1, ease: shutterEase } : { duration: 0 }}
          >
            <Image
              src={p.url}
              alt=""
              fill
              priority={i === 0}
              loading={i === 0 ? undefined : "eager"}
              fetchPriority={i === 0 ? "high" : "low"}
              sizes="(max-width:768px) 100vw, 50vw"
              className="object-cover"
              style={{ objectPosition: p.focus }}
            />
          </motion.span>
        );
      })}
      </span>
    </motion.button>
  );
}
