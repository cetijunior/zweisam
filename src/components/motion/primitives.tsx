"use client";

import { motion, useReducedMotion } from "motion/react";

const ease = [0.22, 1, 0.36, 1] as const;

/** Section entrance — rises + clears as it enters. `now`: at the top of a page, in CSS from the first paint. */
export function Reveal({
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
  if (now) return <div className={`hero-rise ${className ?? ""}`} style={{ animationDelay: `${delay}s` }}>{children}</div>;
  return (
    <motion.div
      className={`enter ${className ?? ""}`}
      initial={
        reduce ? false : { opacity: 0, y: 28 }
      }
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-8%" }}
      transition={{ duration: 0.95, delay, ease }}
    >
      {children}
    </motion.div>
  );
}

/** The page headline, word by word. CSS only: it starts with the first paint, not when the scripts arrive. */
export function KineticWords({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  const words = text.split(" ");

  return (
    <h1 className={className}>
      {words.map((word, i) => (
        <span
          key={`${word}-${i}`}
          className="-mb-[0.25em] -mt-[0.15em] inline-flex overflow-hidden pb-[0.25em] pt-[0.15em] align-bottom"
        >
          <span className="word-rise inline-block" style={{ animationDelay: `${i * 0.09}s` }}>
            {word}
            {i < words.length - 1 ? "\u00A0" : ""}
          </span>
        </span>
      ))}
    </h1>
  );
}

/** Scroll-triggered word stagger for section titles */
export function ScrollWords({
  text,
  className,
  as: Tag = "h2",
}: {
  text: string;
  className?: string;
  as?: "h2" | "h3" | "p";
}) {
  const words = text.split(" ");

  return (
    <Tag className={className}>
      <motion.span
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-12%" }}
        variants={{ show: { transition: { staggerChildren: 0.05 } } }}
        className="inline"
      >
        {words.map((word, i) => (
          <span
            key={`${word}-${i}`}
            className="-mb-[0.25em] -mt-[0.15em] inline-flex overflow-hidden pb-[0.25em] pt-[0.15em] align-bottom"
          >
            <motion.span
              className="enter inline-block"
              variants={{
                hidden: { y: "115%", opacity: 0 },
                show: {
                  y: "0%",
                  opacity: 1,
                  transition: { duration: 1.15, ease },
                },
              }}
            >
              {word}
              {i < words.length - 1 ? "\u00A0" : ""}
            </motion.span>
          </span>
        ))}
      </motion.span>
    </Tag>
  );
}
