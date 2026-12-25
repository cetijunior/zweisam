"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { useLocale } from "next-intl";
import type { CSSProperties } from "react";
import { calmEase } from "@/components/motion/unveil";
import { mediaAlt } from "@/lib/data/selectors";
import type { MediaItem } from "@/lib/data/types";

/** Uncropped photos in justified rows; each one opens like a shutter blade. */
export function PhotoRows({ media, onOpen }: { media: MediaItem[]; onOpen: (index: number) => void }) {
  const locale = useLocale() as "de" | "en";
  const reduce = useReducedMotion();
  return (
    <div className="photo-rows">
      {media.map((m, i) => (
        <motion.button
          key={m.id}
          type="button"
          onClick={() => onOpen(i)}
          style={{ "--ar": (m.width / m.height).toFixed(4) } as CSSProperties}
          className="group relative block overflow-hidden focus-visible:z-10 focus-visible:outline-offset-[-4px]"
          initial={reduce ? false : "closed"}
          whileInView="open"
          viewport={{ once: true, amount: 0.1 }}
        >
          <motion.span
            className="enter absolute inset-0"
            variants={{ closed: { clipPath: "inset(0% 0% 100% 0%)" }, open: { clipPath: "inset(0% 0% 0% 0%)" } }}
            transition={{ duration: 0.9, delay: (i % 3) * 0.08, ease: calmEase }}
          >
          <Image
            src={m.url}
            alt={mediaAlt(m, locale)}
            fill
            // Phones show two or three photos a row.
            sizes="(max-width:768px) 50vw, 45vw"
            className="object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.035]"
          />
          </motion.span>
        </motion.button>
      ))}
    </div>
  );
}
