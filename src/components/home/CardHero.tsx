"use client";

import Image from "next/image";
import {
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
import { useBrand } from "@/components/brand/BrandProvider";
import { Lockup } from "@/components/brand/Lockup";
import { Skyline } from "@/components/motion/Skyline";
import { getTagline, mediaAlt } from "@/lib/data/selectors";
import type { MediaItem } from "@/lib/data/types";
import { useIsMobile } from "@/lib/useIsMobile";

export type HeroPhoto = MediaItem & { focus: string };

const HOLD_MS = 4500;

/**
 * The studio's business card at full size: name and skyline on sand, one founder
 * on either side. On desktop, scrolling opens the card down the middle onto the
 * Brandenburg Gate at night. Phones keep the picture changes only.
 */
export function CardHero({ headline, left, right, finale }: { headline: string; left: HeroPhoto[]; right: HeroPhoto[]; finale?: HeroPhoto }) {
  const t = useTranslations("home");
  const locale = useLocale() as "de" | "en";
  const brand = useBrand();
  const reduce = useReducedMotion();
  const mobile = useIsMobile();
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref);
  const [shots, setShots] = useState<[number, number]>([0, 0]);
  const [paused, setPaused] = useState(false);
  // Only the visible photos load during the opening; the next ones follow after it.
  const [settled, setSettled] = useState(false);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const still = Boolean(reduce) || mobile;
  const xLeft = useTransform(scrollYProgress, [0.12, 0.85], ["0%", still ? "0%" : "-101%"]);
  const xRight = useTransform(scrollYProgress, [0.12, 0.85], ["0%", still ? "0%" : "101%"]);
  const cardOpacity = useTransform(scrollYProgress, [0.02, 0.14], [1, still ? 1 : 0]);
  const cardVisibility = useTransform(cardOpacity, (o) => (o < 0.02 ? "hidden" : "visible"));
  const finaleScale = useTransform(scrollYProgress, [0.1, 1], [1.12, 1]);

  useEffect(() => {
    const id = setTimeout(() => setSettled(true), 2200);
    return () => clearTimeout(id);
  }, []);

  const running = inView && settled && !paused && !reduce;
  useEffect(() => {
    if (!running) return;
    // The side that has changed least goes next, so both get equal time.
    const id = setInterval(() => {
      if (document.hidden || (!mobile && scrollYProgress.get() > 0.02)) return;
      setShots(([a, b]) => (a <= b ? [a + 1, b] : [a, b + 1]));
    }, HOLD_MS);
    return () => clearInterval(id);
  }, [running, mobile, scrollYProgress]);

  const tagline = getTagline(brand, locale);

  return (
    <section ref={ref} className="relative motion-safe:md:h-[220svh]">
      <div
        className="flex h-[100svh] min-h-[580px] flex-col overflow-hidden bg-sand md:sticky md:top-0"
        style={{ paddingTop: "calc(3.5rem + var(--safe-top))" }}
      >
        <h1 className="sr-only">{headline}</h1>
        <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
          {finale ? (
            <motion.div style={{ scale: finaleScale }} className="absolute inset-0 hidden will-change-transform motion-safe:md:block">
              <Image
                src={finale.url}
                alt={mediaAlt(finale, locale)}
                fill
                loading="eager"
                fetchPriority="low"
                sizes="(max-width:768px) 1px, 100vw"
                className="object-cover"
                style={{ objectPosition: finale.focus }}
              />
            </motion.div>
          ) : null}

          <div className="order-2 flex min-h-0 flex-1 gap-1 md:absolute md:inset-0 md:gap-0">
            {([left, right] as const).map((photos, side) => (
              <motion.div
                key={side}
                style={{ x: side ? xRight : xLeft }}
                className={`relative h-full flex-1 will-change-transform md:absolute md:inset-y-0 md:w-[calc(50%+1px)] md:bg-sand ${side ? "md:right-0" : "md:left-0"}`}
              >
                <button
                  type="button"
                  onClick={() => setShots(([a, b]) => (side === 0 ? [a + 1, b] : [a, b + 1]))}
                  aria-label={photos.length ? `${t("nextPhoto")}: ${mediaAlt(photos[shots[side] % photos.length], locale)}` : t("nextPhoto")}
                  className={`absolute inset-0 cursor-pointer overflow-hidden focus-visible:outline-offset-[-6px] md:w-[68%] ${side ? "md:left-auto md:right-0" : ""}`}
                >
                  <span className="hero-unveil absolute inset-0 block" style={{ animationDelay: `${0.1 + side * 0.18}s` }}>
                    <Portraits photos={photos} shot={shots[side]} loadNext={settled} />
                  </span>
                </button>
              </motion.div>
            ))}
          </div>

          <motion.div
            style={{ opacity: cardOpacity, visibility: cardVisibility }}
            className="order-1 flex shrink-0 flex-col items-center px-5 pb-5 pt-6 text-center md:pointer-events-none md:absolute md:inset-y-0 md:left-1/2 md:w-[31%] md:-translate-x-1/2 md:justify-center md:p-0"
          >
            <span className="hero-rise contents md:flex md:flex-col md:items-center">
              <Lockup name={brand.studioName} className="text-[4.6rem] md:text-[min(8vw,17svh)]" />
              <Skyline delay={0.7} className="mt-3 w-52 md:mt-6 md:w-[min(19vw,42svh)]" />
              <span className="mt-9 hidden font-[family-name:var(--font-heading)] text-[clamp(1.2rem,1.75vw,1.7rem)] leading-snug md:block">
                {tagline.split(/(?<=\.)\s+/).map((line) => (
                  <span key={line} className="block">{line}</span>
                ))}
              </span>
              <span className="mt-8 hidden items-center gap-3 md:pointer-events-auto md:flex">
                <Link href="/contact" className="btn-solid">{t("ctaSecondary")}</Link>
                <PauseButton paused={paused} onToggle={() => setPaused((p) => !p)} label={paused ? t("play") : t("pause")} />
              </span>
            </span>
          </motion.div>
        </div>

        <div className="relative z-10 flex shrink-0 -translate-y-[var(--consent-h,0px)] items-center gap-3 bg-sand p-3 transition-transform duration-300 motion-reduce:transition-none md:hidden">
          <Link href="/contact" className="btn-solid flex-1">{t("ctaSecondary")}</Link>
          <Link href="/work" className="btn-line flex-1 whitespace-nowrap !px-3">{t("cta")}</Link>
          <PauseButton paused={paused} onToggle={() => setPaused((p) => !p)} label={paused ? t("play") : t("pause")} />
        </div>
      </div>
    </section>
  );
}

function PauseButton({ paused, onToggle, label }: { paused: boolean; onToggle: () => void; label: string }) {
  return (
    <button type="button" onClick={onToggle} aria-label={label} className="flex h-12 w-12 shrink-0 items-center justify-center border border-line-strong transition-colors hover:border-ink motion-reduce:hidden">
      <svg aria-hidden viewBox="0 0 12 12" className="h-2.5 w-2.5 fill-current">
        <path d={paused ? "M2 0L11 6L2 12Z" : "M2 0H4V12H2ZM8 0H10V12H8Z"} />
      </svg>
    </button>
  );
}

/** One founder's portraits, dissolving slowly into one another. */
function Portraits({ photos, shot, loadNext }: { photos: HeroPhoto[]; shot: number; loadNext: boolean }) {
  const reduce = useReducedMotion();
  const n = photos.length;
  if (!n) return null;
  const current = shot % n;
  return photos.map((p, i) => {
    const isCurrent = i === current;
    const isPrevious = shot > 0 && i === (current - 1 + n) % n;
    const isNext = loadNext && i === (current + 1) % n;
    if (!isCurrent && !isPrevious && !isNext) return null;
    return (
      <motion.span
        key={p.id}
        className="absolute inset-0 block"
        style={{ zIndex: isCurrent ? 2 : isPrevious ? 1 : 0 }}
        initial={false}
        animate={{ opacity: isCurrent || isPrevious ? 1 : 0, scale: isCurrent || isPrevious ? 1 : 1.05 }}
        transition={isCurrent && shot > 0 && !reduce ? { opacity: { duration: 1.4, ease: "easeInOut" }, scale: { duration: 2.4, ease: [0.22, 1, 0.36, 1] } } : { duration: 0 }}
      >
        <Image
          src={p.url}
          alt=""
          fill
          priority={i === 0}
          loading={i === 0 ? undefined : "eager"}
          fetchPriority={i === 0 ? "high" : "low"}
          sizes="(max-width:768px) 90vw, 55vw"
          className="object-cover"
          style={{ objectPosition: p.focus }}
        />
      </motion.span>
    );
  });
}
