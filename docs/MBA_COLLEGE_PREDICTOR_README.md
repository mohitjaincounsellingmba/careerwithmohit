# MBA/PGDM College Predictor — Setup, Deployment & Data Guide

An installable, mobile-first Next.js + Tailwind CSS PWA that helps MBA and PGDM aspirants in India discover personalised, city-wise **Safe**, **Moderate**, and **Ambitious** college matches.

---

## 1. Key Routes & Files

- **Standalone Predictor Route**: `/college-predictor/` ([`app/college-predictor/page.tsx`](../app/college-predictor/page.tsx))
- **Password-Protected Admin Page**: `/admin/college-predictor/` ([`app/admin/college-predictor/page.tsx`](../app/admin/college-predictor/page.tsx))
- **PWA Manifest & Service Worker**:
  - [`public/predictor-manifest.webmanifest`](../public/predictor-manifest.webmanifest)
  - [`public/predictor-sw.js`](../public/predictor-sw.js)
- **TypeScript Schema & Matching Engine**:
  - [`lib/predictor/types.ts`](../lib/predictor/types.ts)
  - [`lib/predictor/matcher.ts`](../lib/predictor/matcher.ts)
  - [`lib/predictor/repository.ts`](../lib/predictor/repository.ts)
  - [`lib/predictor/i18n.ts`](../lib/predictor/i18n.ts) (English + Hindi dictionary)
- **Seed Data (56 Sample Colleges)**:
  - [`data/predictor-colleges.seed.json`](../data/predictor-colleges.seed.json)

---

## 2. Local Setup & Build

```bash
npm install
npm run dev
```

Open:
- Predictor: `http://localhost:3000/college-predictor/`
- Admin Manager: `http://localhost:3000/admin/college-predictor/`

Production static export build (Cloudflare Pages):

```bash
npm run build
```

---

## 3. Embedding Into Another Page or Website

1. **Standalone Route**: Link directly to `/college-predictor/`.
2. **Clean Iframe Embed Mode** (hides site header, footer, and popups automatically):

```html
<iframe
  src="https://www.careerwithmohit.online/college-predictor/?embed=1"
  title="MBA/PGDM College Predictor"
  width="100%"
  height="820"
  style="border: 0; border-radius: 16px;"
  loading="lazy"
></iframe>
```

> Note: [`public/_headers`](../public/_headers) sets `X-Frame-Options: SAMEORIGIN` globally. To allow third-party cross-origin iframe embeds, add a `/college-predictor/*` override or `Content-Security-Policy: frame-ancestors ...` rule in `public/_headers`.

---

## 4. Updating College Data

### Option A: Via the Password-Protected Admin Page (`/admin/college-predictor/`)
- Sign in with your site admin credentials (`/api/admin-auth`) or set `NEXT_PUBLIC_PREDICTOR_ADMIN_PASSWORD` in `.env.local` (fallback demo passcode: `MohitAdmin@2026`).
- Add, edit, delete, or bulk-import colleges from `.csv` (a downloadable template is built into the CSV modal).
- Click **Export JSON** and replace `data/predictor-colleges.seed.json` before deploying if you want edits baked into the static bundle for all users.

### Option B: Edit the Seed File Directly
Update [`data/predictor-colleges.seed.json`](../data/predictor-colleges.seed.json). Each record follows `CollegeRecord` in `lib/predictor/types.ts`.

### Option C: Swap in Firebase / Supabase / REST API
Implement `CollegeRepository` from [`lib/predictor/repository.ts`](../lib/predictor/repository.ts) and call `setCollegeRepository(new YourCloudRepository())` at app initialization. None of the wizard steps, matching logic, or admin UI components need changes.
