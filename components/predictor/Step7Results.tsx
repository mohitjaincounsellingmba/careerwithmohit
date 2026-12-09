"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowUpDown,
  ChevronDown,
  ChevronUp,
  Download,
  Filter,
  GitCompareArrows,
  Info,
  MapPin,
  Search,
  Share2,
  Sparkles,
  X,
} from "lucide-react";
import {
  formatFeesINR,
  generateZeroResultSuggestions,
  groupMatchesByCity,
  matchColleges,
} from "@/lib/predictor/matcher";
import {
  CITY_COORDINATES,
  CollegeRecord,
  CollegeType,
  MatchCategory,
  MatchedCollegeResult,
  ProgramType,
  SortOption,
  StudentProfile,
} from "@/lib/predictor/types";
import { CollegeCard } from "./CollegeCard";
import { LeadCaptureCard } from "./LeadCaptureCard";
import { StudentContactInfo } from "@/lib/predictor/leadHelper";

interface Step7ResultsProps {
  profile: StudentProfile;
  colleges: CollegeRecord[];
  shortlistIds: string[];
  compareIds: string[];
  studentContact?: StudentContactInfo | null;
  disclaimerText: string;
  onUpdateProfile: (updater: (prev: StudentProfile) => StudentProfile) => void;
  onToggleShortlist: (id: string) => void;
  onToggleCompare: (id: string) => void;
  onOpenCompare: () => void;
  onOpenDetail: (res: MatchedCollegeResult) => void;
  onShareWhatsApp: (matches: MatchedCollegeResult[]) => void;
  onPrintPdf: () => void;
  onEditStep: (stepIndex: number) => void;
}

export function Step7Results({
  profile,
  colleges,
  shortlistIds,
  compareIds,
  studentContact,
  disclaimerText,
  onUpdateProfile,
  onToggleShortlist,
  onToggleCompare,
  onOpenCompare,
  onOpenDetail,
  onShareWhatsApp,
  onPrintPdf,
  onEditStep,
}: Step7ResultsProps) {
  const [sortBy, setSortBy] = useState<SortOption>("best_match");
  const [categoryFilter, setCategoryFilter] = useState<"All" | MatchCategory>(
    "All"
  );
  const [liveTypeFilter, setLiveTypeFilter] = useState<"All" | CollegeType>(
    "All"
  );
  const [liveProgramFilter, setLiveProgramFilter] = useState<
    "All" | ProgramType
  >("All");
  const [liveSearch, setLiveSearch] = useState("");
  const [collapsedCities, setCollapsedCities] = useState<Record<string, boolean>>(
    {}
  );

  // Base matches from student profile
  const allMatches = useMemo(
    () => matchColleges(colleges, profile, sortBy),
    [colleges, profile, sortBy]
  );

  // Apply live results-page filters
  const filteredMatches = useMemo(() => {
    const q = liveSearch.trim().toLowerCase();
    return allMatches.filter((m) => {
      if (categoryFilter !== "All" && m.category !== categoryFilter) {
        return false;
      }
      if (liveTypeFilter !== "All" && m.college.type !== liveTypeFilter) {
        return false;
      }
      if (
        liveProgramFilter !== "All" &&
        !m.college.programs.includes(liveProgramFilter)
      ) {
        return false;
      }
      if (q) {
        const hay = `${m.college.name} ${m.college.city} ${m.college.state} ${m.matchingSpecializations.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    allMatches,
    categoryFilter,
    liveTypeFilter,
    liveProgramFilter,
    liveSearch,
  ]);

  const cityGroups = useMemo(
    () => groupMatchesByCity(filteredMatches, sortBy),
    [filteredMatches, sortBy]
  );

  const suggestions = useMemo(() => {
    if (allMatches.length > 0) return [];
    return generateZeroResultSuggestions(colleges, profile);
  }, [allMatches.length, colleges, profile]);

  const counts = useMemo(() => {
    let safe = 0;
    let moderate = 0;
    let ambitious = 0;
    for (const m of allMatches) {
      if (m.category === "Safe") safe++;
      else if (m.category === "Moderate") moderate++;
      else ambitious++;
    }
    return { safe, moderate, ambitious };
  }, [allMatches]);

  const toggleCity = (key: string) => {
    setCollapsedCities((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const setAllCitiesCollapsed = (collapsed: boolean) => {
    const next: Record<string, boolean> = {};
    for (const g of cityGroups) {
      next[`${g.city}__${g.state}`] = collapsed;
    }
    setCollapsedCities(next);
  };

  const referenceCities = Object.keys(CITY_COORDINATES).sort();

  return (
    <div className="space-y-6">
      {/* Print-Only Header Summary */}
      <div className="hidden print:block border-b border-slate-300 pb-4 mb-4">
        <h2 className="text-2xl font-bold text-slate-900">
          MBA/PGDM College Predictor Report
        </h2>
        <p className="text-sm text-slate-700 mt-1">
          Academics: {profile.tenthPct}% (10th) / {profile.twelfthPct}% (12th) /{" "}
          {profile.graduationPct}% (Grad) • Min Package: ₹
          {profile.minPlacementLPA} LPA • Exams:{" "}
          {profile.noExam
            ? "None"
            : profile.selectedExams
                .map((e) => `${e.exam} ${e.percentile}%ile`)
                .join(", ")}
        </p>
      </div>

      {/* Summary Banner */}
      <div className="rounded-2xl border border-indigo-200 bg-white p-4 sm:p-5 shadow-xs space-y-4 print:hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">
              {allMatches.length}{" "}
              {allMatches.length === 1 ? "College" : "Colleges"} Matched Across{" "}
              {groupMatchesByCity(allMatches, sortBy).length}{" "}
              {groupMatchesByCity(allMatches, sortBy).length === 1
                ? "City"
                : "Cities"}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              Based on your marks ({profile.tenthPct}/{profile.twelfthPct}/
              {profile.graduationPct}%), min ₹{profile.minPlacementLPA} LPA, and{" "}
              {profile.noExam
                ? "no exam selected"
                : profile.selectedExams
                    .map((e) => `${e.exam} ${e.percentile}%ile`)
                    .join(", ")}
              .
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onPrintPdf}
              disabled={filteredMatches.length === 0}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 text-xs sm:text-sm font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer disabled:opacity-50"
            >
              <Download className="w-4 h-4 text-indigo-600" />
              Download PDF
            </button>
            <button
              type="button"
              onClick={() => onShareWhatsApp(filteredMatches)}
              disabled={filteredMatches.length === 0}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 text-xs sm:text-sm font-semibold cursor-pointer disabled:opacity-50"
            >
              <Share2 className="w-4 h-4" />
              Share on WhatsApp
            </button>
          </div>
        </div>

        {/* Category Breakdown Pills */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCategoryFilter("All")}
            className={`min-h-[40px] rounded-xl border px-3.5 py-1.5 text-xs sm:text-sm font-semibold cursor-pointer transition-colors ${
              categoryFilter === "All"
                ? "border-indigo-600 bg-indigo-600 text-white"
                : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
            }`}
          >
            All ({allMatches.length})
          </button>
          <button
            type="button"
            onClick={() => setCategoryFilter("Safe")}
            className={`min-h-[40px] rounded-xl border px-3.5 py-1.5 text-xs sm:text-sm font-semibold cursor-pointer transition-colors ${
              categoryFilter === "Safe"
                ? "border-emerald-600 bg-emerald-600 text-white"
                : "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
            }`}
          >
            Safe ({counts.safe})
          </button>
          <button
            type="button"
            onClick={() => setCategoryFilter("Moderate")}
            className={`min-h-[40px] rounded-xl border px-3.5 py-1.5 text-xs sm:text-sm font-semibold cursor-pointer transition-colors ${
              categoryFilter === "Moderate"
                ? "border-amber-600 bg-amber-600 text-white"
                : "border-amber-200 bg-amber-50 text-amber-900 hover:bg-amber-100"
            }`}
          >
            Moderate ({counts.moderate})
          </button>
          <button
            type="button"
            onClick={() => setCategoryFilter("Ambitious")}
            className={`min-h-[40px] rounded-xl border px-3.5 py-1.5 text-xs sm:text-sm font-semibold cursor-pointer transition-colors ${
              categoryFilter === "Ambitious"
                ? "border-red-600 bg-red-600 text-white"
                : "border-red-200 bg-red-50 text-red-800 hover:bg-red-100"
            }`}
          >
            Ambitious ({counts.ambitious})
          </button>
        </div>
      </div>

      {/* Live Filters & Sort Bar */}
      {allMatches.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-3 print:hidden">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {/* Search */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={liveSearch}
                onChange={(e) => setLiveSearch(e.target.value)}
                placeholder="Filter college or city..."
                aria-label="Filter results by college or city"
                className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-slate-50 pl-9 pr-8 text-sm text-slate-900 focus:border-indigo-600 focus:bg-white focus:outline-none"
              />
              {liveSearch && (
                <button
                  type="button"
                  onClick={() => setLiveSearch("")}
                  aria-label="Clear filter search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Sort */}
            <div className="relative flex items-center">
              <ArrowUpDown className="w-4 h-4 text-slate-500 absolute left-3 pointer-events-none" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="Sort results"
                className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-slate-50 pl-9 pr-3 text-sm font-medium text-slate-900 focus:border-indigo-600 focus:bg-white focus:outline-none"
              >
                <option value="best_match">Sort: Best Match</option>
                <option value="highest_placement">Sort: Highest Placement</option>
                <option value="lowest_fees">Sort: Lowest Fees</option>
                <option value="nearest_city">Sort: Nearest City</option>
              </select>
            </div>

            {/* College Type Filter */}
            <div className="relative flex items-center">
              <Filter className="w-4 h-4 text-slate-500 absolute left-3 pointer-events-none" />
              <select
                value={liveTypeFilter}
                onChange={(e) =>
                  setLiveTypeFilter(e.target.value as "All" | CollegeType)
                }
                aria-label="Filter by college type"
                className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-slate-50 pl-9 pr-3 text-sm font-medium text-slate-900 focus:border-indigo-600 focus:bg-white focus:outline-none"
              >
                <option value="All">All Types (Govt / Pvt / Deemed)</option>
                <option value="Government">Government Only</option>
                <option value="Private">Private Only</option>
                <option value="Deemed">Deemed Only</option>
              </select>
            </div>

            {/* Program Filter */}
            <select
              value={liveProgramFilter}
              onChange={(e) =>
                setLiveProgramFilter(e.target.value as "All" | ProgramType)
              }
              aria-label="Filter by program type"
              className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm font-medium text-slate-900 focus:border-indigo-600 focus:bg-white focus:outline-none"
            >
              <option value="All">All Programs (MBA &amp; PGDM)</option>
              <option value="MBA">MBA Only</option>
              <option value="PGDM">PGDM Only</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs">
            <div className="flex flex-wrap items-center gap-3">
              {sortBy === "nearest_city" && (
                <label className="inline-flex items-center gap-2 text-slate-700 font-medium">
                  <span>From city:</span>
                  <select
                    value={profile.referenceCity}
                    onChange={(e) =>
                      onUpdateProfile((p) => ({
                        ...p,
                        referenceCity: e.target.value,
                      }))
                    }
                    className="rounded-lg border border-slate-300 bg-slate-50 px-2 py-1 text-xs font-semibold text-slate-900"
                  >
                    {referenceCities.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </label>
              )}

              <label className="inline-flex items-center gap-2 text-slate-700 font-medium">
                <span>Max Fees: {formatFeesINR(profile.maxBudgetLakhs * 100000)}</span>
                <input
                  type="range"
                  min={2}
                  max={35}
                  step={1}
                  value={profile.maxBudgetLakhs}
                  onChange={(e) =>
                    onUpdateProfile((p) => ({
                      ...p,
                      maxBudgetLakhs: Number(e.target.value),
                    }))
                  }
                  aria-label="Live max fees filter"
                  className="w-28 accent-indigo-600 cursor-pointer"
                />
              </label>
            </div>

            {cityGroups.length > 1 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAllCitiesCollapsed(false)}
                  className="font-semibold text-indigo-700 hover:underline cursor-pointer"
                >
                  Expand All
                </button>
                <span className="text-slate-300">|</span>
                <button
                  type="button"
                  onClick={() => setAllCitiesCollapsed(true)}
                  className="font-semibold text-slate-600 hover:underline cursor-pointer"
                >
                  Collapse All
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Zero Results State + Friendly Suggestions */}
      {allMatches.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 text-center space-y-5 shadow-xs">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Sparkles className="w-6 h-6" />
          </div>
          <div className="max-w-lg mx-auto">
            <h3 className="text-lg sm:text-xl font-bold text-slate-900">
              No exact college matches for your current filters
            </h3>
            <p className="text-sm text-slate-600 mt-1">
              {profile.noExam
                ? "You selected 'Not taking any exam'. Most B-schools shortlist based on entrance percentiles—try entering an expected score."
                : "Try relaxing one of your constraints below to uncover strong MBA/PGDM options:"}
            </p>
          </div>

          {suggestions.length > 0 && (
            <div className="max-w-2xl mx-auto grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
              {suggestions.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => onUpdateProfile(s.apply)}
                  className="min-h-[64px] rounded-2xl border border-indigo-200 bg-indigo-50/60 hover:bg-indigo-100/80 p-4 transition-all text-left cursor-pointer"
                >
                  <span className="block text-sm font-bold text-indigo-900">
                    {s.label}
                  </span>
                  <span className="block text-xs text-indigo-700 mt-0.5">
                    {s.description}
                  </span>
                </button>
              ))}
            </div>
          )}

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onEditStep(1)}
              className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
            >
              Adjust Exam Scores
            </button>
            <button
              type="button"
              onClick={() => onEditStep(4)}
              className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
            >
              Adjust Package Expectation
            </button>
          </div>
        </div>
      ) : filteredMatches.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center space-y-3">
          <p className="text-base font-bold text-slate-900">
            No colleges match the active results filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategoryFilter("All");
              setLiveTypeFilter("All");
              setLiveProgramFilter("All");
              setLiveSearch("");
            }}
            className="min-h-[44px] rounded-xl bg-indigo-600 text-white px-4 text-sm font-semibold cursor-pointer"
          >
            Reset Results Filters
          </button>
        </div>
      ) : (
        /* City-Wise Collapsible Sections */
        <div className="space-y-4">
          {cityGroups.map((group) => {
            const key = `${group.city}__${group.state}`;
            const isCollapsed = Boolean(collapsedCities[key]);

            return (
              <section
                key={key}
                className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden break-inside-avoid-page"
              >
                <button
                  type="button"
                  onClick={() => toggleCity(key)}
                  aria-expanded={!isCollapsed}
                  className="w-full min-h-[56px] flex flex-wrap items-center justify-between gap-3 px-4 sm:px-5 py-3.5 bg-slate-50/90 hover:bg-slate-100/80 transition-colors text-left cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="h-9 w-9 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-base sm:text-lg font-bold text-slate-900 flex flex-wrap items-center gap-2">
                        <span>
                          {group.city}, {group.state}
                        </span>
                        <span className="rounded-full bg-white border border-slate-200 px-2.5 py-0.5 text-xs font-bold text-slate-700">
                          {group.colleges.length}{" "}
                          {group.colleges.length === 1 ? "college" : "colleges"}
                        </span>
                      </h3>
                      {group.distanceKm !== null && (
                        <span className="text-xs text-slate-500">
                          {group.distanceKm === 0
                            ? `Your selected city (${profile.referenceCity})`
                            : `~${group.distanceKm} km from ${profile.referenceCity}`}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {group.safeCount > 0 && (
                      <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
                        {group.safeCount} Safe
                      </span>
                    )}
                    {group.moderateCount > 0 && (
                      <span className="rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[11px] font-bold text-amber-900">
                        {group.moderateCount} Moderate
                      </span>
                    )}
                    {group.ambitiousCount > 0 && (
                      <span className="rounded-full bg-red-50 border border-red-200 px-2 py-0.5 text-[11px] font-bold text-red-800">
                        {group.ambitiousCount} Ambitious
                      </span>
                    )}
                    <span className="ml-1 text-slate-500 print:hidden">
                      {isCollapsed ? (
                        <ChevronDown className="w-5 h-5" />
                      ) : (
                        <ChevronUp className="w-5 h-5" />
                      )}
                    </span>
                  </div>
                </button>

                {!isCollapsed && (
                  <div className="p-4 sm:p-5 grid grid-cols-1 md:grid-cols-2 gap-4 bg-white">
                    {group.colleges.map((res) => (
                      <CollegeCard
                        key={res.college.id}
                        result={res}
                        isShortlisted={shortlistIds.includes(res.college.id)}
                        isCompared={compareIds.includes(res.college.id)}
                        compareFull={compareIds.length >= 3}
                        onToggleShortlist={onToggleShortlist}
                        onToggleCompare={onToggleCompare}
                        onViewDetails={onOpenDetail}
                      />
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}

      {/* Optional Lead Capture Form */}
      <LeadCaptureCard
        profile={profile}
        topMatches={filteredMatches}
        existingContact={studentContact}
      />

      {/* Sticky Compare Floating Tray */}
      {compareIds.length > 0 && (
        <div className="fixed bottom-20 md:bottom-6 right-4 left-4 md:left-auto z-40 print:hidden">
          <div className="mx-auto md:mx-0 max-w-md rounded-2xl border border-indigo-200 bg-slate-900 text-white px-4 py-3 shadow-xl flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-sm font-semibold">
              <GitCompareArrows className="w-5 h-5 text-indigo-400 shrink-0" />
              <span>{compareIds.length}/3 selected to compare</span>
            </div>
            <button
              type="button"
              onClick={onOpenCompare}
              className="min-h-[40px] rounded-xl bg-indigo-500 hover:bg-indigo-400 px-4 text-xs sm:text-sm font-bold text-white cursor-pointer"
            >
              Compare Now
            </button>
          </div>
        </div>
      )}

      {/* Official Disclaimer */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs sm:text-sm text-slate-600 flex items-start gap-2.5">
        <Info className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
        <p>{disclaimerText}</p>
      </div>
    </div>
  );
}
