"use client";

import { useTranslations } from "next-intl";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { DrawLine, Reveal, ScrollWords } from "@/components/motion/primitives";
import { FAQ_KEYS } from "@/lib/faq";


/** Endless ribbon of what the studio photographs */
function SectionHead({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <Reveal>
      <p className="mb-3 text-sm text-muted">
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

export function Faq() {
  const t = useTranslations("faq");
  const [open, setOpen] = useState<string | null>("q1");
  return (
    <section className="border-t border-line py-8 md:py-14">
      <div className="mx-auto grid max-w-[1600px] gap-10 px-5 md:grid-cols-12 md:px-8">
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
