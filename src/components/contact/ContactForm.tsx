"use client";

import { useLocale, useTranslations } from "next-intl";
import { FormEvent, useEffect, useRef, useState } from "react";
import { useMounted } from "@/lib/useMounted";
import { useQueryParam } from "@/lib/useQueryParam";
import { Link } from "@/i18n/navigation";
import { useBrand } from "@/components/brand/BrandProvider";
import { getService, SERVICES, serviceName } from "@/lib/services";
import { formatPhone, mailtoUrl, whatsappUrl } from "@/lib/contact";
import {
  Reveal,
  ScrollWords,
} from "@/components/motion/primitives";

/** Event types used in links before every service had its own entry. */
const LEGACY_TYPES: Record<string, string> = {
  couples: "paarshooting-berlin",
  "gender-reveal": "gender-reveal-fotograf-berlin",
  birthdays: "geburtstag-fotograf-berlin",
  kids: "kindergeburtstag-fotograf-berlin",
};

export function ContactForm() {
  const t = useTranslations("contact");
  const brand = useBrand();
  const locale = useLocale() as "de" | "en";
  const typeParam = useQueryParam("type") ?? "";
  const initialType = LEGACY_TYPES[typeParam] ?? typeParam;
  const [sent, setSent] = useState<{ via: "whatsapp" | "email"; subject: string; text: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const sentRef = useRef<HTMLDivElement>(null);
  const mounted = useMounted();
  const hasWhatsapp = Boolean(brand.whatsapp);

  // The note replaces a long form: bring it into view and have it read out.
  useEffect(() => {
    if (sent) sentRef.current?.focus();
  }, [sent]);

  /** Opens WhatsApp (primary) or the email app with the inquiry pre-written. */
  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const via = hasWhatsapp && submitter?.value !== "email" ? "whatsapp" : "email";
    const form = new FormData(e.currentTarget);
    if (form.get("company")) return; // honeypot

    const eventKey = String(form.get("eventType") ?? "other");
    const service = getService(eventKey);
    const eventLabel = service ? serviceName(service, locale) : t("eventTypes.other");
    const date = String(form.get("eventDate") ?? "");
    const lines = [
      t("compose.greeting", { studio: brand.studioName }),
      "",
      `${t("name")}: ${form.get("name")}`,
      form.get("email") ? `${t("email")}: ${form.get("email")}` : null,
      `${t("eventType")}: ${eventLabel}`,
      date ? `${t("eventDate")}: ${date}` : null,
      "",
      String(form.get("message") ?? ""),
    ].filter((l) => l !== null);
    const text = lines.join("\n").trim();
    const subject = t("compose.subject", { event: eventLabel });

    if (via === "whatsapp") {
      window.open(whatsappUrl(brand.whatsapp, text), "_blank", "noopener");
    } else {
      window.location.href = mailtoUrl(brand.email, subject, text);
    }
    setCopied(false);
    setSent({ via, subject, text });

    // Keep a copy in the dashboard too (best effort; needs a valid email).
    void fetch("/api/inquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.get("name"),
        email: form.get("email"),
        eventType: eventKey,
        eventDate: date,
        message: form.get("message"),
        consent: form.get("consent") === "on",
        locale,
      }),
    }).catch(() => undefined);
  }

  return (
    <div className="overflow-hidden">
      <section className="mx-auto grid max-w-[1600px] gap-8 px-5 pb-12 pt-20 md:grid-cols-12 md:gap-10 md:px-8 md:pb-16 md:pt-28">
        {/* Left panel */}
        <div className="md:col-span-5 md:sticky md:top-28 md:self-start">
          <Reveal>
            <ScrollWords as="h1" text={t("subtitle")} className="display text-[clamp(2.7rem,4.8vw,5.4rem)]" />
            <p className="mt-4 flex items-center gap-2.5 text-sm text-muted">
              {t("response")}
            </p>
          </Reveal>

          <Reveal delay={0.1} className="mt-6 space-y-5">
            {hasWhatsapp ? (
              <div>
                <p className="text-sm text-muted">
                  {t("labelWhatsapp")} · {t("preferred")}
                </p>
                <a
                  href={whatsappUrl(brand.whatsapp, t("compose.quick", { studio: brand.studioName }))}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex items-center gap-2.5 bg-mocha px-5 py-3 text-sm font-medium text-bone transition hover:bg-espresso"
                >
                  <WhatsappIcon />
                  {formatPhone(brand.whatsapp)}
                </a>
              </div>
            ) : null}
            <InfoRow label={t("labelEmail")} value={brand.email} href={`mailto:${brand.email}`} />
            {brand.phone ? (
              <InfoRow
                label={t("labelPhone")}
                value={brand.phone}
                href={`tel:${brand.phone.replace(/\s/g, "")}`}
              />
            ) : null}
            <InfoRow
              label={t("labelSocial")}
              value={brand.handle}
              href={brand.instagram}
              external
            />
          </Reveal>
        </div>

        {/* Form */}
        <div className="md:col-span-6 md:col-start-7">
          {sent ? (
            <Reveal>
              <div
                ref={sentRef}
                tabIndex={-1}
                role="status"
                className="scroll-mt-24 border border-line bg-paper-elevated px-8 py-14 outline-none"
              >
                <p className="heading text-3xl  text-ink">
                  {sent.via === "whatsapp" ? t("sentWhatsapp") : t("sentEmail")}
                </p>
                <p className="mt-4 text-sm text-ink-soft">{t("notOpened")}</p>
                <div className="mt-6 flex flex-wrap gap-x-8 gap-y-2">
                  {hasWhatsapp ? (
                    <a
                      href={whatsappUrl(brand.whatsapp, sent.text)}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-ghost text-ink"
                    >
                      WhatsApp {formatPhone(brand.whatsapp)}
                    </a>
                  ) : null}
                  <a href={mailtoUrl(brand.email, sent.subject, sent.text)} className="btn-ghost text-ink">
                    {brand.email}
                  </a>
                  <button
                    type="button"
                    onClick={() => navigator.clipboard.writeText(sent.text).then(() => setCopied(true), () => undefined)}
                    className="btn-ghost text-ink"
                  >
                    <span aria-live="polite">{copied ? t("copied") : t("copy")}</span>
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setSent(null)}
                  className="mt-8 text-xs text-muted hover:text-ink"
                >
                  ← {t("back")}
                </button>
              </div>
            </Reveal>
          ) : null}
          {/* Hidden rather than removed, so "back to the form" finds everything still filled in. */}
          <div hidden={Boolean(sent)}>
            <Reveal delay={0.08}>
              <form
                onSubmit={onSubmit}
                className="relative space-y-8 bg-paper-elevated px-5 py-8 md:px-10 md:py-12"
              >
                <div className="grid gap-8 sm:grid-cols-2">
                  <Field label={t("name")} name="name" autoComplete="name" required />
                  <Field
                    label={hasWhatsapp ? `${t("email")} (${t("optional")})` : t("email")}
                    name="email"
                    type="email"
                    autoComplete="email"
                    required={!hasWhatsapp}
                  />
                </div>
                <div className="grid gap-8 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="field-eventType"
                      className="mb-2 block text-sm text-muted"
                    >
                      {t("eventType")}
                    </label>
                    <select
                      id="field-eventType"
                      name="eventType"
                      required
                      key={initialType}
                      defaultValue={getService(initialType) ? initialType : ""}
                      className="w-full border-b border-line bg-transparent py-3 text-ink outline-none transition-colors focus:border-ink"
                    >
                      <option value="" disabled className="bg-paper text-ink">
                        {t("choose")}
                      </option>
                      {SERVICES.map((svc) => (
                        <option key={svc.slug} value={svc.slug} className="bg-paper text-ink">
                          {serviceName(svc, locale)}
                        </option>
                      ))}
                      <option value="other" className="bg-paper text-ink">
                        {t("eventTypes.other")}
                      </option>
                    </select>
                  </div>
                  <Field
                    label={`${t("eventDate")} (${t("optional")})`}
                    name="eventDate"
                    type="date"
                    min={mounted ? new Date().toLocaleDateString("sv") : undefined}
                  />
                </div>
                <div>
                  <label
                    htmlFor="field-message"
                    className="mb-2 block text-sm text-muted"
                  >
                    {t("message")}
                  </label>
                  <textarea
                    id="field-message"
                    name="message"
                    maxLength={5000}
                    required
                    rows={6}
                    placeholder={t("messagePlaceholder")}
                    className="w-full resize-none border-b border-line bg-transparent py-3 text-ink outline-none transition-colors placeholder:text-muted/60 focus:border-ink"
                  />
                </div>
                {/* Honeypot for bots; hidden from people and assistive tech */}
                <input
                  type="text"
                  name="company"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden
                  className="absolute -left-[9999px] h-px w-px opacity-0"
                />
                <label className="flex items-start gap-3 text-sm leading-relaxed text-ink-soft">
                  <input
                    type="checkbox"
                    name="consent"
                    required
                    className="mt-1 h-4 w-4 shrink-0 accent-[var(--accent)]"
                  />
                  <span>
                    {t("consent")}{" "}
                    <Link href="/datenschutz" className="underline underline-offset-2 hover:text-ink">
                      {t("consentLink")}
                    </Link>
                    .
                  </span>
                </label>
                <div className="flex flex-col gap-4 pt-2 sm:flex-row sm:items-center sm:gap-8">
                  {hasWhatsapp ? (
                    <button
                      type="submit"
                      value="whatsapp"
                      className="inline-flex min-h-12 items-center justify-center gap-2.5 bg-mocha px-6 text-sm font-medium text-bone transition hover:bg-espresso"
                    >
                      <WhatsappIcon />
                      {t("sendWhatsapp")}
                    </button>
                  ) : null}
                  <button
                    type="submit"
                    value="email"
                    className={hasWhatsapp ? "btn-ghost self-center text-ink sm:self-auto" : "btn-line"}
                  >
                    {t("sendEmail")}
                  </button>
                </div>
              </form>
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  );
}

function WhatsappIcon() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5 fill-current">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3Z" />
    </svg>
  );
}

function InfoRow({
  label,
  value,
  href,
  external,
}: {
  label: string;
  value: string;
  href?: string;
  external?: boolean;
}) {
  const content = href ? (
    <a
      href={href}
      className="text-ink transition-colors hover:text-accent"
      {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
    >
      {value}
    </a>
  ) : (
    <span className="text-ink">{value}</span>
  );

  return (
    <div>
      <p className="text-sm text-muted">
        {label}
      </p>
      <p className="mt-2 text-sm md:text-base">{content}</p>
    </div>
  );
}

function Field({
  label,
  name,
  type = "text",
  autoComplete,
  required,
  min,
}: {
  label: string;
  name: string;
  type?: string;
  autoComplete?: string;
  required?: boolean;
  min?: string;
}) {
  const id = `field-${name}`;
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-2 block text-sm text-muted"
      >
        {label}
      </label>
      <input
        id={id}
        name={name}
        autoComplete={autoComplete}
        type={type}
        required={required}
        min={min}
        className="w-full border-b border-line bg-transparent py-3 text-ink outline-none transition-colors focus:border-ink"
      />
    </div>
  );
}
