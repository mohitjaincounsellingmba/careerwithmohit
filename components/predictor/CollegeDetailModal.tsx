"use client";

import React from "react";
import {
  Bookmark,
  CheckCircle2,
  ExternalLink,
  MapPin,
  X,
} from "lucide-react";
import { formatFeesINR } from "@/lib/predictor/matcher";
import { MatchedCollegeResult } from "@/lib/predictor/types";

interface CollegeDetailModalProps {
  result: MatchedCollegeResult | null;
  isShortlisted: boolean;
  onToggleShortlist: (id: string) => void;
  onClose: () => void;
}

export function CollegeDetailModal({
  result,
  isShortlisted,
  onToggleShortlist,
  onClose,
}: CollegeDetailModalProps) {
  if (!result) return null;

  const { college, category, matchScore, bestExam, studentPercentile, collegeCutoff, whyThisCollege } =
    result;
  const displayName = college.name.replace(/\s*\(Sample Data\)\s*/gi, "").trim();
  const roi =
    college.totalFees > 0
      ? ((college.avgPlacementLPA * 100000) / college.totalFees).toFixed(2)
      : "N/A";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="college-detail-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-2xl max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white shadow-2xl border border-slate-200 p-5 sm:p-7 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className="rounded-full bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 text-xs font-bold text-indigo-800">
                {category} • Score {matchScore}/100
              </span>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                {college.type} • {college.programs.join(" / ")}
              </span>
            </div>
            <h3
              id="college-detail-title"
              className="text-xl sm:text-2xl font-bold text-slate-900"
            >
              {displayName}
            </h3>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-600">
              <MapPin className="w-4 h-4 text-slate-400" />
              {college.city}, {college.state}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Why match */}
        <div className="rounded-2xl bg-indigo-50 border border-indigo-100 p-4 text-sm text-indigo-950">
          <p className="font-semibold mb-1">Personalised Match Breakdown</p>
          <p>{whyThisCollege}</p>
          <p className="mt-2 text-xs text-indigo-800 font-medium tabular-nums">
            Best Exam: {bestExam} (Your {studentPercentile}%ile vs Cutoff{" "}
            {collegeCutoff}%ile)
          </p>
        </div>

        {/* Key Numbers */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div className="rounded-2xl border border-slate-200 p-3.5">
            <span className="block text-xs text-slate-500">Average CTC</span>
            <span className="text-lg font-bold text-slate-900 tabular-nums">
              ₹{college.avgPlacementLPA} LPA
            </span>
          </div>
          <div className="rounded-2xl border border-slate-200 p-3.5">
            <span className="block text-xs text-slate-500">Median CTC</span>
            <span className="text-lg font-bold text-slate-900 tabular-nums">
              ₹{college.medianPlacementLPA} LPA
            </span>
          </div>
          <div className="rounded-2xl border border-slate-200 p-3.5">
            <span className="block text-xs text-slate-500">Highest CTC</span>
            <span className="text-lg font-bold text-slate-900 tabular-nums">
              ₹{college.highestPlacementLPA} LPA
            </span>
          </div>
          <div className="rounded-2xl border border-slate-200 p-3.5">
            <span className="block text-xs text-slate-500">Total Program Fees</span>
            <span className="text-lg font-bold text-slate-900 tabular-nums">
              {formatFeesINR(college.totalFees)}
            </span>
          </div>
          <div className="rounded-2xl border border-slate-200 p-3.5">
            <span className="block text-xs text-slate-500">1-Year Payback ROI</span>
            <span className="text-lg font-bold text-emerald-700 tabular-nums">
              {roi}x
            </span>
          </div>
          <div className="rounded-2xl border border-slate-200 p-3.5">
            <span className="block text-xs text-slate-500">Work-Ex Required</span>
            <span className="text-lg font-bold text-slate-900 tabular-nums">
              {college.workExRequired === 0
                ? "Freshers Eligible"
                : `${college.workExRequired}+ Years`}
            </span>
          </div>
        </div>

        {/* Eligibility & Cutoffs */}
        <div className="rounded-2xl border border-slate-200 p-4 space-y-3">
          <h4 className="text-sm font-bold text-slate-900">
            Eligibility & Exam Cutoffs
          </h4>
          <div className="flex flex-wrap gap-2 text-xs font-semibold text-slate-700">
            <span className="rounded-lg bg-slate-100 px-2.5 py-1">
              Min 10th: {college.minTenth}%
            </span>
            <span className="rounded-lg bg-slate-100 px-2.5 py-1">
              Min 12th: {college.minTwelfth}%
            </span>
            <span className="rounded-lg bg-slate-100 px-2.5 py-1">
              Min Graduation: {college.minGraduation}%
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {college.acceptedExams.map((exam) => (
              <span
                key={exam}
                className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-900 tabular-nums"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600" />
                {exam}: {college.examCutoffs[exam] ?? "N/A"}%ile
              </span>
            ))}
          </div>
        </div>

        {/* All Specialisations */}
        <div>
          <h4 className="text-sm font-bold text-slate-900 mb-2">
            All Specialisations Offered ({college.specializations.length})
          </h4>
          <div className="flex flex-wrap gap-2">
            {college.specializations.map((spec) => (
              <span
                key={spec}
                className="rounded-lg bg-slate-100 px-3 py-1 text-xs font-medium text-slate-800"
              >
                {spec}
              </span>
            ))}
          </div>
        </div>

        {/* Footer actions */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={() => onToggleShortlist(college.id)}
            className={`min-h-[48px] flex-1 inline-flex items-center justify-center gap-2 rounded-xl border px-4 text-sm font-semibold cursor-pointer ${
              isShortlisted
                ? "border-indigo-600 bg-indigo-600 text-white"
                : "border-slate-300 bg-white text-slate-800 hover:bg-slate-50"
            }`}
          >
            <Bookmark
              className={`w-4 h-4 ${isShortlisted ? "fill-current" : ""}`}
            />
            {isShortlisted ? "Saved in Shortlist" : "Save to Shortlist"}
          </button>
          <a
            href={college.website}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[48px] flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-4 text-sm font-semibold"
          >
            <span>Visit Official Website</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>
    </div>
  );
}
