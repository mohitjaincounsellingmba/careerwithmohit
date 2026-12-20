# Technical SEO Audit — `careerwithmohit.online` (Phase 1)

**Stack Detected:** Next.js 16.1.6 (`output: "export"`, `trailingSlash: true`) hosted on Cloudflare Pages (`out/`, `public/_redirects`, `functions/_middleware.ts`).  
**Canonical Origin:** `https://www.careerwithmohit.online` (trailing slash enforced).  
**Total Valid Exported Pages (`out/`):** 6,904 `index.html` routes.

---

## 1. Internal Links Audit
Scanned **54,500** internal links across `posts/`, `colleges/`, `app/`, and `components/`:

- **Links pointing to redirected URLs:** **6**
  - `/blog/top-mhcet-mba-colleges-pune-2026-cutoffs-fees/` (found in 5 posts, e.g., `posts/how-to-download-mhcet-mba-2026-answer-key-pdf.md`, `posts/top-mba-colleges-mumbai-2026.md`, `posts/top-mba-colleges-pune.md`) — *Note: this URL is currently in a redirect loop.*
- **Links pointing to 404 URLs:** **5**
  - `/colleges/symbiosis-institute-of-management-studies/` (2 occurrences in `posts/sims-pune-executive-mba-review.md`)
  - `/tools/tools/xat-mock-test//` (`components/EducationFinder.tsx` — double `/tools/tools/` prefix and double trailing slash)
  - `/tools/tools/nmat-mock-test//` (`components/EducationFinder.tsx`)
  - `/tools/tools/snap-mock-test//` (`components/EducationFinder.tsx`)
- **Links missing trailing slash:** **3**
  - `/mock-tests` (`posts/mba-from-iit-complete-list-fees-cutoff-selection-criteria-placements-2027.md`, `components/admin/EducationSeoStrategyTab.tsx`)
  - `/inquiry` (`components/admin/EducationSeoStrategyTab.tsx`)
- **Links with `?` parameters:** **0**
- **Links with non-canonical host (`http://` or non-`www`):** **0**

---

## 2. Redirect Rules Audit
- **`functions/_middleware.ts` (`REDIRECT_MAP`):** **1,254** rules
- **`public/_redirects`:** **1,746** rules
- **Redirect Loops:** **2**
  - `/blog/top-mhcet-mba-colleges-pune-2026-cutoffs-fees` -> `/blog/top-mhcet-mba-colleges-pune-2026-cutoffs-fees/`
  - `/blog/top-mhcet-mba-colleges-pune-2026-cutoffs-fees/` -> `/blog/top-mhcet-mba-colleges-pune-2026-cutoffs-fees/` (self-loop!)
- **Redirect Chains:** **2**
  - `/top-mhcet-mba-colleges-pune-2026-cutoffs-fees` -> `/blog/top-mhcet-mba-colleges-pune-2026-cutoffs-fees/` (chains into the self-loop above)
  - `/top-mhcet-mba-colleges-pune-2026-cutoffs-fees/` -> `/blog/top-mhcet-mba-colleges-pune-2026-cutoffs-fees/` (chains into the self-loop above)
- **Redirects to Homepage (`/`):** **0**
- **Redirects to `/colleges/` index:** **4** (e.g., `/blog/best-bdes-design-colleges-india-2026-citywise`)
- **Redirects to 404:** **1** (`/robot.txt` -> `/robots.txt`, where `robots.txt` is a static file rather than an `index.html` directory)

---

## 3. Sitemap Audit (`public/sitemap.xml` & `scripts/generate-sitemap.mjs`)
- **Total URLs in `public/sitemap.xml`:** **5,457**
- **Redirected URLs in sitemap:** **0**
- **404 URLs in sitemap:** **0**
- **`noindex` URLs in sitemap:** **0**
- **Non-canonical URLs (wrong host or missing trailing slash):** **0**

---

## 4. Junk URLs & Archive Templates
- **No tag, category, author, date archive, attachment, or feed routes** exist in `app/`.
- **`app/search/page.tsx`** is present and already configured with `robots: { index: false, follow: true }`.
- **Tracking parameters** (`utm_*`, `fbclid`, `gclid`, `msclkid`, `mc_cid`, `mc_eid`) are stripped at the edge in `functions/_middleware.ts`.

---

## 5. Canonical Tags & `noindex` Audit
- **`noindex: true` posts in `posts/`:** **1,439** out of **5,358** total posts.
  - Examples: `/blog/all-about-amity-ahmedabad-business-school/`, `/blog/all-about-amity-bhubaneswar-institute-of-management-technology/`, `/blog/all-about-amity-bidar-business-school/`.
  - `app/blog/[slug]/page.tsx` renders `noindex` metadata when `postData.noindex` is true, and excludes them from `public/sitemap.xml` and `/search/`.
- **Custom 404 page:** `app/not-found.tsx` exists.

---

## 6. Thin & Near-Duplicate Content
- **Thin posts (< 300 words):** **60** posts in `posts/`.
  - Examples: `/blog/free-atma-mock-test-2026/` (222 words), `/blog/free-bitsat-mock-test-2026/` (258 words), `/blog/direct-admission-iift-nri-quota-2026/` (285 words), `/blog/free-afcat-mock-test-2026/` (296 words), `/blog/direct-admission-mdi-gurgaon-nri-quota-2026/` (297 words).
- **Duplicate/malformed YAML titles:** **1** group (`title: >-` parsed as literal `>-` in 1,360 posts when using single-line regex; multi-line YAML folded scalars).

---

## 7. `robots.txt` Audit (`app/robots.ts`)
- Allows `/` for `*` and major search/AI crawlers (`Googlebot`, `Bingbot`, `GPTBot`, `ClaudeBot`, etc.).
- Disallows only `/private/`, `/admin/`, and `/api/`.
- Blocks aggressive scrapers (`MJ12bot`, `PetalBot`, `Bytespider`).
- Declares `Sitemap: https://www.careerwithmohit.online/sitemap.xml`.
- **No important pages or static resources are blocked.**

---

## Ready for Phase 2?
Please review `AUDIT.md` and confirm if you would like me to proceed with **Phase 2** fixes (fixing the `/blog/top-mhcet-mba-colleges-pune-2026-cutoffs-fees/` redirect loop/chain, fixing the 5 broken internal links and 3 missing trailing slashes, and regenerating `redirect-map.csv` / `public/_redirects` / `functions/_middleware.ts` as needed).
