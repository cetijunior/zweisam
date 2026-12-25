// Checks worker.ts in front of the real build: `node scripts/deploy.mjs --build-only`, then `npm run test:worker`.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { createServer } from "node:net";
import { after, before, test } from "node:test";

const freePort = () => new Promise((resolve) => { const s = createServer().listen(0, () => { const { port } = s.address(); s.close(() => resolve(port)); }); });
let dev, base;
const get = (path, headers = {}, init = {}) => fetch(base + path, { redirect: "manual", headers, ...init });
/** Only answers made by Next.js carry one of these. */
const byNext = (r) => r.headers.has("x-opennext") || r.headers.has("x-opennext-cache") || r.headers.has("x-nextjs-cache");
const to = (r) => r.headers.get("location")?.replace(/^https?:\/\/[^/]+/, "");

before(async () => {
  const [port, inspector] = [await freePort(), await freePort()];
  base = `http://127.0.0.1:${port}`;
  dev = spawn("npx", ["wrangler", "dev", "--host", "www.klickberlin.com", "--port", String(port), "--inspector-port", String(inspector)], { detached: true, stdio: "ignore", env: { ...process.env, CI: "1" } });
  for (let i = 0; i < 120; i++) {
    if (await get("/robots.txt").then((r) => r.ok, () => false)) return;
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error("wrangler dev did not start");
});
after(() => { try { process.kill(-dev.pid); } catch {} });

test("every prebuilt page is sent as it was built", async () => {
  const pages = readdirSync(".next/server/app", { recursive: true }).filter((f) => /^(de|en)(\/.*)?\.html$/.test(f));
  assert.ok(pages.length > 60);
  for (const f of pages) {
    const r = await get(`/${f.slice(0, -5)}`);
    assert.equal(r.status, 200, f);
    assert.ok(!byNext(r), f);
    assert.equal(await r.text(), readFileSync(`.next/server/app/${f}`, "utf8"), f);
  }
});

test("files made at build time are sent whole, with their type and without Next.js", async () => {
  for (const [path, type] of [["/robots.txt", "text/plain"], ["/sitemap.xml", "application/xml"], ["/llms.txt", "text/plain"], ["/llms-full.txt", "text/plain"], ["/manifest.webmanifest", "application/manifest+json"], ["/icon.png?x=1", "image/png"], ["/apple-icon.png", "image/png"]]) {
    const r = await get(path);
    const body = `.next/server/app${path.split("?")[0]}.body`;
    assert.ok(existsSync(body), path);
    assert.equal(r.status, 200, path);
    assert.ok(!byNext(r), path);
    assert.ok(r.headers.get("content-type").startsWith(type), path);
    assert.deepEqual(Buffer.from(await r.arrayBuffer()), readFileSync(body), path);
    assert.equal((await get(path, { "if-none-match": r.headers.get("etag") })).status, 304, path);
  }
  assert.equal((await get("/favicon.ico")).status, 200);
});

test("scanners' addresses get a plain 404 without Next.js", async () => {
  for (const path of ["/env.js/services/taufe-fotograf-berlin", "/appsettings.json", "/dashboard/.git/config", "/api/.git/config", "/.well-known/openid-configuration", "/package.json", "/wp-admin/install.php", "/_next/static/chunks/gone.js.map", "/robots.txt/x", "/de/x.txt"]) {
    const r = await get(path);
    assert.equal(r.status, 404, path);
    assert.equal(await r.text(), "Not found", path);
  }
});

test("addresses without a language go to the visitor's", async () => {
  const at = async (path, headers) => { const r = await get(path, headers); assert.equal(r.status, 307); assert.ok(!byNext(r)); return to(r); };
  assert.equal(await at("/", { "accept-language": "en-US,en;q=0.9" }), "/en");
  assert.equal(await at("/", { "accept-language": "fr,de;q=0.4,en;q=0.8" }), "/en");
  assert.equal(await at("/", { "accept-language": "sq" }), "/de");
  assert.equal(await at("/", {}), "/de");
  assert.equal(await at("/", { "accept-language": "en", cookie: "a=1; NEXT_LOCALE=de" }), "/de");
  assert.equal(await at("/contact?utm_source=x", { "accept-language": "en" }), "/en/contact?utm_source=x");
});

test("http goes to https, and removed shoots to the portfolio", async () => {
  const r = await get("/de/work?a=1", { "cf-visitor": '{"scheme":"http"}' });
  assert.deepEqual([r.status, to(r)], [308, "/de/work?a=1"]);
  const gone = await get("/en/work/summer-party-in-the-park");
  assert.deepEqual([gone.status, to(gone)], [308, "/en/work"]);
});

test("what needs Next.js still reaches it", async () => {
  assert.equal((await get("/de/gibt-es-nicht")).status, 404);
  assert.equal((await get("/dashboard")).status, 307);
  assert.equal((await get("/dashboard/login")).status, 200);
  assert.ok((await get("/api/inquiries", { "content-type": "application/json" }, { method: "POST", body: "{}" })).status >= 400);
  const data = await get("/en/contact", { rsc: "1" });
  assert.equal(data.headers.get("content-type"), "text/x-component");
});
