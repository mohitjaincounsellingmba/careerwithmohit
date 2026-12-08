import fs from 'fs';
import path from 'path';

console.log('='.repeat(80));
console.log('🔍 AUTOMATED TECHNICAL SEO REGRESSION CHECK (CI GUARD)');
console.log('='.repeat(80));

const CANONICAL_ORIGIN = 'https://www.careerwithmohit.online';
const outDir = path.join(process.cwd(), 'out');

if (!fs.existsSync(outDir)) {
  console.error('❌ out/ directory not found. Run npm run build first.');
  process.exit(1);
}

const failures = [];

// 1. Check robots.txt
const robotsPath = path.join(outDir, 'robots.txt');
if (!fs.existsSync(robotsPath)) {
  failures.push('Missing out/robots.txt');
} else {
  const robotsTxt = fs.readFileSync(robotsPath, 'utf8');
  // Ensure neither User-Agent: * nor Googlebot has Disallow: /
  const blocks = robotsTxt.split(/\n\s*\n/);
  for (const block of blocks) {
    if (/User-Agent:\s*(\*|Googlebot)\b/i.test(block) && /^Disallow:\s*\/\s*$/im.test(block)) {
      failures.push(`robots.txt blocks crawling with Disallow: / in block:\n${block}`);
    }
  }
  if (!robotsTxt.includes(`Sitemap: ${CANONICAL_ORIGIN}/sitemap.xml`)) {
    failures.push(`robots.txt does not reference Sitemap: ${CANONICAL_ORIGIN}/sitemap.xml`);
  }
}

// 2. Load REDIRECT_MAP from functions/_middleware.ts and verify zero chains/loops
const mwPath = path.join(process.cwd(), 'functions', '_middleware.ts');
let redirectMap = {};
if (!fs.existsSync(mwPath)) {
  failures.push('Missing functions/_middleware.ts');
} else {
  const mw = fs.readFileSync(mwPath, 'utf8');
  const m = mw.match(/const REDIRECT_MAP: Record<string, string> = (\{[\s\S]*?\});/);
  if (!m) {
    failures.push('Could not parse REDIRECT_MAP from functions/_middleware.ts');
  } else {
    redirectMap = JSON.parse(m[1]);
    for (const [from, to] of Object.entries(redirectMap)) {
      const normTo = to.length > 1 && to.endsWith('/') ? to.slice(0, -1) : to;
      if (from === to || from === normTo) {
        failures.push(`Redirect loop in _middleware.ts: ${from} -> ${to}`);
      }
      if (redirectMap[normTo] || redirectMap[to]) {
        failures.push(`Redirect chain in _middleware.ts: ${from} -> ${to} -> ${redirectMap[normTo] || redirectMap[to]}`);
      }
    }
  }
}

// 3. Validate sitemap.xml (handles both single urlset and sitemapindex)
const sitemapFiles = [path.join(outDir, 'sitemap.xml')];
const sitemapUrls = [];
for (const smFile of sitemapFiles) {
  if (!fs.existsSync(smFile)) {
    failures.push(`Missing sitemap file: ${smFile}`);
    continue;
  }
  const xml = fs.readFileSync(smFile, 'utf8');
  if (xml.includes('<sitemapindex')) {
    for (const m of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
      const childPath = new URL(m[1]).pathname.replace(/^\//, '');
      sitemapFiles.push(path.join(outDir, childPath));
    }
  } else {
    for (const m of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
      sitemapUrls.push(m[1]);
    }
  }
}

if (sitemapUrls.length === 0) {
  failures.push('sitemap.xml contains 0 URLs!');
}

const sitemapPathSet = new Set();
for (const u of sitemapUrls) {
  if (!u.startsWith(`${CANONICAL_ORIGIN}/`)) {
    failures.push(`Non-canonical host/protocol in sitemap.xml: ${u}`);
  }
  if (!u.endsWith('/')) {
    failures.push(`Missing trailing slash in sitemap.xml: ${u}`);
  }
  const pathname = new URL(u).pathname;
  const norm = pathname.toLowerCase().replace(/\/$/, '') || '/';
  sitemapPathSet.add(pathname.toLowerCase());
  if (redirectMap[norm] || redirectMap[pathname.toLowerCase()]) {
    failures.push(`Redirecting URL present in sitemap.xml: ${u}`);
  }
  const htmlFile = path.join(outDir, pathname.replace(/^\//, ''), 'index.html');
  if (!fs.existsSync(htmlFile)) {
    failures.push(`Non-200 (missing HTML) URL in sitemap.xml: ${u}`);
  }
}

// 4. Crawl all HTML files in out/ (head + lightweight internal link scan)
const htmlFiles = [];
function findHtml(dir, cur = '') {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    const rel = cur ? `${cur}/${e.name}` : e.name;
    if (e.isDirectory()) findHtml(full, rel);
    else if (e.name.endsWith('.html')) htmlFiles.push({ full, rel });
  }
}
findHtml(outDir);

const validOutPaths = new Set();
for (const { rel } of htmlFiles) {
  let p = '/' + rel.replace(/index\.html$/, '').replace(/\.html$/, '');
  if (!p.endsWith('/')) p += '/';
  validOutPaths.add(p.toLowerCase());
}

const titles = new Map();
const EXPECTED_NOINDEX_PREFIXES = ['/admin/', '/search/', '/404/', '/_not-found/'];
const PROGRAMMATIC_NOINDEX_RE = /^\/blog\/(?:best-online-bba-colleges-in-|best-online-bca-colleges-in-|best-executive-mba-colleges-in-|bba-colleges-under-5-lakhs-in-|mba-colleges-under-5-lakhs-in-|all-about-(?:amity|galgotias|international|lal-bahadur-shastri|national|sharda|suryadatta|symbiosis|xavier)-)/;

let checkedLinks = 0;
let redirectingInternalLinks = 0;
let brokenInternalLinks = 0;

for (const { full, rel } of htmlFiles) {
  let pagePath = '/' + rel.replace(/index\.html$/, '').replace(/\.html$/, '');
  if (!pagePath.endsWith('/')) pagePath += '/';
  const lowerPath = pagePath.toLowerCase();

  // Read first 48KB for <head> checks; stream/scan hrefs in chunks or smaller pages
  const statSize = fs.statSync(full).size;
  const fd = fs.openSync(full, 'r');
  const headSize = Math.min(statSize, 49152);
  const headBuf = Buffer.alloc(headSize);
  fs.readSync(fd, headBuf, 0, headSize, 0);
  fs.closeSync(fd);
  const head = headBuf.toString('utf8');

  const isNoindexPage = EXPECTED_NOINDEX_PREFIXES.some(p => lowerPath.startsWith(p));
  const robotsM =
    head.match(/<meta[^>]+name=["']robots["'][^>]+content=["']([^"']+)["']/i) ||
    head.match(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']robots["']/i);
  const robots = robotsM ? robotsM[1].toLowerCase() : '';

  if (robots.includes('noindex')) {
    if (sitemapPathSet.has(lowerPath)) {
      failures.push(`Noindex page found in sitemap.xml: ${pagePath}`);
    }
    if (!isNoindexPage && !PROGRAMMATIC_NOINDEX_RE.test(lowerPath)) {
      failures.push(`Unexpected noindex on indexable page: ${pagePath}`);
    }
  } else {
    // Indexable page MUST have self-referencing canonical on canonical host
    const canM =
      head.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i) ||
      head.match(/<link[^>]+href=["']([^"']+)["'][^>]+rel=["']canonical["']/i);
    const expectedCan = `${CANONICAL_ORIGIN}${pagePath}`;
    if (!canM) {
      failures.push(`Missing canonical tag on: ${pagePath}`);
    } else if (canM[1] !== expectedCan) {
      failures.push(`Canonical mismatch on ${pagePath}: got "${canM[1]}", expected "${expectedCan}"`);
    }
  }

  // Title uniqueness check (skip /404/ duplicate file pair)
  const titleM = head.match(/<title[^>]*>([^<]*)<\/title>/i);
  const title = titleM ? titleM[1].trim() : '';
  if (!title) {
    failures.push(`Missing <title> on ${pagePath}`);
  } else if (lowerPath !== '/404/' && lowerPath !== '/_not-found/') {
    if (!titles.has(title)) titles.set(title, []);
    titles.get(title).push(pagePath);
  }

  // Check internal <a href="..."> links (skip multi-MB serialized JSON pages > 2.5MB to stay OOM-safe)
  if (statSize < 2621440) {
    const html = fs.readFileSync(full, 'utf8');
    // Strip Next.js RSC script payload before scanning <a href>
    const bodyOnly = html.split('<script>self.__next_f')[0] || html;
    for (const m of bodyOnly.matchAll(/<a\b[^>]*\bhref=["']([^"']+)["']/gi)) {
      let rawHref = m[1].trim();
      if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:') || rawHref.startsWith('javascript:')) continue;
      let href = rawHref.split('#')[0];
      if (!href) continue;
      if (/^https?:\/\//i.test(href)) {
        if (!href.includes('careerwithmohit.online')) continue;
        if (href.startsWith('http://') || href.startsWith('https://careerwithmohit.online')) {
          redirectingInternalLinks++;
          if (redirectingInternalLinks <= 15) failures.push(`Non-canonical internal link on ${pagePath}: ${href}`);
        }
        href = href.replace(/^https?:\/\/(?:www\.)?careerwithmohit\.online/i, '') || '/';
      }
      if (!href.startsWith('/')) continue;
      if (href.includes('?')) {
        redirectingInternalLinks++;
        if (redirectingInternalLinks <= 15) failures.push(`Query-string internal link on ${pagePath}: ${rawHref}`);
        continue;
      }
      if (href.includes('//')) {
        redirectingInternalLinks++;
        if (redirectingInternalLinks <= 15) failures.push(`Double-slash internal link on ${pagePath}: ${rawHref}`);
        continue;
      }
      if (href.startsWith('/_next') || href.startsWith('/images') || href.startsWith('/papers') || href.startsWith('/brochures') || href.startsWith('/api')) continue;
      if (/\.(pdf|png|jpg|jpeg|webp|svg|ico|xml|txt|json|csv)$/i.test(href)) continue;

      checkedLinks++;
      const norm = href.toLowerCase().replace(/\/$/, '') || '/';
      if (href !== '/' && !href.endsWith('/')) {
        redirectingInternalLinks++;
        if (redirectingInternalLinks <= 15) failures.push(`Missing trailing slash internal link on ${pagePath}: ${href}`);
      } else if (redirectMap[norm] || redirectMap[href.toLowerCase()]) {
        redirectingInternalLinks++;
        if (redirectingInternalLinks <= 15) failures.push(`Redirecting internal link on ${pagePath}: ${href} -> ${redirectMap[norm] || redirectMap[href.toLowerCase()]}`);
      } else if (!validOutPaths.has(href.toLowerCase())) {
        brokenInternalLinks++;
        if (brokenInternalLinks <= 15) failures.push(`Broken 404 internal link on ${pagePath}: ${href}`);
      }
    }
  }
}

for (const [title, urls] of titles.entries()) {
  if (urls.length > 1) {
    failures.push(`Duplicate <title> "${title}" on: ${urls.join(', ')}`);
  }
}

console.log(`Checked HTML pages: ${htmlFiles.length}`);
console.log(`Checked sitemap URLs: ${sitemapUrls.length}`);
console.log(`Checked internal anchor links: ${checkedLinks}`);
console.log(`Redirecting internal links: ${redirectingInternalLinks}`);
console.log(`Broken internal links: ${brokenInternalLinks}`);
console.log(`Total SEO failures: ${failures.length}`);

if (failures.length > 0) {
  console.error('\n❌ SEO CHECK FAILED:');
  failures.slice(0, 40).forEach(f => console.error(`  - ${f}`));
  if (failures.length > 40) console.error(`  ... and ${failures.length - 40} more.`);
  process.exit(1);
}

console.log('\n✅ ALL AUTOMATED TECHNICAL SEO CHECKS PASSED!');
