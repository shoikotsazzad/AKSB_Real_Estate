# Progress — AKSB Properties website

Last update: 2026-12-16

## Done
| Step | What | Checked |
|---|---|---|
| 1 | Setup from starter, data model, storage layer (disk + Vercel Blob), seed data, theme, layout (navbar, mobile menu, bottom nav, footer, WhatsApp/Call buttons, offer banner popup) | build ✓ |
| 2 | Home, About, Contact pages | dev 200 ✓, screenshots 375/1440 ✓ |
| 3 | Projects listing (tabs + counts, location filter, sort, empty state), project detail (gallery + lightbox, facts, map, related), Leaflet maps | screenshots ✓ |
| 4 | Enquiry form (modal + inline), server validation (BD phone, email), honeypot, rate limit, save + Gmail SMTP email | API tests ✓ (email needs App Password) |
| 5 | Admin dashboard: login, overview, projects CRUD + photos + map pin, locations, enquiries, reviews, partners, leadership, statistics, page content, offer banner, contact details, site settings + backup/restore/reset, password, search | all 15 pages 200 ✓, save/upload/validation/auth API tests ✓ |
| 6 | Mobile + accessibility pass at 375/768/1440: no horizontal overflow, one h1 per page, all images have alt, tap targets ≥ 44px, reduced motion, no console errors | Playwright ✓ |
| 7 | README, PROGRESS.md, CLAUDE.md status, notes | ✓ |

`npm run build` and `npm run lint` are clean.

## Tested end to end
- Wrong password rejected. Login, logout and the redirect to login without a session all work. Admin APIs return 401 without a session.
- Edits to statistics, reviews, project photo/cover/pin, banner, page text and palette appear on the public site immediately.
- Bad input is rejected with clear messages: duplicate project URL, empty statistic, empty Our Story, invalid email.
- Photo upload is served from `/media/...`. Removing a photo deletes the file.
- Enquiry status/notes update. CSV export works.
- Password change works: the old password fails, the new one works.
- Backup download and restore both work.
- Production mode: the public site runs without secrets. The dashboard refuses to log in without a real `ADMIN_SECRET`.

## Open
See `notes/missing.md`: real photos, logo, Gmail App Password, real reviews, sample data to delete, the stats wording check, exact map pins and social links.

## Known
- `npm audit`: 4 "high" advisories in a `zod` copy inside `@vercel/blob`'s dependency tree (`@vercel/oidc` → `@vercel/cli-config`). This is build tooling, not used by the website at runtime. Re-check when `@vercel/blob` updates.
- Next.js was upgraded to 16.5.2 for this client because of a critical advisory in 16.0–16.4. The starter still has the older version.
