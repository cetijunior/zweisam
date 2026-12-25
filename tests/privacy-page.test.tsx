import { renderToString } from "react-dom/server";
import { createTranslator } from "next-intl";
import { expect, test, vi } from "vitest";
import DatenschutzPage from "@/app/[locale]/datenschutz/page";
import { messages, site, type Locale } from "./setup";

let current: Locale = "de";
vi.mock("next-intl/server", () => ({
  setRequestLocale: () => {},
  getTranslations: async (namespace: "legal") =>
    createTranslator({ locale: current, messages: messages[current], namespace }),
}));
vi.stubEnv("NEXT_PHASE", "phase-production-build");

test.each<Locale>(["de", "en"])("the privacy page names the services the site really uses (%s)", async (locale) => {
  current = locale;
  const page = await DatenschutzPage({ params: Promise.resolve({ locale }) });
  const text = renderToString(site(page, locale));
  for (const used of ["Cloudflare, Inc.", "Google Analytics 4", "WhatsApp Ireland", "Gmail", "NEXT_LOCALE"]) {
    expect(text).toContain(used);
  }
  // Not used: the old host, a film, a TikTok profile, and services that need keys nobody has set.
  expect(text).not.toMatch(/Vercel|video|TikTok|Supabase|Resend/i);
  // The studio still owes its legal name and address, and the gap must stay visible.
  const gap = locale === "de" ? "bitte im Dashboard ergänzen" : "add in dashboard";
  expect(text.split(gap).length - 1).toBe(2);
});
