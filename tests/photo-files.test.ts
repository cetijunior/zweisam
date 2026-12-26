import { existsSync, readdirSync } from "node:fs";
import { expect, test } from "vitest";
import { createDefaultData } from "@/lib/data/defaults";

// No longer part of the site. An older branch must not bring them back.
const REMOVED = ["/work/gender-reveal-picnic/08.jpg"];

test("every photo in the galleries has its file", () => {
  for (const { url } of createDefaultData().media) expect(existsSync(`public${url}`), url).toBe(true);
});

test("removed photos are in no gallery and no folder", () => {
  const listed = createDefaultData().media.map((m) => m.url);
  for (const url of REMOVED) {
    expect(listed).not.toContain(url);
    expect(existsSync(`public${url}`)).toBe(false);
    const share = url.replace("/work/", "").replace("/", "-");
    if (existsSync("public/share")) expect(readdirSync("public/share")).not.toContain(share);
  }
});
