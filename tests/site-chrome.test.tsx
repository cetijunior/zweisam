import { act, fireEvent, render, screen } from "@testing-library/react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, expect, test, vi } from "vitest";
import { SiteFooter, SiteHeader } from "@/components/layout/SiteChrome";
import { serviceLinks } from "@/lib/services";
import { messages, site, type Locale } from "./setup";

afterEach(() => vi.useRealTimers());

test("a page built in 2026 still matches when opened in 2027", async () => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime("2026-12-24");
  const root = document.createElement("div");
  root.innerHTML = renderToString(site(<SiteFooter services={serviceLinks("de")} />, "de"));
  vi.setSystemTime("2027-01-02");
  const mismatch = vi.fn();
  await act(async () => {
    hydrateRoot(root, site(<SiteFooter services={serviceLinks("de")} />, "de"), { onRecoverableError: mismatch });
  });
  expect(mismatch).not.toHaveBeenCalled();
  expect(root.textContent).toContain("© 2027 Klick Berlin");
});

test.each<Locale>(["de", "en"])("the phone menu closes with Escape and shuts off the page behind it (%s)", (locale) => {
  const nav = messages[locale].nav;
  render(site(<><SiteHeader /><main id="main" /></>, locale));
  const main = document.querySelector("main")!;
  expect(screen.getAllByRole("button", { name: nav.toDark }).length).toBe(1);
  fireEvent.click(screen.getByRole("button", { name: nav.openMenu }));
  expect(main.inert).toBe(true);
  fireEvent.keyDown(window, { key: "Escape" });
  expect(main.inert).toBe(false);
  screen.getByRole("button", { name: nav.openMenu });
});

test("switching the language keeps the chosen occasion", () => {
  window.history.replaceState(null, "", "/de/contact?type=paarshooting-berlin");
  render(site(<SiteHeader />, "de"));
  expect(screen.getByRole("link", { name: /English/ }).getAttribute("href")).toContain("?type=paarshooting-berlin");
  window.history.replaceState(null, "", "/");
});
