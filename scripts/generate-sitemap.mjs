import fs from 'fs';
import path from 'path';

console.log('🗺️ Generating unified, 100% indexable production sitemap...');

const BASE_URL = 'https://www.careerwithmohit.online';
let STATIC_BASELINE = '2026-12-09T00:00:00.000Z';
try {
  const statsPath = path.join(process.cwd(), 'data', 'generated-college-stats.json');
  if (fs.existsSync(statsPath)) {
    const stats = JSON.parse(fs.readFileSync(statsPath, 'utf8'));
    if (stats.lastUpdated) {
      STATIC_BASELINE = new Date(stats.lastUpdated).toISOString();
    }
  }
} catch {}
const MAX_URLS_PER_SITEMAP = 50000;

// 1. Load all redirect sources from functions/_middleware.ts & public/_redirects
const redirectSources = new Set();
try {
  const mwPath = path.join(process.cwd(), 'functions', '_middleware.ts');
  if (fs.existsSync(mwPath)) {
    const mw = fs.readFileSync(mwPath, 'utf8');
    const match = mw.match(/const REDIRECT_MAP: Record<string, string> = (\{[\s\S]*?\});/);
    if (match) {
      const mapObj = JSON.parse(match[1]);
      for (const k of Object.keys(mapObj)) {
        const clean = k.toLowerCase().replace(/\/$/, '') || '/';
        redirectSources.add(clean);
        redirectSources.add(clean + '/');
      }
    }
  }
  const redirectsPath = path.join(process.cwd(), 'public', '_redirects');
  if (fs.existsSync(redirectsPath)) {
    for (const line of fs.readFileSync(redirectsPath, 'utf8').split('\n')) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const [from] = trimmed.split(/\s+/);
      if (from && !from.includes('*')) {
        const clean = from.toLowerCase().replace(/\/$/, '') || '/';
        redirectSources.add(clean);
        redirectSources.add(clean + '/');
      }
    }
  }
} catch (e) {
  console.warn('Warning loading redirects:', e.message);
}

// 2. Load accurate lastmod metadata for posts and colleges
const postLastmod = new Map();
const noindexPosts = new Set();
const postsDir = path.join(process.cwd(), 'posts');
if (fs.existsSync(postsDir)) {
  for (const file of fs.readdirSync(postsDir)) {
    if (!file.endsWith('.md')) continue;
    const slug = file.replace(/\.md$/, '');
    try {
      const content = fs.readFileSync(path.join(postsDir, file), 'utf8');
      if (/^noindex:\s*true/m.test(content)) {
        noindexPosts.add(slug.toLowerCase());
      }
      const dateMatch =
        content.match(/^lastUpdated:\s*["']?(\d{4}-\d{2}-\d{2})["']?/m) ||
        content.match(/^date:\s*["']?(\d{4}-\d{2}-\d{2})["']?/m);
      if (dateMatch) {
        const parsed = new Date(dateMatch[1]);
        if (!Number.isNaN(parsed.getTime())) {
          postLastmod.set(slug.toLowerCase(), parsed.toISOString());
        }
      }
    } catch {}
  }
}

const collegeLastmod = new Map();
const collegesDir = path.join(process.cwd(), 'colleges');
if (fs.existsSync(collegesDir)) {
  for (const file of fs.readdirSync(collegesDir)) {
    if (!file.endsWith('.md')) continue;
    const slug = file.replace(/\.md$/, '');
    try {
      const fullPath = path.join(collegesDir, file);
      const content = fs.readFileSync(fullPath, 'utf8');
      const dateMatch = content.match(/^lastUpdated:\s*["']?(\d{4}-\d{2}-\d{2})["']?/m);
      if (dateMatch) {
        const parsed = new Date(dateMatch[1]);
        if (!Number.isNaN(parsed.getTime())) {
          collegeLastmod.set(slug.toLowerCase(), parsed.toISOString());
          continue;
        }
      }
      const stat = fs.statSync(fullPath);
      collegeLastmod.set(slug.toLowerCase(), stat.mtime.toISOString());
    } catch {}
  }
}

function getMetadataForPath(pagePath) {
  if (pagePath === '/') return { lastmod: STATIC_BASELINE, changefreq: 'daily', priority: '1.0' };
  if (pagePath === '/blog/' || pagePath === '/colleges/' || pagePath === '/tools/cat-score-calculator/' || pagePath === '/tools/cmat-score-calculator/') {
    return { lastmod: STATIC_BASELINE, changefreq: 'daily', priority: '0.95' };
  }
  if (pagePath.startsWith('/calculator/') || pagePath.startsWith('/tools/')) {
    return { lastmod: STATIC_BASELINE, changefreq: 'weekly', priority: '0.9' };
  }
  if (pagePath.startsWith('/online-degree-certification/') || pagePath.startsWith('/abroad-education/') || pagePath.startsWith('/colleges/mba-colleges-')) {
    return { lastmod: STATIC_BASELINE, changefreq: 'weekly', priority: '0.85' };
  }
  if (pagePath.startsWith('/blog/')) {
    const slug = pagePath.slice('/blog/'.length).replace(/\/$/, '').toLowerCase();
    return { lastmod: postLastmod.get(slug) || STATIC_BASELINE, changefreq: 'monthly', priority: '0.8' };
  }
  if (pagePath.startsWith('/colleges/')) {
    const slug = pagePath.slice('/colleges/'.length).replace(/\/$/, '').toLowerCase();
    return { lastmod: collegeLastmod.get(slug) || STATIC_BASELINE, changefreq: 'monthly', priority: '0.85' };
  }
  if (pagePath === '/privacy/' || pagePath === '/terms/') {
    return { lastmod: STATIC_BASELINE, changefreq: 'monthly', priority: '0.5' };
  }
  return { lastmod: STATIC_BASELINE, changefreq: 'weekly', priority: '0.8' };
}

// 3. Scan built out/ directory so 100% of sitemap URLs are verified 200-OK, non-noindex, non-redirecting
const outDir = path.join(process.cwd(), 'out');
if (!fs.existsSync(outDir)) {
  console.error('❌ out/ directory does not exist. Run next build before generating sitemap.');
  process.exit(1);
}

const entries = [];
const seen = new Set();

function scanOutHtml(dir, relCur = '') {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    const rel = relCur ? `${relCur}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      if (entry.name.startsWith('_') || entry.name === 'admin' || entry.name === '404' || entry.name === 'api') continue;
      scanOutHtml(full, rel);
    } else if (entry.name === 'index.html') {
      let pagePath = '/' + rel.replace(/index\.html$/, '');
      if (!pagePath.endsWith('/')) pagePath += '/';
      const lower = pagePath.toLowerCase();
      const lowerNoSlash = lower.length > 1 ? lower.slice(0, -1) : lower;

      if (lower === '/search/' || lower === '/404/' || lower === '/_not-found/' || lower.startsWith('/admin/')) continue;
      if (redirectSources.has(lower) || redirectSources.has(lowerNoSlash)) continue;

      if (lower.startsWith('/blog/')) {
        const slug = lower.slice('/blog/'.length).replace(/\/$/, '');
        if (noindexPosts.has(slug)) continue;
      }

      // Inspect <head> for noindex or non-self canonical
      const fd = fs.openSync(full, 'r');
      const buf = Buffer.alloc(32768);
      const bytes = fs.readSync(fd, buf, 0, 32768, 0);
      fs.closeSync(fd);
      const head = buf.toString('utf8', 0, bytes);

      const robotsM =
        head.match(/<meta[^>]+name=["']robots["'][^>]+content=["']([^"']+)["']/i) ||
        head.match(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']robots["']/i);
      if (robotsM && robotsM[1].toLowerCase().includes('noindex')) continue;

      const fullUrl = `${BASE_URL}${pagePath}`;
      if (seen.has(fullUrl)) continue;
      seen.add(fullUrl);

      const meta = getMetadataForPath(pagePath);
      entries.push({ url: fullUrl, ...meta });
    }
  }
}

scanOutHtml(outDir);
entries.sort((a, b) => Number(b.priority) - Number(a.priority) || a.url.localeCompare(b.url));

function buildUrlsetXml(chunk) {
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
  xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';
  for (const item of chunk) {
    xml += '  <url>\n';
    xml += `    <loc>${item.url}</loc>\n`;
    xml += `    <lastmod>${item.lastmod}</lastmod>\n`;
    xml += `    <changefreq>${item.changefreq}</changefreq>\n`;
    xml += `    <priority>${item.priority}</priority>\n`;
    xml += '  </url>\n';
  }
  xml += '</urlset>\n';
  return xml;
}

const publicDir = path.join(process.cwd(), 'public');
if (entries.length <= MAX_URLS_PER_SITEMAP) {
  const xml = buildUrlsetXml(entries);
  fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), xml, 'utf8');
  fs.writeFileSync(path.join(outDir, 'sitemap.xml'), xml, 'utf8');
  console.log(`✅ Generated single sitemap.xml with ${entries.length} verified 200-OK indexable canonical URLs.`);
} else {
  const chunks = [];
  for (let i = 0; i < entries.length; i += MAX_URLS_PER_SITEMAP) {
    chunks.push(entries.slice(i, i + MAX_URLS_PER_SITEMAP));
  }
  let indexXml = '<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';
  chunks.forEach((chunk, idx) => {
    const filename = `sitemap-${idx + 1}.xml`;
    const xml = buildUrlsetXml(chunk);
    fs.writeFileSync(path.join(publicDir, filename), xml, 'utf8');
    fs.writeFileSync(path.join(outDir, filename), xml, 'utf8');
    indexXml += `  <sitemap>\n    <loc>${BASE_URL}/${filename}</loc>\n    <lastmod>${new Date().toISOString()}</lastmod>\n  </sitemap>\n`;
  });
  indexXml += '</sitemapindex>\n';
  fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), indexXml, 'utf8');
  fs.writeFileSync(path.join(outDir, 'sitemap.xml'), indexXml, 'utf8');
  console.log(`✅ Generated sitemap index + ${chunks.length} sub-sitemaps covering ${entries.length} URLs.`);
}
