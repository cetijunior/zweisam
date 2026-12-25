import { getTranslations } from "next-intl/server";
import { ScrollWords } from "@/components/motion/primitives";

const STEPS = ["write", "plan", "photos"] as const;

/** From the first message to the gallery, in three short steps. */
export async function HowItWorks() {
  const t = await getTranslations("how");
  return (
    <section className="px-5 py-12 md:px-8 md:py-20">
      <ScrollWords text={t("title")} className="display text-[clamp(2.5rem,4.4vw,4.6rem)]" />
      <ol className="mt-7 grid gap-x-8 md:mt-10 md:grid-cols-3">
        {STEPS.map((step, i) => (
          <li key={step} className="grid grid-cols-[2.75rem_1fr] border-t border-line-strong py-5 md:block md:py-6">
            <span aria-hidden className="display text-[1.9rem] leading-none text-accent md:text-[2.6rem]">{i + 1}</span>
            <div className="md:mt-5">
              <h3 className="heading text-xl md:text-2xl">{t(`${step}.title`)}</h3>
              <p className="mt-1.5 max-w-sm leading-relaxed text-ink-soft">{t(`${step}.body`)}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
