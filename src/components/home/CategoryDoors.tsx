"use client";

import Image from "next/image";
import { useState } from "react";
import { Link } from "@/i18n/navigation";
import { Unveil } from "@/components/motion/unveil";

export type Door = {
  slug: string;
  name: string;
  count: number;
  src: string;
  alt: string;
  strip: number;
  href: string;
};

const CLOSED = 7.5; // width of a closed door, % of the row
const slide = "transition-transform duration-[1000ms] ease-[cubic-bezier(0.65,0,0.15,1)] motion-reduce:transition-none";

/**
 * Every category that has photos, as sliding doors. All doors have the open
 * width and lie on top of each other; opening one only slides its neighbours, so
 * nothing is laid out or resized while it moves. Phones get a picture wall.
 */
export function CategoryDoors({ doors, title, photos }: { doors: Door[]; title: string; photos: string }) {
  const [open, setOpen] = useState(0);
  const wide = 100 - (doors.length - 1) * CLOSED;

  return (
    <section aria-label={title}>
      <div className="grid grid-cols-2 gap-1 py-1 md:hidden">
        {doors.map((d, i) => {
          const full = i % 3 === 0;
          return (
            <Unveil key={d.slug} className={`relative ${full ? "col-span-2 h-[46svh]" : "h-[34svh]"}`}>
              <Link href={d.href} className="absolute inset-0 block">
                <Image src={d.src} alt={d.alt} fill sizes={full ? "130vw" : "90vw"} className="object-cover" style={{ objectPosition: `${d.strip}% 40%` }} />
                <span className={`display absolute bottom-0 left-0 bg-paper px-3.5 pb-2 pt-2.5 text-ink ${full ? "text-[1.8rem]" : "text-[1.15rem]"}`}>
                  {d.name}
                </span>
              </Link>
            </Unveil>
          );
        })}
      </div>

      <div className="relative hidden h-[calc(100svh-3.5rem)] min-h-[560px] overflow-hidden md:block">
        {doors.map((d, i) => {
          const isOpen = i === open;
          const left = i * CLOSED + (i > open ? wide - CLOSED : 0);
          // Closed: shift the photo so the subject stands in the visible strip.
          const shift = isOpen ? 0 : Math.min(wide - CLOSED, Math.max(0, (wide * d.strip) / 100 - CLOSED / 2));
          return (
            <Link
              key={d.slug}
              href={d.href}
              onMouseEnter={() => setOpen(i)}
              onFocus={() => setOpen(i)}
              className={`absolute inset-y-0 left-0 block overflow-hidden focus-visible:outline-offset-[-6px] ${slide}`}
              style={{ width: `${wide}%`, transform: `translateX(${(left / wide) * 100}%)`, zIndex: i }}
            >
              <span className={`absolute inset-0 block ${slide}`} style={{ transform: `translateX(${(-shift / wide) * 100}%)` }}>
                <Image src={d.src} alt={d.alt} fill sizes="75vw" className="object-cover object-[50%_40%]" />
              </span>
              <span className="absolute inset-y-0 left-0 w-1 bg-paper" />
              <span
                aria-hidden
                className={`display absolute left-1 top-0 rotate-180 whitespace-nowrap bg-paper px-2 py-4 text-[1.25rem] text-ink transition-opacity duration-200 [writing-mode:vertical-rl] ${isOpen ? "opacity-0" : "delay-300"}`}
              >
                {d.name}
              </span>
              <span
                className={`absolute bottom-0 left-1 bg-paper px-7 pb-5 pt-6 text-ink transition-transform ease-[cubic-bezier(0.65,0,0.15,1)] motion-reduce:transition-none ${isOpen ? "delay-300 duration-700" : "translate-y-full duration-200"}`}
              >
                <span className="display block whitespace-nowrap text-[clamp(2.4rem,3.8vw,4.2rem)]">{d.name}</span>
                <span className="mt-1 block text-ink-soft">
                  {d.count} {photos}
                </span>
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
