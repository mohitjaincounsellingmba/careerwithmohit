# Phase 3: Technical SEO Audit

**Site:** `https://www.careerwithmohit.online`  
**Stack:** Next.js 16.1.6 (Static Export `output: "export"`, `trailingSlash: true`) on Cloudflare Pages  
**Automated Check (`npm run seo:check`):**
- Checked HTML pages: **6,893**
- Checked sitemap URLs: **5,445**
- Checked internal anchor links: **375,689**
- Redirecting internal links: **0**
- Broken internal links: **0**
- Total SEO failures: **0**

---

## 1. Crawlability & Indexing
- **`robots.ts` (`app/robots.ts`):**
  - Allows `/` for `*`, Googlebot, Bingbot, and AI search crawlers (`OAI-SearchBot`, `PerplexityBot`, `ClaudeBot`, `GPTBot`).
  - Disallows `/private/`, `/admin/`, `/api/`.
  - Disallows aggressive scrapers (`MJ12bot`, `PetalBot`, `Bytespider`).
  - References `https://www.careerwithmohit.online/sitemap.xml`.
  - **Action:** Also consider disallowing `/search/` query-parameter URLs if any are indexed, and verify Cloudflare Dashboard -> Security -> Bots does not block desired crawlers.
- **XML Sitemap (`scripts/generate-sitemap.mjs`):**
  - Generates 5,445 indexable URLs.
  - **Action:** Submit `https://www.careerwithmohit.online/sitemap.xml` in Google Search Console.
- **Google Search Console Verification (`app/layout.tsx`):**
  - `NEXT_PUBLIC_GOOGLE_VERIFICATION` is wired up in `metadata.verification` but requires the env var or DNS TXT record to be set.

## 2. URL Structure, Canonicals & Redirects
- **URL Immutability (`AGENTS.md`):** Strict policy enforced by `scripts/verify-seo-lock.mjs` and `scripts/verify-slug-immutability.mjs`.
- **Trailing Slashes:** Consistently enforced via `trailingSlash: true` in `next.config.ts`.
- **Redirects:** `0` redirecting internal links detected by `check-seo.mjs`.

## 3. Rendering, Performance & Core Web Vitals
- **SSR / Pre-rendering:** All 6,893 pages are statically pre-rendered HTML (`output: "export"`), so Googlebot receives full HTML without JS-rendering delays.
- **Fonts & Scripts:** Uses `next/font/google` (`Bricolage_Grotesque`, `DM_Sans`, `JetBrains_Mono`) with `display: "swap"`, and `DeferredAnalytics` for non-blocking analytics.
- **Images:** `images.unoptimized: true` is set in `next.config.ts` because Next.js Image Optimization requires a Node server.
  - **Action:** Ensure all new/updated images are pre-compressed WebP/AVIF with explicit `width` and `height` attributes and `loading="lazy"` below the fold.
- **Locale:** `openGraph.locale` is set to `en_IN`.

## 4. Summary
The technical SEO foundation is **healthy** (0 broken links, 0 redirect chains, full static pre-rendering, clean `robots.txt` and sitemap). No destructive technical changes are needed.
