import { renderToString } from "react-dom/server";
import { expect, test } from "vitest";
import { ContactForm } from "@/components/contact/ContactForm";
import { KineticWords } from "@/components/motion/primitives";
import { ServiceTile } from "@/components/services/ServiceTile";
import { serviceLinks } from "@/lib/services";
import { site } from "./setup";

const hidden = /opacity:0|clip-path:inset\(100%/;
const tile = (now: boolean) => renderToString(<ServiceTile href="/services/x" name="Paarshooting" src="/work/a.jpg" alt="" now={now} />);

// Until the scripts arrive, a slow phone shows exactly what the server sent.
test("the top of a page does not wait for scripts to become visible", () => {
  expect(tile(false)).toMatch(hidden); // further down, photos open as they scroll into view
  expect(tile(true)).not.toMatch(hidden);
  expect(renderToString(<KineticWords text="Paarshooting in Berlin" />)).not.toMatch(hidden);
  expect(renderToString(site(<ContactForm services={serviceLinks("de")} />, "de"))).not.toMatch(hidden);
});
