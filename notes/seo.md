# SEO — AKSB Properties Ltd.

Live site: https://www.aksbpropertiesltd.com

## Done in the code (22 Dec 2026)
- **One address for Google.** Before this, the canonical tag, sitemap and robots.txt pointed to `aksb-real-estate.vercel.app`, so Google was being told to rank the Vercel address instead of the domain. Now everything points to `https://www.aksbpropertiesltd.com`. The Vercel address and the bare domain 308-redirect to it.
- **Titles and descriptions** written for real searches: "real estate developer in Dhaka, Bangladesh", "flats for sale in Dhaka", area names (ECB, Kalshi, Bashundhara, Mirpur DOHS) and project names. They are kept under about 160 characters.
- **Structured data** (what Google reads for rich results and the knowledge panel):
  - Business (RealEstateAgent) with address, phone, map, hours, logo and service area, plus the website name ("AKSB Properties").
  - Breadcrumbs on every inner page.
  - Project list on /projects; building details (address, map point, photos, amenities) on each project page.
  - About and Contact page types.
  - No star ratings until there are real, verifiable reviews.
- **Sitemap** with photos and real "last changed" dates. Sample projects are left out and marked `noindex`.
- **robots.txt** blocks /admin and /api, and blocks everything on preview deployments.
- **/llms.txt**: a plain summary of the company and its projects for AI search (ChatGPT, Perplexity, Google AI answers). It updates itself from the dashboard content.
- **Speed** (a Google ranking signal), mobile test on the home page:
  - Photos are sent as right-sized WebP.
  - The offer pop-up photo loads with the page.
  - Lighthouse performance 71 → 90, main content visible at 8.3 s → 3.5 s, page weight 2.2 MB → 0.9 MB (measured on a local production build; re-check live with PageSpeed Insights after deploy).
  - SEO, Accessibility and Best Practices: 100.
- Search Console and Bing verification codes can be added as environment variables (below).

## To do now (developer), in this order
1. **Deploy** this version, then open `https://www.aksbpropertiesltd.com/sitemap.xml`. Every address must start with `https://www.aksbpropertiesltd.com`.
2. Optional: in Vercel → Settings → Environment Variables, set `NEXT_PUBLIC_SITE_URL` = `https://www.aksbpropertiesltd.com`. The code already uses the domain, so this is just for consistency.
3. **Google Search Console** (search.google.com/search-console), signed in with the client's Gmail:
   - Best option, **Domain property**: add the TXT record it gives you at the domain registrar. This covers www and non-www together.
   - Easier option, **URL prefix** `https://www.aksbpropertiesltd.com/` → **HTML tag**: copy only the code inside `content="…"`, put it in the Vercel variable `GOOGLE_SITE_VERIFICATION`, redeploy, then click Verify.
   - Then go to Sitemaps → submit `sitemap.xml`.
   - Then use URL Inspection → Request indexing for the home page, /projects, /about, /contact and each project page.
4. **Bing Webmaster Tools** (bing.com/webmasters): "Import from Google Search Console" (one click), then submit the sitemap. Bing also feeds ChatGPT search and DuckDuckGo.
5. Check the results with Google's tools:
   - Rich Results Test: https://search.google.com/test/rich-results
   - PageSpeed Insights: https://pagespeed.web.dev

## To do (client): the biggest ranking factors are outside the website
A brand-new domain does not rank first for "real estate company in Bangladesh" in days. Those searches are won by companies with years of reviews, links and Google Maps presence. The work below is what moves the site up, usually over 2–6 months. Searches for the name ("AKSB Properties") should show the site within days of steps 1–3 above.

### 1. Google Business Profile (most important for "real estate near me / in Dhaka")
- [ ] Create or claim the profile at business.google.com for the head office (House 1152, Road 9/A, Avenue 11, Mirpur DOHS, Dhaka 1216) and verify it.
- [ ] Name, address and phone must be **exactly** as on the website: "AKSB Properties Ltd.", +880 1722-009211.
- [ ] Primary category: **Real estate developer**. Secondary: **Real estate agency**, **Construction company**.
- [ ] Website: https://www.aksbpropertiesltd.com. Add WhatsApp. Hours: match the website.
- [ ] 10+ real photos: office front, signboard, each project building, team. Real photos only.
- [ ] Add each project as a "Product" or "Service" with a link to its project page.
- [ ] Ask every happy buyer for a Google review, and reply to every review. Reviews are the strongest local ranking signal.
- [ ] Post an update or offer every 1–2 weeks (new floor progress, handover, offer).

### 2. Links and listings (trust)
- [ ] REHAB (Real Estate & Housing Association of Bangladesh) member listing with the website link, if AKSB is a member.
- [ ] Facebook page, LinkedIn company page and YouTube channel with the website link. Then add those links in Dashboard → Contact Details: they appear in the site's schema (`sameAs`) and connect the brand.
- [ ] List projects on Bangladesh property portals with the website link.
- [ ] Partners (President Group, Jahir Constructions, Matrichaya Properties): ask them to link to the site.
- [ ] Local news or press coverage of launches and handovers, with a link.
- [ ] Use the same name, address and phone everywhere.

### 3. Content (inside the dashboard, no code)
- [ ] Replace the stock photos with real project photos, and give every photo a descriptive name (e.g. "ECB Tower front view, ECB, Dhaka").
- [ ] Delete the 3 sample projects and 5 sample reviews; add real reviews.
- [ ] Write a full description for each project (100–200 words): location benefits, nearby schools and hospitals, apartment sizes, facilities.
- [ ] Optional headline tweaks that help ranking (Dashboard → Page Content; changes wording only, not design):
  - Projects page heading "Explore All Projects" → for example "Apartment Projects in Dhaka".
  - Contact heading "Get In Touch" → for example "Contact Our Dhaka Office".
  - The home headline has no "real estate" words, but the title and description cover them, so it can stay.

## Possible next steps in code (ask first)
- Area pages, e.g. "Flats for sale in Bashundhara R/A", "in Kalshi", "in ECB Chattar": one page per location with its projects and a short real description from the client. These rank for "flat in [area]" searches.
- A short FAQ on the home or contact page (booking, payment schedule, handover, documents), with answers from the client.
- A news/blog section for construction updates and buyer guides (fresh content plus long-tail searches).
- A Bangla version (many buyers search in Bangla, e.g. "ঢাকায় ফ্ল্যাট বিক্রি").
- Google Analytics 4 (needs a Privacy Policy line).
