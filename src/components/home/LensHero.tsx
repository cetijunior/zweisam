"use client";

import Image from "next/image";
import {
  animate,
  motion,
  useInView,
  useMotionTemplate,
  useMotionValue,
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
const LENS = 39; // radius once the panel has become a lens
const HOLD_MS = 2800;

/**
 * Two photographers, two lenses: one in colour, one in black and white. Each
 * side changes its photo with an iris. On desktop, scrolling turns both panels
 * into lenses that slide over each other.
 */
export function LensHero({ left, right }: { left: LensPhoto[]; right: LensPhoto[] }) {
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

  const advance = (side: 0 | 1) =>
    setShots(([a, b]) => (side === 0 ? [a + 1, b] : [a, b + 1]));

  useEffect(() => {
    if (!running) return;
    // The side that has changed least goes next, so both get equal time.
    const id = setInterval(() => {
      if (document.hidden) return;
      setShots(([a, b]) => (a <= b ? [a + 1, b] : [a, b + 1]));
    }, HOLD_MS);
    return () => clearInterval(id);
  }, [running]);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const morph = useTransform(scrollYProgress, [0.05, 0.85], [0, reduce || mobile ? 0 : 1]);

  const [first, second = ""] = getTagline(brand, locale)
    .split(".")
    .map((x) => x.trim())
    .filter(Boolean);

  return (
    <section ref={ref} className="relative md:h-[185svh] motion-reduce:md:h-auto">
      <div
        className="flex h-[100svh] min-h-[560px] flex-col overflow-hidden md:sticky md:top-0"
        style={{ paddingTop: "calc(3.5rem + var(--safe-top))" }}
      >
        <div className="relative min-h-0 flex-1">
          <Lens photos={left} shot={shots[0]} side={0} morph={morph} onShoot={() => advance(0)} label={t("nextPhoto")} />
          <Lens photos={right} shot={shots[1]} side={1} morph={morph} onShoot={() => advance(1)} label={t("nextPhoto")} />
        </div>

        <div className="shrink-0 px-5 pb-6 pt-5 md:px-8 md:pb-8 md:pt-6">
          <h1 className="display grid text-[clamp(2.5rem,11.4vw,3.6rem)] md:grid-cols-2 md:text-[clamp(2.8rem,5.5vw,6.4rem)]">
            {[first, second].map((line, i) => (
              <span key={line} className="block overflow-hidden pb-[0.2em]">
                <motion.span
                  className="enter block"
                  initial={reduce ? false : { y: "105%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 1, delay: 0.35 + i * 0.14, ease: shutterEase }}
                >
                  {line}.{" "}
                </motion.span>
              </span>
            ))}
          </h1>
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3 md:mt-5">
            <Link href="/contact" className="btn-signal">
              {t("ctaSecondary")}
            </Link>
            <Link href="/work" className="py-3 underline decoration-1 underline-offset-[6px]">
              {t("cta")}
            </Link>
            <p className="hidden text-ink-soft md:ml-auto md:block">{t("kicker")}</p>
            {reduce ? null : (
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                aria-label={paused ? t("play") : t("pause")}
                className="ml-auto flex h-11 w-11 items-center justify-center rounded-full border border-line-strong md:ml-0"
              >
                <svg aria-hidden viewBox="0 0 12 12" className="h-3 w-3 fill-current">
                  <path d={paused ? "M2 0L11 6L2 12Z" : "M1 0H4V12H1ZM8 0H11V12H8Z"} />
                </svg>
              </button>
            )}
          </div>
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
  // Starts as a small lens (also what the server renders) and opens on load.
  const opening = useMotionValue(20);
  useEffect(() => {
    if (reduce) {
      opening.set(FULL);
      return;
    }
    const run = animate(opening, FULL, { duration: 1.5, delay: 0.15 + side * 0.18, ease: shutterEase });
    return () => run.stop();
  }, [opening, reduce, side]);

  const radius = useTransform([opening, morph], ([o, m]: number[]) => Math.min(o, FULL - (FULL - LENS) * m));
  const clipPath = useMotionTemplate`circle(${radius}% at 50% 50%)`;
  const x = useTransform(morph, [0, 1], ["0%", side === 0 ? "24%" : "-24%"]);

  if (!photos.length) return null;
  const n = photos.length;
  const current = shot % n;
  const previous = (shot - 1 + n) % n;

  return (
    <motion.button
      type="button"
      onClick={onShoot}
      aria-label={`${label}: ${mediaAlt(photos[current], locale)}`}
      style={{ x, clipPath }}
      className={`absolute inset-y-0 w-1/2 cursor-pointer overflow-hidden bg-line ${side === 0 ? "left-0" : "right-0"}`}
    >
      {photos.map((p, i) => {
        const role = i === current ? "current" : shot > 0 && i === previous ? "previous" : "idle";
        const at = `at ${p.focus}`;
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
              sizes="50vw"
              className="object-cover"
              style={{ objectPosition: p.focus }}
            />
          </motion.span>
        );
      })}
    </motion.button>
  );
}
