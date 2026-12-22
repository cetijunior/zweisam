"use client";

import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useRef } from "react";

export const shutterEase = [0.76, 0, 0.24, 1] as const;

/**
 * The studio's signature move: a photo opens like an aperture, from a circle to
 * the full frame. circle(71%) from the centre always covers a rectangle's corners.
 */
export function Aperture({
  children,
  className,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduce = useReducedMotion();
  // The wrapper is what gets observed: a clipped element would hide itself from
  // the viewport check and never open.
  return (
    <motion.div className={className} initial={reduce ? false : "closed"} whileInView="open" viewport={{ once: true, amount: 0.2 }}>
      <motion.div
        className="enter relative h-full w-full overflow-hidden"
        variants={{ closed: { clipPath: "circle(14% at 50% 50%)" }, open: { clipPath: "circle(71% at 50% 50%)" } }}
        transition={{ duration: 1.2, delay, ease: shutterEase }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

function LitWord({
  children,
  progress,
  range,
}: {
  children: string;
  progress: MotionValue<number>;
  range: [number, number];
}) {
  const opacity = useTransform(progress, range, [0.22, 1]);
  return <motion.span className="enter" style={{ opacity }}>{children} </motion.span>;
}

/** Copy that is exposed word by word as it scrolls through the viewport. */
export function LitText({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.9", "end 0.6"],
  });
  // Three words at a time: a third of the scroll-linked updates, same reading rhythm.
  const all = text.split(" ");
  const words = Array.from({ length: Math.ceil(all.length / 3) }, (_, i) => all.slice(i * 3, i * 3 + 3).join(" "));
  return (
    <p ref={ref} className={className}>
      {words.map((w, i) => (
            <LitWord
              key={i}
              progress={scrollYProgress}
              range={[i / words.length, Math.min(1, (i + 1.5) / words.length)]}
            >
              {w}
            </LitWord>
          ))}
    </p>
  );
}

/** Vertical counter-drift for a column of photos. */
export function Drift({
  children,
  className,
  by = 60,
}: {
  children: React.ReactNode;
  className?: string;
  by?: number;
}) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [by, -by]);
  return (
    <div ref={ref} className={className}>
      <motion.div style={{ y }} className="will-change-transform">{children}</motion.div>
    </div>
  );
}

const SKYLINE = [
  // Church, dome, Brandenburg Gate, tower, city blocks, cathedral
  "M222 1083H246V1065H284V1030H290V1010H295L297 981L299 1010H303V1030H309V1058H321V1046H336V1024A28 20 0 0 1 390 1024V1046H405V1083H426V1036L418 1024L428 1010H470L476 1002L474 992L484 990L487 976L490 990L500 992L498 1002L504 1010H552L558 1024L550 1036V1083H565V1066L601 1044L611 1066H617L624 896",
  "M632 896L638 1075H658V1002H690V1058H710V1036H763V1066H790V1040H821V1017A32 34 0 0 1 885 1017V1040H922V1066H947V1019H978V1066H1005V1083H1033",
  "M627 858V764M627 858A19 19 0 1 1 626.9 858",
  "M436 1083V1040H447V1083M456 1083V1040H466V1083M477 1083V1040H497V1083M507 1083V1040H517V1083M527 1083V1040H538V1083",
  "M847 984V970H853V956V970H859V984",
];

/** The skyline from the logo, drawn as one line while it scrolls into view. */
export function Skyline({ className }: { className?: string }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end 0.7"] });
  const draw = useTransform(scrollYProgress, [0.1, 1], [0, 1]);
  return (
    <div ref={ref} aria-hidden className={`flex items-end text-ink ${className ?? ""}`}>
      <motion.span
        style={reduce ? undefined : { scaleX: draw }}
        className="mb-[0.6%] h-[1.5px] flex-1 origin-left bg-current md:mb-[0.35%]"
      />
      <svg viewBox="222 756 811 332" className="w-[88vw] max-w-[620px] shrink-0" fill="none" stroke="currentColor" strokeWidth="2.6">
        {SKYLINE.map((d) => (
          <motion.path key={d} d={d} style={reduce ? undefined : { pathLength: draw }} />
        ))}
      </svg>
      <motion.span
        style={reduce ? undefined : { scaleX: draw }}
        className="mb-[0.6%] h-[1.5px] flex-1 origin-right bg-current md:mb-[0.35%]"
      />
    </div>
  );
}
