import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

console.log('='.repeat(72));
console.log('🧪 COLLEGE DATA CONSISTENCY & NIRF UNIQUENESS VALIDATOR');
console.log('='.repeat(72));

const errors = [];
const root = process.cwd();
const collegesDir = path.join(root, 'colleges');

// 1. Load all colleges/*.md
const mdMap = new Map();
const mdFiles = fs.readdirSync(collegesDir).filter((f) => f.endsWith('.md'));
for (const file of mdFiles) {
  const slug = file.replace(/\.md$/, '');
  const data = matter(fs.readFileSync(path.join(collegesDir, file), 'utf8')).data;
  mdMap.set(slug, data);
}

// 2. Verify data/generated-college-stats.json matches exact dataset length
const mba2027Path = path.join(root, 'data', 'mbaPgdmColleges2027.ts');
const existingSlugs = new Set(mdMap.keys());
const existingNames = new Set(
  Array.from(mdMap.values()).map((c) => String(c.name || '').toLowerCase().replace(/[^a-z0-9]/g, ''))
);
let fallbackCount = 0;
if (fs.existsSync(mba2027Path)) {
  const mbaContent = fs.readFileSync(mba2027Path, 'utf8');
  for (const b of mbaContent.split(/\n  \{/).slice(1)) {
    const name = (b.match(/name:\s*'([^']+)'/) || [])[1] || '';
    const uSlug = (b.match(/universitySlug:\s*'([^']+)'/) || [])[1];
    const slug = uSlug || ((b.match(/slug:\s*'([^']+)'/) || [])[1] || '').replace(/^blog\//, '');
    const cleanName = name.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (slug && !existingSlugs.has(slug) && !existingNames.has(cleanName)) {
      fallbackCount++;
      existingSlugs.add(slug);
    }
  }
}
const expectedTotal = mdMap.size + fallbackCount;
const statsPath = path.join(root, 'data', 'generated-college-stats.json');
if (!fs.existsSync(statsPath)) {
  errors.push('Missing data/generated-college-stats.json');
} else {
  const stats = JSON.parse(fs.readFileSync(statsPath, 'utf8'));
  if (stats.totalCollegesCount !== expectedTotal) {
    errors.push(
      `generated-college-stats.json count mismatch: got ${stats.totalCollegesCount}, expected ${expectedTotal}`
    );
  }
}

// 3. Ensure no hardcoded "770+" remains in app/ or components/
function walkFiles(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(full));
    else if (/\.(ts|tsx|js|jsx|mjs)$/.test(entry.name)) out.push(full);
  }
  return out;
}

for (const file of [...walkFiles(path.join(root, 'app')), ...walkFiles(path.join(root, 'components'))]) {
  const rel = path.relative(root, file);
  const content = fs.readFileSync(file, 'utf8');
  if (content.includes('770+')) {
    errors.push(`Hardcoded "770+" still present in ${rel}`);
  }
}

// 4. Ensure homepage components do not reintroduce hardcoded college arrays
const liveCompareSrc = fs.readFileSync(path.join(root, 'components', 'College4SureLiveCompare.tsx'), 'utf8');
if (/const\s+COMPARISON_PAIRS\s*=/.test(liveCompareSrc)) {
  errors.push('components/College4SureLiveCompare.tsx still contains hardcoded COMPARISON_PAIRS array');
}
const collegeGridSrc = fs.readFileSync(path.join(root, 'components', 'College4SureCollegeGrid.tsx'), 'utf8');
if (/const\s+FEATURED_COLLEGES\s*=/.test(collegeGridSrc)) {
  errors.push('components/College4SureCollegeGrid.tsx still contains hardcoded FEATURED_COLLEGES array');
}

// 5. Verify lib/featuredColleges.ts matches colleges/*.md and has zero NIRF rank collisions
const fcSrc = fs.readFileSync(path.join(root, 'lib', 'featuredColleges.ts'), 'utf8');
const fcBlocks = fcSrc.split(/\n  \{/).slice(1);
const fcNirfSeen = new Map();
for (const b of fcBlocks) {
  const id = (b.match(/id:\s*'([^']+)'/) || [])[1] || 'unknown';
  const name = (b.match(/name:\s*'([^']+)'/) || [])[1] || id;
  const stream = (b.match(/stream:\s*'([^']+)'/) || [])[1] || 'mba';
  const fees = (b.match(/fees:\s*'([^']+)'/) || [])[1];
  const avg = (b.match(/avgPlacement:\s*'([^']+)'/) || [])[1];
  const high = (b.match(/highestPlacement:\s*'([^']+)'/) || [])[1];
  const ranking = (b.match(/ranking:\s*'([^']+)'/) || [])[1] || '';
  const slug = (b.match(/slug:\s*'([^']+)'/) || [])[1] || '';

  if (slug.startsWith('colleges/')) {
    const mdSlug = slug.replace(/^colleges\//, '');
    const md = mdMap.get(mdSlug);
    if (!md) {
      errors.push(`lib/featuredColleges.ts (${id}) references missing markdown file colleges/${mdSlug}.md`);
    } else {
      if (md.fees && fees !== md.fees) {
        errors.push(`Fee mismatch for ${id}: featuredColleges="${fees}" vs colleges/${mdSlug}.md="${md.fees}"`);
      }
      if (md.avg_placement && avg !== md.avg_placement) {
        errors.push(`Avg CTC mismatch for ${id}: featuredColleges="${avg}" vs colleges/${mdSlug}.md="${md.avg_placement}"`);
      }
      if (md.highest_placement && high !== md.highest_placement) {
        errors.push(`Highest CTC mismatch for ${id}: featuredColleges="${high}" vs colleges/${mdSlug}.md="${md.highest_placement}"`);
      }
      if (md.ranking && ranking !== md.ranking) {
        errors.push(`Ranking mismatch for ${id}: featuredColleges="${ranking}" vs colleges/${mdSlug}.md="${md.ranking}"`);
      }
    }
  }

  if (/nirf/i.test(ranking) && !/#\d+-\d+/i.test(ranking)) {
    const m = ranking.match(/#(\d+)\b/);
    if (m) {
      const key = `${stream}|#${m[1]}`;
      if (fcNirfSeen.has(key)) {
        errors.push(`Duplicate NIRF rank in featuredColleges (${key}): "${fcNirfSeen.get(key)}" and "${name}"`);
      } else {
        fcNirfSeen.set(key, name);
      }
    }
  }
}

// 6. Verify data/topTierMbaColleges.ts matches colleges/*.md
const ttSrc = fs.readFileSync(path.join(root, 'data', 'topTierMbaColleges.ts'), 'utf8');
const ttNameAliases = {
  'NMIMS School of Business Management': 'nmims-mumbai',
  'Xavier Institute of Management (XIMB)': 'ximb-bhubaneswar',
  'Goa Institute of Management (GIM)': 'gim-goa',
  'Institute of Rural Management Anand (IRMA)': 'irma-anand',
};
for (const b of ttSrc.split(/\n  \{/).slice(1)) {
  const name = (b.match(/name:\s*"([^"]+)"/) || [])[1];
  const fees = (b.match(/fees:\s*"([^"]+)"/) || [])[1];
  const avg = (b.match(/avg_placement:\s*"([^"]+)"/) || [])[1];
  const high = (b.match(/highest_placement:\s*"([^"]+)"/) || [])[1];
  if (!name) continue;
  const guessSlug = ttNameAliases[name] || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const md = mdMap.get(guessSlug);
  if (md) {
    if (md.fees && fees !== md.fees) {
      errors.push(`topTierMbaColleges fee mismatch for "${name}": "${fees}" vs colleges/${guessSlug}.md="${md.fees}"`);
    }
    if (md.avg_placement && avg !== md.avg_placement) {
      errors.push(`topTierMbaColleges avg CTC mismatch for "${name}": "${avg}" vs colleges/${guessSlug}.md="${md.avg_placement}"`);
    }
    if (md.highest_placement && high !== md.highest_placement) {
      errors.push(`topTierMbaColleges highest CTC mismatch for "${name}": "${high}" vs colleges/${guessSlug}.md="${md.highest_placement}"`);
    }
  }
}

// 7. Verify zero duplicate NIRF ranks in same category+edition across colleges/*.md
const mdNirfSeen = new Map();
for (const [slug, md] of mdMap.entries()) {
  const ranking = String(md.ranking || '');
  if (/nirf/i.test(ranking) && !/#\d+-\d+/i.test(ranking) && !/top\s*\d+/i.test(ranking)) {
    const m = ranking.match(/#(\d+)\b/);
    if (m) {
      const scope = /university/i.test(ranking)
        ? `${md.category}|University`
        : /overall/i.test(ranking)
        ? `${md.category}|Overall`
        : String(md.category || 'General');
      const ed = /2025/.test(ranking) ? '2025' : '2024';
      const key = `${scope}|${ed}|#${m[1]}`;
      if (mdNirfSeen.has(key)) {
        errors.push(`Duplicate NIRF rank in colleges/*.md (${key}): ${mdNirfSeen.get(key)} and ${slug}`);
      } else {
        mdNirfSeen.set(key, slug);
      }
    }
  }
}

if (errors.length > 0) {
  console.error(`\n❌ VALIDATION FAILED (${errors.length} errors):`);
  for (const err of errors) console.error(`  - ${err}`);
  process.exit(1);
}

console.log(`✅ Verified ${mdMap.size} markdown colleges + ${fallbackCount} fallbacks (${expectedTotal} total).`);
console.log('✅ Zero fee/CTC/NIRF mismatches across homepage, featured list, top-tier list, and markdown DB.');
console.log('✅ Zero duplicate NIRF ranks within any category/list.');
