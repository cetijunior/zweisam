import { getTranslations } from "next-intl/server";
import { FaqJsonLd } from "@/components/seo/StudioJsonLd";
import { FAQ_KEYS } from "@/lib/faq";

export async function Faq() {
  const t = await getTranslations("faq");
  const items = FAQ_KEYS.map((k) => ({ q: t(`items.${k}.q`), a: t(`items.${k}.a`) }));
  return (
    <section className="grid gap-6 border-t border-line px-5 py-10 md:grid-cols-12 md:px-8 md:py-16">
      <FaqJsonLd items={items} />
      <h2 className="display text-[clamp(2.5rem,4.4vw,4.6rem)] md:col-span-5">{t("title")}</h2>
      <div className="md:col-span-7">
        {items.map((i) => (
          <Fold key={i.q} title={i.q}>{i.a}</Fold>
        ))}
      </div>
    </section>
  );
}

/** A native dropdown: works without JavaScript and is found by in-page search. */
export function Fold({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <details className="group border-b border-line-strong">
      <summary className="heading flex cursor-pointer list-none items-center justify-between gap-6 py-4 text-xl md:text-2xl [&::-webkit-details-marker]:hidden">
        {title}
        <span aria-hidden className="font-[family-name:var(--font-body)] text-2xl font-light transition-transform duration-300 group-open:rotate-45">+</span>
      </summary>
      <div className="max-w-2xl pb-6 leading-relaxed text-ink-soft">{children}</div>
    </details>
  );
}
