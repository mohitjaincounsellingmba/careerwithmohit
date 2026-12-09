export type EntranceExam =
  | "CAT"
  | "XAT"
  | "SNAP"
  | "NMAT"
  | "MAT"
  | "ATMA"
  | "CMAT"
  | "CUET PG"
  | "MAH-CET";

export type CollegeType = "Government" | "Private" | "Deemed";
export type ProgramType = "MBA" | "PGDM";

export const ENTRANCE_EXAMS: EntranceExam[] = [
  "CAT",
  "XAT",
  "SNAP",
  "NMAT",
  "MAT",
  "ATMA",
  "CMAT",
  "CUET PG",
  "MAH-CET",
];

export interface ExamConfig {
  id: EntranceExam;
  fullName: string;
  scoreMin: number;
  scoreMax: number;
  scoreLabel: string;
  /** Rough linear/piecewise helper to convert raw score to approximate percentile if user enters raw score */
  estimatePercentileFromScore: (score: number) => number;
}

export const EXAM_CONFIGS: Record<EntranceExam, ExamConfig> = {
  CAT: {
    id: "CAT",
    fullName: "Common Admission Test",
    scoreMin: -30,
    scoreMax: 204,
    scoreLabel: "Scaled Score (-30 to 204)",
    estimatePercentileFromScore: (s) => {
      if (s >= 105) return 99.5;
      if (s >= 85) return 98;
      if (s >= 68) return 95;
      if (s >= 54) return 90;
      if (s >= 42) return 80;
      if (s >= 30) return 65;
      return Math.max(10, Math.min(64, Math.round((s + 30) * 0.9)));
    },
  },
  XAT: {
    id: "XAT",
    fullName: "Xavier Aptitude Test",
    scoreMin: -10,
    scoreMax: 95,
    scoreLabel: "XAT Score (-10 to 95)",
    estimatePercentileFromScore: (s) => {
      if (s >= 45) return 99;
      if (s >= 36) return 95;
      if (s >= 30) return 90;
      if (s >= 24) return 80;
      if (s >= 18) return 65;
      return Math.max(10, Math.min(64, Math.round((s + 10) * 2)));
    },
  },
  SNAP: {
    id: "SNAP",
    fullName: "Symbiosis National Aptitude Test",
    scoreMin: 0,
    scoreMax: 60,
    scoreLabel: "SNAP Score (0 to 60)",
    estimatePercentileFromScore: (s) => {
      if (s >= 44) return 99;
      if (s >= 39) return 97;
      if (s >= 35) return 93;
      if (s >= 30) return 85;
      if (s >= 24) return 70;
      return Math.max(10, Math.min(69, Math.round((s / 24) * 69)));
    },
  },
  NMAT: {
    id: "NMAT",
    fullName: "NMIMS Management Aptitude Test",
    scoreMin: 120,
    scoreMax: 360,
    scoreLabel: "NMAT Score (120 to 360)",
    estimatePercentileFromScore: (s) => {
      if (s >= 245) return 99;
      if (s >= 232) return 95;
      if (s >= 218) return 90;
      if (s >= 200) return 80;
      if (s >= 180) return 65;
      return Math.max(10, Math.min(64, Math.round(((s - 120) / 60) * 54 + 10)));
    },
  },
  MAT: {
    id: "MAT",
    fullName: "Management Aptitude Test",
    scoreMin: 199,
    scoreMax: 800,
    scoreLabel: "Composite Score (199 to 800)",
    estimatePercentileFromScore: (s) => {
      if (s >= 720) return 98;
      if (s >= 660) return 90;
      if (s >= 600) return 80;
      if (s >= 540) return 68;
      return Math.max(10, Math.min(67, Math.round(((s - 199) / 341) * 57 + 10)));
    },
  },
  ATMA: {
    id: "ATMA",
    fullName: "AIMS Test for Management Admissions",
    scoreMin: 0,
    scoreMax: 800,
    scoreLabel: "Scaled Score (0 to 800)",
    estimatePercentileFromScore: (s) => {
      if (s >= 700) return 97;
      if (s >= 640) return 90;
      if (s >= 580) return 80;
      if (s >= 500) return 65;
      return Math.max(10, Math.min(64, Math.round((s / 500) * 64)));
    },
  },
  CMAT: {
    id: "CMAT",
    fullName: "Common Management Admission Test",
    scoreMin: -100,
    scoreMax: 400,
    scoreLabel: "CMAT Score (-100 to 400)",
    estimatePercentileFromScore: (s) => {
      if (s >= 300) return 99.5;
      if (s >= 260) return 97;
      if (s >= 225) return 92;
      if (s >= 185) return 82;
      if (s >= 150) return 70;
      return Math.max(10, Math.min(69, Math.round(((s + 100) / 250) * 69)));
    },
  },
  "CUET PG": {
    id: "CUET PG",
    fullName: "CUET PG MBA (COQP12)",
    scoreMin: -75,
    scoreMax: 300,
    scoreLabel: "CUET PG Score (-75 to 300)",
    estimatePercentileFromScore: (s) => {
      if (s >= 245) return 99;
      if (s >= 215) return 95;
      if (s >= 185) return 88;
      if (s >= 155) return 75;
      return Math.max(10, Math.min(74, Math.round(((s + 75) / 230) * 74)));
    },
  },
  "MAH-CET": {
    id: "MAH-CET",
    fullName: "Maharashtra MBA/MMS CET",
    scoreMin: 0,
    scoreMax: 200,
    scoreLabel: "MAH-CET Score (0 to 200)",
    estimatePercentileFromScore: (s) => {
      if (s >= 155) return 99.8;
      if (s >= 135) return 98;
      if (s >= 115) return 93;
      if (s >= 95) return 85;
      if (s >= 75) return 70;
      return Math.max(10, Math.min(69, Math.round((s / 75) * 69)));
    },
  },
};

export const GRADUATION_STREAMS = [
  "BBA",
  "B.Com",
  "B.Tech",
  "B.Sc",
  "BA",
  "Other",
] as const;

export type GraduationStream = (typeof GRADUATION_STREAMS)[number];

export type WorkExBucket = "Fresher" | "0-1" | "1-2" | "2-3" | "3-5" | "5+";

export const WORK_EX_OPTIONS: {
  value: WorkExBucket;
  label: string;
  minYears: number;
  midpointYears: number;
}[] = [
  { value: "Fresher", label: "Fresher (0 yrs)", minYears: 0, midpointYears: 0 },
  { value: "0-1", label: "0–1 year", minYears: 0, midpointYears: 0.5 },
  { value: "1-2", label: "1–2 years", minYears: 1, midpointYears: 1.5 },
  { value: "2-3", label: "2–3 years", minYears: 2, midpointYears: 2.5 },
  { value: "3-5", label: "3–5 years", minYears: 3, midpointYears: 4 },
  { value: "5+", label: "5+ years", minYears: 5, midpointYears: 6 },
];

export const WORK_INDUSTRIES = [
  "IT & Software",
  "Consulting & Analytics",
  "BFSI / Finance",
  "Manufacturing & Operations",
  "E-commerce & Retail",
  "Healthcare & Pharma",
  "Media & Marketing",
  "Education / EdTech",
  "Government / PSU",
  "Startup / Other",
] as const;

export const SPECIALISATIONS = [
  "Finance",
  "Marketing",
  "Human Resource Management",
  "Operations Management",
  "Business Analytics",
  "Information Technology / IT & Systems",
  "International Business",
  "Supply Chain & Logistics",
  "Entrepreneurship",
  "Banking & Insurance",
  "Healthcare & Hospital Management",
  "Digital Marketing",
  "Retail Management",
  "Rural Management",
  "Agri-Business Management",
  "Hospitality & Tourism",
  "Media & Communication",
  "Real Estate",
  "Product Management",
  "Consulting",
  "Sales",
  "Family Business",
  "Sports Management",
  "Energy & Environment Management",
  "General Management",
] as const;

export type Specialisation = (typeof SPECIALISATIONS)[number];

export interface CollegeRecord {
  id: string;
  name: string;
  city: string;
  state: string;
  type: CollegeType;
  programs: ProgramType[];
  specializations: string[];
  acceptedExams: EntranceExam[];
  examCutoffs: Partial<Record<EntranceExam, number>>;
  minTenth: number;
  minTwelfth: number;
  minGraduation: number;
  workExRequired: number;
  avgPlacementLPA: number;
  medianPlacementLPA: number;
  highestPlacementLPA: number;
  totalFees: number; // In INR (e.g. 1850000 for 18.5 Lakhs)
  website: string;
  isSampleData?: boolean;
}

export interface StudentExamInput {
  exam: EntranceExam;
  mode: "percentile" | "score";
  percentile: number;
  rawScore?: number;
  appearing: boolean;
}

export interface StudentProfile {
  // Step 1
  tenthPct: number;
  twelfthPct: number;
  gradInputMode: "percentage" | "cgpa";
  graduationPct: number;
  cgpaValue: number;
  cgpaScale: "9.5" | "10" | "custom";
  cgpaMultiplier: number;
  graduationStream?: GraduationStream;
  marksConfirmed: boolean;

  // Step 2
  noExam: boolean;
  selectedExams: StudentExamInput[];

  // Step 3
  workEx: WorkExBucket;
  industry?: string;

  // Step 4
  specializations: string[];

  // Step 5
  minPlacementLPA: number;

  // Step 6
  anywhereInIndia: boolean;
  preferredLocations: string[]; // city or state names
  referenceCity: string; // used for "Nearest city" sort
  minBudgetLakhs: number;
  maxBudgetLakhs: number;
  collegeTypes: CollegeType[];
  programTypes: ProgramType[];
}

export type MatchCategory = "Safe" | "Moderate" | "Ambitious";

export interface MatchedCollegeResult {
  college: CollegeRecord;
  category: MatchCategory;
  matchScore: number; // 0-100
  bestExam: EntranceExam;
  studentPercentile: number;
  collegeCutoff: number;
  percentileDelta: number;
  matchingSpecializations: string[];
  whyThisCollege: string;
  distanceKm: number | null;
}

export interface CityGroupResult {
  city: string;
  state: string;
  distanceKm: number | null;
  colleges: MatchedCollegeResult[];
  safeCount: number;
  moderateCount: number;
  ambitiousCount: number;
}

export type SortOption =
  | "best_match"
  | "highest_placement"
  | "lowest_fees"
  | "nearest_city";

export interface ZeroResultSuggestion {
  id: string;
  label: string;
  description: string;
  expectedMatches: number;
  apply: (profile: StudentProfile) => StudentProfile;
}

export interface LeadSubmission {
  id: string;
  name: string;
  phone: string;
  email: string;
  consent: boolean;
  submittedAt: string;
  topMatchesSummary?: string;
}

/** Coordinates for major Indian MBA education hubs (used for accurate Nearest City sorting) */
export const CITY_COORDINATES: Record<string, { lat: number; lng: number }> = {
  Ahmedabad: { lat: 23.0225, lng: 72.5714 },
  Bengaluru: { lat: 12.9716, lng: 77.5946 },
  Bhubaneswar: { lat: 20.2961, lng: 85.8245 },
  "Bodh Gaya": { lat: 24.6961, lng: 84.987 },
  Chandigarh: { lat: 30.7333, lng: 76.7794 },
  Chennai: { lat: 13.0827, lng: 80.2707 },
  Coimbatore: { lat: 11.0168, lng: 76.9558 },
  Dehradun: { lat: 30.3165, lng: 78.0322 },
  "Delhi NCR": { lat: 28.6139, lng: 77.209 },
  "New Delhi": { lat: 28.6139, lng: 77.209 },
  Ghaziabad: { lat: 28.6692, lng: 77.4538 },
  Gurugram: { lat: 28.4595, lng: 77.0266 },
  Noida: { lat: 28.5355, lng: 77.391 },
  "Greater Noida": { lat: 28.4744, lng: 77.504 },
  Goa: { lat: 15.2993, lng: 74.124 },
  Guwahati: { lat: 26.1445, lng: 91.7362 },
  Hyderabad: { lat: 17.385, lng: 78.4867 },
  Indore: { lat: 22.7196, lng: 75.8577 },
  Jaipur: { lat: 26.9124, lng: 75.7873 },
  Jamshedpur: { lat: 22.8046, lng: 86.2029 },
  Kharagpur: { lat: 22.346, lng: 87.232 },
  Kochi: { lat: 9.9312, lng: 76.2673 },
  Kolkata: { lat: 22.5726, lng: 88.3639 },
  Kozhikode: { lat: 11.2588, lng: 75.7804 },
  Lucknow: { lat: 26.8467, lng: 80.9462 },
  Manipal: { lat: 13.3525, lng: 74.7928 },
  Mumbai: { lat: 19.076, lng: 72.8777 },
  "Navi Mumbai": { lat: 19.033, lng: 73.0297 },
  Nagpur: { lat: 21.1458, lng: 79.0882 },
  Pune: { lat: 18.5204, lng: 73.8567 },
  Ranchi: { lat: 23.3441, lng: 85.3096 },
  Rohtak: { lat: 28.8955, lng: 76.6066 },
  Roorkee: { lat: 29.8543, lng: 77.888 },
  Shillong: { lat: 25.5788, lng: 91.8933 },
  Tiruchirappalli: { lat: 10.7905, lng: 78.7047 },
  Udaipur: { lat: 24.5854, lng: 73.7125 },
  Vadodara: { lat: 22.3072, lng: 73.1812 },
  Varanasi: { lat: 25.3176, lng: 82.9739 },
  Visakhapatnam: { lat: 17.6868, lng: 83.2185 },
};

export const DEFAULT_STUDENT_PROFILE: StudentProfile = {
  tenthPct: 80,
  twelfthPct: 80,
  gradInputMode: "percentage",
  graduationPct: 72,
  cgpaValue: 7.6,
  cgpaScale: "9.5",
  cgpaMultiplier: 9.5,
  graduationStream: "B.Com",
  marksConfirmed: false,
  noExam: false,
  selectedExams: [
    {
      exam: "CAT",
      mode: "percentile",
      percentile: 85,
      appearing: false,
    },
  ],
  workEx: "Fresher",
  industry: "",
  specializations: ["Finance", "Marketing", "Business Analytics"],
  minPlacementLPA: 8,
  anywhereInIndia: true,
  preferredLocations: [],
  referenceCity: "Mumbai",
  minBudgetLakhs: 0,
  maxBudgetLakhs: 35,
  collegeTypes: [],
  programTypes: [],
};
