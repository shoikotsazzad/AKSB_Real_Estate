# AKSB Properties Ltd. — Real estate site + admin dashboard

## Context
New client: AKSB Properties Ltd., real estate developer in Mirpur DOHS, Dhaka. Needs a demo site the developer can show the client: an English public site plus a full admin dashboard. **No database.** All content lives in JSON files and photos are stored as files behind a storage layer, so admin edits are visible to every visitor. Enquiries are saved and emailed to aksbpropertiesltd@gmail.com through Gmail SMTP. The user hosts it later, probably on Vercel. I do not deploy anything.

Decisions made with the user:
- Folder `clients/AKSB_Real_Estate/` (npm name `aksb-real-estate`). The user wants it built in this session, which overrides the root rule to hand off after setup.
- Storage uses two adapters: **local disk** by default (`storage/content.json`, `storage/enquiries.json`, `public/uploads/`) and **Vercel Blob** when `BLOB_READ_WRITE_TOKEN` is set.
- Email goes through Nodemailer + Gmail App Password (`SMTP_USER`, `SMTP_PASS`, `ENQUIRY_TO` in `.env.local`). If these are not set, the enquiry is still saved and the email is skipped, with a log entry.
- WhatsApp and Call both use +880 1722-009211. Floating buttons show both.
- Our Story and leadership text come from the user's text, which is seeded and editable.

## Setup (new-client skill)
- rsync `_starter/` → `clients/AKSB_Real_Estate/`. Remove `mongoose`, `models/Lead.ts` and `lib/db.ts`.
- `CLAUDE.md` comes from the template (industry `real-estate`, Design section filled from the references), along with `notes/client.md`, `notes/missing.md`, `notes/plan.md` and `notes/design/`. The reference images are copied there and are used only as reference.
- `.env.example`: `ADMIN_SECRET`, `ADMIN_PASSWORD` (initial default), `SMTP_*`, `ENQUIRY_TO`, `BLOB_READ_WRITE_TOKEN`, `NEXT_PUBLIC_SITE_URL`.
- Read `node_modules/next/dist/docs/` before code (Next 16: `proxy.ts`, `cacheComponents`).

## Design
- **Colours** come only from the greys of the "Real Estate for Business" reference: bg `#F4F4F2`, surface `#FFFFFF`, text/charcoal `#1E1E1E`, muted `#6B6B6B`, line `#E3E3E0`, soft grey `#D6D6D3`, accent = charcoal `#2B2B2B` (hover `#000`). The admin can only choose from palette presets within this range.
- **Fonts**: headings in a refined serif (e.g. Fraunces/DM Serif via `next/font`) and body in Inter. The dashboard uses Inter only.
- **Layout** borrows from the references, not their content. The web hero is a rounded "box" card (ref 4), with property cards like refs 2 and 5. The projects page uses a 4-column grid of tall portrait cards with an overlay bar (name, status • location) and a vertical tag ribbon (Sheltech ref). The project detail page has a full-bleed hero, a sticky section nav, an "At a glance" icon list, an amenities grid, a gallery, a map, an enquiry block and related projects. The dashboard follows ref 3: sidebar, top bar with search, stat cards and rounded panels.
- **Hero**: a rounded box with headline, text and two CTAs. Below or overlapping it is an **auto-scrolling project carousel moving left → right**, which users can drag and swipe. It loops and pauses on hover or touch. Cards are small, so it works on phones and mid-size screens.
- **Mobile** follows the app reference: a bottom nav (Home, Projects, Enquire, Contact), a full-screen menu, cards with a pill badge and price/specs row, and touch targets of at least 44px.
- **Motion**: fade-up on scroll (IntersectionObserver), hover lift on cards, count-up stats, Embla carousels, and modal/page fades of 150–300ms. Everything is turned off under `prefers-reduced-motion`.
- **Offer banner**: a popup on the visitor's first page view each session. It shows an uploaded image plus optional title, text and CTA link, with an **X at top right** and auto-close after N seconds (default 6) with a thin countdown bar. The admin can turn it on or off and set the image, text, link, duration and start/end dates.

## Pages (public)
| Route | Sections |
|---|---|
| `/` | Hero box + project carousel · Featured Projects (3) + View All · Worked With logo strip · Reviews slider + stats · What Makes Us Different (3 cards + promises) · Care After Handover / Uncompromising Quality blocks · Project Locations map · Contact CTA (Call Now) |
| `/about` | Heading/sub · Our Story (3 paragraphs) · animated stats · Leadership cards (photo/initials, title, `mailto:`/`tel:`) · Explore Our Projects / Talk To Us |
| `/projects` | Status tabs with counts (All/Ongoing/Upcoming/Completed) · location filter · sort (newest, name, handover) · portrait card grid · empty state · URL query state |
| `/projects/[slug]` | Hero gallery (swipe + lightbox) · key facts · description · features · map pin · enquiry form (project preselected) · related projects |
| `/contact` | Form (Full Name, Phone, Email, Interested Project, Message, privacy note) · head office + Get Directions · phone/email/hours · map with office + all projects |
| `/privacy`, `/terms`, 404 | from starter |
| `/admin/*` | dashboard (below), `noindex`, disallowed in robots |

Navbar: Home · Projects · About · Contact, plus the CTA "Book a Site Visit", which opens the enquiry form. The floating buttons are WhatsApp and Call.

## Data model (`lib/types.ts`)
```ts
type Status = "ongoing" | "upcoming" | "completed";
interface Photo { id: string; url: string; alt: string; w: number; h: number }
interface Project {
  id: string; slug: string; name: string; locationId: string; address?: string;
  status: Status; sizeMin: number; sizeMax: number;          // sq ft
  storeys: string;                                            // "B+G+13", "20"
  dateLabel: "handover" | "launch"; date: string;             // "Dec 2030", "Q1 2028"
  description: string; features: string[];
  photos: Photo[]; coverPhotoId?: string;
  lat: number; lng: number; featured: boolean; isSample: boolean;
  order: number; createdAt: string; updatedAt: string;
}
interface Location { id: string; name: string; city: string; order: number }
interface Enquiry {
  id: string; name: string; phone: string; email?: string;
  projectId?: string; projectName?: string;                   // snapshot
  message: string; source: string;                            // page path
  status: "new" | "contacted" | "closed"; notes: string;
  emailSent: boolean; createdAt: string; updatedAt: string;
}
interface Review { id: string; name: string; rating: number; comment: string; date: string; visible: boolean; isSample: boolean; order: number }
interface Partner { id: string; name: string; logo?: Photo; url?: string; order: number }
interface Leader { id: string; name: string; title: string; email: string; phone: string; photo?: Photo; order: number }
interface Stats { years: string; projectsDelivered: string; apartmentsHanded: string; families: string; recommendPct: string; rating: string; reviewCount: string }
interface Banner { enabled: boolean; image?: Photo; title?: string; text?: string; ctaLabel?: string; ctaHref?: string; seconds: number; startsAt?: string; endsAt?: string }
interface PageContent { hero: {...}; featured: {...}; different: { cards: [...]; promises: string[] }; blocks: { care: {...}; quality: {...} }; about: { heading; sub; story: string[]; leadershipHeading; leadershipSub }; contactCta: {...} }
interface Settings { companyName; tagline; logo?: Photo; palette: "stone" | "graphite" | "charcoal"; language: "en";
  contact: { address; mapsUrl; phone; whatsapp; email; hours; lat; lng; socials: {facebook, instagram, youtube, linkedin} } }
interface Content { projects; locations; reviews; partners; leaders; stats; banner; pages; settings; admin: { passwordHash: string } }
```
Seed (`data/seed.ts`, written to the store on first run):
- The 3 real projects, using user facts and approximate pins: ECB ≈ 23.822, 90.393 · Kalshi ≈ 23.826, 90.379 · Bashundhara R/A ≈ 23.819, 90.433. The Lakeview description is a short one I write.
- **3 sample projects** (`isSample: true`, shown with a "Sample" tag in the admin) so the grid and carousel fill up, such as a Completed one in Uttara, a Completed one in Mirpur DOHS and an Upcoming one in Banani. Their specs are clearly fictional demo values.
- 1 sample review ("Customer Name"), the 4 partners, the 4 leaders, the stats, the user's page copy, and locations ECB / Kalshi / Bashundhara R/A plus those used by the sample projects.
- Placeholder SVG images until uploads are made.

## Architecture
- `lib/store/index.ts`: the `Storage` interface `readJSON/writeJSON/putFile/deleteFile`, with `fs.ts` and `blob.ts` adapters picked by env. `lib/repo/*.ts` holds typed functions (`getContent`, `saveProjects`, `addEnquiry` …). **The UI only calls repo functions and API routes**, so a real DB later means replacing only the repo layer.
- Public pages are server components that read content. Admin writes go through route handlers (`app/api/admin/...`), which revalidate cached pages (`revalidatePath`/tags).
- `app/api/enquiries` (public POST) does server validation (BD phone `^(\+?880|0)1[3-9]\d{8}$`, email, required fields) plus a honeypot and a simple rate limit. It saves the enquiry and then sends it with Nodemailer.
- Auth: `/admin/login` checks the password against a scrypt hash stored in content (the initial value comes from `ADMIN_PASSWORD`). It sets an httpOnly HMAC-signed cookie (`ADMIN_SECRET`). `proxy.ts` guards `/admin` and every admin route re-verifies the cookie. The password can be changed in the dashboard.
- Images are compressed in the browser (canvas → WebP, longest side ≤1920px, ~0.8 quality, under 4MB for Vercel limits) with a preview, then uploaded to `/api/admin/upload`.
- Libraries: `embla-carousel-react` (+ auto-scroll/autoplay), `leaflet` + `react-leaflet` (OpenStreetMap, no API key, dynamic import with no SSR), `@dnd-kit/sortable` (reordering), `nodemailer`, `@vercel/blob`, `lucide-react`. Toasts and modals are small in-house components.

## Admin dashboard (`/admin`)
Sidebar (collapses into a drawer on mobile) and top bar with global search. Sections:
Overview (counts, new enquiries, recent list) · Projects (table with search/sort/pagination, add/edit/duplicate/delete, quick status change, full form, photo manager with upload/preview/drag reorder/set cover/delete, map picker with click-to-place plus lat/lng inputs) · Locations · Enquiries (filters, detail drawer, status, internal notes, delete, CSV export) · Reviews (show/hide) · Partners (logo, reorder) · Statistics · Leadership (photo, reorder) · Page content (hero, headings, buttons, promises, feature blocks, about/story) · Offer banner · Contact details · Site settings (name, logo, palette preset, language) · Account (change password).
Every delete is confirmed, every save shows a toast, and forms show inline validation.

## Build order (run `npm run build` + dev check after each, report what works)
1. Setup, data model, store, seed, theme tokens, layout (navbar, full-screen mobile menu, bottom nav, footer, floating buttons, offer banner)
2. Home, About and Contact pages
3. Projects listing, project detail and maps
4. Enquiry form, API and Gmail email
5. Admin auth and dashboard (all sections)
6. Animations polish, accessibility pass, mobile testing with Playwright screenshots at 375 and 1440 → `notes/shots/`
7. README (setup, env, Gmail App Password steps, Vercel Blob notes, default admin password), PROGRESS.md, CLAUDE.md Status, `notes/missing.md`

## Verification
- `npm run build` is clean (types and lint) after every step.
- `npm run dev`: click through all public routes. Carousel auto-scrolls and drags, filters and tabs update counts, the detail gallery swipes, map pins sit at the right places, and the banner shows, auto-closes and closes with X.
- Submit an enquiry: it appears in admin. With SMTP env set, the email arrives at aksbpropertiesltd@gmail.com. Without it, the enquiry is saved and the UI still succeeds.
- Admin: log in, then edit a project and upload, reorder and set a cover photo. Move the pin and check the public pages reflect the changes. Toggle a review. Change the password, log out and log back in.
- Playwright screenshots of home, projects, detail, contact and admin at 375px and 1440px are reviewed for overflow and tap targets.
- No git commands. No deployment.
