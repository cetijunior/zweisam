"use client";

import { motion, useReducedMotion } from "motion/react";

export const calmEase = [0.65, 0, 0.15, 1] as const;

/**
 * A photo is unveiled from below while it settles into its frame. Slow and even.
 * `now`: for the top of a page, in CSS from the first paint instead of when the scripts arrive.
 */
export function Unveil({
  children,
  className,
  delay = 0,
  now = false,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  now?: boolean;
}) {
  const reduce = useReducedMotion();
  if (now) {
    return (
      <div className={className}>
        <div className="hero-unveil relative h-full w-full overflow-hidden" style={{ animationDelay: `${delay}s` }}>
          {children}
        </div>
      </div>
    );
  }
  // The wrapper is observed: a fully clipped element would never count as visible.
  return (
    <motion.div className={className} initial={reduce ? false : "closed"} whileInView="open" viewport={{ once: true, amount: 0.15 }}>
      <motion.div
        className="enter relative h-full w-full overflow-hidden"
        variants={{ closed: { clipPath: "inset(100% 0% 0% 0%)" }, open: { clipPath: "inset(0% 0% 0% 0%)" } }}
        transition={{ duration: 1.3, delay, ease: calmEase }}
      >
        <motion.div
          className="enter h-full w-full"
          variants={{ closed: { scale: 1.1 }, open: { scale: 1 } }}
          transition={{ duration: 1.7, delay, ease: calmEase }}
        >
          {children}
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
