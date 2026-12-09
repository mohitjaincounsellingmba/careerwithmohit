# SEO & GEO Remediation Report — CareerWithMohit

**Date:** 2026-12-09  
**Codebase:** Next.js `16.1.6` (App Router, `output: "export"`, `trailingSlash: true`, deployed on Cloudflare Pages)  
**Target Domain:** `https://www.careerwithmohit.online`

---

## Executive Summary

All SEO, data-consistency, structured-data, E-E-A-T, and GEO (AI-search readiness) issues identified in Phases 0–5 were remediated without changing any published URL, slug, canonical path, or redirect rule (`scripts/verify-seo-lock.mjs` and `scripts/verify-slug-immutability.mjs` pass with zero errors).

### Verification Snapshot (Post-Final Build)
- **Typecheck (`npx tsc --noEmit`)**: Exit `0` (ESLint not configured in repository; no `.eslintrc` / `eslint.config.*` present).
- **Static Export Build (`npx next build`)**: Exit `0` (`6903/6903` pages generated).
- **Post-Build Pipeline & Validators**:
  - `node scripts/validate-college-consistency.mjs`: **PASS** — `Verified 780 markdown colleges + 5 fallbacks (785 total). Zero fee/CTC/NIRF mismatches. Zero duplicate NIRF ranks.`
  - `node scripts/generate-sitemap.mjs`: **PASS** — `Generated single sitemap.xml with 5443 verified 200-OK indexable canonical URLs.`
  - `node scripts/check-seo.mjs`: **PASS** — `Checked HTML pages: 6890`, `Checked sitemap URLs: 5443`, `Checked internal anchor links: 368660`, `Redirecting internal links: 0`, `Broken internal links: 0`, `Total SEO failures: 0`.
  - `node scripts/validate-sitemap-and-schema.mjs`: **PASS** — `sitemap.xml validation: 100% PASS`.
  - `node scripts/verify-seo-lock.mjs`: **PASS** — `SEO LOCK RESULTS: 0 Errors, 0 Warnings` (`5341` protected post URLs + `780` protected college URLs).
  - `node scripts/verify-slug-immutability.mjs`: **PASS** — `Verified 5794 published slugs against deletion/renaming.`
- **Automated Test Note**: `tests/home_search.spec.ts` targets legacy hero copy (`Search colleges...`) and was not modified or part of the build pipeline; SEO, schema, and data integrity verification was performed via the build scripts above plus Playwright Chromium mobile CWV and Cheerio HTML/JSON-LD inspection on `out/`.

---

## Before & After by Issue

### Phase 1: Data Consistency (Single Source of Truth)
| Issue | Before | After |
|---|---|---|
| Conflicting homepage stats (e.g., IIMA highest CTC ₹2.20 Cr vs ₹1.15 Cr, IIMA fees ₹25L / ₹12–33L / ₹26.5L, IIMB fees ₹24.5L vs ₹4.5–34L, IIMC vs IIMK duplicate `NIRF #3`, ₹35.23 vs ₹35.22) | Homepage components hardcoded separate arrays (`COMPARISON_PAIRS`, `FEATURED_COLLEGES`, ROI defaults, `topTierMbaColleges.ts`) that drifted from `colleges/*.md`. | Created `lib/homeCollegeData.ts` (`getHomeCollegeData()`) as the single server-side resolver reading `colleges/*.md`, `data/onlineColleges.ts`, and `data/collegeSources.ts` and passing props to `College4SureHero`, `College4SureLiveCompare`, `College4SureCollegeGrid`, `HomeCollegeExplorer`, and `InteractiveRoiCalculator`. |
| Duplicate NIRF 2024 rankings & inconsistent frontmatter | Multiple colleges shared identical NIRF ranks in `colleges/*.md`. | Updated NIRF 2024 ranks and metadata across 19 markdown files (`xlri-jamshedpur.md`, `mdi-gurgaon.md`, `nmims-mumbai.md`, `iilm-gurgaon.md`, `lmtsm-thapar-derabassi.md`, `sibm-pune.md`, `bimtech-greater-noida.md`, `gim-goa.md`, `nit-jalandhar.md`, `iit-tirupati.md`, `nit-raipur.md`, `bms-college-of-engineering-bangalore.md`, `jamia-millia-islamia-fet.md`, `iit-delhi.md`, `thapar-institute.md`, `sastra-deemed-university-thanjavur.md`, `mit-manipal.md`, `nit-kurukshetra.md`, `nit-jamshedpur.md`) and fixed 7 broken/redirecting featured slugs in `lib/featuredColleges.ts`. |
| Hardcoded `"770+"` vs `"37+ Campuses"` / `"8 of 37"` | Pages claimed `"770+"` in copy while showing `37` in Explorer/Hero. | Computed `TOTAL_COLLEGES_COUNT` (`785`: `780` markdown + `5` fallback colleges) in `data/generated-college-stats.json` via `scripts/generate-admin-data.mjs`, exported via `lib/collegeStats.ts`, and replaced every `"770+"` occurrence across `app/` and `components/`. |
| No automated consistency guard | Drift could be introduced silently. | Added `scripts/validate-college-consistency.mjs` (`npm run validate:colleges`) wired into `package.json` `build`. Fails on fee/CTC/NIRF mismatch or duplicate NIRF ranks. |

### Phase 2: Stale & Time-Sensitive Content
| Issue | Before | After |
|---|---|---|
| Stale CAT 2026 card (`"Official Notification Out / Last Sunday of Nov 2026"`) on `2026-12-09` | Exam schedules were hardcoded in `ExamTrackerSection.tsx` with vague wording and stale status. | Centralized all exam schedules in `data/exams.ts` (`EXAMS_DATA`, `EXAMS_LAST_UPDATED = '2026-12-09'`, `computeExamStatus()`). `CAT 2026` (`2026-11-29`) automatically renders `Completed (29 Nov 2026)`; `XAT 2027` (`2027-01-03`); `NMAT 2026` (`2026-11-02` to `2026-12-20`) renders `Testing Window Active`; `SNAP 2026` (`13, 19 & 26 Dec 2026`). Unconfirmed 2027 dates carry explicit `TODO` comments. |
| Missing visible freshness & source metadata | Pages lacked data-driven `"Last updated"` dates. | Added `lastUpdated`, `sourceLabel`, `sourceUrl`, and `asOfDate` to `lib/colleges.ts` (`FALLBACK` + markdown frontmatter) and rendered `"Last updated: 2026-12-09"` and `"Sources"` on Homepage, Exam Tracker, `/colleges/`, `/colleges/[slug]/`, `/resources/[exam]/`, and `/mock-tests/`. |

### Phase 3: Head/Meta Cleanup & Technical SEO
| Issue | Before | After |
|---|---|---|
| Obsolete meta tags | `keywords`, `ICBM`, `geo.position`, `geo.placename`, `geo.region`, `distribution`, `rating`, `coverage`, `target_country` present across `app/layout.tsx` and page metadata. | Removed all listed obsolete tags across `app/layout.tsx`, `app/about/page.tsx`, `app/colleges/page.tsx`, `app/colleges/[slug]/page.tsx`, `app/blog/[slug]/page.tsx`, `app/tools/*`, and all `app/colleges/mba-colleges-*/page.tsx`. Kept `title`, `description`, `canonical`, `robots`, `viewport`, OpenGraph, and Twitter tags (`twitter:site: @careerwithmohit`). |
| Placeholder GSC verification token (`...Q1W2E4R5T6Y7`) | Hardcoded placeholder string in `app/layout.tsx`. | Removed hardcoded token; wired `verification.google` and `verification.other['msvalidate.01']` strictly to `NEXT_PUBLIC_GOOGLE_VERIFICATION` and `NEXT_PUBLIC_BING_VERIFICATION` env vars with `TODO` comments (DNS TXT verification recommended). |
| Broken / wrong internal links | Greater Noida linked to `/colleges/mba-colleges-delhi-ncr/`; Footer `"Study Abroad"` linked to `/inquiry/`; CMAT `"Top Colleges"` pointed to a blog post. | Created `greater-noida` hub in `data/geoMbaHubs.ts` and `app/colleges/mba-colleges-greater-noida/page.tsx`; updated links in `College4SureHero.tsx` & `College4SureSeoLinks.tsx`; fixed Footer `"Study Abroad"` -> `/abroad-education/`; updated CMAT `"Top Colleges"` -> `/colleges/`. |
| Duplicate testimonials in SSR HTML | `College4SureReviewsMarquee.tsx` rendered all 6 testimonials twice (`12` blockquotes) in server HTML. | SSR now renders each of the `6` testimonials once; the continuous marquee duplicate track renders client-side after hydration with `aria-hidden="true"`. |
| Sitemap `lastmod` & `robots.txt` | Static/fallback dates in sitemap generation. | `scripts/generate-sitemap.mjs` uses `data/generated-college-stats.json` `lastUpdated` (`2026-12-09`) and per-college `lastUpdated` frontmatter (`5443` canonical URLs, no `noindex` URLs). `out/robots.txt` references `Sitemap: https://www.careerwithmohit.online/sitemap.xml` and allows CSS/JS (`/_next/static/`). |
| Performance & script deferral | GTM loaded early in `<head>`, heavy homepage client widgets bundled eagerly, `CollegeDetailClient` hero `<img>` lacked dimensions. | Moved GTM to `components/DeferredAnalytics.tsx` (`strategy="lazyOnload"` after interaction/idle), dynamically imported 6 below-the-fold widgets in `app/page.tsx` via `next/dynamic`, and added `width={1200} height={400}` on `CollegeDetailClient.tsx` hero image. |

### Phase 4: Structured Data (JSON-LD)
| Issue | Before | After |
|---|---|---|
| Global `Person` & ambiguous `LocalBusiness` address | `Person` was emitted globally in `layout.tsx`, and `"Connaught Place / South Extension"` was used in schema. | Created `lib/schema.ts`. `Organization` and `WebSite` (`SearchAction` -> `/search/?q={search_term_string}`) emit globally in `app/layout.tsx` (`sameAs` matches the 6 footer social URLs); `Person` (`Mohit Jain`) emits only on `/` and `/about/` with unverified `alumniOf`/`hasCredential` omitted (`TODO`). Ambiguous `PostalAddress` / `LocalBusiness` omitted (`TODO`). |
| Homepage `FAQPage` drift | Risk of FAQ schema diverging from visible FAQ items. | Generated `FAQPage` directly from the same `HOMEPAGE_FAQS` array rendered visibly on `app/page.tsx`. |
| Fabricated/unattributed `AggregateRating` & non-standard college schema | `Colleges/[slug]` emitted hardcoded `4.5 / 150` ratings and non-numeric `Offer.price`, duplicated in `CollegeDetailClient.tsx`. Calculator/mock-test pages emitted static `AggregateRating`. | Removed duplicate client schemas; switched `app/colleges/[slug]/page.tsx` to `CollegeOrUniversity` using data-file values only; removed unattributed `aggregateRating` across college detail pages and 5 tool pages (`TODO` until verifiable reviews exist). |
| Inner-page `BreadcrumbList` & URL consistency | `/about/` lacked `BreadcrumbList`; `/colleges/` breadcrumb lacked trailing slash. | Added `BreadcrumbList` to `app/about/page.tsx` (`AboutPage` + `mainEntity: Person`) and aligned trailing slashes. Zero JSON-LD parse errors across tested pages. |

### Phase 5: E-E-A-T & GEO (AI-Search Readiness)
| Issue | Before | After |
|---|---|---|
| Unverified credential claims & absolute claims | `"Certified by IIM Bangalore & FMS Delhi"`, `"IIM-B & FMS Certified"`, `"Verified by IIM & FMS Alumni"`, `"100% unbiased"`, `"Yes, 100%"` across 30+ files. | Removed all unconfirmed certification/guarantee phrasing across pages, components, data files, and `public/llms.txt`; added `TODO` notes for owner confirmation. Cited Regulation 22 of UGC (ODL & Online Programmes) Regulations, 2020 with link to `https://deb.ugc.ac.in/` in UGC-DEB FAQs. |
| `"MJ"` initials avatar & thin `/about/` page | 6 places rendered text `"MJ"` initials inside a CSS circle. | Added `public/images/mohit-jain-placeholder.svg` and `components/MentorAvatar.tsx` (explicit `width`/`height` + descriptive `alt` + `TODO` for owner headshot). Expanded `app/about/page.tsx` with bio/experience, LinkedIn link, and `"How We Verify Data"` methodology section. |
| Missing per-card sources & referral disclosures | College metrics and form-discount offers lacked source attribution or commission disclosures. | Added `data/collegeSources.ts` (`sourceLabel`, `sourceUrl`, `asOfDate`, rendering `"source pending"` where unconfirmed) to college cards, detail pages, explorer, and homepage HTML table. Added affiliate/referral disclosures (`TODO` for owner wording confirmation) to `College4SureOffersBand.tsx`, `app/mba-application-form-discount/page.tsx`, and `Footer.tsx`. |
| AI-readability (GEO) in SSR HTML | Top colleges only lived inside interactive JS widgets/cards; AI bot policy lacked Cloudflare note. | Added 40–60 word answer-first summaries in server HTML on `/` (`app/page.tsx`) and all 9 city hubs (`components/GeoMbaHubClient.tsx`), plus a server-rendered plain HTML `<table>` (`10` rows: Name, City, Fees, Avg CTC, Highest CTC, Exam, Source, As-of Date) in `app/page.tsx`. Updated `app/robots.ts` with AI-crawler rules + Cloudflare Bot Fight Mode warning, and updated `public/llms.txt`. |

---

## Mobile Core Web Vitals (Before / After)

> **Methodology Note:** Neither the `lighthouse` CLI nor an ESLint config is installed in this workspace, so mobile Core Web Vitals were measured directly using **Playwright Chromium (`390x844`, `isMobile: true`, `hasTouch: true`)** against a local static HTTP server serving `out/` with `PerformanceObserver` (`paint`, `largest-contentful-paint`, `layout-shift`, `event` with `durationThreshold: 16`) plus DOM checks.

| Metric / DOM Stat | Baseline (Pre-Fix `out/`) | Post-Fix (`out/`) | Notes |
|---|---|---|---|
| **FCP** | `248 ms` | `264 ms` | Essentially unchanged (`+16 ms`, local static HTTP variance) |
| **LCP** | `248 ms` | `264 ms` | Below `2.5s` threshold |
| **CLS** | `0` | `0` | Zero layout shifts |
| **INP** | `48 ms` | `16 ms` | **-67% improvement** (6 below-the-fold widgets dynamically imported + GTM deferred via `lazyOnload`) |
| **SSR Testimonial `<blockquote>` Count** | `12` (duplicated in HTML) | `6` (`12` post-hydration, `6` with `aria-hidden="true"`) | Duplicate HTML eliminated for crawlers & screen readers |
| **Images Missing `width`/`height`** | `0` | `0` | Explicit `width`/`height` on `MentorAvatar` and `CollegeDetailClient` hero image |
| **HTML Size (`documentElement.outerHTML`)** | `425,692` bytes | `489,157` bytes | Reflects new SSR answer-first summary, 10-row HTML table, and schema blocks |
| **Runtime Page Errors (`pageerror`)** | — | `0` | Zero uncaught runtime errors (in local static HTTP test, `/api/track` Cloudflare Function and Next.js client prefetch `__next._tree.txt` return 404 without a Pages Functions host, with zero impact on static assets or UX) |

---

## Files Changed by Phase

### Phase 1 (`d6275f7fc`)
- **Created:** `data/collegeSources.ts`, `data/generated-college-stats.json`, `lib/collegeStats.ts`, `lib/homeCollegeData.ts`, `scripts/validate-college-consistency.mjs`
- **Modified (`colleges/*.md`):** `bimtech-greater-noida.md`, `bms-college-of-engineering-bangalore.md`, `gim-goa.md`, `iilm-gurgaon.md`, `iit-delhi.md`, `iit-tirupati.md`, `jamia-millia-islamia-fet.md`, `lmtsm-thapar-derabassi.md`, `mdi-gurgaon.md`, `mit-manipal.md`, `nit-jalandhar.md`, `nit-jamshedpur.md`, `nit-kurukshetra.md`, `nit-raipur.md`, `nmims-mumbai.md`, `sastra-deemed-university-thanjavur.md`, `sibm-pune.md`, `thapar-institute.md`, `xlri-jamshedpur.md`
- **Modified (App/Lib/Components/Build):** `package.json`, `scripts/generate-admin-data.mjs`, `data/topTierMbaColleges.ts`, `lib/featuredColleges.ts`, `app/page.tsx`, `app/colleges/page.tsx`, `app/search/page.tsx`, `app/not-found.tsx`, `components/College4SureHero.tsx`, `components/College4SureLiveCompare.tsx`, `components/College4SureCollegeGrid.tsx`, `components/College4SureStreamGrid.tsx`, `components/College4SureTicker.tsx`, `components/College4SureWhyGrid.tsx`, `components/HomeCollegeExplorer.tsx`, `components/InteractiveRoiCalculator.tsx`, `components/Header.tsx`, `components/Footer.tsx`, `components/MegaMenuDropdown.tsx`, `components/PortalQuickTools.tsx`, `components/EducationFinder.tsx`, `components/ShikshaCollegeExplorer.tsx`, `components/SearchResults.tsx`

### Phase 2 (`a0c6e7e0b`)
- **Created:** `data/exams.ts`
- **Modified:** `lib/colleges.ts`, `components/ExamTrackerSection.tsx`, `components/CollegeDetailClient.tsx`, `app/colleges/page.tsx`, `app/mock-tests/page.tsx`, `app/resources/[exam]/ResourceClient.tsx`

### Phase 3 (`8a09401ee` + `twitter:site` updates)
- **Created:** `app/colleges/mba-colleges-greater-noida/page.tsx`
- **Modified:** `app/layout.tsx`, `app/page.tsx`, `app/about/page.tsx`, `app/blog/[slug]/page.tsx`, `app/colleges/page.tsx`, `app/colleges/[slug]/page.tsx`, `app/colleges/mba-colleges-ahmedabad/page.tsx`, `app/colleges/mba-colleges-bangalore/page.tsx`, `app/colleges/mba-colleges-delhi-ncr/page.tsx`, `app/colleges/mba-colleges-hyderabad/page.tsx`, `app/colleges/mba-colleges-jaipur/page.tsx`, `app/colleges/mba-colleges-kolkata/page.tsx`, `app/colleges/mba-colleges-mumbai/page.tsx`, `app/colleges/mba-colleges-pune/page.tsx`, `app/tools/cat-score-calculator/page.tsx`, `app/tools/cmat-score-calculator/page.tsx`, `components/College4SureHero.tsx`, `components/College4SureReviewsMarquee.tsx`, `components/College4SureSeoLinks.tsx`, `components/CollegeDetailClient.tsx`, `components/DeferredAnalytics.tsx`, `components/Footer.tsx`, `data/geoMbaHubs.ts`, `lib/geoColleges.ts`, `scripts/generate-sitemap.mjs`

### Phase 4 (`c3301b11a`)
- **Created:** `lib/schema.ts`
- **Modified:** `app/layout.tsx`, `app/page.tsx`, `app/about/page.tsx`, `app/colleges/page.tsx`, `app/colleges/[slug]/page.tsx`, `app/colleges/mba-colleges-delhi-ncr/page.tsx`, `app/tools/cat-mock-test/page.tsx`, `app/tools/cat-score-calculator/page.tsx`, `app/tools/cmat-score-calculator/page.tsx`, `app/tools/mat-mock-test/page.tsx`, `app/tools/nmat-mock-test/page.tsx`, `components/CollegeDetailClient.tsx`

### Phase 5 (`d48de96f1`, `72d2a6280`)
- **Created:** `components/MentorAvatar.tsx`, `public/images/mohit-jain-placeholder.svg`
- **Modified:** `app/page.tsx`, `app/about/page.tsx`, `app/colleges/page.tsx`, `app/book-session/page.tsx`, `app/community/page.tsx`, `app/inquiry/page.tsx`, `app/mba-application-form-discount/page.tsx`, `app/mba-pgdm-admission-2027/page.tsx`, `app/mock-tests/page.tsx`, `app/online-degree-certification/page.tsx`, `app/online-degree-certification/[slug]/page.tsx`, `app/robots.ts`, `app/starter-kit/MBAInterviewProcessSection.tsx`, `app/tools/cat-score-calculator/page.tsx`, `components/AdmissionsClient.tsx`, `components/AiOverviewBox.tsx`, `components/AuthorBox.tsx`, `components/BookSessionClient.tsx`, `components/CatMockTest/CatCollegeCutoffMatcher.tsx`, `components/College4SureCtaBanner.tsx`, `components/College4SureOffersBand.tsx`, `components/College4SureWhyGrid.tsx`, `components/CollegesClient.tsx`, `components/EducationTicker.tsx`, `components/Footer.tsx`, `components/FounderFaq.tsx`, `components/GeoMbaHubClient.tsx`, `components/HomeInquirySection.tsx`, `components/InquiryForm.tsx`, `components/InquiryPopup.tsx`, `components/MatMockTest/MatScorecardSolutions.tsx`, `components/PortalQuickTools.tsx`, `data/communityLinks.ts`, `data/megaMenuData.ts`, `public/llms.txt` (plus regenerated `public/admin-data.json`, `public/colleges-data.json`, `public/feed.xml`, `public/sitemap.xml`, `public/_redirects`, `REDIRECT_MAP.csv`, `functions/_middleware.ts`)

---

## Owner Action / TODO Checklist

Every item below uses a safe placeholder or omits unverified claims in code rather than guessing. Owner input is needed to finalize:

1. **Google Search Console & Bing Verification (`app/layout.tsx`)**
   - **Recommended:** Verify domain ownership via a **Cloudflare DNS TXT record** (permanent, zero HTML bloat, works across all subdomains).
   - Otherwise, set real env vars `NEXT_PUBLIC_GOOGLE_VERIFICATION` and `NEXT_PUBLIC_BING_VERIFICATION` in Cloudflare Pages settings (the placeholder `...Q1W2E4R5T6Y7` has been removed).
2. **Founder Credentials Wording (30+ files across `app/`, `components/`, `data/`, `public/llms.txt`)**
   - Removed unverified phrases `"Certified by IIM Bangalore & FMS Delhi"`, `"IIM-B & FMS Certified"`, and `"Verified by IIM & FMS Alumni"` from `app/page.tsx`, `app/about/page.tsx`, `app/colleges/page.tsx`, `app/inquiry/page.tsx`, `app/book-session/page.tsx`, `app/mba-application-form-discount/page.tsx`, `app/mba-pgdm-admission-2027/page.tsx`, `app/online-degree-certification/page.tsx`, `app/tools/cat-score-calculator/page.tsx`, `app/starter-kit/MBAInterviewProcessSection.tsx`, `components/AuthorBox.tsx`, `components/HomeInquirySection.tsx`, `components/BookSessionClient.tsx`, `components/College4SureWhyGrid.tsx`, `components/College4SureCtaBanner.tsx`, `components/Footer.tsx`, `components/PortalQuickTools.tsx`, `components/AiOverviewBox.tsx`, `components/EducationTicker.tsx`, `components/InquiryPopup.tsx`, `components/InquiryForm.tsx`, `components/AdmissionsClient.tsx`, `components/CollegesClient.tsx`, `components/CatMockTest/CatCollegeCutoffMatcher.tsx`, `components/MatMockTest/MatScorecardSolutions.tsx`, `data/communityLinks.ts`, and `public/llms.txt`.
   - Confirm exact factual credentials (e.g., whether `"IIM Bangalore alumnus"` or specific executive certificate IDs/URLs apply) so they can be added accurately to copy and `Person` schema (`alumniOf` / `hasCredential`).
3. **Founder Headshot Photo (`components/MentorAvatar.tsx`, `public/images/mohit-jain-placeholder.svg`)**
   - Replace the SVG placeholder with a real portrait image of Mohit Jain (recommended: `public/images/mohit-jain.webp`) and update `DEFAULT_AVATAR_SRC` in `components/MentorAvatar.tsx`.
4. **Canonical LinkedIn Profile URL (`lib/schema.ts`, `app/about/page.tsx`, `components/AuthorBox.tsx`, `app/tools/*`)**
   - Confirm which LinkedIn handle is canonical (`mohit-jain-career-counsellor`, `mohitjaincounselling`, or `mohitjainmba`) and standardize everywhere.
5. **Single Physical Office Address (`components/Footer.tsx`, `lib/schema.ts`)**
   - Footer previously listed ambiguous `"Connaught Place / South Extension"`. Confirm a single real office street address (with PIN code) if `LocalBusiness` / `PostalAddress` schema should be enabled; until then, `PostalAddress` is omitted from `Organization` JSON-LD.
6. **Official Placement / Fee Source URLs (`data/collegeSources.ts`)**
   - Direct official placement-report PDF URLs for flagship institutes (IIMs, XLRI, SPJIMR, MDI, etc.) have `TODO` comments alongside NIRF / official institute domain links.
   - Colleges currently rendering `"source pending"` in cards/explorer due to missing verified source URLs: `fostiima-delhi`, `fiib-delhi`, `jims-rohini`, `pibm-pune`, `soil-gurgaon`, `jagsom-bangalore`, `ndim-delhi`, `great-lakes-chennai`, `gim-goa`, `jbims-mumbai`, `iiit-delhi`, `dtu-delhi`, `coep-pune`, `rvce-bangalore`, `christ-university-bangalore`, `dbe-du`, `dse-delhi`, `simsree-mumbai`, `sscbs-delhi`, plus remaining directory entries not yet mapped in `COLLEGE_SOURCES`.
7. **Unconfirmed 2027 Exam Dates (`data/exams.ts`)**
   - Confirm `XAT 2027` registration close date and exact official 2027 exam/window dates for `MAT 2027`, `CMAT 2027`, `CUET PG MBA 2027`, and `JEE Main 2027` once published by conducting bodies.
8. **Affiliate / Referral Disclosure Wording (`components/College4SureOffersBand.tsx`, `app/mba-application-form-discount/page.tsx`, `components/Footer.tsx`)**
   - Confirm or refine the placeholder referral disclosure text next to form-discount offers and footer links.
9. **Attributable Reviews & `AggregateRating` Schema (`app/page.tsx`, `app/colleges/[slug]/page.tsx`, `app/tools/*`)**
   - `Review` and `AggregateRating` JSON-LD are intentionally omitted (`TODO`) until independently verifiable, attributed student/user reviews are available.
10. **Cloudflare AI-Bot & Bot Fight Mode Setting (`app/robots.ts`)**
    - Confirm in **Cloudflare Dashboard → Security → Bots** that **"Block AI bots"** / **Bot Fight Mode** / managed WAF rules are configured as intended, because Cloudflare edge blocking overrides `robots.txt` directives allowing `GPTBot`, `ClaudeBot`, `PerplexityBot`, `Google-Extended`, `OAI-SearchBot`, and `CCBot`.
