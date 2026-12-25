# Klick Berlin — project schematic

> Bilingual (DE/EN) site for a Berlin couple-photography studio covering intimate
> celebrations (couples, gender reveals, birthdays, kids parties), with cinematic
> motion and an owner dashboard. Client/portfolio project; the footer credits
> cplusplusj (cplusplusj.pages.dev). Schematic last verified: 2026-12-22.

@AGENTS.md

AGENTS.md is the Next.js boilerplate block. Project rules are below.

---

## 1. Project info

| | |
|---|---|
| Brand | Default **Klick Berlin**. The name is replaceable in Dashboard → Brand and flows through `site_settings` / `BrandProvider`. Never hardcode it |
| Status | Live at www.klickberlin.com (Cloudflare Worker, `npm run deploy`) |
| Content | The studio's own photos in `public/work/` |
| Design | "The business card": bone, sand and brown ink taken from `public/business_card_*.png`; Gilda Display for headings, Jost for the rest, like the two words of the logo (`brand/Lockup.tsx`). The hero is the card at full size and opens onto the Brandenburg Gate (`home/CardHero.tsx`). Slow, even motion (`motion/unveil.tsx`), the logo's skyline drawn as a line (`motion/Skyline.tsx`). Quiet: no loud colours, very little copy, details in dropdowns (`Fold`) |

## 2. Stack & methods

- Next.js 16.3 App Router · Tailwind v4 · `motion` · `next-themes` · zustand
- `next-intl` 4 for DE/EN: `src/i18n/{routing,request,navigation}.ts`, `messages/`, `src/app/[locale]`
- `src/proxy.ts` (Next 16's renamed middleware; must live in `src/`) handles locale routing and the dashboard gate. Auth helpers live in `src/lib/auth.ts`
- SEO: `src/lib/site.ts` `pageMetadata()` gives each public page canonical/hreflang/OG; `sitemap.ts` + `robots.ts`; set `NEXT_PUBLIC_SITE_URL` in production
- Data: `src/lib/data/store.ts`, Supabase document store in production, local JSON `data/site-data.json` in dev

## 3. Layout

```
src/app/[locale]/     public site (home, work, work/[slug], services, services/[slug], about, contact, impressum, datenschutz)
src/lib/services.ts   service catalogue (DE/EN) — drives service pages, footer, JSON-LD, sitemap, llms.txt
src/app/dashboard/    owner dashboard, gated by DASHBOARD_PASSWORD
src/app/api/          dashboard writes / uploads
src/components/       home work about contact layout brand motion theme dashboard
src/lib/data/         store (JSON now, Supabase later)
messages/             DE + EN strings
supabase/migrations/  001_initial.sql, 002_seed.sql
```

## 4. Commands

```bash
npm run dev    # /de and /dashboard (default password "studio")
npm run build && npm run lint && npm test
```

## 5. Rules

- Every string exists in both DE and EN under `messages/`.
- Production must set `DASHBOARD_PASSWORD`. Without it, login returns 503 (the "studio" default only works in dev).
- New public pages: use `pageMetadata()` and add the path to `PUBLIC_PATHS`.
- Pages that hand site data to client components use `readPublicSiteData()`: those props end up in the page source, and `readSiteData()` includes the inquiries.

- A service counts as photographed only when a shoot lists it in `serviceSlugs` (dashboard: "Shown as an example of"). All others appear as empty "be our first" frames; never borrow photos for them. Home category doors appear by themselves once a category has photos.
- Founder shoots carry `role: "founders"`: About and brand spots only, never the client portfolio. Photo categories come from `tagIds` per photo, else from the shoot.
- Without Supabase keys production serves `defaults.ts`; keep it in sync with the git-ignored `data/site-data.json`.
- Link previews: a photo that leads a page needs a line in `src/lib/share-pictures.json`, then `node scripts/share-pictures.mjs` cuts it to 1200×630.
- At the top of a page use `<Unveil now>` / `<Reveal now>` / `KineticWords`: CSS only, visible before the scripts arrive. Client components get services as `serviceLinks()` props, never the catalogue.
- Entrance animations need the `.enter` class (reduced motion is resolved in CSS). Observe an unclipped wrapper, never the clipped element.

## 6. Open ends

- Persistence: `store.ts` uses Supabase when `NEXT_PUBLIC_SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` are set (whole `SiteData` in `site_document`, uploads in the public `portfolio` bucket, see `003_site_document.sql`), else the local JSON file. **Until those env vars are set on Cloudflare, dashboard edits and inquiries don't persist.** The relational tables in `001_initial.sql` are unused for now.
- Impressum/Datenschutz read `legalName`/`legalAddress`/`vatId` from settings and show highlighted placeholders until filled in Dashboard → Brand.
- Inquiry emails go out via Resend only when `RESEND_API_KEY` + `INQUIRY_NOTIFY_EMAIL` are set (`src/lib/notify.ts`).
- Shoot slugs derive from `titleEn` (`projectSlug()`); renaming a shoot changes its URL.

## 7. Hosting

- Cloudflare Worker via OpenNext (`wrangler.jsonc`, `worker.ts`). Always deploy with `npm run deploy` (`scripts/deploy.mjs`): two phases, so pages never miss their CSS/JS during the rollout. It takes a few minutes and needs `.open-next-live/`, the local copy of the live build. Old Vercel hosts redirect to the domain.
- Free-plan CPU limit (error 1102): public pages must stay prebuilt. `worker.ts` sends them and their navigation data as files, and keeps resized photos for 30 days (a changed photo needs a new file name); it also answers `/`, `robots.txt`, `sitemap.xml` and icons, and gives any other address with a dot a plain 404 (a new file type needs a line in `FILE_TYPES`). Check it with `node scripts/deploy.mjs --build-only && npm run test:worker`; never add `force-dynamic`, `searchParams`, `cookies()` or `headers()` to a public page (use `useQueryParam` in the browser). `npm run build` must list them as `●`, not `ƒ`. Content changes in `defaults.ts` need a deploy. With Supabase keys set at build time the pages render on request again, which needs a paid Workers plan or revalidation.
- No `app/layout.tsx`: the site and the dashboard are separate root layouts sharing `components/layout/Document.tsx`.
- GitHub repo is still `cetijunior/zweisam`.
