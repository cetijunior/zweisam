"use client";

import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { Link } from "@/i18n/navigation";
import { shutterEase } from "@/components/motion/lens";
import { ScrollWords } from "@/components/motion/primitives";
import { SERVICE_GROUPS, SERVICES, serviceName } from "@/lib/services";

type Photo = { src: string; alt: string };
const GROUPS = ["couples", "family", "parties", "milestones"] as const;

/**
 * All services as a typographic index with one large photo beside it. Pointing
 * at a name changes the photo with an iris; on phones each group is a dropdown.
 */
export function ServiceIndex({ images }: { images: Record<string, Photo> }) {
  const t = useTranslations("services");
  const locale = useLocale() as "de" | "en";
  const reduce = useReducedMotion();
  const [active, setActive] = useState(SERVICES[0].slug);
  const [open, setOpen] = useState<string>("couples");
  const photo = images[active];

  return (
    <section className="grid md:grid-cols-12">
      <div className="relative sticky top-14 z-10 h-[34svh] overflow-hidden bg-line md:col-span-5 md:h-[calc(100svh-3.5rem)]">
        <AnimatePresence initial={false}>
          {photo ? (
            <motion.div
              key={photo.src}
              className="absolute inset-0"
              initial={reduce ? false : { clipPath: "circle(0% at 50% 45%)", zIndex: 1 }}
              animate={{ clipPath: "circle(100% at 50% 45%)", zIndex: 1 }}
              exit={{ zIndex: 0, transition: { duration: 0.9 } }}
              transition={{ duration: 0.8, ease: shutterEase }}
            >
              <Image src={photo.src} alt={photo.alt} fill sizes="(max-width:768px) 100vw, 42vw" className="object-cover object-[50%_35%]" />
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      <div className="px-5 py-8 md:col-span-7 md:px-10 md:py-12">
        <ScrollWords text={t("title")} className="display max-w-2xl text-[clamp(2.3rem,4.4vw,4.4rem)]" />
        <div className="mt-6 grid md:mt-8 md:grid-cols-2 md:gap-x-10 md:gap-y-7">
          {GROUPS.map((g) => {
            const list = SERVICES.filter((s) => s.group === g);
            const isOpen = open === g;
            return (
              <div key={g} className="border-t border-line-strong md:border-0">
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => {
                      setOpen(isOpen ? "" : g);
                      setActive(list[0].slug);
                    }}
                    className="flex w-full items-center justify-between py-4 text-left font-medium md:pointer-events-none md:py-0 md:pb-1"
                  >
                    {SERVICE_GROUPS[g][locale]}
                    <span aria-hidden className={`text-xl font-light transition-transform duration-300 md:hidden ${isOpen ? "rotate-45" : ""}`}>
                      +
                    </span>
                  </button>
                </h3>
                <ul className={`pb-4 md:block md:pb-0 ${isOpen ? "" : "hidden"}`}>
                  {list.map((s) => (
                    <li key={s.slug}>
                      <Link
                        href={`/services/${s.slug}`}
                        onMouseEnter={() => setActive(s.slug)}
                        onFocus={() => setActive(s.slug)}
                        className={`block py-1.5 font-[family-name:var(--font-heading)] text-[1.55rem] font-medium leading-tight transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] md:py-1 md:text-[clamp(1.4rem,2vw,2rem)] ${
                          active === s.slug ? "md:translate-x-3" : "md:opacity-70"
                        }`}
                      >
                        {serviceName(s, locale)}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
        <Link href="/services" className="mt-6 inline-block py-3 underline decoration-1 underline-offset-[6px]">
          {t("allServices", { count: SERVICES.length })}
        </Link>
      </div>
    </section>
  );
}
