# SEO_CHANGES.md — Technical SEO & Indexability Recovery Summary

**Date:** December 3, 2026  
**Canonical Origin:** `https://www.careerwithmohit.online` (HTTPS only, trailing slash enforced via `trailingSlash: true`)  
**Hosting & Edge:** Cloudflare Pages static export (`out/`) + Edge Middleware (`functions/_middleware.ts`)

---

## 1. Before vs. After Verification Counts

| Metric | Before (Audit Baseline) | After (Final Build) |
| :--- | :---: | :---: |
| **Canonical Host & Format** | Non-`www` (`https://careerwithmohit.online`), conflicting with `www` | **`https://www.careerwithmohit.online/.../`** (100% consistent) |
| **Static HTML Pages Built (`out/`)** | 6,937 (included 14 stub redirect pages, 12 duplicate mock tests, 21 region alias pages) | **6,884** (0 stub redirect HTMLs, 0 duplicate route pages) |
| **Double-Slash (`//`) / Mismatched Canonicals** | 48 pages (8 city hubs + 21 region aliases + `/404/` + `/admin/*` inheriting `/`) | **0** |
| **Duplicate `<title>` Groups** | 31 duplicate title groups | **0** |
| **`sitemap.xml` URLs** | 6,207 (missing 35 static pages + 100+ dynamic pages; included 1,439 city-template posts; dual `app/sitemap.ts` conflict) | **5,437** verified 200-OK, indexable, non-redirecting URLs (single unified generator) |
| **Redirecting Internal Anchor Links (`out/`)** | 15,000+ markdown unslashed + 163 TSX/data links + 69 HTML links | **0** (across 361,152 checked anchor links) |
| **Broken (404) Internal Anchor Links (`out/`)** | 132 HTML links + 5 markdown links | **0** |
| **Wrong / Broken Redirect Rules in Engine** | 29+ mismatched rules (token-matching bug to `1-year-online-mba`), 2 `302`s, duplicate `_redirects` lines, multi-hop `/posts/*` chains | **0 chains, 0 loops, 0 `302`s, 1,125 single-hop 301 rules** |
| **Programmatic City-Template Posts `noindex`** | 0 (all 1,439 submitted in sitemap, burning crawl budget) | **1,439** set to `noindex, follow` and excluded from `sitemap.xml` |

---

## 2. Summary of Changes by Commit

### Commit 1 (`9d51053dd`) — Canonical Host, Metadata & Title Disambiguation
- Updated `app/layout.tsx`: changed `metadataBase`, `openGraph.url`, `Person`/`EducationalOrganization`/`WebSite` JSON-LD URLs, and `<link rel="author">` to `https://www.careerwithmohit.online/.../`; removed root `alternates.canonical` so `/admin/*` and `/404/` never inherit homepage canonical `/`.
- Updated `app/robots.ts`: pointed `Sitemap:` to `https://www.careerwithmohit.online/sitemap.xml`.
- Updated all canonicals, OpenGraph URLs, JSON-LD URLs, `public/llms.txt`, `public/llms-full.txt`, `scripts/generate-rss.mjs`, `seo-recovery/PROTECTED_URLS.json`, and `scripts/verify-seo-lock.mjs` to `https://www.careerwithmohit.online/.../`.
- Fixed double-slash (`//`) canonicals in all 8 `app/colleges/mba-colleges-*/page.tsx` files (`${hub.route}/` -> `${hub.route}`).
- Fixed missing trailing slashes in JSON-LD on `app/blog/page.tsx`, `app/calculator/cuet-ug-2026/page.tsx`, and `app/calculator/certification/page.tsx`.
- Fixed double `| CareerWithMohit | CareerWithMohit` titles across 37 `app/` metadata files using `title: { absolute: ... }`.
- Disambiguated multi-campus `<title>` tags in `app/abroad-education/[slug]/page.tsx` (`(${college.location})`) and `app/colleges/[slug]/page.tsx` (campus suffix labels for Christ, IILM, ISBR, Jaipuria, and Kirloskar).
- Added `app/admin/login/layout.tsx` (`noindex, nofollow` + unique title).

### Commit 2 (`3d5a1ef6c`) — Duplicate Consolidation & Programmatic `noindex`
- **Excluded 12 duplicate mock-test slugs + `srmjee`** from `app/tools/mock-test/[examSlug]/page.tsx` (`cat`, `nmat`, `bitsat`, `jee-main`, `jee-advanced`, `atma`, `xat`, `gmat`, `snap`, `mat`, `ielts`, `duolingo`, `srmjee`).
- **Removed 14 `redirect()` stub page files** (`app/cat-mock-test/`, `xat-mock-test/`, `nmat-mock-test/`, `snap-mock-test/`, `mat-mock-test/`, `atma-mock-test/`, `gmat-mock-test/`, `ielts-mock-test/`, `duolingo-mock-test/`, `mock-tests/cat/`, `resume-builder/`, `attempt-skills-get-certificate/`, `mba-admissions-by-region/`, and `mba-admissions-by-region/[slug]/` covering 21 duplicate region alias pages) — now served cleanly via single-hop 301s at Cloudflare edge.
- **Archived & 301-consolidated 9 duplicate blog posts** into `posts_archived_duplicates/`:
  - `fore-school-of-management-delhi-placement-report-2027-29.md` -> `/blog/fore-school-of-management-delhi-placement-report-2025/`
  - `great-lakes-chennai-gurgaon-placement-report-2027-29.md` -> `/blog/great-lakes-chennai-gurgaon-placement-report-2025/`
  - `xlri-jamshedpur-delhi-placement-report-2027-29.md` -> `/blog/xlri-jamshedpur-delhi-placement-report-2025/`
  - `pumba-pune-review-2027-29.md` -> `/blog/pumba-pune-review-2025/`
  - `mba-pgdm-admissions-2027-29-complete-guide.md` -> `/blog/mba-pgdm-admissions-2026-2028-complete-guide/`
  - `nirma-institute-of-management-mba-review-2027-fees-placements-cutoff.md` -> `/blog/nirma-university-ahmedabad-mba-review-2027-fees-placements-cutoff/`
  - `hiring-business-development-executive-(saas)-rannkly.md` -> `/blog/hiring-business-development-executive-saas-rannkly/`
  - `hiring-data-scientist-sr.-ml-engineer-ithena-technologies.md` -> `/blog/hiring-data-scientist-sr-ml-engineer-ithena-technologies/`
  - `hiring-senior-analyst-(data-scientist)-b-informative-it-services.md` -> `/blog/hiring-senior-analyst-data-scientist-b-informative-it-services/`
- **Marked 1,439 programmatic city-template / synthetic campus posts with `noindex: true`** (`best-online-bba-colleges-in-*` x334, `best-online-bca-colleges-in-*` x334, `best-executive-mba-colleges-in-*` x332, `bba-colleges-under-5-lakhs-in-*` x100, `mba-colleges-under-5-lakhs-in-*` x100, and synthetic `all-about-<brand>-<tier2-city>` posts excluding genuine main campuses).
- Updated `app/blog/[slug]/page.tsx` so "Related Articles" excludes `noindex` posts.

### Commit 3 (`c0c9ea72f`) — Single-Hop Edge Redirects & Internal Link Cleanup
- Rewrote `scripts/build-optimized-redirects.mjs`:
  - Removed the naive alphabetical `colTokens` guessing fallback and purged all 29+ mismatched redirects (e.g., engineering/IIM/college slugs wrongly sent to `1-year-online-mba-colleges-india-2026`).
  - Removed `/& -> /`, fixed `/robot.txt -> /robots.txt`, changed `/sell-your-coaching-online` -> `/services/`, fixed broken `/colleges/iilm-university-gurugram/` and `/colleges/mangalmay-institute-greater-noida/` targets.
  - Eliminated duplicate rules and `302`s in `public/_redirects`.
  - Upgraded `functions/_middleware.ts` to normalize `http -> https`, `non-www -> www.careerwithmohit.online`, lowercase, trailing slash, wildcard routes (`/posts/*`, `/learn-skills/*`, `/tools/ai-skills/*`, non-PDF `/brochures/*`), and tracking parameter stripping (`utm_*`, `fbclid`, `gclid`, etc.) in **1 single 301 hop**.
- Removed `?category=...` query-string links from `app/blog/[slug]/page.tsx`.
- Fixed 163 internal links in `app/`, `components/`, and `data/` (including `data/megaMenuData.ts`, `HomeMockTestSlider.tsx`, `College4SureHero.tsx`, `College4SureSeoLinks.tsx`, `app/calculator/cuet-pg-2026/page.tsx`) and 15,016 markdown links across 5,171 `posts/*.md` files.

### Commit 4 (`b59c1597e`) — Unified Sitemap, Hub Links & CI Check Script
- Removed competing `app/sitemap.ts`; upgraded `scripts/generate-sitemap.mjs` to run post-build over `out/` and emit a single verified `sitemap.xml` (with automatic splitting >50,000 URLs) containing only 200-OK, non-`noindex`, non-redirecting canonical URLs with accurate `<lastmod>`.
- Upgraded `components/College4SureSeoLinks.tsx` on the homepage to link directly to `/calculator/cuet-ug-2026/`, `/calculator/cuet-pg-2026/`, `/calculator/mhcet-mba-2026/`, `/calculator/jee-main-2026/`, `/tools/cat-score-calculator/`, `/calculator/`, and restored money posts (`fee-refund-policy-aicte-ugc-2026`, `how-to-recover-college-fee-refund-legal-action`).
- Fixed remaining broken/redirecting data links in `components/Breadcrumbs.tsx`, `components/ExamTrackerSection.tsx`, `components/EducationFinder.tsx`, `components/MbaPgdmClient.tsx`, `components/MatMockTest/MatCollegeCutoffMatcher.tsx`, `components/NmatMockTest/NmatCollegeCutoffMatcher.tsx`, `data/mockTests.ts`, `data/mbaPgdmColleges2027.ts`, `data/topTierMbaColleges.ts`, `data/onlineColleges.ts`, `lib/news.ts`, and `app/resources/[exam]/page.tsx`.
- Added `scripts/check-seo.mjs` (`npm run seo:check`) integrated into `npm run build` to fail on any non-200 sitemap URL, redirecting/broken internal link, missing/invalid canonical, accidental `noindex`, duplicate `<title>`, redirect chain/loop, or `Disallow: /` in `robots.txt`.

---

## 3. Pages Still Needing Manual Content Work (Do Not Invent Facts)

1. **Missing Online University Review Posts (`data/onlineColleges.ts`)**:
   - The following 6 universities currently have `slug: ''` because no dedicated blog review exists yet:
     - Annamalai University Online (`annamalai-university-online-degree-review-2026`)
     - Delhi University SOL (`delhi-university-sol-online-degree-review-2026`)
     - Graphic Era University Online (`graphic-era-university-online-degree-review-2026`)
     - Mangalayatan University Online (`mangalayatan-university-online-degree-review-2026`)
     - University of Mysore Online (`mysore-university-online-degree-review-2026`)
     - Subharti University Online (`subharti-university-online-review-2026`)
2. **Same-City Duplicate College Profiles (`colleges/`) — Verify Official Fees/Stats**:
   - `colleges/iilm-delhi.md` (₹10.8L) vs `colleges/iilm-institute-for-higher-education.md` (₹5.4L) — verify if the latter is an outdated duplicate and consolidate with a 301 if redundant.
   - `colleges/isbr-bangalore.md` (₹11.2L) vs `colleges/isbr-business-school.md` (₹6.9L) — verify and consolidate if redundant.
   - `colleges/jaipuria-institute-of-management.md` (listed as ₹1.33L, Ghaziabad) vs `jaipuria-institute-of-management-noida.md` (₹13.50–16.50L) — verify exact Ghaziabad PGDM tuition fees against official brochure.
3. **477 Scraped Boilerplate `all-about-*` Blog Posts**:
   - Posts containing generic scraped sections (`"Quality Curriculum: Tailored directly to industry requirements..."`, `"Source: Shiksha.com"`) need original fee tables, official AICTE/NIRF citations, placement audit years, and cutoff sources.
4. **56 Thin Mock-Test Posts (<300 words)**:
   - `posts/free-*-mock-test-2026.md` and `posts/jee-advanced-2026-full-length-mock-test-rank-predictor.md` (204–260 words) should be expanded with exam pattern tables, syllabus weightage, and official marking rules.
5. **1,439 `noindex` Programmatic City-Template Posts**:
   - Currently safely `noindex, follow` so they do not hurt crawl budget. If you want any specific high-demand metro guide (e.g., `mba-colleges-under-5-lakhs-in-delhi-2026`, `mumbai`, `bangalore`, `pune`) to rank, rewrite it with verified local college fees/cutoffs and remove `noindex: true`.
6. **Calculator Year-Cycle Content Review**:
   - Confirm exact official dates/cutoffs on `/calculator/cuet-ug-2026/`, `/calculator/cuet-pg-2026/`, `/calculator/mhcet-mba-2026/`, `/calculator/jee-main-2026/` against NTA / CET Cell notifications.

---

## 4. Post-Deploy Verification & Google Search Console Checklist

1. **Cloudflare Dashboard Check (CRITICAL before/right after deploy)**:
   - Ensure **Cloudflare Bulk Redirects / Page Rules / Redirect Rules** do **NOT** redirect `www.careerwithmohit.online` -> `careerwithmohit.online` (which would cause an infinite loop with `functions/_middleware.ts`!). Let `functions/_middleware.ts` be the sole canonicalizer, or configure Cloudflare Rules identically (`http://*` and `https://careerwithmohit.online/*` -> `https://www.careerwithmohit.online/$1`).
   - Verify `https://www.careerwithmohit.online/sitemap.xml` and `https://www.careerwithmohit.online/robots.txt` return `200 OK` after deploy, and confirm live `curl -IL` on `/`, `/calculator/cuet-ug-2026`, and `/blog/fee-refund-policy-aicte-ugc-2026` finishes in **1 hop** to `https://www.careerwithmohit.online/.../`.
2. **Submit Updated Sitemap in Google Search Console**:
   - Open the **`https://www.careerwithmohit.online/`** (or Domain) GSC property -> **Sitemaps**.
   - Remove any old sitemap URLs and submit `https://www.careerwithmohit.online/sitemap.xml` (expected: ~5,437 discovered URLs, 0 errors).
3. **Click "Validate Fix" on Each GSC Pages Issue**:
   - **Page with redirect** (4,618) -> click **Validate Fix**.
   - **Not found (404)** (2,792) -> click **Validate Fix**.
   - **Crawled - currently not indexed** (1,246) -> click **Validate Fix**.
   - **Alternate page with proper canonical tag** (69) -> click **Validate Fix**.
   - **Duplicate, Google chose different canonical than user** (30) -> click **Validate Fix**.
   - **Redirect error** (1) -> click **Validate Fix**.
4. **Use "URL Inspection -> Request Indexing" for Top 10 Pages**:
   1. `https://www.careerwithmohit.online/`
   2. `https://www.careerwithmohit.online/calculator/cuet-ug-2026/`
   3. `https://www.careerwithmohit.online/calculator/cuet-pg-2026/`
   4. `https://www.careerwithmohit.online/calculator/mhcet-mba-2026/`
   5. `https://www.careerwithmohit.online/tools/cat-score-calculator/`
   6. `https://www.careerwithmohit.online/blog/fee-refund-policy-aicte-ugc-2026/`
   7. `https://www.careerwithmohit.online/blog/how-to-recover-college-fee-refund-legal-action/`
   8. `https://www.careerwithmohit.online/blog/btech-colleges-under-5-lakhs-budget-2026/`
   9. `https://www.careerwithmohit.online/blog/top-healthcare-management-colleges-india-2026/`
   10. `https://www.careerwithmohit.online/blog/cat-2026-whatsapp-group-links-top-coaching/`
