# AKSB Properties Ltd. — Website

## Skills
- Process: `sme-core`
- Industry: `sme-real-estate`
On "continue" or any build request: follow sme-core workflow from step 1.
Next.js version rules: @AGENTS.md

## Client
- Name: AKSB Properties Ltd.
- Industry: real-estate (developer)
- Phone: +880 1722-009211 · WhatsApp: +880 1722-009211 · Email: aksbpropertiesltd@gmail.com
- Address: House 1152, Road 9/A, Avenue 11, Mirpur DOHS, Dhaka 1216
- Language: English
- Full details: `notes/client.md` · Missing items: `notes/missing.md` · Plan: `notes/plan.md`

## Pages
Home `/` · Projects `/projects` (+ `/projects/[slug]`) · About `/about` · Contact `/contact` (`?project=<slug>` preselects the form) · Privacy · Terms · Dashboard `/admin`
Navbar CTA and every "Book a Site Visit" button = direct `tel:` call. No enquiry pop-up or page (`/enquire` redirects to `/contact`); the form stays inline on Contact and project pages. Active nav state is green (accent), never black.
Phones (< md): no hamburger. Top bar = centred logo only, no icons (floating buttons are md+ only). Square bottom bar: Home, Projects, raised round WhatsApp (centre, opens chat), About, Contact. Phones: project status tabs all visible in one row; Leadership is a 2 × 2 grid; map project list is a 2-column grid (no sideways scroll).

## Architecture (differs from the starter)
- No database. Content lives in a JSON store (`lib/store`: local disk `./storage`, or Vercel Blob when `BLOB_READ_WRITE_TOKEN` is set).
- All data access goes through `lib/repo/*`, the swap point for a future DB. Editable content lives in the store, seeded from `data/seed.ts`. It is not in `data/` files at runtime.
- Dashboard saves: `PUT /api/admin/content/[section]` → `lib/sanitize.ts` → `saveSections` → `revalidatePath`. Every read-change-write goes through `storage.updateJSON` (`lib/store`: in-process lock, plus ETag check and retry on Blob), never read + `writeJSON`.
- Auth: scrypt hash in the store and an HMAC cookie (`ADMIN_SECRET` and `ADMIN_PASSWORD` required in production). The cookie signature includes the password hash, so a password change signs out other devices. `proxy.ts` plus `requireAdmin`/`isAdmin` on every admin route.
- Enquiries: `POST /api/enquiries` → saved, then emailed via Gmail SMTP in `after()`.

## Design
- Colours: green palette from the client's swatch (#051F20 #0B2B26 #163832 #235347 #8EB69B #DAF1DE). Tokens: bg `#f1f6f2`, surface `#fff`, ink `#051f20`, muted `#4b6660`, line `#d4e4d9`, mist `#e3f2e6`, accent `#235347`, plus named `deep/forest/pine/moss/sage/mint`. Presets via `html[data-palette]`: stone = Forest (default), graphite = Sage, charcoal = Deep Pine (ids kept for stored data).
- Gold (flat, from the logo): `gold` #b7862b on light, `gold-light` #d8b04f on dark green. Used for the last two hero words and everything "Head Office".
- Project label colours: `lib/projectColors.ts` (5 choices, `project.color`; empty = by status: ongoing yellow, upcoming green, completed blue). Used on status labels, featured arrow and the project page (with its map pin); NOT in the home "Where We Build" map, where projects are green and only Head Office is gold. Use `colorVars(p)` + `bg-(--pc)`.
- Font: Inter only. `font-display` = Inter semibold with tight tracking; page h1s add `font-bold`.
- Shape: NO border radius anywhere (site, phone bar, footer, map, dashboard). Navbar menu and button are square too. Only exception: the round WhatsApp button in the phone bar. Thin `ring-line` borders, soft shadows.
- Logo: client logomark `public/images/Logomark.svg` (gold + green) used by `components/site/Logo.tsx` when no logo is uploaded, the same original colours on light and dark backgrounds, no white. No hover movement; "Properties Ltd." shares the bottom line of the AKSB letters.
- Layout: home opens with the project showcase (centred heading + staggered fixed-width (280px) up/down cards drifting right→left, edge to edge with no fades, every card (loop copies too) grows 3.5% and lifts slightly on hover; big mint "Projects" word behind). Featured = bento with tilt/spotlight/sheen. Home order: showcase → Featured → Why AKSB band → partners strip → Reviews → Map → CTA; all section headers centred, `py-14 md:py-20 lg:py-24`. Phones: compact hero (no eyebrow, smaller headline) so the project strip shows on first screen; Featured and Reviews are swipe rows; everything one size smaller. "What makes us different" is one compact band. Footer is compact (brand + inline links, contact pills, slim legal bar); on phones just logo + call/email/map icons and a one-line legal bar. Reviews = two-line heading (light + bold), 4 figures with dividers, quote + arrows on the left, speech-bubble cards on the right; on phones it is compact (4 figures in one row, heading and arrows on one line). Leadership = 4 level portrait cards, no numbering, contacts rising on hover. Maps: gold office pin with label, in front of all pins except the selected project, Head Office pinned above the list while the project list scrolls under it; the Contact map shows only the office. Project cards are one bordered unit (photo, specs, View Details) with a vertical status ribbon; the projects page has status tabs with counts, and location filter + sort. The dashboard is Donezo-style: sidebar, top-bar search, dark stat card.
- Motion: scroll reveal, card hover lift, tilt/spotlight (`TiltCard`), sheen, count-up stats, Embla carousels, page/modal fades. All turned off under reduced motion.
- Enquiry form rules (`lib/validate.ts`, shared by form and API): BD mobile = 11 digits, 013–019 (+880 and Bangla digits converted, stored as 01XXXXXXXXX); email needs one @ and a full domain. Checked on leaving the field, live until fixed, and again on the server.
- Offer banner opens each time the site is opened/reloaded (not on client-side navigation).
- SEO (`lib/seo.ts`, `notes/seo.md`): canonical domain `https://www.aksbpropertiesltd.com` (`CANONICAL_URL`; `*.vercel.app` never canonical, the live vercel.app host 308-redirects to it). Keyword titles/descriptions per page via `buildMetadata` (clipped to 160 chars). JSON-LD: RealEstateAgent+WebSite graph (layout), BreadcrumbList, ItemList (/projects), ApartmentComplex (project pages), AboutPage, ContactPage. Sample projects are `noindex` and out of the sitemap/ItemList. Sitemap with images, `/llms.txt`, manifest, previews `Disallow: /`. Photos go through the Next image optimizer (WebP, sizes; `images` in `next.config.ts`); the offer banner photo is preloaded from the layout.
- Seed photos: Unsplash stock in `public/images/seed/` (dummy, replace with real photos).
- References: `notes/design/` (layout only; never copy their content).

## Status
- Stage: live on Vercel at https://www.aksbpropertiesltd.com
- Done: SEO pass (22 Dec 2026: canonical domain fix, schema, sitemap images, llms.txt, image optimization: mobile Lighthouse 71 → 90, LCP 8.3 s → 3.5 s), green redesign (Dec 2026), mobile app-style pass (Dec 2026), square/Inter/gold redesign with call-only booking (21 Dec 2026), second full audit (22 Dec 2026: concurrent enquiry saves, backup restore, banner auto-close, sessions, Dhaka time zone, a11y, 0 npm vulnerabilities), pre-deploy QA (18 Dec 2026: API/security tests, 5-width crawl, e2e flows; brand favicon + `og.jpg`; security headers; seed photos compressed), seed photos, all public pages, project detail + maps, enquiry form + email, full admin dashboard, offer banner, mobile/a11y checks, README, PROGRESS.md
- Pending: Search Console + Google Business Profile (notes/seo.md), real photos/logo, Gmail App Password, real reviews, delete sample data, hosting by the developer
- Placeholders open: 10 (see `notes/missing.md`)

## Rules
- Only edit files in this folder.
- Do not copy content from other clients.
- Never invent phone numbers, addresses, prices or reviews.
- Do not git commit; the developer commits.
