export type ExamStatus = 'upcoming' | 'registration_open' | 'completed';

export interface ExamScheduleItem {
  id: string;
  name: string;
  fullName: string;
  category: 'mba' | 'global' | 'ug';
  badge: string;
  badgeColor: string;
  /** Exact ISO date (YYYY-MM-DD) for exam start, or null if not yet officially announced */
  examStartDate: string | null;
  /** Exact ISO date (YYYY-MM-DD) for exam end, or null if single day / TBA */
  examEndDate: string | null;
  /** Exact ISO date (YYYY-MM-DD) for registration start, or null if TBA */
  registrationStartDate?: string | null;
  /** Exact ISO date (YYYY-MM-DD) for registration end, or null if TBA */
  registrationEndDate?: string | null;
  /** Human-readable exact date string or TBA + TODO */
  examDate: string;
  /** Fallback / explicit status if exam window is rolling or dates TBA */
  defaultStatus: ExamStatus;
  /** Optional custom status sublabel (e.g. "Completed · 29 Nov 2026") */
  statusDetail?: string;
  targetColleges: string;
  targetScore: string;
  pattern: string;
  mockHref: string;
  calcHref?: string;
  guideHref: string;
  sourceLabel: string;
  sourceUrl?: string;
  lastUpdated: string;
}

export const EXAMS_LAST_UPDATED = '2026-12-09';

/**
 * Automatically determines exam status from ISO dates relative to referenceDate.
 * Falls back to exam.defaultStatus when dates are rolling or TBA.
 */
export function computeExamStatus(
  exam: ExamScheduleItem,
  referenceDate: string = EXAMS_LAST_UPDATED
): { status: ExamStatus; label: string; color: string } {
  const ref = new Date(`${referenceDate}T12:00:00Z`).getTime();
  const endStr = exam.examEndDate || exam.examStartDate;
  const startStr = exam.examStartDate;

  let status: ExamStatus = exam.defaultStatus;

  if (endStr) {
    const endTs = new Date(`${endStr}T23:59:59Z`).getTime();
    if (ref > endTs) {
      status = 'completed';
    } else if (startStr) {
      const startTs = new Date(`${startStr}T00:00:00Z`).getTime();
      if (ref >= startTs && ref <= endTs) {
        status = 'registration_open';
      } else if (exam.registrationStartDate && exam.registrationEndDate) {
        const regStart = new Date(`${exam.registrationStartDate}T00:00:00Z`).getTime();
        const regEnd = new Date(`${exam.registrationEndDate}T23:59:59Z`).getTime();
        status = ref >= regStart && ref <= regEnd ? 'registration_open' : 'upcoming';
      } else {
        status = 'upcoming';
      }
    }
  } else if (exam.registrationStartDate && exam.registrationEndDate) {
    const regStart = new Date(`${exam.registrationStartDate}T00:00:00Z`).getTime();
    const regEnd = new Date(`${exam.registrationEndDate}T23:59:59Z`).getTime();
    if (ref >= regStart && ref <= regEnd) {
      status = 'registration_open';
    }
  }

  if (status === 'completed') {
    return {
      status,
      label: exam.statusDetail || 'Completed',
      color: 'text-slate-700 bg-slate-100 border-slate-300',
    };
  }
  if (status === 'registration_open') {
    return {
      status,
      label: exam.statusDetail || 'Registration / Window Open',
      color: 'text-emerald-700 bg-emerald-50 border-emerald-200',
    };
  }
  return {
    status,
    label: exam.statusDetail || 'Upcoming',
    color: 'text-blue-700 bg-blue-50 border-blue-200',
  };
}

export const EXAMS_DATA: ExamScheduleItem[] = [
  {
    id: 'cat',
    name: 'CAT 2026',
    fullName: 'Common Admission Test',
    category: 'mba',
    badge: 'IIM Premier',
    badgeColor: 'bg-red-100 text-red-700 border-red-200',
    examStartDate: '2026-11-29',
    examEndDate: '2026-11-29',
    examDate: '29 Nov 2026',
    defaultStatus: 'completed',
    statusDetail: 'Completed (29 Nov 2026)',
    targetColleges: 'All 21 IIMs, FMS Delhi, SPJIMR, MDI Gurgaon, IIT DoMS',
    targetScore: '98.5+ %ile for IIM A/B/C',
    pattern: '120 Mins • 66 Qs (VARC 24, DILR 20, QA 22) • +3/-1 Marking',
    mockHref: '/tools/cat-mock-test/',
    calcHref: '/tools/cat-score-calculator/',
    guideHref: '/top-tier-mba-colleges/',
    sourceLabel: 'IIM CAT Official Portal',
    sourceUrl: 'https://iimcat.ac.in',
    lastUpdated: '2026-12-09',
  },
  {
    id: 'xat',
    name: 'XAT 2027',
    fullName: 'Xavier Aptitude Test',
    category: 'mba',
    badge: 'XLRI Decision Making',
    badgeColor: 'bg-purple-100 text-purple-700 border-purple-200',
    examStartDate: '2027-01-03',
    examEndDate: '2027-01-03',
    // TODO: Confirm exact XAT 2027 registration closing date from xatonline.in
    registrationStartDate: null,
    registrationEndDate: null,
    examDate: '3 Jan 2027 (2:00 PM – 5:00 PM)',
    defaultStatus: 'upcoming',
    targetColleges: 'XLRI Jamshedpur & Delhi, XIMB, IMT Ghaziabad, GIM Goa',
    targetScore: '95+ %ile for XLRI BM/HRM',
    pattern: '210 Mins • 95 Qs (VALR, DM, QA-DI, GK & Essay) • Decision Making Focus',
    mockHref: '/tools/xat-mock-test/',
    calcHref: '/tools/xat-score-calculator-2027/',
    guideHref: '/top-tier-mba-colleges/',
    sourceLabel: 'XAT Online (XLRI)',
    sourceUrl: 'https://xatonline.in',
    lastUpdated: '2026-12-09',
  },
  {
    id: 'nmat',
    name: 'NMAT 2026',
    fullName: 'NMAT by GMAC™',
    category: 'mba',
    badge: 'NMIMS Target',
    badgeColor: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    examStartDate: '2026-11-02',
    examEndDate: '2026-12-20',
    examDate: '2 Nov 2026 – 20 Dec 2026 (Testing Window)',
    defaultStatus: 'registration_open',
    statusDetail: 'Testing Window Active',
    targetColleges: 'NMIMS Mumbai, Bengaluru, TAPMI, K J Somaiya, SDA Bocconi',
    targetScore: '235+ Scaled Score for NMIMS Mumbai',
    pattern: '120 Mins • 108 Qs (Language 36, Logical 36, Quant 36) • Zero Negative',
    mockHref: '/tools/nmat-mock-test/',
    guideHref: '/top-tier-mba-colleges/',
    sourceLabel: 'NMAT by GMAC',
    sourceUrl: 'https://www.mba.com/exams/nmat',
    lastUpdated: '2026-12-09',
  },
  {
    id: 'snap',
    name: 'SNAP 2026',
    fullName: 'Symbiosis National Aptitude',
    category: 'mba',
    badge: 'Symbiosis Sprint',
    badgeColor: 'bg-rose-100 text-rose-700 border-rose-200',
    examStartDate: '2026-12-13',
    examEndDate: '2026-12-26',
    examDate: '13 Dec, 19 Dec & 26 Dec 2026',
    defaultStatus: 'upcoming',
    statusDetail: 'Upcoming (Starts 13 Dec 2026)',
    targetColleges: 'SIBM Pune, SCMHRD Pune, SIIB, SIBM Bengaluru',
    targetScore: '98.5+ %ile for SIBM & SCMHRD',
    pattern: '60 Mins • 60 Qs (Speed Exam: 1 Min/Q) • +1/-0.25 Marking',
    mockHref: '/tools/snap-mock-test/',
    guideHref: '/top-tier-mba-colleges/',
    sourceLabel: 'SNAP Test Official',
    sourceUrl: 'https://www.snaptest.org',
    lastUpdated: '2026-12-09',
  },
  {
    id: 'mat',
    name: 'MAT 2026-27',
    fullName: 'Management Aptitude Test (AIMA)',
    category: 'mba',
    badge: '600+ B-Schools',
    badgeColor: 'bg-amber-100 text-amber-700 border-amber-200',
    // TODO: Confirm exact AIMA MAT Dec 2026 / Feb 2027 CBT/PBT dates from mat.aima.in
    examStartDate: null,
    examEndDate: null,
    examDate: 'Dates TBA (Feb & May 2027 Cycles — TODO)',
    defaultStatus: 'upcoming',
    targetColleges: '600+ AICTE Business Schools across Delhi NCR, Pune & Bangalore',
    targetScore: '600-750 Composite Score (80-99 %ile)',
    pattern: '120 Mins • 150 Qs • Accepted by 600+ Top Private B-Schools',
    mockHref: '/tools/mat-mock-test/',
    calcHref: '/tools/mat-score-calculator/',
    guideHref: '/colleges/',
    sourceLabel: 'AIMA MAT Portal',
    sourceUrl: 'https://mat.aima.in',
    lastUpdated: '2026-12-09',
  },
  {
    id: 'cmat',
    name: 'CMAT 2027',
    fullName: 'Common Management Admission Test (NTA)',
    category: 'mba',
    badge: '1,000+ B-Schools',
    badgeColor: 'bg-blue-100 text-blue-700 border-blue-200',
    // TODO: Confirm exact NTA CMAT 2027 exam date from exams.nta.ac.in/CMAT
    examStartDate: null,
    examEndDate: null,
    examDate: 'Date TBA (2027 Cycle — TODO)',
    defaultStatus: 'upcoming',
    targetColleges: 'JBIMS, SIMSREE, GIM Goa, K J Somaiya, Great Lakes, Welingkar',
    targetScore: '275+ Marks (99+ %ile) for Top B-Schools',
    pattern: '180 Mins • 100 Qs (5 Sections × 20 Qs) • +4/-1 Marking',
    mockHref: '/tools/mock-test/cmat/',
    calcHref: '/tools/cmat-score-calculator/',
    guideHref: '/colleges/',
    sourceLabel: 'NTA CMAT Portal',
    sourceUrl: 'https://exams.nta.ac.in',
    lastUpdated: '2026-12-09',
  },
  {
    id: 'gmat',
    name: 'GMAT Focus Edition',
    fullName: 'Graduate Management Admission Test',
    category: 'global',
    badge: 'Global & 1-Yr MBA',
    badgeColor: 'bg-indigo-100 text-indigo-700 border-indigo-200',
    examStartDate: null,
    examEndDate: null,
    examDate: 'Year-Round (Flexible Slot Booking)',
    defaultStatus: 'registration_open',
    statusDetail: 'Registration Open (Year-Round)',
    targetColleges: 'ISB Hyderabad/Mohali, IIM 1-Yr PGPX/EPGP, INSEAD, Harvard, Stanford',
    targetScore: '655+ Score (89th %ile+) for ISB',
    pattern: '135 Mins • 3 Sections (Quant, Verbal, Data Insights) • Question-Adaptive',
    mockHref: '/tools/gmat-mock-test/',
    guideHref: '/abroad-education/',
    sourceLabel: 'GMAC Official',
    sourceUrl: 'https://www.mba.com/exams/gmat-exam',
    lastUpdated: '2026-12-09',
  },
  {
    id: 'cuet',
    name: 'CUET PG MBA 2027',
    fullName: 'Common University Entrance Test (NTA)',
    category: 'mba',
    badge: 'Central Univs & TISS',
    badgeColor: 'bg-teal-100 text-teal-700 border-teal-200',
    // TODO: Confirm exact NTA CUET PG 2027 exam dates from exams.nta.ac.in/CUET-PG
    examStartDate: null,
    examEndDate: null,
    examDate: 'Date TBA (2027 Cycle — TODO)',
    defaultStatus: 'upcoming',
    targetColleges: 'TISS Mumbai, Delhi University (DSE/SRCC GBO), JNU, BHU, Hyderabad Univ',
    targetScore: '260+ Marks for Top Central Universities',
    pattern: '105 Mins • 75 Domain Qs • Highest ROI Central Universities',
    mockHref: '/mock-tests/',
    calcHref: '/calculator/cuet-pg-2026/',
    guideHref: '/colleges/',
    sourceLabel: 'NTA CUET-PG Portal',
    sourceUrl: 'https://exams.nta.ac.in',
    lastUpdated: '2026-12-09',
  },
  {
    id: 'jee',
    name: 'JEE Main 2027',
    fullName: 'Joint Entrance Examination (Engineering)',
    category: 'ug',
    badge: 'NIT & IIIT Gateway',
    badgeColor: 'bg-cyan-100 text-cyan-700 border-cyan-200',
    // TODO: Confirm exact NTA JEE Main 2027 Session 1 & 2 dates from jeemain.nta.nic.in
    examStartDate: null,
    examEndDate: null,
    examDate: 'Dates TBA (2027 Sessions — TODO)',
    defaultStatus: 'upcoming',
    targetColleges: '31 NITs, 25 IIITs, DTU, NSUT, and Premier Engineering Colleges',
    targetScore: '95+ %ile for Top NIT Branches',
    pattern: '180 Mins • 75 Qs (Physics, Chemistry, Maths) • +4/-1 Marking',
    mockHref: '/tools/jee-main-mock-test/',
    calcHref: '/tools/btech-college-predictor/',
    guideHref: '/colleges/',
    sourceLabel: 'NTA JEE Main Portal',
    sourceUrl: 'https://jeemain.nta.nic.in',
    lastUpdated: '2026-12-09',
  },
];
