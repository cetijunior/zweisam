"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useBrand } from "@/components/brand/BrandProvider";
import { Skyline } from "@/components/motion/Skyline";
import { ScrollWords } from "@/components/motion/primitives";
import { whatsappUrl } from "@/lib/contact";

/** One question, two ways to answer it. Closes the home and service pages. */
export function ClosingCta({ waText, type }: { waText?: string; type?: string }) {
  const t = useTranslations("home");
  const tc = useTranslations("contact");
  const brand = useBrand();
  return (
    <section className="overflow-hidden bg-sand px-5 pt-12 text-center text-ink md:pt-20">
      <ScrollWords text={t("inquireHeadline")} className="display text-[clamp(3.2rem,8vw,8.5rem)]" />
      <div className="mx-auto mt-7 flex max-w-md flex-col justify-center gap-3 sm:flex-row md:mt-9">
        {brand.whatsapp ? (
          <a
            href={whatsappUrl(brand.whatsapp, waText ?? tc("compose.quick", { studio: brand.studioName }))}
            target="_blank"
            rel="noreferrer"
            className="btn-solid sm:flex-1"
          >
            WhatsApp
          </a>
        ) : null}
        <Link href={type ? { pathname: "/contact", query: { type } } : "/contact"} className="btn-line sm:flex-1">
          {t("inquireForm")}
        </Link>
      </div>
      <Skyline className="mx-auto mt-10 block w-[min(88vw,44rem)] md:mt-12" />
    </section>
  );
}
