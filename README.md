# AKSB Properties Ltd. — Website + Admin Dashboard

Public website and content dashboard for AKSB Properties Ltd., a real estate developer in Dhaka.
Built with Next.js 16 (App Router) and Tailwind CSS 4. **No database:** content is stored as JSON and photos as files, behind a small storage layer that can be swapped for a database later.

## Quick start

```bash
npm install
cp .env.example .env.local    # then fill in the values (see below)
npm run dev                   # http://localhost:3000
```

- Website: `http://localhost:3000`
- Dashboard: `http://localhost:3000/admin`. The first password is `ADMIN_PASSWORD` (default `aksb-admin-2026`). **Change it** in Dashboard → Account.

The first time it runs, the site writes the starting data from `data/seed.ts` into `./storage/`. After that, all edits happen in the dashboard.

```bash
npm run build && npm start    # production check
npm run lint
```

## Environment variables (`.env.local`, or the Vercel project settings)

| Variable | Required | What it does |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | recommended | `https://www.aksbpropertiesltd.com`. Used for the sitemap, canonical URLs and social previews. The live deployment uses this domain anyway (a `*.vercel.app` value is ignored), and `aksb-real-estate.vercel.app` redirects to it. |
| `GOOGLE_SITE_VERIFICATION` / `BING_SITE_VERIFICATION` | optional | Ownership codes for Google Search Console / Bing Webmaster Tools (HTML-tag method). See `notes/seo.md`. |
| `ADMIN_SECRET` | **yes (live)** | Long random string that signs the login cookie. Make one with `openssl rand -hex 32`. In production the dashboard **refuses to log in** if this is missing or still the example value. |
| `ADMIN_PASSWORD` | **yes (live)** | First dashboard password only; pick your own. In production login refuses to run without it. Once the password is changed in the dashboard, this is ignored. |
| `SMTP_HOST` / `SMTP_PORT` | for email | `smtp.gmail.com` / `465` |
| `SMTP_USER` | for email | The Gmail address that sends the email: `aksbpropertiesltd@gmail.com` |
| `SMTP_PASS` | for email | A Google **App Password** (see below), not the normal Gmail password |
| `ENQUIRY_TO` | for email | Where enquiries are sent: `aksbpropertiesltd@gmail.com` |
| `BLOB_READ_WRITE_TOKEN` | on Vercel | Turns on Vercel Blob storage (see Hosting) |

Without SMTP settings, enquiries are still saved and shown in the dashboard. They are just not emailed. The dashboard overview shows whether email is set up.

### Gmail App Password (enquiry emails)
1. Sign in to the Gmail account `aksbpropertiesltd@gmail.com`.
2. Turn on **2-Step Verification**: Google Account → Security.
3. Open **App passwords** (search "App passwords" in the Google Account page). Create one named "AKSB Website".
4. Copy the 16-character password into `SMTP_PASS` without spaces.
5. Restart the site, send a test enquiry from `/contact` and check the inbox. Also check the Spam folder the first time.

Each enquiry email has the buyer's details and uses the buyer's email as **Reply-To**, so pressing Reply answers the buyer directly.

## Hosting

### Vercel (recommended)
The Vercel file system is **read-only**, so local-disk storage cannot work there. Use Vercel Blob (it has a free tier):
1. Import the project in Vercel.
2. Storage → **Create Blob store** → connect it to the project. This adds `BLOB_READ_WRITE_TOKEN` automatically.
3. Add `ADMIN_SECRET`, `ADMIN_PASSWORD` (your own first password; login refuses to run without it), `NEXT_PUBLIC_SITE_URL` and the `SMTP_*` / `ENQUIRY_TO` variables.
4. Deploy. On the first visit the starting data is written to Blob.

Content files are public in Blob, just like the website itself. Enquiries and the password hash live under a folder whose name comes from `ADMIN_SECRET`, so nobody can guess the address. Because of that, **keep `ADMIN_SECRET` the same once the site is live**: changing it hides the saved enquiries and resets the password to `ADMIN_PASSWORD`.

### A VPS / normal Node server
`npm run build && npm start`. Data stays in `./storage/`, with photos in `./storage/uploads/`. **Back up the `storage/` folder** (it is gitignored).

### Moving between hosts
Dashboard → Site Settings → **Download backup** saves all content as JSON, and **Restore backup** loads it on the new host. Photos are referenced by URL, so re-upload them if the old host goes away.

## Dashboard features
- **Overview**: project counts, enquiries this week, recent enquiries, enquiries by project, and a warning while sample data remains.
- **Projects**: table with search, sort and pages. Add, edit, duplicate, delete and change status inline, and reorder. The project form covers a label colour (Yellow, Green, Blue, Royal Purple, Premium Black & Gold; by default it follows the status), photo upload (compressed in the browser), drag-and-drop reorder, cover photo, a map pin (click, drag or type coordinates) and features.
- **Locations, Reviews** (hide/show), **Partners** (logos), **Leadership** (photos), **Statistics**.
- **Enquiries**: status filters (New / Contacted / Closed), project filter, detail drawer with Call / WhatsApp / Email buttons, internal notes, delete and CSV export.
- **Offer Banner**: image, text, button, auto-close seconds, start/end dates and a live preview. A popup shows each time the website is opened, closes by itself after the chosen seconds, and has an X button.
- **Page Content**: text and images for Home, About, Projects and Contact.
- **Contact Details**: address, phone, WhatsApp, email, hours, office map pin and social links.
- **Site Settings**: name, tagline, logo, colour palette (3 neutral presets), language, backup/restore, and reset to starting data.
- **Account**: change password.
- Top-bar search (⌘K / Ctrl+K) across projects, enquiries, reviews, people, partners and locations.

## Where things live

| What | Where |
|---|---|
| Starting data (projects, page text, settings) | `data/seed.ts` (used only on first run or "Reset content") |
| Privacy / Terms text | `data/legal.ts` |
| Data types | `lib/types.ts` |
| Storage adapters (disk / Vercel Blob) | `lib/store/` |
| Data access (the only code that touches storage) | `lib/repo/` |
| Server validation for dashboard saves | `lib/sanitize.ts` |
| Enquiry email | `lib/mail.ts` |
| Login / session | `lib/auth.ts`, `proxy.ts` |
| Public pages | `app/(site)/` |
| Dashboard | `app/admin/`, `components/admin/` |
| API routes | `app/api/` |
| Placeholder images | `public/images/placeholders/` |

## Adding a real database later
Pages and API routes never read storage directly. They call the functions in `lib/repo/`:
- `content.ts`: `getContent()`, `saveSection(section, value)`, `resetContent()`
- `enquiries.ts`: `listEnquiries()`, `addEnquiry()`, `updateEnquiry()`, `removeEnquiry()`
- `admin.ts`: `getPasswordHash()`, `setPassword()`

To move to a database (Postgres, MongoDB…), re-implement those functions with the same signatures. Map each content section in `CONTENT_SECTIONS` (`lib/types.ts`) to a table or collection. The UI, the validation and the API routes stay the same. For photos, `lib/store` `putFile`/`deleteFile` can point to S3, Cloudinary or similar.

## Security notes
- Dashboard pages and APIs are checked on the server (`requireAdmin` / `isAdmin`), not only by `proxy.ts`.
- Passwords are hashed with scrypt. Sessions use an HMAC-signed, httpOnly cookie that lasts 7 days.
- Login attempts and enquiry submissions are rate limited. Enquiries have a spam honeypot.
- Uploads accept images only (max 4 MB after compression).
- CSV export is protected against spreadsheet formula injection.

## Tech
Next.js 16.5 · React 19 · Tailwind CSS 4 · Embla Carousel · Leaflet + OpenStreetMap (no API key) · dnd-kit · Nodemailer · @vercel/blob · lucide-react. Font: Inter.
