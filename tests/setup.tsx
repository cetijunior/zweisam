import { cleanup } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { afterEach, vi } from "vitest";
import { BrandProvider } from "@/components/brand/BrandProvider";
import { createDefaultData } from "@/lib/data/defaults";
import de from "../messages/de.json";
import en from "../messages/en.json";

export type Locale = "de" | "en";
export const messages = { de, en };

// jsdom has neither of these.
class Observer {
  observe() {}
  unobserve() {}
  disconnect() {}
}
vi.stubGlobal("IntersectionObserver", Observer);
vi.stubGlobal("ResizeObserver", Observer);

// Next's router only exists inside Next.
vi.mock("@/i18n/navigation", () => ({
  usePathname: () => "/",
  Link: ({ href, ...props }: Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & { href: unknown }) => (
    <a {...props} href={typeof href === "string" ? href : JSON.stringify(href)} />
  ),
}));

afterEach(cleanup);

/** A component inside the site's language and brand providers. */
export function site(children: ReactNode, locale: Locale) {
  return (
    <NextIntlClientProvider locale={locale} messages={messages[locale]} timeZone="Europe/Berlin">
      <BrandProvider settings={createDefaultData().settings}>{children}</BrandProvider>
    </NextIntlClientProvider>
  );
}
