"use client";

import Image from "next/image";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
import { Aperture } from "@/components/motion/lens";
import { KineticWords, Reveal } from "@/components/motion/primitives";

type Photo = { src: string; alt: string; ratio?: number; focus?: string };

export function AboutContent({
  headline,
  photographers,
  body,
  left,
  right,
  strip,
  stripTitle,
  shoots,
  values,
  cta,
}: {
  headline: string;
  photographers: string;
  body: string;
  left: Photo;
  right: Photo;
  strip: Photo[];
  stripTitle: string;
  shoots: { href: string; label: string }[];
  values: { label: string; text: string }[];
  cta: string;
}) {
  return (
    <div>
      <section className="grid items-center gap-x-10 gap-y-7 px-5 pb-10 pt-20 md:min-h-[92svh] md:grid-cols-2 md:px-8 md:pb-14 md:pt-20">
        {/* Two lenses, overlapping: the couple behind the camera. */}
        <div className="flex justify-center md:order-2">
          {[left, right].map((p, i) => (
            <Aperture key={p.src} delay={0.1 + i * 0.18} className={`w-[56%] shrink-0 ${i ? "-ml-[12%] mt-[14%]" : "relative z-10"}`}>
              <span className="relative block aspect-square overflow-hidden rounded-full">
                <Image src={p.src} alt={p.alt} fill priority sizes="(max-width:768px) 56vw, 28vw" className="object-cover" style={{ objectPosition: p.focus }} />
              </span>
            </Aperture>
          ))}
        </div>
        <div>
          <KineticWords text={headline} className="display text-[clamp(3rem,7vw,7.2rem)]" />
          <p className="mt-6 max-w-xl text-lg leading-relaxed md:text-xl">{body}</p>
          <p className="display mt-6 text-2xl md:text-3xl">{photographers}</p>
        </div>
      </section>

      <Filmstrip photos={strip} title={stripTitle} shoots={shoots} />

      <section className="px-5 py-10 md:px-8 md:py-16">
        <div className="grid gap-8 md:grid-cols-3 md:gap-10">
          {values.map((v, i) => (
            <Reveal key={v.label} delay={i * 0.08}>
              <h2 className="display text-[clamp(2.4rem,4.4vw,4.4rem)]">{v.label}</h2>
              <p className="mt-3 max-w-sm leading-relaxed md:text-lg">{v.text}</p>
            </Reveal>
          ))}
        </div>
        <Link href="/contact" className="btn-signal mt-8 md:mt-12">
          {cta}
        </Link>
      </section>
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
      className="on-ink relative bg-[#161613] text-[#efeae4]"
      style={pinned ? { height: `calc(100svh + ${travel}px)` } : undefined}
    >
      <div className={pinned ? "sticky top-0 flex h-[100svh] flex-col overflow-hidden pt-14" : "py-8"}>
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-1 px-5 pb-4 pt-3 md:px-8">
          <h2 className="display text-[clamp(2rem,4vw,4rem)]">{title}</h2>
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
