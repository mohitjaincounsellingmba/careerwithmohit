import {
  CITY_COORDINATES,
  CityGroupResult,
  CollegeRecord,
  EntranceExam,
  MatchCategory,
  MatchedCollegeResult,
  SortOption,
  StudentProfile,
  WORK_EX_OPTIONS,
  ZeroResultSuggestion,
} from "./types";

export function getWorkExYears(workEx: StudentProfile["workEx"]): {
  minYears: number;
  midpointYears: number;
} {
  const found = WORK_EX_OPTIONS.find((w) => w.value === workEx);
  return found
    ? { minYears: found.minYears, midpointYears: found.midpointYears }
    : { minYears: 0, midpointYears: 0 };
}

/** Haversine distance in kilometers between two Indian cities */
export function calculateDistanceKm(
  cityA: string,
  cityB: string
): number | null {
  if (!cityA || !cityB) return null;
  if (cityA.toLowerCase() === cityB.toLowerCase()) return 0;

  const coordA = CITY_COORDINATES[cityA];
  const coordB = CITY_COORDINATES[cityB];
  if (!coordA || !coordB) return null;

  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(coordB.lat - coordA.lat);
  const dLng = toRad(coordB.lng - coordA.lng);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(coordA.lat)) *
      Math.cos(toRad(coordB.lat)) *
      Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

/**
 * Categorize exam percentile difference against college cutoff:
 * - Safe: student percentile >= cut-off + 5
 * - Moderate: within -3 to +5 of the cut-off (-3 <= delta < 5)
 * - Ambitious: within -3 to -8 below the cut-off (-8 <= delta < -3)
 * - Lower than -8: hidden (returns null)
 */
export function classifyCutoffDelta(delta: number): MatchCategory | null {
  if (delta >= 5) return "Safe";
  if (delta >= -3) return "Moderate";
  if (delta >= -8) return "Ambitious";
  return null;
}

export function formatFeesINR(fees: number): string {
  if (fees >= 100000) {
    const lakhs = fees / 100000;
    return `₹${Number.isInteger(lakhs) ? lakhs : lakhs.toFixed(1)}L`;
  }
  return `₹${fees.toLocaleString("en-IN")}`;
}

function buildWhyLine(
  college: CollegeRecord,
  bestExam: EntranceExam,
  studentPct: number,
  cutoff: number,
  delta: number,
  category: MatchCategory,
  matchingSpecs: string[],
  desiredLPA: number
): string {
  const examPhrase =
    delta >= 0
      ? `Your ${studentPct.toFixed(1)}%ile in ${bestExam} is +${delta.toFixed(1)}%ile above the ${cutoff}%ile cutoff`
      : `Your ${studentPct.toFixed(1)}%ile in ${bestExam} is ${Math.abs(delta).toFixed(1)}%ile shy of the ${cutoff}%ile cutoff (${category})`;

  const specPhrase =
    matchingSpecs.length > 0
      ? `offers ${matchingSpecs.slice(0, 2).join(" & ")}`
      : `matches your profile`;

  const placementPhrase =
    college.avgPlacementLPA >= desiredLPA
      ? `avg ₹${college.avgPlacementLPA} LPA meets your ₹${desiredLPA} LPA goal`
      : `avg ₹${college.avgPlacementLPA} LPA`;

  return `${examPhrase}, ${specPhrase}, and ${placementPhrase}.`;
}

/**
 * Core matching engine: filters eligible colleges, computes category + weighted score,
 * and returns sorted matches.
 */
export function matchColleges(
  colleges: CollegeRecord[],
  profile: StudentProfile,
  sortBy: SortOption = "best_match"
): MatchedCollegeResult[] {
  if (profile.noExam || profile.selectedExams.length === 0) {
    return [];
  }

  const { minYears: studentWorkExMin, midpointYears: studentWorkExMid } =
    getWorkExYears(profile.workEx);

  const studentExamMap = new Map<EntranceExam, number>();
  for (const item of profile.selectedExams) {
    studentExamMap.set(item.exam, item.percentile);
  }

  const results: MatchedCollegeResult[] = [];

  for (const college of colleges) {
    // 1. Academic & Work-Ex Eligibility Filter
    if (profile.tenthPct < college.minTenth) continue;
    if (profile.twelfthPct < college.minTwelfth) continue;
    if (profile.graduationPct < college.minGraduation) continue;
    if (studentWorkExMin < college.workExRequired) continue;

    // 2. Placement & Preferences Filter
    if (college.avgPlacementLPA < profile.minPlacementLPA) continue;

    if (
      profile.collegeTypes.length > 0 &&
      !profile.collegeTypes.includes(college.type)
    ) {
      continue;
    }

    if (
      profile.programTypes.length > 0 &&
      !college.programs.some((p) => profile.programTypes.includes(p))
    ) {
      continue;
    }

    const feesLakhs = college.totalFees / 100000;
    if (
      feesLakhs < profile.minBudgetLakhs ||
      feesLakhs > profile.maxBudgetLakhs
    ) {
      continue;
    }

    if (!profile.anywhereInIndia && profile.preferredLocations.length > 0) {
      const locMatches = profile.preferredLocations.some((loc) => {
        const l = loc.toLowerCase();
        return (
          college.city.toLowerCase() === l || college.state.toLowerCase() === l
        );
      });
      if (!locMatches) continue;
    }

    // 3. Specialisation Overlap Filter
    const matchingSpecializations =
      profile.specializations.length > 0
        ? college.specializations.filter((s) =>
            profile.specializations.includes(s)
          )
        : college.specializations;

    if (
      profile.specializations.length > 0 &&
      matchingSpecializations.length === 0
    ) {
      continue;
    }

    // 4. Best-Matching Exam & Cutoff Band
    let bestExam: EntranceExam | null = null;
    let bestStudentPct = 0;
    let bestCutoff = 0;
    let bestDelta = -Infinity;

    for (const exam of college.acceptedExams) {
      const studentPct = studentExamMap.get(exam);
      const cutoff = college.examCutoffs[exam];
      if (studentPct === undefined || cutoff === undefined) continue;
      const delta = studentPct - cutoff;
      if (delta > bestDelta) {
        bestDelta = delta;
        bestExam = exam;
        bestStudentPct = studentPct;
        bestCutoff = cutoff;
      }
    }

    if (!bestExam) continue;

    const category = classifyCutoffDelta(bestDelta);
    if (!category) continue; // Hide anything lower than -8 below cutoff

    // 5. Weighted Match Score (0–100)
    // Exam fit: 40 pts (maps delta -8..+15 to 10..40)
    const examNorm = Math.max(0, Math.min(1, (bestDelta + 8) / 23));
    const examFitScore = 10 + examNorm * 30;

    // Academics fit: 20 pts
    const acadAvg =
      (profile.tenthPct + profile.twelfthPct + profile.graduationPct) / 3;
    const minReqAvg =
      (college.minTenth + college.minTwelfth + college.minGraduation) / 3;
    const acadMargin = Math.max(0, acadAvg - minReqAvg);
    const acadScore = Math.min(20, 10 + (acadMargin / 30) * 10);

    // Placement & ROI fit: 20 pts
    const placementMargin = Math.max(
      0,
      college.avgPlacementLPA - profile.minPlacementLPA
    );
    const roi = college.totalFees > 0 ? (college.avgPlacementLPA * 100000) / college.totalFees : 1;
    const placementScore = Math.min(
      20,
      10 + Math.min(6, placementMargin * 0.6) + Math.min(4, roi * 2)
    );

    // Specialisation overlap: 12 pts
    const specRatio =
      profile.specializations.length > 0
        ? matchingSpecializations.length /
          Math.min(4, profile.specializations.length)
        : 1;
    const specScore = Math.min(12, 4 + specRatio * 8);

    // Work-experience bonus: 8 pts
    let workExScore = 4;
    if (college.workExRequired > 0 && studentWorkExMin >= college.workExRequired) {
      workExScore = 8;
    } else if (studentWorkExMid >= 1 && studentWorkExMid <= 3.5) {
      workExScore = 7;
    } else if (studentWorkExMid > 3.5) {
      workExScore = 6;
    }

    const matchScore = Math.max(
      1,
      Math.min(
        100,
        Math.round(
          examFitScore + acadScore + placementScore + specScore + workExScore
        )
      )
    );

    const distanceKm = calculateDistanceKm(profile.referenceCity, college.city);

    results.push({
      college,
      category,
      matchScore,
      bestExam,
      studentPercentile: bestStudentPct,
      collegeCutoff: bestCutoff,
      percentileDelta: Number(bestDelta.toFixed(1)),
      matchingSpecializations,
      whyThisCollege: buildWhyLine(
        college,
        bestExam,
        bestStudentPct,
        bestCutoff,
        bestDelta,
        category,
        matchingSpecializations,
        profile.minPlacementLPA
      ),
      distanceKm,
    });
  }

  return sortMatches(results, sortBy);
}

export function sortMatches(
  matches: MatchedCollegeResult[],
  sortBy: SortOption
): MatchedCollegeResult[] {
  const copy = [...matches];
  copy.sort((a, b) => {
    if (sortBy === "highest_placement") {
      return (
        b.college.avgPlacementLPA - a.college.avgPlacementLPA ||
        b.matchScore - a.matchScore
      );
    }
    if (sortBy === "lowest_fees") {
      return (
        a.college.totalFees - b.college.totalFees || b.matchScore - a.matchScore
      );
    }
    if (sortBy === "nearest_city") {
      const dA = a.distanceKm ?? 99999;
      const dB = b.distanceKm ?? 99999;
      return dA - dB || b.matchScore - a.matchScore;
    }
    return (
      b.matchScore - a.matchScore ||
      b.college.avgPlacementLPA - a.college.avgPlacementLPA
    );
  });
  return copy;
}

export function groupMatchesByCity(
  matches: MatchedCollegeResult[],
  sortBy: SortOption
): CityGroupResult[] {
  const map = new Map<string, CityGroupResult>();

  for (const m of matches) {
    const key = `${m.college.city}__${m.college.state}`;
    let group = map.get(key);
    if (!group) {
      group = {
        city: m.college.city,
        state: m.college.state,
        distanceKm: m.distanceKm,
        colleges: [],
        safeCount: 0,
        moderateCount: 0,
        ambitiousCount: 0,
      };
      map.set(key, group);
    }
    group.colleges.push(m);
    if (m.category === "Safe") group.safeCount++;
    else if (m.category === "Moderate") group.moderateCount++;
    else group.ambitiousCount++;
  }

  const groups = Array.from(map.values());
  groups.sort((a, b) => {
    if (sortBy === "nearest_city") {
      return (a.distanceKm ?? 99999) - (b.distanceKm ?? 99999);
    }
    if (sortBy === "highest_placement") {
      const maxA = Math.max(...a.colleges.map((c) => c.college.avgPlacementLPA));
      const maxB = Math.max(...b.colleges.map((c) => c.college.avgPlacementLPA));
      return maxB - maxA;
    }
    if (sortBy === "lowest_fees") {
      const minA = Math.min(...a.colleges.map((c) => c.college.totalFees));
      const minB = Math.min(...b.colleges.map((c) => c.college.totalFees));
      return minA - minB;
    }
    const topA = Math.max(...a.colleges.map((c) => c.matchScore));
    const topB = Math.max(...b.colleges.map((c) => c.matchScore));
    return topB - topA || b.colleges.length - a.colleges.length;
  });

  return groups;
}

/**
 * Generates actionable 1-click suggestions when matching returns 0 colleges.
 */
export function generateZeroResultSuggestions(
  colleges: CollegeRecord[],
  profile: StudentProfile
): ZeroResultSuggestion[] {
  const suggestions: ZeroResultSuggestion[] = [];

  if (profile.noExam || profile.selectedExams.length === 0) {
    const sampleProfile: StudentProfile = {
      ...profile,
      noExam: false,
      selectedExams: [
        { exam: "CMAT", mode: "percentile", percentile: 80, appearing: true },
        { exam: "MAT", mode: "percentile", percentile: 80, appearing: true },
      ],
    };
    const count = matchColleges(colleges, sampleProfile).length;
    if (count > 0) {
      suggestions.push({
        id: "add-expected-exam",
        label: `Try expected 80%ile in CMAT & MAT`,
        description: `Most MBA/PGDM colleges require an entrance exam. Preview ${count} colleges accepting CMAT/MAT.`,
        expectedMatches: count,
        apply: () => sampleProfile,
      });
    }
    return suggestions;
  }

  // Suggestion 1: Lower minimum placement expectation
  if (profile.minPlacementLPA > 6) {
    for (const targetLPA of [
      Math.max(5, Math.round(profile.minPlacementLPA * 0.7)),
      6,
    ]) {
      if (targetLPA >= profile.minPlacementLPA) continue;
      const testProfile = { ...profile, minPlacementLPA: targetLPA };
      const count = matchColleges(colleges, testProfile).length;
      if (count > 0) {
        suggestions.push({
          id: `lower-lpa-${targetLPA}`,
          label: `Lower your minimum package to ₹${targetLPA} LPA`,
          description: `Unlocks ${count} matching ${count === 1 ? "college" : "colleges"} with strong ROI.`,
          expectedMatches: count,
          apply: (p) => ({ ...p, minPlacementLPA: targetLPA }),
        });
        break;
      }
    }
  }

  // Suggestion 2: Expand to Anywhere in India
  if (!profile.anywhereInIndia) {
    const testProfile = { ...profile, anywhereInIndia: true };
    const count = matchColleges(colleges, testProfile).length;
    if (count > 0) {
      suggestions.push({
        id: "anywhere-india",
        label: `Expand search to "Anywhere in India"`,
        description: `Found ${count} matching colleges across Mumbai, Delhi NCR, Bengaluru, Pune & more.`,
        expectedMatches: count,
        apply: (p) => ({ ...p, anywhereInIndia: true }),
      });
    }
  }

  // Suggestion 3: Increase max budget
  if (profile.maxBudgetLakhs < 30) {
    const testProfile = { ...profile, maxBudgetLakhs: 35, minBudgetLakhs: 0 };
    const count = matchColleges(colleges, testProfile).length;
    if (count > 0) {
      suggestions.push({
        id: "expand-budget",
        label: `Remove budget cap (up to ₹35 Lakhs)`,
        description: `Unlocks ${count} colleges including top PGDM/MBA campuses.`,
        expectedMatches: count,
        apply: (p) => ({ ...p, minBudgetLakhs: 0, maxBudgetLakhs: 35 }),
      });
    }
  }

  // Suggestion 4: Include all specialisations
  if (profile.specializations.length > 0 && profile.specializations.length < 15) {
    const testProfile = { ...profile, specializations: [] };
    const count = matchColleges(colleges, testProfile).length;
    if (count > 0) {
      suggestions.push({
        id: "all-specs",
        label: `Include all MBA/PGDM specialisations`,
        description: `See ${count} colleges offering General Management and related tracks.`,
        expectedMatches: count,
        apply: (p) => ({ ...p, specializations: [] }),
      });
    }
  }

  // Suggestion 5: Reset college/program type filters
  if (profile.collegeTypes.length > 0 || profile.programTypes.length > 0) {
    const testProfile = {
      ...profile,
      collegeTypes: [],
      programTypes: [],
    };
    const count = matchColleges(colleges, testProfile).length;
    if (count > 0) {
      suggestions.push({
        id: "reset-type-filters",
        label: `Include all college & program types (MBA + PGDM)`,
        description: `Shows ${count} matching colleges across Government, Private & Deemed campuses.`,
        expectedMatches: count,
        apply: (p) => ({ ...p, collegeTypes: [], programTypes: [] }),
      });
    }
  }

  return suggestions;
}
