"use client";

import Script from "next/script";
import { useTranslations } from "next-intl";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";

const GA_ID = process.env.NEXT_PUBLIC_GA_ID ?? "G-MVTBXEQFV5";
const KEY = "klick-consent";
/** Fired by the footer "Cookie settings" link to reopen the banner. */
export const OPEN_CONSENT_EVENT = "klick:open-consent";

type Choice = "granted" | "denied" | null;

function readChoice(): Choice {
  try {
    const v = localStorage.getItem(KEY);
    return v === "granted" || v === "denied" ? v : null;
  } catch {
    return null;
  }
}

/** Google Analytics loads only after the visitor accepts (required in Germany). */
export function Analytics() {
  const t = useTranslations("consent");
  const [choice, setChoice] = useState<Choice>(null);
  const [open, setOpen] = useState(false);
  const banner = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const c = readChoice();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setChoice(c);
    setOpen(c === null);
    const reopen = () => setOpen(true);
    window.addEventListener(OPEN_CONSENT_EVENT, reopen);
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, reopen);
  }, []);

  // On phones the banner lies along the bottom edge; buttons down there move up by its height.
  useEffect(() => {
    const el = banner.current;
    if (!open || !el) return;
    const root = document.documentElement;
    const ro = new ResizeObserver(() => root.style.setProperty("--consent-h", `${el.offsetHeight}px`));
    ro.observe(el);
    return () => {
      ro.disconnect();
      root.style.removeProperty("--consent-h");
    };
  }, [open]);

  function decide(c: "granted" | "denied") {
    try {
      localStorage.setItem(KEY, c);
    } catch {}
    if (c === "denied" && choice === "granted") {
      // Remove GA cookies and reload so the tag is gone.
      document.cookie.split(";").forEach((ck) => {
        const name = ck.split("=")[0].trim();
        if (name.startsWith("_ga")) {
          document.cookie = `${name}=; Max-Age=0; path=/; domain=.${location.hostname.replace(/^www\./, "")}`;
          document.cookie = `${name}=; Max-Age=0; path=/`;
        }
      });
      location.reload();
      return;
    }
    setChoice(c);
    setOpen(false);
  }

  return (
    <>
      {choice === "granted" && GA_ID ? (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
          <Script id="ga-init" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}',{anonymize_ip:true});`}
          </Script>
        </>
      ) : null}

      <AnimatePresence>
        {open ? (
          <motion.div
            ref={banner}
            role="dialog"
            aria-label={t("title")}
            initial={{ opacity: 0, y: 0 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="dark fixed inset-x-0 bottom-0 z-[45] pb-[calc(0.75rem+var(--safe-bottom))] md:bottom-auto md:top-[calc(3.5rem+var(--safe-top))] md:pb-3 flex flex-col gap-3 bg-espresso px-5 pt-3 text-bone md:flex-row md:items-center md:justify-between md:gap-8 md:px-8"
          >
            <p className="text-xs leading-snug md:text-sm">
              {t("body")}{" "}
              <Link href="/datenschutz" className="underline underline-offset-2">
                {t("more")}
              </Link>
            </p>
            <div className="flex shrink-0 gap-2 [&>button]:!min-h-11 [&>button]:flex-1 [&>button]:!py-1.5 [&>button]:text-sm">
              <button type="button" onClick={() => decide("granted")} className="btn-line">
                {t("accept")}
              </button>
              <button type="button" onClick={() => decide("denied")} className="btn-line">
                {t("decline")}
              </button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}

export function ConsentLink({ className, label }: { className?: string; label: string }) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => window.dispatchEvent(new Event(OPEN_CONSENT_EVENT))}
    >
      {label}
    </button>
  );
}
