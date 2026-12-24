import { readdirSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";
import de from "../messages/de.json";
import en from "../messages/en.json";

const keys = (o: object, prefix = ""): string[] =>
  Object.entries(o).flatMap(([k, v]) => (typeof v === "object" ? keys(v, `${prefix}${k}.`) : `${prefix}${k}`));

test("German and English have the same texts", () => {
  expect(keys(en).sort()).toEqual(keys(de).sort());
});

test("every text a component asks for exists", () => {
  const known = new Set(keys(de));
  const missing: string[] = [];
  let checked = 0;
  for (const file of readdirSync("src", { recursive: true, encoding: "utf8" })) {
    if (!file.endsWith(".tsx")) continue;
    const code = readFileSync(`src/${file}`, "utf8");
    // A variable such as `t` can stand for different groups within one file.
    const groups = new Map<string, string[]>();
    for (const [, name, group] of code.matchAll(/const (\w+) = (?:await get|use)Translations\([^)]*?"(\w+)"/g)) {
      groups.set(name, [...(groups.get(name) ?? []), group]);
    }
    for (const [name, list] of groups) {
      for (const [, key] of code.matchAll(new RegExp(`\\b${name}\\("([\\w.]+)"`, "g"))) {
        checked++;
        if (!list.some((g) => known.has(`${g}.${key}`))) missing.push(`${file}: ${list.join("|")}.${key}`);
      }
    }
  }
  expect(checked).toBeGreaterThan(100);
  expect(missing).toEqual([]);
});
