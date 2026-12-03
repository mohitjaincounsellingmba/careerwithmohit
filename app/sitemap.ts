import { MetadataRoute } from 'next';
import { getSortedPostsData } from '@/lib/markdown';
import fs from 'fs';
import path from 'path';
import { ABROAD_COLLEGES } from '@/data/abroadColleges';
import { generateCollegeSlug } from '@/lib/slugify';
import { COLLEGES } from '@/data/onlineColleges';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://www.careerwithmohit.online';

  const posts = getSortedPostsData();
  const latestPostDate = posts.length > 0 && posts[0].date ? new Date(posts[0].date) : new Date('2026-11-01');
  const staticSiteBaseline = new Date('2026-10-31T00:00:00.000Z');
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const ninetyDaysAgo = new Date();
  ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);

  // Load all redirect sources from public/_redirects and REDIRECT_MAP.csv so no 301/302 redirects are ever submitted to Google
  const redirectSources = new Set<string>();
  try {
    const redirectsPath = path.join(process.cwd(), 'public', '_redirects');
    if (fs.existsSync(redirectsPath)) {
      const redirectsContent = fs.readFileSync(redirectsPath, 'utf-8');
      redirectsContent.split('\n').forEach((line) => {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) return;
        const [from] = trimmed.split(/\s+/);
        if (from && !from.includes('*')) {
          const clean = from.toLowerCase().replace(/\/$/, '');
          redirectSources.add(clean);
          redirectSources.add(clean + '/');
        }
      });
    }
    const csvPath = path.join(process.cwd(), 'REDIRECT_MAP.csv');
    if (fs.existsSync(csvPath)) {
      const csvContent = fs.readFileSync(csvPath, 'utf-8');
      csvContent.split('\n').forEach((line) => {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('Old URL')) return;
        const [from] = trimmed.split(',');
        if (from && !from.includes('*')) {
          const clean = from.replace('https://www.careerwithmohit.online', '').toLowerCase().replace(/\/$/, '');
          redirectSources.add(clean);
          redirectSources.add(clean + '/');
        }
      });
    }
  } catch {}

  // Static routes
  const routes = [
    '',
    '/community',
    '/book-session',
    '/news',
    '/blog',
    '/about',
    '/privacy',
    '/terms',
    '/colleges',
    '/certifications',
    '/internships',
    '/inquiry',
    '/online-degree-certification',
    '/online-degree-certification/online-mba',
    '/online-degree-certification/online-bba',
    '/online-degree-certification/online-mca',
    '/online-degree-certification/online-bca',
    '/online-degree-certification/online-bcom',
    '/online-degree-certification/online-mcom',
    '/online-degree-certification/online-bsc',
    '/online-degree-certification/online-ma',
    '/online-degree-certification/online-ma-english',
    '/online-degree-certification/online-ba',
    '/online-degree-certification/online-pgdm',
    '/online-degree-certification/online-msc',
    '/online-degree-certification/online-executive-mba',
    '/online-degree-certification/online-data-science',
    '/online-degree-certification/cheapest-online-mba',
    '/online-degree-certification/1-year-online-mba',
    '/online-degree-certification/wes-approved-online-degrees',
    '/online-degree-certification/ugc-deb-approved-universities',
    '/online-degree-certification/distance-vs-online-degree',
    '/online-degree-certification/online-degree-delhi-ncr',
    '/online-degree-certification/online-degree-bangalore',
    '/online-degree-certification/online-degree-mumbai-pune',
    '/online-degree-certification/online-degree-hyderabad',
    '/online-degree-certification/online-degree-jaipur-rajasthan',
    '/online-degree-certification/online-degree-chandigarh-punjab',
    '/online-degree-certification/online-degree-south-india',
    '/online-degree-certification/online-degree-kolkata-east-india',
    '/online-degree-certification/amity-vs-jain',
    '/online-degree-certification/lpu-vs-chandigarh',
    '/online-degree-certification/amity-vs-lpu',
    '/online-degree-certification/jain-vs-lpu',
    '/online-degree-certification/nmims-vs-amity',
    '/online-degree-certification/manipal-vs-amity',
    '/online-degree-certification/chandigarh-vs-lpu',
    '/online-degree-certification/dy-patil-vs-jain',
    '/online-degree-certification/sastra-vs-amrita',
    '/online-degree-certification/scdl-vs-nmims',
    '/online-degree-certification/nmims-vs-jain',
    '/online-degree-certification/manipal-vs-jain',
    '/online-degree-certification/dy-patil-vs-nmims',
    '/online-degree-certification/chandigarh-vs-amity',
    '/online-degree-certification/upes-vs-amity',
    '/online-degree-certification/jain-vs-manipal',
    '/online-degree-certification/scdl-vs-amity',
    '/online-degree-certification/andhra-vs-ignou',
    '/online-degree-certification/amrita-vs-srm',
    '/mock-tests',
    '/scholarships-2026',
    '/tools/cat-mock-test',
    '/tools/nmat-mock-test',
    '/tools/mhcet-mock-test',
    '/tools/btech-college-predictor',
    '/tools/cuet-pg-mba-predictor',
    '/tools/college-comparison',
    '/tools/accreditation-checker',
    '/tools/hashtag-generator',
    '/tools/govt-exams-mock-test',
    '/tools',
    '/tools/ats-resume-builder',
    '/skill-assessment-certificate',
    '/tools/file-converter',
    '/tools/cat-score-calculator',
    '/tools/xat-score-calculator-2027',
    '/services',
    '/abroad-education',
    '/calculator/career-roadmap',
    '/calculator/certification',
    '/calculator/cuet-pg-2026',
    '/calculator/cuet-ug-2026',
    '/calculator/jee-main-2026',
    '/calculator/mhcet-mba-2026',
    '/colleges/compare',
    '/colleges/top-engineering-colleges-in-delhi',
    '/jobs',
    '/previous-year-papers',
    '/tools/academic-calculators',
    '/tools/atma-mock-test',
    '/tools/bitsat-mock-test',
    '/tools/case-study-generator',
    '/tools/jee-advanced-mock-test',
    '/tools/jee-main-mock-test',
    '/tools/mat-college-predictor',
    '/tools/mat-score-calculator',
    '/top-tier-mba-colleges',
    '/mba-pgdm-admission-2027',
    '/mba-application-form-discount',
    '/admissions',
    '/starter-kit',
    '/tools/xat-mock-test',
    '/tools/snap-mock-test',
    '/tools/mat-mock-test',
    '/tools/gmat-mock-test',
    '/tools/ielts-mock-test',
    '/tools/duolingo-mock-test',
    '/colleges/mba-colleges-delhi-ncr',
    '/colleges/mba-colleges-mumbai',
    '/colleges/mba-colleges-bangalore',
    '/colleges/mba-colleges-pune',
    '/colleges/mba-colleges-hyderabad',
    '/colleges/mba-colleges-kolkata',
    '/colleges/mba-colleges-ahmedabad',
    '/colleges/mba-colleges-jaipur',
    '/mba-pgdm-admissions-by-region',
  ]
    .filter((route) => {
      const clean = route.toLowerCase().replace(/\/$/, '');
      return !redirectSources.has(clean) && !redirectSources.has(clean + '/');
    })
    .map((route) => {
      const isDynamicHub = route === '' || route === '/blog' || route === '/colleges';
      return {
        url: route === '' ? `${baseUrl}/` : `${baseUrl}${route}/`,
        lastModified: isDynamicHub ? latestPostDate : staticSiteBaseline,
        changeFrequency:
          route === '' || route === '/blog'
            ? ('daily' as const)
            : route === '/tools/cat-score-calculator' || route === '/mba-application-form-discount'
            ? ('daily' as const)
            : ('weekly' as const),
        priority:
          route === ''
            ? 1.0
            : route === '/blog'
            ? 0.95
            : route === '/tools/cat-score-calculator' || route === '/mba-application-form-discount'
            ? 0.95
            : route.startsWith('/online-degree-certification') || route.includes('/colleges/mba-colleges-') || route === '/mba-pgdm-admission-2027' || route === '/mba-pgdm-admissions-by-region' || route === '/mba-admissions-by-region'
            ? 0.95
            : route.includes('/tools/') || route.includes('/calculator/')
            ? 0.9
            : 0.75,
      };
    });

  // Dynamic blog routes (excluding any redirected legacy URLs)
  const blogRoutes = posts
    .filter((post) => {
      if (post.noindex) return false;
      const blogPath = `/blog/${post.slug}`.toLowerCase();
      return !redirectSources.has(blogPath) && !redirectSources.has(blogPath + '/');
    })
    .map((post) => {
      const postDate = new Date(post.date);
      const isRecent = postDate >= ninetyDaysAgo;
      const isMockTestBlog = post.slug.includes('mock-test') || post.slug.includes('mock');

      return {
        url: `${baseUrl}/blog/${post.slug}/`,
        lastModified: postDate,
        changeFrequency: isRecent ? ('weekly' as const) : ('monthly' as const),
        priority: isRecent ? 0.85 : isMockTestBlog ? 0.80 : 0.75,
      };
    });

  // Dynamic college routes
  const collegesDir = path.join(process.cwd(), 'colleges');
  let collegeRoutes: MetadataRoute.Sitemap = [];
  try {
    const collegeFiles = fs.readdirSync(collegesDir);
    collegeRoutes = collegeFiles
      .filter((file) => file.endsWith('.md'))
      .filter((file) => {
        const collegePath = `/colleges/${file.replace('.md', '')}`.toLowerCase();
        return !redirectSources.has(collegePath) && !redirectSources.has(collegePath + '/');
      })
      .map((file) => {
        let mtime = staticSiteBaseline;
        try {
          const stat = fs.statSync(path.join(collegesDir, file));
          mtime = stat.mtime;
        } catch {}

        return {
          url: `${baseUrl}/colleges/${file.replace('.md', '')}/`,
          lastModified: mtime,
          changeFrequency: 'monthly' as const,
          priority: 0.8,
        };
      });
  } catch {
    // colleges directory not found, skip
  }

  // Dynamic generic mock tests
  const { EXAM_CONFIGS } = require('@/lib/mock-test-data');
  const customStaticSlugs = ['cat', 'nmat', 'bitsat', 'jee-main', 'jee-advanced', 'atma', 'mhcet'];
  const examRoutes = EXAM_CONFIGS
    .filter((config: any) => !customStaticSlugs.includes(config.slug))
    .map((config: any) => ({
      url: `${baseUrl}/tools/mock-test/${config.slug}/`,
      lastModified: staticSiteBaseline,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    }));

  // Dynamic exam resources routes
  const examSlugs = ['cat', 'xat', 'cmat', 'snap', 'nmat', 'mah-mba-cet', 'cuet-pg'];
  const resourceRoutes = examSlugs.map((exam) => ({
    url: `${baseUrl}/resources/${exam}/`,
    lastModified: staticSiteBaseline,
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  }));

  // Dynamic abroad education country destination hubs
  const { ABROAD_DESTINATIONS } = require('@/data/abroadDestinations');
  const abroadCountryRoutes = Object.keys(ABROAD_DESTINATIONS).map((slug) => ({
    url: `${baseUrl}/abroad-education/${slug}/`,
    lastModified: staticSiteBaseline,
    changeFrequency: 'weekly' as const,
    priority: 0.9,
  }));

  // Dynamic abroad education college routes
  const abroadRoutes = ABROAD_COLLEGES.map((college) => ({
    url: `${baseUrl}/abroad-education/${generateCollegeSlug(college.name, college.location)}/`,
    lastModified: staticSiteBaseline,
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  }));

  // Dynamic online university hubs routes
  const onlineUniversityRoutes = COLLEGES.map((c) => ({
    url: `${baseUrl}/online-degree-certification/${c.universitySlug}/`,
    lastModified: staticSiteBaseline,
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }));

  const allRoutes = [
    ...routes,
    ...blogRoutes,
    ...collegeRoutes,
    ...examRoutes,
    ...resourceRoutes,
    ...abroadCountryRoutes,
    ...abroadRoutes,
    ...onlineUniversityRoutes,
  ];

  // Final deduplication & redirect protection guarantee: ensure 100% 200 OK canonical URLs
  const seenUrls = new Set<string>();
  return allRoutes.filter((item) => {
    if (seenUrls.has(item.url)) return false;
    seenUrls.add(item.url);

    try {
      const pathOnly = new URL(item.url).pathname.toLowerCase().replace(/\/$/, '');
      if (redirectSources.has(pathOnly) || redirectSources.has(pathOnly + '/')) {
        return false;
      }
    } catch {}

    return true;
  });
}

