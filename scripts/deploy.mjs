/**
 * Deploy without broken pages.
 *
 * A Cloudflare rollout serves the old and new version side by side for a minute
 * or so. Each version only holds its own hashed CSS/JS, so a page from one can ask
 * the other for a file it does not have. To avoid that:
 *   1. build the new version;
 *   2. redeploy the live build with the new version's files added, and wait
 *      until that has spread;
 *   3. deploy the new build with the live version's files kept.
 *
 * A pristine copy of the live build is kept in .open-next-live (git-ignored).
 * Without a copy that matches what is live, step 2 is skipped with a warning.
 */
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from "node:fs";

const SITE = "https://www.klickberlin.com";
const BUILD = ".open-next";
const LIVE = ".open-next-live";
const NEXT = ".open-next-next";
const STAMP = "live-version.txt";
const STATIC = "assets/_next/static";
const SETTLE_MS = 75_000; // unbroken run of good answers before moving on
const TIMEOUT_MS = 300_000;
const ATTEMPTS = 5;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const copy = (from, to) => cpSync(from, to, { recursive: true, verbatimSymlinks: true });
const read = (path) => (existsSync(path) ? readFileSync(path, "utf8").trim() : "");

function run(args, { quiet = false } = {}) {
  const r = spawnSync("npx", args, { encoding: "utf8", maxBuffer: 1 << 28 });
  if (!quiet) process.stdout.write(r.stdout ?? "");
  if (r.status !== 0) process.stderr.write(r.stderr ?? "");
  return { ok: r.status === 0, out: r.stdout ?? "" };
}

/** Uploads .open-next; network errors are common, so it retries. Returns the version id. */
async function upload(label) {
  for (let i = 1; i <= ATTEMPTS; i++) {
    console.log(`\n[deploy] ${label}, attempt ${i}`);
    const { ok, out } = run(["opennextjs-cloudflare", "deploy"], { quiet: true });
    const id = out.match(/Current Version ID:\s*([\w-]+)/)?.[1];
    if (ok && id) {
      console.log(`[deploy] version ${id}`);
      return id;
    }
    await sleep(3000);
  }
  throw new Error(`${label} failed after ${ATTEMPTS} attempts`);
}

/** The version serving all traffic, or "" when it is unknown or traffic is split. */
function liveVersion() {
  const { ok, out } = run(["wrangler", "deployments", "status"], { quiet: true });
  return (ok && out.match(/\(100%\)\s+([\w-]+)/)?.[1]) || "";
}

/** One small file per build, so the script can see whether a build's files are reachable. */
const probePath = (id) => `/_next/static/release/${id}.txt`;

async function waitFor(path) {
  const start = Date.now();
  let goodSince = 0;
  while (Date.now() - start < TIMEOUT_MS) {
    // A fresh query each time avoids any cached answer.
    const answers = await Promise.all(
      Array.from({ length: 4 }, (_, i) =>
        fetch(`${SITE}${path}?t=${Date.now()}-${i}`, { signal: AbortSignal.timeout(10_000) })
          .then((r) => r.ok)
          .catch(() => false),
      ),
    );
    if (answers.every(Boolean)) {
      goodSince ||= Date.now();
      if (Date.now() - goodSince >= SETTLE_MS) return;
    } else goodSince = 0;
    await sleep(2000);
  }
  throw new Error(`${path} did not become available everywhere in time`);
}

if (existsSync(NEXT)) rmSync(NEXT, { recursive: true });
if (!run(["opennextjs-cloudflare", "build"]).ok) process.exit(1);

const buildId = read(`${BUILD}/assets/BUILD_ID`);
if (!buildId) throw new Error("Build has no BUILD_ID");
mkdirSync(`${BUILD}/${STATIC}/release`, { recursive: true });
writeFileSync(`${BUILD}/${STATIC}/release/${buildId}.txt`, buildId);

// Prebuilt pages, which worker.ts sends without starting Next.js.
let pages = 0;
// With each page goes its data for in-site navigation: <page>/_rsc.txt, plus one
// <page>/_rsc<segment>.txt per prefetch segment, named the way worker.ts asks for them.
const PAGES = `${BUILD}/assets/cdn-cgi/_pages`;
for (const file of readdirSync(".next/server/app", { recursive: true })) {
  const from = `.next/server/app/${file}`;
  const html = file.match(/^((?:de|en)(?:\/.*)?)\.html$/);
  const data = file.match(/^((?:de|en)(?:\/.*)?)\.rsc$/);
  const segment = file.match(/^((?:de|en)(?:\/.*?)?)\.segments(\/.*)\.segment\.rsc$/);
  if (html) {
    cpSync(from, `${PAGES}/${html[1]}.txt`);
    pages++;
  } else if (segment) {
    cpSync(from, `${PAGES}/${segment[1]}/_rsc${segment[2].replace(/[^\w-]/g, "~")}.txt`);
  } else if (data && !file.includes(".segments/")) {
    cpSync(from, `${PAGES}/${data[1]}/_rsc.txt`);
  }
}
// robots.txt, sitemap.xml, icons and the like: also made at build time, also sent by worker.ts.
for (const file of readdirSync(".next/server/app")) {
  if (file.endsWith(".body")) cpSync(`.next/server/app/${file}`, `${BUILD}/assets/cdn-cgi/_files/${file.slice(0, -5)}.txt`);
}
console.log(`[deploy] ${pages} prebuilt pages`);

// To try the Worker locally: node scripts/deploy.mjs --build-only, then
// npx wrangler dev --host www.klickberlin.com
if (process.argv.includes("--build-only")) process.exit(0);

copy(BUILD, NEXT); // pristine copy of the new build

const saved = read(`${LIVE}/${STAMP}`);
if (saved && saved === liveVersion()) {
  rmSync(BUILD, { recursive: true });
  copy(LIVE, BUILD);
  copy(`${NEXT}/${STATIC}`, `${BUILD}/${STATIC}`);
  const bridge = await upload("live version + new files");
  writeFileSync(`${LIVE}/${STAMP}`, bridge); // same build, new id
  console.log("[deploy] waiting until the new files are available everywhere");
  await waitFor(probePath(buildId));

  rmSync(BUILD, { recursive: true });
  copy(NEXT, BUILD);
  copy(`${LIVE}/${STATIC}`, `${BUILD}/${STATIC}`);
} else {
  console.warn("[deploy] No local copy of the live version: pages may break briefly during this rollout.");
}

const version = await upload("new version");
if (existsSync(LIVE)) rmSync(LIVE, { recursive: true });
renameSync(NEXT, LIVE);
writeFileSync(`${LIVE}/${STAMP}`, version);
console.log(`\n[deploy] done: build ${buildId}, version ${version}`);
