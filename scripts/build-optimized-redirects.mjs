import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

console.log('🚀 Optimizing Cloudflare Pages Redirects & Edge Middleware...');

const CANONICAL_ORIGIN = 'https://www.careerwithmohit.online';
const redirectsPath = path.join(process.cwd(), 'public', '_redirects');
const raw = fs.existsSync(redirectsPath) ? fs.readFileSync(redirectsPath, 'utf8') : '';
const lines = raw.split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#'));

const specificMap = new Map();

function normalizeRoute(r) {
  if (!r) return '/';
  let cleaned = r.trim().split('#')[0].split('?')[0];
  if (!cleaned.startsWith('/')) cleaned = '/' + cleaned;
  if (cleaned.length > 1 && cleaned.endsWith('/')) cleaned = cleaned.slice(0, -1);
  return cleaned;
}

// Build complete valid routes index to guarantee 0 broken redirect destinations
const validRoutes = new Set();
validRoutes.add('/');

function findStatic(dir, cur = '') {
  if (!fs.existsSync(dir)) return;
  const items = fs.readdirSync(dir);
  if (items.includes('page.tsx') || items.includes('page.jsx') || items.includes('page.js')) {
    if (!cur.includes('[')) validRoutes.add(normalizeRoute(cur || '/'));
  }
  items.forEach(i => {
    if (i.startsWith('_') || i.startsWith('.') || i === 'api') return;
    const f = path.join(dir, i);
    if (fs.statSync(f).isDirectory()) findStatic(f, cur + '/' + i);
  });
}
findStatic(path.join(process.cwd(), 'app'));

const postsDir = path.join(process.cwd(), 'posts');
const collegesDir = path.join(process.cwd(), 'colleges');
const postSlugs = fs.existsSync(postsDir) ? fs.readdirSync(postsDir).filter(f => f.endsWith('.md')).map(f => f.replace(/\.md$/, '')) : [];
const collegeSlugs = fs.existsSync(collegesDir) ? fs.readdirSync(collegesDir).filter(f => f.endsWith('.md')).map(f => f.replace(/\.md$/, '')) : [];
const activePostSet = new Set(postSlugs);
const activeCollegeSet = new Set(collegeSlugs);

postSlugs.forEach(s => validRoutes.add(normalizeRoute(`/blog/${s}`)));
collegeSlugs.forEach(s => validRoutes.add(normalizeRoute(`/colleges/${s}`)));
['cat', 'xat', 'cmat', 'snap', 'nmat', 'mah-mba-cet', 'cuet-pg'].forEach(s => validRoutes.add(normalizeRoute('/resources/' + s)));

// -----------------------------------------------------------------------------
// 1. Seed valid non-wildcard historical rules from public/_redirects
//    (Skip stale wildcards, 302s, junk /& or /robot.txt -> /, and known bad guesses)
// -----------------------------------------------------------------------------
const BAD_REDIRECT_SOURCES = new Set([
  '/&',
  '/robot.txt',
  '/sell-your-coaching-online',
]);

// 0. Seed committed historical redirects snapshot (prevents rule loss on shallow CI clones like Cloudflare Pages)
const historicalRedirectsPath = path.join(process.cwd(), 'seo-recovery', 'historical-redirects.json');
if (fs.existsSync(historicalRedirectsPath)) {
  try {
    const historicalData = JSON.parse(fs.readFileSync(historicalRedirectsPath, 'utf8'));
    for (const [from, to] of Object.entries(historicalData)) {
      const nf = normalizeRoute(from);
      if (BAD_REDIRECT_SOURCES.has(nf) || !to) continue;
      specificMap.set(nf, { to: to.endsWith('/') ? to : `${to}/`, status: '301' });
    }
    console.log(`📚 Seeded ${Object.keys(historicalData).length} committed historical redirects.`);
  } catch (e) {
    console.warn('⚠️ Could not read historical-redirects.json:', e.message);
  }
}

for (const line of lines) {
  const parts = line.split(/\s+/);
  if (parts.length < 2) continue;
  const from = parts[0].toLowerCase().trim();
  const to = parts[1].trim();
  if (from.includes('*') || to.includes(':splat')) continue;
  const normFrom = normalizeRoute(from);
  if (BAD_REDIRECT_SOURCES.has(normFrom)) continue;
  if (to === '/' || to === '/blog/' || to === '/blog') continue;
  specificMap.set(normFrom, { to: to.endsWith('/') ? to : `${to}/`, status: '301' });
}

// -----------------------------------------------------------------------------
// 2. TOP LEVEL PAGE ALIASES & CONSOLIDATED DUPLICATE ROUTES (Single-Hop 301)
// -----------------------------------------------------------------------------
const topAliases = [
  ['/mhcet-mba-colleges-list', '/colleges/mba-colleges-mumbai/'],
  ['/mba-discount', '/mba-application-form-discount/'],
  ['/form-discount', '/mba-application-form-discount/'],
  ['/mba-forms', '/mba-application-form-discount/'],
  ['/mba-2027', '/mba-pgdm-admission-2027/'],
  ['/counselling', '/book-session/'],
  ['/counseling', '/book-session/'],
  ['/schedule-counselling', '/book-session/'],
  ['/book-call', '/book-session/'],
  ['/calendly', '/book-session/'],
  ['/iim-placements', '/top-tier-mba-colleges/'],
  ['/tools/roadmap-calculator', '/calculator/career-roadmap/'],
  ['/tools/mock-tests', '/mock-tests/'],
  ['/partner-with-us', '/inquiry/'],
  ['/backlink-collaboration', '/inquiry/'],
  ['/govt-jobs', '/tools/govt-exams-mock-test/'],
  ['/tools/backlink-generator', '/inquiry/'],
  ['/calculator/startup', '/calculator/career-roadmap/'],
  ['/tools/mba-roi-calculator', '/tools/'],
  ['/tools/salary-auditor', '/tools/'],
  ['/tools/salary-slip-generator', '/tools/'],
  ['/tools/offer-letter-generator', '/tools/'],
  ['/tools/resume-generator', '/tools/'],
  ['/tools/resume-analyzer', '/tools/'],
  ['/tools/cat-score-percentile-calculator', '/tools/cat-score-calculator/'],
  ['/tools/iim-blacki-call-predictor', '/tools/cat-score-calculator/'],
  ['/tools/jee-main-predictor', '/calculator/jee-main-2026/'],
  ['/top-mba-colleges-delhi-ncr-2026', '/colleges/mba-colleges-delhi-ncr/'],
  ['/direct-admission', '/mba-pgdm-admission-2027/'],
  ['/sell-your-coaching-online', '/services/'],
  ['/tools/mock-test/srmjee', '/mock-tests/'],

  // Removed 13 stub redirect() routes -> direct Edge 301s
  ['/cat-mock-test', '/tools/cat-mock-test/'],
  ['/mock-tests/cat', '/tools/cat-mock-test/'],
  ['/duolingo-mock-test', '/tools/duolingo-mock-test/'],
  ['/gmat-mock-test', '/tools/gmat-mock-test/'],
  ['/ielts-mock-test', '/tools/ielts-mock-test/'],
  ['/mock-tests/ielts', '/tools/ielts-mock-test/'],
  ['/atma-mock-test', '/tools/atma-mock-test/'],
  ['/mat-mock-test', '/tools/mat-mock-test/'],
  ['/snap-mock-test', '/tools/snap-mock-test/'],
  ['/xat-mock-test', '/tools/xat-mock-test/'],
  ['/nmat-mock-test', '/tools/nmat-mock-test/'],
  ['/resume-builder', '/tools/ats-resume-builder/'],
  ['/attempt-skills-get-certificate', '/skill-assessment-certificate/'],
  ['/mba-admissions-by-region', '/mba-pgdm-admissions-by-region/'],

  // Consolidated 12 duplicate /tools/mock-test/<slug> routes -> /tools/<slug>-mock-test/
  ['/tools/mock-test/cat', '/tools/cat-mock-test/'],
  ['/tools/mock-test/nmat', '/tools/nmat-mock-test/'],
  ['/tools/mock-test/bitsat', '/tools/bitsat-mock-test/'],
  ['/tools/mock-test/jee-main', '/tools/jee-main-mock-test/'],
  ['/tools/mock-test/jee-advanced', '/tools/jee-advanced-mock-test/'],
  ['/tools/mock-test/atma', '/tools/atma-mock-test/'],
  ['/tools/mock-test/xat', '/tools/xat-mock-test/'],
  ['/tools/mock-test/gmat', '/tools/gmat-mock-test/'],
  ['/tools/mock-test/snap', '/tools/snap-mock-test/'],
  ['/tools/mock-test/mat', '/tools/mat-mock-test/'],
  ['/tools/mock-test/ielts', '/tools/ielts-mock-test/'],
  ['/tools/mock-test/duolingo', '/tools/duolingo-mock-test/'],

  // Consolidated 21 duplicate /mba-admissions-by-region/<city> alias routes -> /colleges/mba-colleges-<city>/
  ['/mba-admissions-by-region/delhi-ncr', '/colleges/mba-colleges-delhi-ncr/'],
  ['/mba-admissions-by-region/delhi', '/colleges/mba-colleges-delhi-ncr/'],
  ['/mba-admissions-by-region/ncr', '/colleges/mba-colleges-delhi-ncr/'],
  ['/mba-admissions-by-region/noida', '/colleges/mba-colleges-delhi-ncr/'],
  ['/mba-admissions-by-region/greater-noida', '/colleges/mba-colleges-delhi-ncr/'],
  ['/mba-admissions-by-region/gurgaon', '/colleges/mba-colleges-delhi-ncr/'],
  ['/mba-admissions-by-region/gurugram', '/colleges/mba-colleges-delhi-ncr/'],
  ['/mba-admissions-by-region/ghaziabad', '/colleges/mba-colleges-delhi-ncr/'],
  ['/mba-admissions-by-region/faridabad', '/colleges/mba-colleges-delhi-ncr/'],
  ['/mba-admissions-by-region/pune', '/colleges/mba-colleges-pune/'],
  ['/mba-admissions-by-region/mumbai', '/colleges/mba-colleges-mumbai/'],
  ['/mba-admissions-by-region/navi-mumbai', '/colleges/mba-colleges-mumbai/'],
  ['/mba-admissions-by-region/thane', '/colleges/mba-colleges-mumbai/'],
  ['/mba-admissions-by-region/bangalore', '/colleges/mba-colleges-bangalore/'],
  ['/mba-admissions-by-region/bengaluru', '/colleges/mba-colleges-bangalore/'],
  ['/mba-admissions-by-region/hyderabad', '/colleges/mba-colleges-hyderabad/'],
  ['/mba-admissions-by-region/kolkata', '/colleges/mba-colleges-kolkata/'],
  ['/mba-admissions-by-region/ahmedabad', '/colleges/mba-colleges-ahmedabad/'],
  ['/mba-admissions-by-region/gujarat', '/colleges/mba-colleges-ahmedabad/'],
  ['/mba-admissions-by-region/jaipur', '/colleges/mba-colleges-jaipur/'],
  ['/mba-admissions-by-region/rajasthan', '/colleges/mba-colleges-jaipur/'],

  // Consolidated 9 duplicate blog pairs archived in Dec 2026
  ['/blog/fore-school-of-management-delhi-placement-report-2027-29', '/blog/fore-school-of-management-delhi-placement-report-2025/'],
  ['/blog/great-lakes-chennai-gurgaon-placement-report-2027-29', '/blog/great-lakes-chennai-gurgaon-placement-report-2025/'],
  ['/blog/xlri-jamshedpur-delhi-placement-report-2027-29', '/blog/xlri-jamshedpur-delhi-placement-report-2025/'],
  ['/blog/pumba-pune-review-2027-29', '/blog/pumba-pune-review-2025/'],
  ['/blog/mba-pgdm-admissions-2027-29-complete-guide', '/blog/mba-pgdm-admissions-2026-2028-complete-guide/'],
  ['/blog/nirma-institute-of-management-mba-review-2027-fees-placements-cutoff', '/blog/nirma-university-ahmedabad-mba-review-2027-fees-placements-cutoff/'],
  ['/blog/hiring-business-development-executive-(saas)-rannkly', '/blog/hiring-business-development-executive-saas-rannkly/'],
  ['/blog/hiring-data-scientist-sr.-ml-engineer-ithena-technologies', '/blog/hiring-data-scientist-sr-ml-engineer-ithena-technologies/'],
  ['/blog/hiring-senior-analyst-(data-scientist)-b-informative-it-services', '/blog/hiring-senior-analyst-data-scientist-b-informative-it-services/'],

  // Verified accurate mappings (replacing previously broken alphabetical guesses)
  ['/colleges/tiss-mumbai', '/blog/tiss-mumbai-application-form-2027-hrm-lr-cat-dates-fees-cutoff/'],
  ['/colleges/altera-institute', '/blog/direct-admission-altera-institute-gurgaon-2026/'],
  ['/colleges/bitsom-mumbai', '/blog/bitsom-mumbai-mba-review-2027-fees-placements-cutoff/'],
  ['/colleges/xim-university', '/colleges/ximb-bhubaneswar/'],
  ['/colleges/fostiima-business-school', '/colleges/fostiima-delhi/'],
  ['/colleges/iim-colleges-placements-fees-selection-2026', '/blog/all-about-iim-colleges-placements-fees-selection-2026/'],
  ['/colleges/isbs-pune', '/blog/all-about-isbs-pune/'],
  ['/colleges/all-about-isbs-pune', '/blog/all-about-isbs-pune/'],
  ['/colleges/iit-colleges-review', '/blog/all-about-iit-colleges-review/'],
  ['/colleges/all-about-iit-colleges-review', '/blog/all-about-iit-colleges-review/'],
  ['/colleges/all-about-gmat-exam-colleges-cutoffs', '/blog/all-about-gmat-exam-colleges-cutoffs/'],
  ['/colleges/all-about-nl-dalmia-admission-2026', '/blog/all-about-nl-dalmia-admission-2026/'],
  ['/colleges/all-about-jk-business-school-gurugram', '/colleges/jk-business-school-gurugram/'],
  ['/colleges/all-about-symbiosis-mba-institutes', '/blog/all-about-symbiosis-mba-institutes/'],
  ['/colleges/all-about-srcc-gbo-exam', '/blog/all-about-srcc-gbo-exam/'],
  ['/colleges/all-about-xat-exam', '/blog/all-about-xat-exam/'],
  ['/colleges/all-about-institute-of-management-studies', '/colleges/institute-of-management-studies/'],
  ['/colleges/all-about-great-lakes-campuses', '/blog/all-about-great-lakes-campuses/'],
  ['/colleges/great-lakes-campuses', '/blog/all-about-great-lakes-campuses/'],
  ['/colleges/ibs-campuses', '/blog/all-about-ibs-campuses/'],
  ['/colleges/manipal-university-btech-campuses', '/blog/all-about-manipal-university-btech-campuses/'],
  ['/colleges/visva-bharati-santiniketan', '/blog/visva-bharati-university-review-2026/'],
  ['/colleges/sies-mumbai', '/blog/sies-navi-mumbai-review-2026/'],
  ['/colleges/cusb-gaya', '/blog/central-university-of-south-bihar-cusb-review-2026/'],
  ['/blog/all-about-set-exam-2026', '/blog/symbiosis-international-university-pune-review-2026/'],
  ['/blog/all-about-kj-somaiya', '/colleges/kj-somaiya-mumbai/'],
  ['/blog/all-about-sharda-university', '/blog/sharda-university-greater-noida-review-2026/'],
  ['/blog/all-about-vigna-jyothi-institute-of-management', '/colleges/vignana-jyothi-institute-of-management/'],
  ['/blog/indus-business-academy', '/blog/all-about-indus-business-academy/'],
  ['/blog/top-mba-colleges-india-2026', '/top-tier-mba-colleges/'],
  ['/blog/top-engineering-colleges-india-2026', '/blog/top-10-engineering-colleges-india-2026/'],
  ['/blog/top-mba-colleges-india-nirf-ranking-2026', '/blog/nirf-rank-mba-colleges-list-2026/'],
  ['/blog/top-mba-colleges-gurgaon-2026', '/colleges/mba-colleges-delhi-ncr/'],
  ['/blog/best-mba-specializations-2026', '/blog/bba-specializations-skills-salary-2026-guide/'],
  ['/blog/pgdm-vs-mba-difference', '/blog/b-school-vs-university-mba-comparison/'],
  ['/blog/bba-vs-bca-career-comparison', '/blog/bba-vs-bcom-vs-bms-career-comparison/'],
  ['/blog/career-roadmaps-2025', '/blog/career-roadmaps-2026/'],
  ['/blog/mba-pgdm-admissions-2027–2029-complete-guide', '/blog/mba-pgdm-admissions-2026-2028-complete-guide/'],
  ['/blog/top-cuet-universities-guide', '/blog/central-university-list-india-2026-state-wise/'],
  ['/blog/jklu-vs-vgu-jaipur-selection-guide', '/blog/jk-lakshmipat-university-jklu-jaipur-review-2026/'],
  ['/blog/neet-physics-preparation-tips', '/blog/neet-2026-exam-strategy-guide/'],
  ['/blog/empi-delhi-mba-pgdm-review-2027-fees-placements-cutoff', '/blog/empi-chattarpur-review-2026/'],
  ['/blog/iiebm-pune-mba-pgdm-review-2027-fees-placements-cutoff', '/blog/iiebm-pune-review-2025/'],
  ['/blog/iilm-delhi-mba-pgdm-review-2027-fees-placements-cutoff', '/blog/all-about-iilm-delhi/'],
  ['/blog/iilm-university-gurgaon-mba-admission-2027-29', '/blog/iilm-university-gurugram-greater-noida-review-2026/'],
  ['/blog/imm-delhi-mba-pgdm-review-2027-fees-placements-cutoff', '/blog/imm-delhi-pgdm-review-2026/'],
  ['/blog/itm-mumbai-mba-pgdm-review-2027-fees-placements-cutoff', '/blog/all-about-itm-mumbai/'],
  ['/blog/lexicon-mile-pune-mba-pgdm-review-2027-fees-placements-cutoff', '/blog/lexicon-mile-pune-pgdm-admission-2027-29/'],
  ['/blog/mangalmay-institute-greater-noida-mba-admission-2027-29', '/blog/mangalmay-greater-noida-review-2026/'],
  ['/blog/meri-delhi-mba-pgdm-review-2027-fees-placements-cutoff', '/blog/meri-delhi-mba-pgdm-admission-2027-29/'],
  ['/blog/top-mhcet-mba-colleges-pune-2026-cutoffs-fees', '/blog/top-mhcet-mba-colleges-pune-2026-cutoffs-fees/'],
  ['/top-mhcet-mba-colleges-pune-2026-cutoffs-fees', '/blog/top-mhcet-mba-colleges-pune-2026-cutoffs-fees/'],
  ['/mah-mba-cet-scholarship-2026-eligibility-application-process', '/blog/mah-mba-cet-scholarship-2026-eligibility-application-process/'],
  ['/all-about-fiib', '/blog/all-about-fiib/'],
  ['/all-about-welingkar', '/blog/all-about-welingkar/'],
  ['/all-about-tapmi', '/blog/all-about-tapmi/'],
  ['/all-about-jims-rohini', '/blog/all-about-jims-rohini/'],
  ['/all-about-iiebm-pune', '/blog/all-about-iiebm-pune/'],

  // Missing GSC 404s, deleted colleges, and unmapped historical slugs (Single-Hop 301)
  ['/colleges/iilm-greater-noida', '/colleges/iilm-university-greater-noida/'],
  ['/colleges/asm-apeejay-dwarka', '/colleges/asm-apeejay-delhi/'],
  ['/colleges/empi-chattarpur', '/colleges/empi-delhi/'],
  ['/colleges/ndim', '/colleges/ndim-delhi/'],
  ['/colleges/first-bridge-gurgaon', '/blog/first-bridge-business-school-gurgaon-pgdm-admission-2027-29/'],
  ['/colleges/loyola-institute-of-business-administration', '/blog/all-about-loyola-college-chennai-bba-admission-2026/'],
  ['/colleges/ubs-chandigarh', '/colleges/ubs-panjab-university/'],
  ['/colleges/sibm-noida', '/blog/sibm-noida-review-2026/'],
  ['/colleges/all-about-ahmedabad-university', '/colleges/mba-colleges-ahmedabad/'],
  ['/colleges/imi-bhubaneswar', '/colleges/'],
  ['/calculator/cat-percentile', '/tools/cat-score-calculator/'],
  ['/calculator/college-predictor', '/tools/btech-college-predictor/'],
  ['/blog/executive-mba-for-working-professionals-2027-ugc-entitled-vs-online-degrees-guide', '/blog/executive-mba-working-professionals-2027-ugc-entitled-vs-online-degrees/'],
  ['/blog/all-about-iilm-institute-for-higher-education', '/colleges/iilm-institute-for-higher-education/'],
  ['/blog/all-about-christ-university-school-of-business-and-management', '/blog/christ-university-bangalore-executive-mba-review/'],
  ['/blog/all-about-kirloskar-institute-of-management', '/blog/all-about-kirloskar-institute-of-management-pune/'],
  ['/blog/amity-university-bangalore-mba-admission-2027-29', '/blog/amity-university-gurgaon-mba-admission-2027-29/'],
  ['/blog/best-bdes-design-colleges-india-2026-citywise', '/colleges/'],
  ['/blog/first-post', '/blog/'],
  ['/blog/the-truth-about-mba-admission-commissions-to-consultants', '/mba-pgdm-admission-2027/'],
  ['/blog/why-never-join-ifeel-pune-honest-review-2026', '/colleges/mba-colleges-pune/'],
  ['/blog/top-cmat-colleges-delhi-ncr', '/blog/top-10-cmat-colleges-cutoff-fees-placements-2026/'],
  ['/blog/snap-2026-27-speed-accuracy-blueprint-crack-sibm-pune-scmhrd-in-60-minutes', '/blog/snap-2026-27-speed-accuracy-blueprint-sibm-pune/'],
  ['/blog/xat-2027-decision-making-verbal-ability-mastery-guide-crack-xlri-calls', '/blog/xat-2027-decision-making-verbal-ability-mastery-guide/'],
  ['/blog/cat-exam-preparation-whatsapp-group-links', '/blog/cat-2026-whatsapp-group-links-top-coaching/'],
  ['/blog/cat-exam-preparation-whatsapp-group-links-2026', '/blog/cat-2026-whatsapp-group-links-top-coaching/'],
  ['/blog/cmat-exam-preparation-whatsapp-group-links', '/blog/all-about-cmat-exam/'],
  ['/blog/cmat-exam-preparation-whatsapp-group-links-2026', '/blog/all-about-cmat-exam/'],
  ['/blog/gmat-exam-preparation-whatsapp-group-links', '/blog/all-about-gmat-exam-colleges-cutoffs/'],
  ['/blog/gmat-exam-preparation-whatsapp-group-links-2026', '/blog/all-about-gmat-exam-colleges-cutoffs/'],
  ['/blog/nmat-exam-preparation-whatsapp-group-links', '/blog/nmat-exam-2026-2027-accepting-colleges-mumbai-bangalore-pune-delhi/'],
  ['/blog/nmat-exam-preparation-whatsapp-group-links-2026', '/blog/nmat-exam-2026-2027-accepting-colleges-mumbai-bangalore-pune-delhi/'],
  ['/blog/snap-exam-preparation-whatsapp-group-links', '/blog/snap-exam-updated-syllabus-2026/'],
  ['/blog/snap-exam-preparation-whatsapp-group-links-2026', '/blog/snap-exam-updated-syllabus-2026/'],
  ['/blog/xat-exam-preparation-whatsapp-group-links', '/blog/xat-exam-2027-last-date-of-registration/'],
  ['/blog/xat-exam-preparation-whatsapp-group-links-2026', '/blog/xat-exam-2027-last-date-of-registration/'],
  ['/blog/mbbs-vs-bams-career-comparison', '/blog/'],
  ['/blog/mbbs-vs-bds-career-comparison', '/blog/'],
  ['/blog/next-exam-preparation-guide', '/blog/'],
  ['/blog/ims-ghaziabad-pgdm-review-2026', '/blog/ims-ghaziabad-executive-mba-review/'],
  ['/blog/its-ghaziabad-mohan-nagar-review-2026', '/blog/its-ghaziabad-mohan-nagar-mba-pgdm-review-2027-fees-placements-cutoff/'],
  ['/blog/jaipuria-noida-mba-pgdm-review-2027-fees-placements-cutoff', '/blog/jaipuria-noida-application-form-2027-dates-fees-cutoff-selection/'],
  ['/blog/ndim-vs-fostiima-pgdm-comparison-2026', '/blog/ndim-vs-delhi-school-of-business-dsb-comparison-2026/'],
  ['/blog/fiib-delhi-mba-pgdm-review-2027-fees-placements-cutoff', '/blog/fiib-delhi-pgdm-admission-2027-29/'],
  ['/blog/fostiima-business-school-delhi-pgdm-admission-2027-29', '/blog/fostiima-business-school-review-2026/'],
  ['/blog/jagsom-mumbai-mba-admission-2027-29', '/blog/jagsom-mumbai-karjat-review-2026/'],
  ['/blog/jagsom-mumbai-mba-pgdm-review-2027-fees-placements-cutoff', '/blog/jagsom-mumbai-karjat-review-2026/'],
  ['/blog/jims-kalkaji-delhi-pgdm-admission-2027-29', '/blog/jims-kalkaji-review-2026/'],
  ['/blog/ndim-delhi-mba-pgdm-admission-2027-29', '/blog/ndim-delhi-review-2026/'],
  ['/blog/atlas-skilltech-university-mumbai-mba-admission-2027-29', '/blog/atlas-skilltech-university-mumbai-review-2026/'],
  ['/blog/amity-university-mumbai-mba-admission-2027-29', '/blog/amity-university-mumbai-review-2026/'],
  ['/blog/isms-pune-mba-pgdm-admission-2027-29', '/blog/isms-pune-mba-pgdm-review-2027-fees-placements-cutoff/'],
  ['/blog/its-ghaziabad-mohan-nagar-mba-pgdm-admission-2027-29', '/blog/its-ghaziabad-mohan-nagar-mba-pgdm-review-2027-fees-placements-cutoff/'],
  ['/blog/lloyd-business-school-greater-noida-mba-pgdm-admission-2027-29', '/blog/lloyd-business-school-greater-noida-mba-pgdm-review-2027-fees-placements-cutoff/'],
  ['/blog/riim-pune-mba-pgdm-admission-2027-29', '/blog/riim-pune-mba-pgdm-review-2027-fees-placements-cutoff/'],
];

for (const [from, to] of topAliases) {
  specificMap.set(normalizeRoute(from), { to, status: '301' });
}

// -----------------------------------------------------------------------------
// 3. Ingest recovered temporary 2027-29 slug redirects -> restored 2026 canonicals
// -----------------------------------------------------------------------------
const tempRedirectsPath = path.join(process.cwd(), 'seo-recovery', 'temp_renames_redirects.json');
if (fs.existsSync(tempRedirectsPath)) {
  const tempRedirects = JSON.parse(fs.readFileSync(tempRedirectsPath, 'utf8'));
  for (const [from, to] of Object.entries(tempRedirects)) {
    const nf = normalizeRoute(from);
    if (!specificMap.has(nf)) {
      specificMap.set(nf, { to, status: '301' });
    }
  }
  console.log(`🔄 Ingested ${Object.keys(tempRedirects).length} temporary 2027-29 to 2026 redirects.`);
}

// -----------------------------------------------------------------------------
// 4. Consolidated archived duplicate posts (exact slug matches only, NO guessing!)
// -----------------------------------------------------------------------------
const archivedDir = path.join(process.cwd(), 'posts_archived_duplicates');
if (fs.existsSync(archivedDir)) {
  const archivedFiles = fs.readdirSync(archivedDir).filter(f => f.endsWith('.md'));
  for (const file of archivedFiles) {
    const archSlug = file.replace(/\.md$/, '');
    const normFrom = normalizeRoute(`/blog/${archSlug}`.toLowerCase());
    if (specificMap.has(normFrom)) continue;

    if (archSlug.endsWith('-2027-29')) {
      const base2026 = archSlug.replace(/-2027-29$/, '-2026');
      if (activePostSet.has(base2026)) {
        specificMap.set(normFrom, { to: `/blog/${base2026}/`, status: '301' });
        continue;
      }
      const base2025 = archSlug.replace(/-2027-29$/, '-2025');
      if (activePostSet.has(base2025)) {
        specificMap.set(normFrom, { to: `/blog/${base2025}/`, status: '301' });
        continue;
      }
      const basePlain = archSlug.replace(/-2027-29$/, '');
      if (activePostSet.has(basePlain)) {
        specificMap.set(normFrom, { to: `/blog/${basePlain}/`, status: '301' });
        continue;
      }
      const baseReview = archSlug.replace(/-review-2027-29$/, '-mba-pgdm-review-2027-fees-placements-cutoff');
      if (activePostSet.has(baseReview)) {
        specificMap.set(normFrom, { to: `/blog/${baseReview}/`, status: '301' });
        continue;
      }
      const baseMbaReview26 = archSlug.replace(/-mba-admission-2027-29$/, '-review-2026').replace(/-pgdm-admission-2027-29$/, '-review-2026').replace(/-mba-pgdm-admission-2027-29$/, '-review-2026');
      if (activePostSet.has(baseMbaReview26)) {
        specificMap.set(normFrom, { to: `/blog/${baseMbaReview26}/`, status: '301' });
        continue;
      }
      const baseOnline = archSlug.replace(/-online-review-2027-29$/, '-online-mba-review-2026');
      if (activePostSet.has(baseOnline)) {
        specificMap.set(normFrom, { to: `/blog/${baseOnline}/`, status: '301' });
        continue;
      }
    }
    if (archSlug.endsWith('-mba-pgdm-review-2027-fees-placements-cutoff')) {
      const base26 = archSlug.replace(/-mba-pgdm-review-2027-fees-placements-cutoff$/, '-review-2026');
      if (activePostSet.has(base26)) {
        specificMap.set(normFrom, { to: `/blog/${base26}/`, status: '301' });
        continue;
      }
      const base25 = archSlug.replace(/-mba-pgdm-review-2027-fees-placements-cutoff$/, '-review-2025');
      if (activePostSet.has(base25)) {
        specificMap.set(normFrom, { to: `/blog/${base25}/`, status: '301' });
        continue;
      }
    }
    if (archSlug.endsWith('-mba-review-2027-fees-placements-cutoff')) {
      const base26 = archSlug.replace(/-mba-review-2027-fees-placements-cutoff$/, '-review-2026');
      if (activePostSet.has(base26)) {
        specificMap.set(normFrom, { to: `/blog/${base26}/`, status: '301' });
        continue;
      }
    }
  }
}

// Also map any remaining deleted posts in git history via deterministic suffix transforms (zero guessing)
try {
  const deletedList = execSync('git log --all --diff-filter=D --summary -- "posts/*.md" | grep "delete mode" | awk "{print \\$4}" | sort -u', { maxBuffer: 30 * 1024 * 1024 }).toString().split('\n').filter(Boolean);
  for (const filePath of deletedList) {
    const slug = filePath.replace(/^posts\//, '').replace(/\.md$/, '');
    if (activePostSet.has(slug)) continue;
    const normFrom = normalizeRoute(`/blog/${slug}`.toLowerCase());
    if (specificMap.has(normFrom)) continue;
    const candidates = [
      slug.replace(/-2027-29$/, '-2026'),
      slug.replace(/-2027-29$/, '-2025'),
      slug.replace(/-2027-29$/, ''),
      slug.replace(/-online-review-2027-29$/, '-online-mba-review-2026'),
      slug.replace(/-online-mba-review-2027-29$/, '-online-review-2026'),
      slug.replace(/-mba-pgdm-review-2027-fees-placements-cutoff$/, '-review-2026'),
      slug.replace(/-mba-pgdm-review-2027-fees-placements-cutoff$/, '-review-2025'),
      slug.replace(/-mba-review-2027-fees-placements-cutoff$/, '-review-2026'),
      slug.replace(/-mba-pgdm-admission-2027-29$/, '-review-2026'),
      slug.replace(/-pgdm-admission-2027-29$/, '-review-2026'),
      slug.replace(/-mba-admission-2027-29$/, '-review-2026'),
    ];
    const matched = candidates.find(c => c !== slug && activePostSet.has(c));
    if (matched) {
      specificMap.set(normFrom, { to: `/blog/${matched}/`, status: '301' });
    }
  }
} catch (e) {
  console.warn('⚠️ Could not extract git deletions:', e.message);
}

// -----------------------------------------------------------------------------
// 5. Ingest git historical renames (exact renames only)
// -----------------------------------------------------------------------------
try {
  const gitLog = execSync('git log --name-status -M --diff-filter=R --oneline', { maxBuffer: 30 * 1024 * 1024 }).toString();
  const historicalRenames = new Map();

  gitLog.split('\n').forEach(line => {
    if (line.startsWith('R')) {
      const parts = line.split('\t');
      if (parts.length >= 3) {
        const oldFile = parts[1];
        const newFile = parts[2];
        if (oldFile.startsWith('posts/') && oldFile.endsWith('.md')) {
          const oldSlug = oldFile.replace('posts/', '').replace(/\.md$/, '');
          const newSlug = newFile.replace(/^(?:posts|posts_archived_duplicates)\//, '').replace(/\.md$/, '');
          if (!historicalRenames.has(oldSlug)) {
            historicalRenames.set(oldSlug, newSlug);
          }
        }
      }
    }
  });

  for (const [oldSlug, newSlug] of historicalRenames.entries()) {
    if (activePostSet.has(oldSlug)) continue;
    const normFrom = normalizeRoute(`/blog/${oldSlug}`.toLowerCase());
    if (!specificMap.has(normFrom)) {
      if (activePostSet.has(newSlug)) {
        specificMap.set(normFrom, { to: `/blog/${newSlug}/`, status: '301' });
      } else {
        const alt26 = newSlug.replace(/-2027-29$/, '-2026');
        if (activePostSet.has(alt26)) {
          specificMap.set(normFrom, { to: `/blog/${alt26}/`, status: '301' });
        }
      }
    }
  }
} catch (e) {
  console.warn('⚠️ Could not extract git renames:', e.message);
}

// Clean invalid, self-referencing, active-post, or broken destinations
for (const [from, target] of Array.from(specificMap.entries())) {
  if (from.includes('file:///') || from.includes('users/mohitjain') || BAD_REDIRECT_SOURCES.has(from)) {
    specificMap.delete(from);
    continue;
  }
  const normFrom = normalizeRoute(from);
  const normTo = normalizeRoute(target.to);
  if (normFrom === normTo) {
    specificMap.delete(from);
    continue;
  }
  if (from.startsWith('/blog/')) {
    const slug = from.replace('/blog/', '');
    if (activePostSet.has(slug)) {
      specificMap.delete(from);
      continue;
    }
  }
  // Ensure destination exists if it is a /blog/ or /colleges/ path
  if (normTo.startsWith('/blog/')) {
    const destSlug = normTo.replace('/blog/', '');
    if (destSlug && !activePostSet.has(destSlug)) {
      specificMap.delete(from);
      continue;
    }
  } else if (normTo.startsWith('/colleges/')) {
    const destSlug = normTo.replace('/colleges/', '');
    if (destSlug && !activeCollegeSet.has(destSlug) && !validRoutes.has(normTo)) {
      specificMap.delete(from);
      continue;
    }
  }
}

// Flatten redirect chains (A -> B -> C becomes A -> C)
function resolveChain(url, visited = new Set()) {
  const clean = normalizeRoute(url).toLowerCase();
  if (visited.has(clean)) return url;
  visited.add(clean);
  const target = specificMap.get(clean);
  if (target && target.to && normalizeRoute(target.to).toLowerCase() !== clean) {
    return resolveChain(target.to, visited);
  }
  return url;
}

for (const [from, target] of specificMap.entries()) {
  let finalDest = resolveChain(target.to);
  if (!finalDest.endsWith('/') && !finalDest.includes('?') && !finalDest.includes('#') && !/\.[a-z0-9]+$/i.test(finalDest)) {
    finalDest = finalDest + '/';
  }
  if (finalDest !== target.to) {
    specificMap.set(from, { ...target, to: finalDest });
  }
}

// Verify published-slugs.json coverage
const publishedSlugsPath = path.join(process.cwd(), 'data', 'published-slugs.json');
const publishedSlugs = fs.existsSync(publishedSlugsPath) ? JSON.parse(fs.readFileSync(publishedSlugsPath, 'utf8')) : {};
for (const slug of Object.keys(publishedSlugs)) {
  if (!activePostSet.has(slug)) {
    const blogPath = `/blog/${slug}`.toLowerCase();
    if (!specificMap.has(blogPath)) {
      const alt26 = slug.replace(/-2027-29$/, '-2026');
      if (activePostSet.has(alt26)) {
        specificMap.set(blogPath, { to: `/blog/${alt26}/`, status: '301' });
      }
    }
  }
}

console.log(`📊 Total specific redirects in engine: ${specificMap.size}`);

// -----------------------------------------------------------------------------
// 6. BUILD public/_redirects (clean, deduplicated, 301 only, < 1,800 lines)
// -----------------------------------------------------------------------------
const staticRules = [];
const addedSources = new Set();

function pushRule(from, to) {
  if (addedSources.has(from)) return;
  addedSources.add(from);
  staticRules.push(`${from} ${to} 301`);
}

staticRules.push('# Core Site Aliases & Wildcards (Single-Hop 301)');
pushRule('/robot.txt', '/robots.txt');
pushRule('/posts/*', '/blog/:splat/');
pushRule('/learn-skills/*', '/tools/');
pushRule('/brochures/*', '/inquiry/');
pushRule('/tools/ai-skills/*', '/tools/');

staticRules.push('\n# Top-Level Page Aliases & Consolidated Routes');
for (const [from, to] of topAliases) {
  const nf = normalizeRoute(from);
  pushRule(nf, to);
  pushRule(`${nf}/`, to);
}

staticRules.push('\n# Inactive Published Slugs (Immutability Guard)');
for (const slug of Object.keys(publishedSlugs)) {
  if (!activePostSet.has(slug)) {
    const blogPath = `/blog/${slug}`.toLowerCase();
    const target = specificMap.get(blogPath);
    if (target) {
      pushRule(blogPath, target.to);
      pushRule(`${blogPath}/`, target.to);
    }
  }
}

staticRules.push('\n# Priority 1-to-1 Content & College Migrations');
for (const [from, target] of specificMap.entries()) {
  if (staticRules.length >= 1750) break;
  pushRule(from, target.to);
  if (staticRules.length < 1750) pushRule(`${from}/`, target.to);
}

fs.writeFileSync(redirectsPath, staticRules.join('\n') + '\n', 'utf8');
console.log(`✅ Saved compact public/_redirects with ${staticRules.length} lines (under Cloudflare 2,000 limit).`);

// -----------------------------------------------------------------------------
// 7. BUILD REDIRECT_MAP.csv & Cloudflare Pages Edge Middleware functions/_middleware.ts
// -----------------------------------------------------------------------------
const combinedMap = {};
for (const [from, target] of specificMap.entries()) {
  const dest = target.to.endsWith('/') ? target.to : target.to + '/';
  combinedMap[from] = dest;
}

for (const postSlug of activePostSet) {
  const norm = `/blog/${postSlug}`.toLowerCase();
  delete combinedMap[norm];
  delete combinedMap[norm + '/'];
}

combinedMap['/blog/fee-refund-policy-aicte-ugc-2027-29'] = '/blog/fee-refund-policy-aicte-ugc-2026/';
combinedMap['/blog/top-healthcare-management-colleges-india-2027-29'] = '/blog/top-healthcare-management-colleges-india-2026/';

const csvLines = ['Old URL,New URL,Status Code,Type'];
for (const [from, dest] of Object.entries(combinedMap)) {
  const isRecovered = from.includes('fee-refund') || from.includes('healthcare');
  const type = isRecovered ? 'Ranking URL Recovery' : (from.startsWith('/blog/') ? 'Blog Slug Migration' : 'Site Alias');
  csvLines.push(`${CANONICAL_ORIGIN}${from},${CANONICAL_ORIGIN}${dest},301,${type}`);
}
const csvPath = path.join(process.cwd(), 'REDIRECT_MAP.csv');
fs.writeFileSync(csvPath, csvLines.join('\n') + '\n', 'utf8');
console.log(`✅ Generated REDIRECT_MAP.csv with ${Object.keys(combinedMap).length} mapped 301 rules.`);

// Persist full redirect snapshot when full git history is available (not on shallow CI clones)
try {
  const commitCount = Number(execSync('git rev-list --count HEAD', { encoding: 'utf8' }).trim() || '0');
  if (commitCount > 1 && !process.env.CF_PAGES) {
    const sortedSnapshot = Object.fromEntries(
      Object.entries(combinedMap).sort(([a], [b]) => a.localeCompare(b))
    );
    fs.writeFileSync(historicalRedirectsPath, JSON.stringify(sortedSnapshot, null, 2) + '\n', 'utf8');
    console.log(`💾 Updated seo-recovery/historical-redirects.json (${Object.keys(sortedSnapshot).length} rules).`);
  }
} catch {}

const middlewareContent = `// Cloudflare Pages Edge Middleware — Complete Zero-Loss Redirect & Canonical Handler
// Canonical Host: ${CANONICAL_ORIGIN} | Trailing Slash: true | Single-Hop 301 Guarantee

interface EventContext<Env, P extends string, Data> {
  request: Request;
  env: Env;
  params: Record<P, string | string[]>;
  data: Data;
  next: (input?: Request | string, init?: RequestInit) => Promise<Response>;
}

type PagesFunction<Env = unknown, P extends string = string, Data extends Record<string, unknown> = Record<string, unknown>> = (
  context: EventContext<Env, P, Data>
) => Response | Promise<Response>;

const CANONICAL_HOST = 'www.careerwithmohit.online';
const CANONICAL_ORIGIN = '${CANONICAL_ORIGIN}';
const TRACKING_PARAMS = new Set(['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'utm_id', 'fbclid', 'gclid', 'msclkid', 'mc_cid', 'mc_eid']);

// Pre-compiled redirect dictionary (100% single-hop 301 coverage)
const REDIRECT_MAP: Record<string, string> = ${JSON.stringify(combinedMap, null, 2)};

function resolveTarget(normPath: string): string | null {
  if (REDIRECT_MAP[normPath]) return REDIRECT_MAP[normPath];
  if (REDIRECT_MAP[normPath + '/']) return REDIRECT_MAP[normPath + '/'];

  // Single-hop wildcard handling inside Edge Middleware (avoids multi-hop _redirects chains)
  if (normPath === '/robot.txt') return '/robots.txt';
  if (normPath.startsWith('/posts/')) {
    const slug = normPath.slice('/posts/'.length);
    if (slug) {
      const blogNorm = '/blog/' + slug;
      return REDIRECT_MAP[blogNorm] || (blogNorm + '/');
    }
    return '/blog/';
  }
  if (normPath.startsWith('/learn-skills') || normPath.startsWith('/tools/ai-skills')) {
    return '/tools/';
  }
  if (normPath.startsWith('/sell-your-coaching-online')) {
    return '/services/';
  }
  if (normPath.startsWith('/brochures/') && !normPath.endsWith('.pdf')) {
    return '/inquiry/';
  }
  return null;
}

export const onRequest: PagesFunction = async (context) => {
  const url = new URL(context.request.url);
  const hostname = url.hostname.toLowerCase();
  const pathname = url.pathname;
  const protocol = url.protocol;

  const isLocal = hostname === 'localhost' || hostname === '127.0.0.1';
  const isProdDomain = hostname === 'careerwithmohit.online' || hostname === CANONICAL_HOST;

  // Always bypass Cloudflare Pages Functions API endpoints so POST requests never hit 301 redirects
  if (pathname.startsWith('/api/')) {
    return context.next();
  }

  // Bypass Next.js chunks and static binary assets when already on canonical host/protocol
  const isBuildOrApiAsset =
    pathname.startsWith('/_next/') ||
    pathname.startsWith('/images/') ||
    pathname.startsWith('/papers/') ||
    pathname.startsWith('/downloads/') ||
    /\\.(ico|png|jpg|jpeg|webp|svg|css|js|woff|woff2|ttf|json|webmanifest|pdf)$/i.test(pathname);

  if (isBuildOrApiAsset && (isLocal || (hostname === CANONICAL_HOST && protocol === 'https:'))) {
    return context.next();
  }

  const isSystemTextOrXml =
    pathname === '/robots.txt' ||
    pathname === '/sitemap.xml' ||
    pathname === '/feed.xml' ||
    pathname === '/ads.txt' ||
    pathname === '/llms.txt' ||
    pathname === '/llms-full.txt' ||
    /^\\/[a-f0-9]{32}\\.txt$/i.test(pathname);

  const collapsedPath = pathname.toLowerCase().replace(/\\/{2,}/g, '/');
  let cleanPath = collapsedPath;
  if (cleanPath === '/index.html') {
    cleanPath = '/';
  } else if (cleanPath.endsWith('/index.html')) {
    cleanPath = cleanPath.slice(0, -'index.html'.length);
  }
  let decodedNorm = cleanPath;
  try {
    decodedNorm = decodeURIComponent(cleanPath);
  } catch {}
  const normPath = decodedNorm.length > 1 && decodedNorm.endsWith('/') ? decodedNorm.slice(0, -1) : decodedNorm;

  // Strip tracking query parameters when canonicalizing/redirecting
  const cleanSearchParams = new URLSearchParams();
  url.searchParams.forEach((value, key) => {
    if (!TRACKING_PARAMS.has(key.toLowerCase())) {
      cleanSearchParams.append(key, value);
    }
  });
  const searchStr = cleanSearchParams.toString() ? '?' + cleanSearchParams.toString() : '';

  // 1. Resolve redirect target (exact dictionary + single-hop wildcards)
  const targetPath = isSystemTextOrXml ? null : resolveTarget(normPath);

  // 2. Compute canonical destination path with trailing slash (unless file extension)
  let finalPath = targetPath || (isSystemTextOrXml ? pathname : cleanPath);
  if (!isSystemTextOrXml && !finalPath.endsWith('/') && !finalPath.includes('?') && !finalPath.includes('#') && !/\\.[a-z0-9]+$/i.test(finalPath)) {
    finalPath = finalPath + '/';
  }

  // 3. Single-Hop Canonicalization: HTTPS + www + lowercase + trailing slash + target resolution
  const needsHostRedirect = isProdDomain && hostname !== CANONICAL_HOST;
  const needsHttpsRedirect = !isLocal && protocol !== 'https:';
  const needsPathRedirect = targetPath !== null || pathname !== finalPath;

  if (needsHostRedirect || needsHttpsRedirect || needsPathRedirect) {
    const destOrigin = isProdDomain ? CANONICAL_ORIGIN : url.origin;
    const canonicalUrl = \`\${destOrigin}\${finalPath}\${searchStr}\`;
    if (canonicalUrl !== url.toString()) {
      return Response.redirect(canonicalUrl, 301);
    }
  }

  return context.next();
};
`;

const middlewarePath = path.join(process.cwd(), 'functions', '_middleware.ts');
fs.writeFileSync(middlewarePath, middlewareContent, 'utf8');
console.log(`✅ Saved functions/_middleware.ts with full edge redirect table (${Object.keys(combinedMap).length} routes).`);
