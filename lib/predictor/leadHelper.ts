import { submitLead } from "@/lib/leads";
import { MatchedCollegeResult, StudentProfile } from "./types";

export interface StudentContactInfo {
  name: string;
  number: string;
  email: string;
  location: string;
  consent: boolean;
}

export interface PredictorLeadRecord {
  id: string;
  name: string;
  number: string;
  email: string;
  location: string;
  submittedAt: string;
  requirements: {
    tenthPct: number;
    twelfthPct: number;
    graduationPct: number;
    gradInputMode: string;
    cgpaValue?: number;
    graduationStream: string;
    exams: string;
    workExperience: string;
    workIndustry: string;
    specializations: string;
    minPlacementLPA: number;
    preferredLocations: string;
    referenceCity: string;
    budgetRange: string;
    collegeTypes: string;
    programTypes: string;
    matchedCount: number;
    topMatches: string;
  };
}

export const PREDICTOR_LEADS_STORAGE_KEY = "cwm_predictor_leads_v1";

export function buildRequirementsPayload(
  contact: StudentContactInfo,
  profile: StudentProfile,
  matches: MatchedCollegeResult[],
  sourceLabel = "MBA/PGDM College Predictor"
) {
  const examsSummary = profile.noExam
    ? "Not taking any exam"
    : profile.selectedExams
        .map((e) => {
          const scorePart =
            e.mode === "score" && e.rawScore !== undefined
              ? ` (Score ${e.rawScore} -> ${e.percentile}%ile)`
              : ` ${e.percentile}%ile`;
          return `${e.exam}${scorePart}${e.appearing ? " [Expected]" : ""}`;
        })
        .join(", ");

  const bestPercentile = profile.noExam
    ? 0
    : Math.max(0, ...profile.selectedExams.map((e) => e.percentile || 0));

  const preferredLocStr = profile.anywhereInIndia
    ? "Anywhere in India"
    : profile.preferredLocations.join(", ") || "Anywhere in India";

  const specsStr =
    profile.specializations.length > 0
      ? profile.specializations.join(", ")
      : "All Specialisations";

  const budgetRange = `₹${profile.minBudgetLakhs}L – ₹${profile.maxBudgetLakhs}L`;
  const collegeTypesStr =
    profile.collegeTypes.length > 0 ? profile.collegeTypes.join(", ") : "All";
  const programTypesStr =
    profile.programTypes.length > 0
      ? profile.programTypes.join(", ")
      : "MBA / PGDM";

  const safeCount = matches.filter((m) => m.category === "Safe").length;
  const moderateCount = matches.filter((m) => m.category === "Moderate").length;
  const ambitiousCount = matches.filter(
    (m) => m.category === "Ambitious"
  ).length;

  const topMatchesSummary = matches
    .slice(0, 5)
    .map(
      (m) =>
        `${m.college.name.replace(/\s*\(Sample Data\)\s*/gi, "")} (${m.category}, ${m.matchScore}/100)`
    )
    .join("; ");

  const messageSummary = [
    `Acads: 10th ${profile.tenthPct}% / 12th ${profile.twelfthPct}% / Grad ${profile.graduationPct}% (${profile.graduationStream || "Stream N/A"})`,
    `Exams: ${examsSummary}`,
    `Work-Ex: ${profile.workEx}${profile.industry ? ` (${profile.industry})` : ""}`,
    `Min Package: ₹${profile.minPlacementLPA} LPA`,
    `Preferred Locations: ${preferredLocStr}`,
    `Budget: ${budgetRange}`,
    `Specialisations: ${specsStr}`,
    `Matches (${matches.length}): ${topMatchesSummary || "None"}`,
  ].join(" | ");

  const details = {
    tool: "MBA/PGDM College Predictor",
    tenthPct: `${profile.tenthPct}%`,
    twelfthPct: `${profile.twelfthPct}%`,
    graduationPct: `${profile.graduationPct}%`,
    gradInputMode: profile.gradInputMode,
    cgpaValue:
      profile.gradInputMode === "cgpa" ? String(profile.cgpaValue) : "N/A",
    graduationStream: profile.graduationStream || "Not specified",
    examsSummary,
    workExperience: profile.workEx,
    workIndustry: profile.industry || "Not specified",
    specializations: specsStr,
    minPlacementLPA: `₹${profile.minPlacementLPA} LPA`,
    preferredLocations: preferredLocStr,
    referenceCity: profile.referenceCity,
    budgetRange,
    collegeTypes: collegeTypesStr,
    programTypes: programTypesStr,
    matchedCount: matches.length,
    safeCount,
    moderateCount,
    ambitiousCount,
    topMatchedColleges: topMatchesSummary || "No exact matches",
  };

  return {
    name: contact.name.trim(),
    number: contact.number.replace(/\D/g, ""),
    phone: contact.number.replace(/\D/g, ""),
    email: contact.email.trim(),
    location: contact.location.trim(),
    source: sourceLabel,
    category: "inquiry" as const,
    course: programTypesStr,
    program: programTypesStr,
    specialization: specsStr,
    targetExam: examsSummary,
    percentile: bestPercentile,
    budget: budgetRange,
    preferredLocation: preferredLocStr,
    college: topMatchesSummary,
    message: messageSummary,
    details,
  };
}

export async function savePredictorStudentLead(
  contact: StudentContactInfo,
  profile: StudentProfile,
  matches: MatchedCollegeResult[],
  sourceLabel = "MBA/PGDM College Predictor"
): Promise<{ success: boolean; id?: string; error?: string }> {
  const payload = buildRequirementsPayload(
    contact,
    profile,
    matches,
    sourceLabel
  );

  // Persist structured predictor record locally for /admin/college-predictor/ Leads tab
  const localRecord: PredictorLeadRecord = {
    id: `plead_${Date.now()}`,
    name: payload.name,
    number: payload.number,
    email: payload.email,
    location: payload.location,
    submittedAt: new Date().toISOString(),
    requirements: {
      tenthPct: profile.tenthPct,
      twelfthPct: profile.twelfthPct,
      graduationPct: profile.graduationPct,
      gradInputMode: profile.gradInputMode,
      cgpaValue:
        profile.gradInputMode === "cgpa" ? profile.cgpaValue : undefined,
      graduationStream: profile.graduationStream || "Not specified",
      exams: payload.details.examsSummary,
      workExperience: profile.workEx,
      workIndustry: profile.industry || "Not specified",
      specializations: payload.details.specializations,
      minPlacementLPA: profile.minPlacementLPA,
      preferredLocations: payload.details.preferredLocations,
      referenceCity: profile.referenceCity,
      budgetRange: payload.details.budgetRange,
      collegeTypes: payload.details.collegeTypes,
      programTypes: payload.details.programTypes,
      matchedCount: matches.length,
      topMatches: payload.details.topMatchedColleges,
    },
  };

  if (typeof window !== "undefined") {
    try {
      const raw = localStorage.getItem(PREDICTOR_LEADS_STORAGE_KEY);
      const prev = raw ? JSON.parse(raw) : [];
      localStorage.setItem(
        PREDICTOR_LEADS_STORAGE_KEY,
        JSON.stringify([localRecord, ...(Array.isArray(prev) ? prev : [])])
      );
    } catch {
      // Ignore storage errors
    }
  }

  // Forward to unified site lead pipeline (localStorage + Firebase Firestore + /api/leads webhook)
  return submitLead(payload);
}
