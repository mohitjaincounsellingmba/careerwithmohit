# SEO Changelog & Tracking Setup

## Changelog
- **2026-12-19 (Update 5):** Created 3 more high-intent Online MBA blogs: `posts/online-mba-eligibility-admission.md`, `posts/online-mba-salary-placements.md`, and `posts/online-mba-vs-regular-mba.md`.
- **2026-12-19 (Update 4):** Created 2 high-intent Online MBA blogs from `seo/content-calendar.md`: `posts/online-mba-fees-in-india.md` and `posts/manipal-online-mba-vs-amity-online-mba.md`.
- **2026-12-19 (Update 3):** Added 4 more city MBA hub pages in `data/geoMbaHubs.ts` and `app/colleges/`: `/colleges/mba-colleges-chennai/`, `/colleges/mba-colleges-chandigarh/`, `/colleges/mba-colleges-lucknow/`, and `/colleges/mba-colleges-indore/`.
- **2026-12-19 (Update 2):** Added 3 missing priority city MBA hub pages in `data/geoMbaHubs.ts` and `app/colleges/`: `/colleges/mba-colleges-noida/`, `/colleges/mba-colleges-ghaziabad/`, and `/colleges/mba-colleges-dehradun/` with `BreadcrumbList`, `CollectionPage`/`ItemList`, and `FAQPage` JSON-LD schema.
- **2026-12-19:** Completed Phase 1 ([competitor-analysis.md](file:///Users/mohitjain/Desktop/Desktop/careerwithmohit/seo/competitor-analysis.md)), Phase 2 ([keyword-map.csv](file:///Users/mohitjain/Desktop/Desktop/careerwithmohit/seo/keyword-map.csv)), Phase 3 ([technical-audit.md](file:///Users/mohitjain/Desktop/Desktop/careerwithmohit/seo/technical-audit.md) — `npm run seo:check` passed with 0 failures across 6,893 pages), and Phases 6–8 ([internal-linking.md](file:///Users/mohitjain/Desktop/Desktop/careerwithmohit/seo/internal-linking.md), [content-calendar.md](file:///Users/mohitjain/Desktop/Desktop/careerwithmohit/seo/content-calendar.md), [offpage-plan.md](file:///Users/mohitjain/Desktop/Desktop/careerwithmohit/seo/offpage-plan.md)). No URLs, slugs, or code files were altered.

---

## Phase 9: GSC & GA4 Tracking Checklist
1. **Google Search Console (GSC):**
   - Verify domain via DNS TXT record (or `NEXT_PUBLIC_GOOGLE_VERIFICATION`).
   - Submit `https://www.careerwithmohit.online/sitemap.xml`.
   - Monitor *Indexing > Pages* weekly for any `Crawled - currently not indexed` pages.
2. **GA4 Event Tracking:**
   - Track `generate_lead` on counselling form submissions (`/inquiry/`, `/book-session/`).
   - Track `brochure_download` and `apply_now_click` on college cards.
3. **Weekly SEO Dashboard Template:**
   - Total Organic Impressions & Clicks (GSC)
   - Average Position by Cluster (Online MBA, Online BBA/BCA, City MBA)
   - Indexed Pages Count vs. Sitemap (5,445)
   - Core Web Vitals (LCP, INP, CLS on mobile)
   - Organic Leads & Conversion Rate (GA4)
