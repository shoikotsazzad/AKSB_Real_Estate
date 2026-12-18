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
Home `/` · Projects `/projects` (+ `/projects/[slug]`) · About `/about` · Contact `/contact` · Enquire `/enquire` (`?project=<slug>`) · Privacy · Terms · Dashboard `/admin`
Navbar CTA: "Book a Site Visit" (opens the enquiry modal on md+; on phones every enquire button goes to `/enquire`). Active nav state is green (accent), never black.
Phones (< md): no hamburger. Top bar = WhatsApp icon · centred logo · Call icon (floating buttons are md+ only). App-style bottom bar: Home, Enquire (→ `/enquire`), raised Projects (centre), About, Contact. Phones: project status tabs all visible in one row; Leadership is a 2 × 2 grid; map project list is a 2-column grid (no sideways scroll).

## Architecture (differs from the starter)
- No database. Content lives in a JSON store (`lib/store`: local disk `./storage`, or Vercel Blob when `BLOB_READ_WRITE_TOKEN` is set).
- All data access goes through `lib/repo/*`, the swap point for a future DB. Editable content lives in the store, seeded from `data/seed.ts`. It is not in `data/` files at runtime.
- Dashboard saves: `PUT /api/admin/content/[section]` → `lib/sanitize.ts` → `saveSection` → `revalidatePath`.
- Auth: scrypt hash in the store and an HMAC cookie (`ADMIN_SECRET`, required in production). `proxy.ts` plus `requireAdmin`/`isAdmin` on every admin route.
- Enquiries: `POST /api/enquiries` → saved, then emailed via Gmail SMTP in `after()`.

## Design
- Colours: green palette from the client's swatch (#051F20 #0B2B26 #163832 #235347 #8EB69B #DAF1DE). Tokens: bg `#f1f6f2`, surface `#fff`, ink `#051f20`, muted `#4b6660`, line `#d4e4d9`, mist `#e3f2e6`, accent `#235347`, plus named `deep/forest/pine/moss/sage/mint`. Presets via `html[data-palette]`: stone = Forest (default), graphite = Sage, charcoal = Deep Pine (ids kept for stored data).
- Fonts: Fraunces for headings (`font-display`), Inter for body and the dashboard.
- Shape: rounded-3xl cards and pill buttons, thin `ring-line` borders, soft shadows.
- Logo: client logomark `public/images/Logomark.svg` (gold + green) used by `components/site/Logo.tsx` when no logo is uploaded; on dark backgrounds it sits on a white chip.
- Layout: home opens with the project showcase (centred heading + staggered fixed-width (280px) up/down cards drifting right→left, hovered card enlarges; big mint "Projects" word behind). Featured = bento with tilt/spotlight/sheen. Home order: showcase → partners strip → Featured → Why AKSB band → Care/Quality → Reviews → Map → CTA; all section headers centred, `py-14 md:py-20 lg:py-24`. Phones: compact hero (no eyebrow, smaller headline) so the project strip shows on first screen; Featured and Reviews are swipe rows; everything one size smaller. "What makes us different" is one compact band. Footer is compact (brand + inline links, contact pills, slim legal bar); on phones just logo + call/email/map icons and a one-line legal bar. Care/Quality = two photo cards. Leadership = portrait photo cards with contacts rising on hover. The projects page uses Sheltech-style tall portrait cards with a vertical status ribbon, status tabs with counts, and location filter + sort. The dashboard is Donezo-style: sidebar, top-bar search, dark stat card.
- Motion: scroll reveal, card hover lift, tilt/spotlight (`TiltCard`), sheen, count-up stats, Embla carousels, page/modal fades. All turned off under reduced motion.
- Offer banner opens each time the site is opened/reloaded (not on client-side navigation).
- Seed photos: Unsplash stock in `public/images/seed/` (dummy, replace with real photos).
- References: `notes/design/` (layout only; never copy their content).

## Status
- Stage: built (demo-ready, not deployed)
- Done: green redesign (Dec 2026), mobile app-style pass + `/enquire` page (Dec 2026), pre-deploy QA (18 Dec 2026: API/security tests, 5-width crawl, e2e flows; brand favicon + `og.jpg`; security headers; seed photos compressed), seed photos, all public pages, project detail + maps, enquiry form + email, full admin dashboard, offer banner, mobile/a11y checks, README, PROGRESS.md
- Pending: real photos/logo, Gmail App Password, real reviews, delete sample data, hosting by the developer
- Placeholders open: 10 (see `notes/missing.md`)

## Rules
- Only edit files in this folder.
- Do not copy content from other clients.
- Never invent phone numbers, addresses, prices or reviews.
- Do not git commit; the developer commits.
