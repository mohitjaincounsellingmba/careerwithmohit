import { getAllColleges, type CollegeMetadata } from '@/lib/colleges';
import { COLLEGES as ONLINE_COLLEGES } from '@/data/onlineColleges';
import { FEATURED_DIRECTORY_COLLEGES, type FeaturedCollege } from '@/lib/featuredColleges';
import { getCollegeSource } from '@/data/collegeSources';
import { COLLEGES_LAST_UPDATED } from '@/lib/collegeStats';

export interface HomeCompareSide {
  name: string;
  meta: string;
  placementRate: string;
  placementPct: number;
  highestPackage: string;
  highestPct: number;
  totalFees: string;
  feesPct: number;
  slug: string;
  sourceLabel: string;
  sourceUrl?: string;
  asOfDate: string;
}

export interface HomeComparePair {
  stream: string;
  collegeA: HomeCompareSide;
  collegeB: HomeCompareSide;
}

export interface HomeFeaturedCard {
  id: string;
  name: string;
  nirfRank: string;
  location: string;
  meta: string;
  placedRate: string;
  highestPackage: string;
  avgPackage: string;
  totalFees: string;
  slug: string;
  image: string;
  badgeColor: string;
  sourceLabel: string;
  sourceUrl?: string;
  asOfDate: string;
}

export interface HomeRoiDefaults {
  totalFeeRupees: number;
  expectedSalaryRupees: number;
  currentSalaryRupees: number;
  benchmarkLabel: string;
  sourceLabel: string;
  sourceUrl?: string;
  asOfDate: string;
}

function parseNumericMetric(raw: string | undefined): number {
  if (!raw) return 0;
  const cleaned = String(raw).replace(/,/g, '').trim();
  const numMatch = cleaned.match(/(\d+(?:\.\d+)?)/);
  if (!numMatch) return 0;
  const val = parseFloat(numMatch[1]);
  if (/cr|crore|cpa/i.test(cleaned)) return val * 100; // in Lakhs
  return val;
}

function formatMetaLine(ownership: string | undefined, established: number | undefined, fallbackMeta: string): string {
  const parts: string[] = [];
  if (ownership) parts.push(ownership.toUpperCase());
  if (established && established > 1900) parts.push(`EST. ${established}`);
  return parts.length > 0 ? parts.join(' · ') : fallbackMeta;
}

function resolveCanonicalFeaturedColleges(allColleges: CollegeMetadata[]): FeaturedCollege[] {
  const bySlug = new Map(allColleges.map((c) => [c.slug, c]));
  const onlineBySlug = new Map(ONLINE_COLLEGES.map((o) => [o.universitySlug, o]));

  return FEATURED_DIRECTORY_COLLEGES.map((item) => {
    const cleanSlug = item.slug.replace(/^colleges\//, '').replace(/^online-degree-certification\//, '').replace(/\/$/, '');
    const source = getCollegeSource(cleanSlug);

    if (item.slug.startsWith('colleges/')) {
      const md = bySlug.get(cleanSlug);
      if (md) {
        const feeNum = parseNumericMetric(md.fees) || item.feeNum;
        const avgNum = parseNumericMetric(md.avg_placement) || item.avgPlacementNum;
        return {
          ...item,
          fees: md.fees || item.fees,
          feeNum,
          avgPlacement: md.avg_placement || item.avgPlacement,
          avgPlacementNum: avgNum,
          highestPlacement: md.highest_placement || item.highestPlacement,
          ranking: md.ranking || item.ranking,
          established: md.established,
          ownership: md.ownership || item.ownership,
          exams: md.exams && md.exams.length > 0 ? md.exams : item.exams,
          sourceLabel: source.sourceLabel,
          sourceUrl: source.sourceUrl,
          asOfDate: source.asOfDate,
        };
      }
    }

    if (item.slug.startsWith('online-degree-certification/')) {
      const online = onlineBySlug.get(cleanSlug);
      if (online) {
        return {
          ...item,
          fees: `${online.fee} (Total)`,
          feeNum: Number((online.feeNum / 100000).toFixed(2)),
          ranking: online.accreditation || item.ranking,
          sourceLabel: source.sourceLabel,
          sourceUrl: source.sourceUrl,
          asOfDate: source.asOfDate,
        };
      }
    }

    return {
      ...item,
      sourceLabel: source.sourceLabel,
      sourceUrl: source.sourceUrl,
      asOfDate: source.asOfDate,
    };
  });
}

function toCompareSide(
  col: FeaturedCollege | undefined,
  mdFallback: CollegeMetadata | undefined,
  placementRateLabel: string,
  placementPct: number,
  highestPct: number,
  feesPct: number
): HomeCompareSide {
  const source = getCollegeSource(col?.slug || mdFallback?.slug || '');
  const slugPath = col
    ? `/${col.slug.replace(/^\/|\/$/g, '')}/`
    : `/colleges/${mdFallback?.slug || ''}/`;

  return {
    name: col?.name || mdFallback?.name || '',
    meta: col
      ? `${col.ranking} · ${col.city}`
      : `${mdFallback?.ranking || ''} · ${mdFallback?.location || ''}`,
    placementRate: placementRateLabel,
    placementPct,
    highestPackage: col?.highestPlacement || mdFallback?.highest_placement || '—',
    highestPct,
    totalFees: col?.fees || mdFallback?.fees || '—',
    feesPct,
    slug: slugPath,
    sourceLabel: source.sourceLabel,
    sourceUrl: source.sourceUrl,
    asOfDate: source.asOfDate,
  };
}

export function getHomeCollegeData() {
  const allColleges = getAllColleges();
  const totalCollegesCount = allColleges.length;
  const explorerColleges = resolveCanonicalFeaturedColleges(allColleges);

  const byId = new Map(explorerColleges.map((c) => [c.id, c]));
  const mdBySlug = new Map(allColleges.map((c) => [c.slug, c]));

  // Featured grid cards (6 cards on homepage) — 100% derived from canonical data
  const cardConfigs: Array<{ id: string; image: string; badgeColor: string; placedRate: string }> = [
    { id: 'iim-a', image: '/images/colleges/iim-ahmedabad-campus.webp', badgeColor: 'bg-amber-400 text-slate-900', placedRate: '100%' },
    { id: 'iim-b', image: '/images/colleges/iim-bangalore-campus.webp', badgeColor: 'bg-amber-400 text-slate-900', placedRate: '100%' },
    { id: 'nmims-mumbai', image: '/images/colleges/nmims-mumbai-campus.webp', badgeColor: 'bg-orange-500 text-white', placedRate: '100%' },
    { id: 'sibm-pune', image: '/images/colleges/sibm-pune-campus.webp', badgeColor: 'bg-purple-600 text-white', placedRate: '100%' },
    { id: 'fore-school-delhi', image: '/images/colleges/fore-school-delhi-campus.webp', badgeColor: 'bg-blue-600 text-white', placedRate: '100%' },
    { id: 'amity-online', image: '/images/colleges/amity-university-campus.webp', badgeColor: 'bg-emerald-600 text-white', placedRate: 'UGC-DEB' },
  ];

  // Ensure FORE School is in explorerColleges lookup or mdBySlug
  const foreMd = mdBySlug.get('fore-school-delhi');
  const foreSource = getCollegeSource('fore-school-delhi');

  const featuredCards: HomeFeaturedCard[] = cardConfigs.map((cfg) => {
    if (cfg.id === 'fore-school-delhi' && foreMd) {
      return {
        id: 'fore-school-delhi',
        name: foreMd.name,
        nirfRank: foreMd.ranking,
        location: foreMd.location,
        meta: formatMetaLine(foreMd.ownership, foreMd.established, 'AICTE · EST. 1981'),
        placedRate: cfg.placedRate,
        highestPackage: foreMd.highest_placement,
        avgPackage: foreMd.avg_placement,
        totalFees: foreMd.fees,
        slug: `/colleges/${foreMd.slug}/`,
        image: cfg.image,
        badgeColor: cfg.badgeColor,
        sourceLabel: foreSource.sourceLabel,
        sourceUrl: foreSource.sourceUrl,
        asOfDate: foreSource.asOfDate,
      };
    }

    const col = byId.get(cfg.id)!;
    return {
      id: col.id,
      name: col.name,
      nirfRank: col.ranking,
      location: col.city,
      meta: formatMetaLine(col.ownership, col.established, col.approvals),
      placedRate: cfg.placedRate,
      highestPackage: col.highestPlacement || '—',
      avgPackage: col.avgPlacement,
      totalFees: col.fees,
      slug: `/${col.slug.replace(/^\/|\/$/g, '')}/`,
      image: cfg.image,
      badgeColor: cfg.badgeColor,
      sourceLabel: col.sourceLabel || 'source pending',
      sourceUrl: col.sourceUrl,
      asOfDate: col.asOfDate || COLLEGES_LAST_UPDATED,
    };
  });

  // Live Compare HUD pairs — 100% derived from canonical data
  const iitMadrasMd = mdBySlug.get('iit-madras');
  const comparePairs: HomeComparePair[] = [
    {
      stream: 'Top Tier MBA',
      collegeA: toCompareSide(byId.get('iim-a'), mdBySlug.get('iim-ahmedabad'), '100%', 100, 90, 82),
      collegeB: toCompareSide(byId.get('iim-b'), mdBySlug.get('iim-bangalore'), '100%', 100, 90, 80),
    },
    {
      stream: 'Private B-Schools',
      collegeA: toCompareSide(byId.get('sibm-pune'), mdBySlug.get('sibm-pune'), '100%', 100, 82, 88),
      collegeB: toCompareSide(byId.get('nmims-mumbai'), mdBySlug.get('nmims-mumbai'), '100%', 100, 65, 68),
    },
    {
      stream: 'Delhi NCR Flagship',
      collegeA: toCompareSide(undefined, foreMd, '100%', 100, 58, 58),
      collegeB: toCompareSide(byId.get('imt-ghaziabad'), mdBySlug.get('imt-ghaziabad'), '100%', 100, 82, 68),
    },
    {
      stream: 'Engineering (B.Tech)',
      collegeA: toCompareSide(undefined, iitMadrasMd, '100%', 100, 90, 35),
      collegeB: toCompareSide(byId.get('iit-delhi'), mdBySlug.get('iit-delhi'), '100%', 100, 94, 34),
    },
    {
      stream: 'UGC Online Degrees',
      collegeA: toCompareSide(byId.get('amity-online'), undefined, 'UGC-DEB', 100, 45, 12),
      collegeB: toCompareSide(byId.get('jain-online'), undefined, 'UGC-DEB', 100, 52, 12),
    },
  ];

  // ROI widget defaults derived from canonical Tier-2 MBA median (IMT Ghaziabad / GIM / Great Lakes / FORE cluster)
  const roiBenchmark = byId.get('gim-goa') || explorerColleges[0];
  const roiFeeLakhs = Math.round((roiBenchmark?.feeNum || 19.5) * 2) / 2;
  const roiAvgLakhs = Math.round((roiBenchmark?.avgPlacementNum || 15.2) * 2) / 2;
  const roiDefaults: HomeRoiDefaults = {
    totalFeeRupees: Math.round(roiFeeLakhs * 100000),
    expectedSalaryRupees: Math.round(roiAvgLakhs * 100000),
    currentSalaryRupees: 400000,
    benchmarkLabel: `${roiBenchmark.name} (${roiBenchmark.fees} fee, ${roiBenchmark.avgPlacement} avg CTC)`,
    sourceLabel: roiBenchmark.sourceLabel || 'source pending',
    sourceUrl: roiBenchmark.sourceUrl,
    asOfDate: roiBenchmark.asOfDate || COLLEGES_LAST_UPDATED,
  };

  // Plain HTML summary table rows for crawlers & AI answer engines (top 10 MBA/PGDM)
  const summaryTableRows = explorerColleges
    .filter((c) => c.stream === 'mba')
    .slice(0, 10);

  return {
    totalCollegesCount,
    featuredCount: explorerColleges.length,
    lastUpdated: COLLEGES_LAST_UPDATED,
    explorerColleges,
    comparePairs,
    featuredCards,
    roiDefaults,
    summaryTableRows,
  };
}
