import { expect, test, vi } from "vitest";
import ShootPage from "@/app/[locale]/work/[slug]/page";
import WorkPage from "@/app/[locale]/work/page";
import { createDefaultData } from "@/lib/data/defaults";
import { getClientProjects, projectSlug } from "@/lib/data/selectors";

vi.mock("next-intl/server", () => ({ setRequestLocale: () => {} }));
vi.mock("next/navigation", () => ({ notFound: () => { throw new Error("not found"); } }));
vi.mock("@/components/work/WorkGallery", () => ({ WorkGallery: () => null }));
vi.mock("@/components/work/ShootView", () => ({ ShootView: () => null }));
vi.stubEnv("NEXT_PHASE", "phase-production-build");

// Props of client components are written into the page source, where anyone can read them.
test("inquiries stay out of the portfolio and shoot pages", async () => {
  const data = createDefaultData();
  const slug = projectSlug(getClientProjects(data)[0]);
  const pages = [
    await WorkPage({ params: Promise.resolve({ locale: "de" }) }),
    await ShootPage({ params: Promise.resolve({ locale: "de", slug }) }),
  ];
  for (const page of pages) {
    const sent = JSON.stringify(page.props);
    expect(sent).toContain("/work/gender-reveal-picnic/01.jpg");
    expect(sent).not.toContain(data.inquiries[0].email);
  }
});
