"use client";

import Image from "next/image";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
import { Unveil } from "@/components/motion/unveil";
import { KineticWords } from "@/components/motion/primitives";

type Photo = { src: string; alt: string; ratio?: number; focus?: string };

export function AboutContent({
  headline,
  body,
  left,
  right,
  strip,
  stripTitle,
  shoots,
}: {
  headline: string;
  body: string;
  left: Photo;
  right: Photo;
  strip: Photo[];
  stripTitle: string;
  shoots: { href: string; label: string }[];
}) {
  return (
    <div>
      <section className="grid pt-[calc(3.5rem+var(--safe-top))] md:min-h-[100svh] md:grid-cols-2">
        <div className="grid grid-cols-2 md:order-2">
          {[left, right].map((p, i) => (
            <Unveil now key={p.src} delay={i * 0.15} className="relative h-[52svh] md:h-full">
              <Image src={p.src} alt={p.alt} fill priority sizes="(max-width:768px) 80vw, 50vw" className="object-cover" style={{ objectPosition: p.focus }} />
            </Unveil>
          ))}
        </div>
        <div className="flex flex-col justify-between gap-8 bg-sand px-5 py-8 text-ink md:px-8 md:py-10">
          <KineticWords text={headline} className="display text-[clamp(2.9rem,5.6vw,6.4rem)]" />
          <p className="max-w-xl text-lg leading-snug md:text-xl">{body}</p>
        </div>
      </section>

      <Filmstrip photos={strip} title={stripTitle} shoots={shoots} />
    </div>
  );
}

/**
 * Colour and black-and-white frames in turn. Desktop: the strip is pinned and
 * travels sideways with the scroll. Touch and reduced motion: a normal swipe rail.
 */
function Filmstrip({
  photos,
  title,
  shoots,
}: {
  photos: Photo[];
  title: string;
  shoots: { href: string; label: string }[];
}) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const [travel, setTravel] = useState(0);

  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    const wide = window.matchMedia("(min-width: 768px) and (pointer: fine)");
    const measure = () => setTravel(wide.matches && !reduce ? Math.max(0, el.scrollWidth - window.innerWidth) : 0);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [reduce]);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], [0, -travel]);
  const pinned = travel > 0;

  return (
    <section
      ref={ref}
      className="on-ink relative bg-espresso text-bone"
      style={pinned ? { height: `calc(100svh + ${travel}px)` } : undefined}
    >
      <div className={pinned ? "sticky top-0 flex h-[100svh] flex-col overflow-hidden pt-14" : "py-8"}>
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-1 px-5 pb-4 pt-3 md:px-8">
          <h2 className="display text-[clamp(2rem,3.4vw,3.6rem)]">{title}</h2>
          <p className="flex flex-wrap gap-x-6">
            {shoots.map((s) => (
              <Link key={s.href} href={s.href} className="py-2 underline decoration-1 underline-offset-[6px]">
                {s.label}
              </Link>
            ))}
          </p>
        </div>
        <motion.div
          ref={rail}
          style={{ x }}
          {...(pinned ? {} : { tabIndex: 0, role: "group", "aria-label": title })}
          className={`flex gap-1 md:gap-2 ${pinned ? "min-h-0 w-max flex-1 pb-2" : "h-scroll h-[58svh]"}`}
        >
          {photos.map((p) => (
            <div key={p.src} className={`relative h-full shrink-0 ${pinned ? "" : "max-w-[86vw]"}`} style={{ aspectRatio: p.ratio }}>
              <Image src={p.src} alt={p.alt} fill sizes="(max-width:768px) 90vw, 60vw" className="object-cover" />
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
