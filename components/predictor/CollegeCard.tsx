"use client";

import React from "react";
import {
  Bookmark,
  ExternalLink,
  Eye,
  GitCompareArrows,
  MapPin,
  Sparkles,
} from "lucide-react";
import { formatFeesINR } from "@/lib/predictor/matcher";
import { MatchCategory, MatchedCollegeResult } from "@/lib/predictor/types";

interface CollegeCardProps {
  result: MatchedCollegeResult;
  isShortlisted: boolean;
  isCompared: boolean;
  compareFull: boolean;
  onToggleShortlist: (collegeId: string) => void;
  onToggleCompare: (collegeId: string) => void;
  onViewDetails: (result: MatchedCollegeResult) => void;
}

const CATEGORY_BADGE_STYLES: Record<MatchCategory, string> = {
  Safe: "bg-emerald-50 text-emerald-800 border-emerald-200",
  Moderate: "bg-amber-50 text-amber-800 border-amber-200",
  Ambitious: "bg-red-50 text-red-800 border-red-200",
};

const AVATAR_PALETTES = [
  "bg-indigo-100 text-indigo-800 border-indigo-200",
  "bg-sky-100 text-sky-800 border-sky-200",
  "bg-emerald-100 text-emerald-800 border-emerald-200",
  "bg-violet-100 text-violet-800 border-violet-200",
  "bg-amber-100 text-amber-800 border-amber-200",
];

function getInitials(name: string): string {
  const clean = name.replace(/\(Sample Data\)/gi, "").trim();
  const words = clean.split(/\s+/).filter((w) => w.length > 1);
  if (words.length === 0) return "MB";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

export function CollegeCard({
  result,
  isShortlisted,
  isCompared,
  compareFull,
  onToggleShortlist,
  onToggleCompare,
  onViewDetails,
}: CollegeCardProps) {
  const { college, category, matchScore, bestExam, collegeCutoff, matchingSpecializations, whyThisCollege, distanceKm } =
    result;

  const displayName = college.name.replace(/\s*\(Sample Data\)\s*/gi, "").trim();
  const paletteIdx =
    college.id.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0) %
    AVATAR_PALETTES.length;

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs hover:shadow-md hover:border-indigo-200 transition-all">
      <div className="space-y-4">
        {/* Top Row: Logo Placeholder + Name + Category & Score */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            {/* College Logo Placeholder */}
            <div
              aria-hidden="true"
              className={`h-12 w-12 shrink-0 rounded-xl border flex items-center justify-center font-bold text-sm tracking-tight ${AVATAR_PALETTES[paletteIdx]}`}
            >
              {getInitials(displayName)}
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 mb-1">
                <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                  {college.type}
                </span>
                <span className="inline-flex items-center rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-800">
                  {college.programs.join(" / ")}
                </span>
                {college.isSampleData && (
                  <span className="inline-flex items-center rounded-md bg-slate-50 border border-slate-200 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">
                    Sample
                  </span>
                )}
              </div>

              <h4 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                {displayName}
              </h4>

              <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-slate-600">
                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>
                  {college.city}, {college.state}
                </span>
                {distanceKm !== null && (
                  <span className="text-xs text-slate-500">
                    • {distanceKm === 0 ? "Same city" : `~${distanceKm} km`}
                  </span>
                )}
              </p>
            </div>
          </div>

          {/* Category + Match Score */}
          <div className="flex flex-col items-end gap-1.5 shrink-0">
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-bold ${CATEGORY_BADGE_STYLES[category]}`}
            >
              {category}
            </span>
            <div className="text-right">
              <span className="text-base font-extrabold text-indigo-700 tabular-nums">
                {matchScore}
              </span>
              <span className="text-xs font-medium text-slate-500">/100</span>
            </div>
          </div>
        </div>

        {/* Placement & Fee Metrics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 rounded-xl bg-slate-50 border border-slate-200/70 p-3">
          <div>
            <span className="block text-[11px] font-medium text-slate-500">
              Avg Package
            </span>
            <span className="text-sm font-bold text-slate-900 tabular-nums">
              ₹{college.avgPlacementLPA} LPA
            </span>
          </div>
          <div>
            <span className="block text-[11px] font-medium text-slate-500">
              Median
            </span>
            <span className="text-sm font-bold text-slate-900 tabular-nums">
              ₹{college.medianPlacementLPA} LPA
            </span>
          </div>
          <div>
            <span className="block text-[11px] font-medium text-slate-500">
              Highest
            </span>
            <span className="text-sm font-bold text-slate-900 tabular-nums">
              ₹{college.highestPlacementLPA} LPA
            </span>
          </div>
          <div>
            <span className="block text-[11px] font-medium text-slate-500">
              Total Fees
            </span>
            <span className="text-sm font-bold text-slate-900 tabular-nums">
              {formatFeesINR(college.totalFees)}
            </span>
          </div>
        </div>

        {/* Accepted Exams & Cutoffs */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="font-semibold text-slate-600 mr-1">Cutoffs:</span>
          {college.acceptedExams.map((exam) => {
            const cutoff = college.examCutoffs[exam];
            const isBest = exam === bestExam;
            return (
              <span
                key={exam}
                className={`inline-flex items-center rounded-lg border px-2 py-0.5 font-semibold tabular-nums ${
                  isBest
                    ? "border-indigo-300 bg-indigo-50 text-indigo-900"
                    : "border-slate-200 bg-white text-slate-700"
                }`}
              >
                {exam}: {cutoff !== undefined ? `${cutoff}%ile+` : "Accepted"}
              </span>
            );
          })}
        </div>

        {/* Matching Specialisations */}
        <div>
          <span className="block text-xs font-semibold text-slate-600 mb-1.5">
            Matching Specialisations:
          </span>
          <div className="flex flex-wrap gap-1.5">
            {matchingSpecializations.slice(0, 4).map((spec) => (
              <span
                key={spec}
                className="inline-flex items-center rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-800"
              >
                {spec}
              </span>
            ))}
            {matchingSpecializations.length > 4 && (
              <span className="inline-flex items-center rounded-lg bg-slate-50 border border-slate-200 px-2 py-1 text-xs font-medium text-slate-600">
                +{matchingSpecializations.length - 4} more
              </span>
            )}
          </div>
        </div>

        {/* Why this college? */}
        <div className="rounded-xl bg-indigo-50/70 border border-indigo-100 px-3.5 py-2.5 text-xs sm:text-sm text-indigo-950 flex items-start gap-2">
          <Sparkles className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <span className="font-semibold">Why this college? </span>
            {whyThisCollege}
            {bestExam && collegeCutoff ? "" : ""}
          </p>
        </div>
      </div>

      {/* Action Buttons (44px min tap target) */}
      <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-2">
        <button
          type="button"
          onClick={() => onToggleShortlist(college.id)}
          aria-pressed={isShortlisted}
          className={`min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-all cursor-pointer ${
            isShortlisted
              ? "border-indigo-600 bg-indigo-600 text-white"
              : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-slate-50"
          }`}
        >
          <Bookmark
            className={`w-3.5 h-3.5 ${isShortlisted ? "fill-current" : ""}`}
          />
          {isShortlisted ? "Saved" : "Save"}
        </button>

        <button
          type="button"
          disabled={!isCompared && compareFull}
          onClick={() => onToggleCompare(college.id)}
          aria-pressed={isCompared}
          className={`min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
            isCompared
              ? "border-indigo-600 bg-indigo-50 text-indigo-800"
              : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-slate-50"
          }`}
        >
          <GitCompareArrows className="w-3.5 h-3.5" />
          {isCompared ? "Added" : "Compare"}
        </button>

        <button
          type="button"
          onClick={() => onViewDetails(result)}
          className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:border-indigo-300 hover:bg-slate-50 transition-all cursor-pointer"
        >
          <Eye className="w-3.5 h-3.5" />
          Details
        </button>

        <a
          href={college.website}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 text-xs font-semibold text-indigo-800 hover:bg-indigo-100 transition-all"
        >
          <span>Website</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </article>
  );
}
