"use client";

import { useLocale, useTranslations } from "next-intl";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import { useState } from "react";
import { Link } from "@/i18n/navigation";
import { DrawLine, Reveal, ScrollWords } from "@/components/motion/primitives";
import { FAQ_KEYS } from "@/lib/faq";
import { SERVICES } from "@/lib/services";

const SERVICE_COUNT = SERVICES.length;

/** Endless ribbon of what the studio photographs */
export function Marquee() {
  const t = useTranslations("home");
  const reduce = useReducedMotion();
  const words = t.raw("marquee") as string[];
  const row = [...words, ...words];

  return (
    <div
      aria-hidden
      className="overflow-hidden border-y border-line bg-paper-elevated py-5 md:py-7"
    >
      <motion.div
        className="flex w-max gap-10 whitespace-nowrap md:gap-14"
        animate={reduce ? undefined : { x: ["0%", "-50%"] }}
        transition={{ duration: 38, ease: "linear", repeat: Infinity }}
      >
        {row.map((w, i) => (
          <span
            key={i}
            className="flex items-center gap-10 font-[family-name:var(--font-heading)] text-2xl font-medium tracking-tight md:gap-14 md:text-4xl"
          >
            {i % 2 ? (
              <span className="font-[family-name:var(--font-heading)] font-normal  text-accent">
                {w}
              </span>
            ) : (
              w
            )}
            <span className="text-base text-muted">✦</span>
          </span>
        ))}
      </motion.div>
    </div>
  );
}

function SectionHead({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <Reveal>
      <p className="mb-3 text-[0.65rem] uppercase tracking-[0.28em] text-muted sm:text-[0.68rem]">
        {eyebrow}
      </p>
      <ScrollWords
        text={title}
        className="max-w-3xl font-[family-name:var(--font-heading)] text-[1.85rem] font-medium leading-[1.08] tracking-tight sm:text-3xl md:text-5xl"
      />
      <DrawLine className="mt-6 max-w-16" />
    </Reveal>
  );
}

/**
 * Every service as a compact photo tile, so the landing page shows the full
 * range of occasions at a glance.
 */
export function Services({ images = {} }: { images?: Record<string, { src: string; alt: string }> }) {
  const t = useTranslations("services");
  const locale = useLocale() as "de" | "en";
  return (
    <section className="py-8 md:py-14">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-[family-name:var(--font-heading)] text-[1.7rem] font-medium leading-tight tracking-tight sm:text-3xl md:text-5xl">
            {t("title")}
          </h2>
          <Link href="/services" className="btn-ghost shrink-0 pb-1 text-[0.62rem]">
            {t("allServices", { count: SERVICE_COUNT })}
          </Link>
        </div>

        <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 md:mt-8 lg:grid-cols-5">
          {SERVICES.map((s, i) => {
            const img = images[s.slug];
            const name = locale === "de" ? s.nameDe : s.nameEn;
            return (
              <li key={s.slug}>
                <Reveal delay={(i % 5) * 0.04}>
                  <Link
                    href={`/services/${s.slug}`}
                    className="group relative block aspect-[4/5] overflow-hidden bg-line"
                  >
                    {img ? (
                      <Image
                        src={img.src}
                        alt={img.alt}
                        fill
                        sizes="(max-width:640px) 50vw, (max-width:1024px) 33vw, 20vw"
                        className="object-cover transition duration-[1.1s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                      />
                    ) : null}
                    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent p-3 pt-10 sm:p-4 sm:pt-12">
                      <span className="block font-[family-name:var(--font-heading)] text-base font-medium leading-tight text-white sm:text-lg">
                        {name}
                      </span>
                    </span>
                  </Link>
                </Reveal>
              </li>
            );
          })}
        </ul>

        <div className="mt-5 md:mt-8">
          <Link href="/contact" className="btn-line">
            {t("cta")} →
          </Link>
        </div>
      </div>
    </section>
  );
}

export function Faq() {
  const t = useTranslations("faq");
  const [open, setOpen] = useState<string | null>("q1");
  return (
    <section className="border-t border-line py-8 md:py-14">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 md:grid-cols-12 md:px-8">
        <div className="md:col-span-4">
          <SectionHead eyebrow={t("eyebrow")} title={t("title")} />
        </div>
        <div className="md:col-span-7 md:col-start-6">
          {FAQ_KEYS.map((key) => {
            const isOpen = open === key;
            return (
              <div key={key} className="border-b border-line">
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`faq-${key}`}
                    onClick={() => setOpen(isOpen ? null : key)}
                    className="flex w-full items-center justify-between gap-6 py-5 text-left font-[family-name:var(--font-heading)] text-base font-medium tracking-tight md:py-6 md:text-lg"
                  >
                    {t(`items.${key}.q`)}
                    <motion.span
                      aria-hidden
                      animate={{ rotate: isOpen ? 45 : 0 }}
                      className="text-xl font-light text-muted"
                    >
                      +
                    </motion.span>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {isOpen ? (
                    <motion.div
                      id={`faq-${key}`}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="max-w-xl pb-6 text-sm leading-relaxed text-ink-soft md:text-base">
                        {t(`items.${key}.a`)}
                      </p>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
