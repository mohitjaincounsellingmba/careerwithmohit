"use client";

import React from "react";
import { ExternalLink, Trash2, X } from "lucide-react";
import { formatFeesINR } from "@/lib/predictor/matcher";
import { MatchedCollegeResult } from "@/lib/predictor/types";

interface CompareDrawerModalProps {
  open: boolean;
  items: MatchedCollegeResult[];
  onRemove: (collegeId: string) => void;
  onClose: () => void;
}

export function CompareDrawerModal({
  open,
  items,
  onRemove,
  onClose,
}: CompareDrawerModalProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="compare-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-5xl max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white shadow-2xl border border-slate-200 p-5 sm:p-7 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3
              id="compare-modal-title"
              className="text-xl font-bold text-slate-900"
            >
              Compare Colleges ({items.length}/3)
            </h3>
            <p className="text-xs sm:text-sm text-slate-600">
              Side-by-side comparison of fees, placements, cutoffs, and ROI.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close comparison"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {items.length === 0 ? (
          <p className="py-10 text-center text-sm text-slate-600">
            Select up to 3 colleges using the &ldquo;Compare&rdquo; button on any result card.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="py-3 pr-4 font-semibold text-slate-500 w-36">
                    Parameter
                  </th>
                  {items.map((item) => (
                    <th key={item.college.id} className="py-3 px-3 align-top">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="block font-bold text-slate-900">
                            {item.college.name
                              .replace(/\s*\(Sample Data\)\s*/gi, "")
                              .trim()}
                          </span>
                          <span className="text-xs font-normal text-slate-500">
                            {item.college.city}, {item.college.state}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemove(item.college.id)}
                          aria-label={`Remove ${item.college.name} from comparison`}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="py-3 pr-4 font-semibold text-slate-600">
                    Match & Score
                  </td>
                  {items.map((i) => (
                    <td key={i.college.id} className="py-3 px-3 font-semibold">
                      {i.category} ({i.matchScore}/100)
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-semibold text-slate-600">
                    Type & Program
                  </td>
                  {items.map((i) => (
                    <td key={i.college.id} className="py-3 px-3">
                      {i.college.type} • {i.college.programs.join("/")}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-semibold text-slate-600">
                    Avg Placement
                  </td>
                  {items.map((i) => (
                    <td
                      key={i.college.id}
                      className="py-3 px-3 font-bold text-slate-900 tabular-nums"
                    >
                      ₹{i.college.avgPlacementLPA} LPA
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-semibold text-slate-600">
                    Median Placement
                  </td>
                  {items.map((i) => (
                    <td key={i.college.id} className="py-3 px-3 tabular-nums">
                      ₹{i.college.medianPlacementLPA} LPA
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-semibold text-slate-600">
                    Highest Package
                  </td>
                  {items.map((i) => (
                    <td key={i.college.id} className="py-3 px-3 tabular-nums">
                      ₹{i.college.highestPlacementLPA} LPA
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-semibold text-slate-600">
                    Total Fees
                  </td>
                  {items.map((i) => (
                    <td
                      key={i.college.id}
                      className="py-3 px-3 font-semibold tabular-nums"
                    >
                      {formatFeesINR(i.college.totalFees)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-semibold text-slate-600">
                    Best Exam Cutoff
                  </td>
                  {items.map((i) => (
                    <td key={i.college.id} className="py-3 px-3 tabular-nums">
                      {i.bestExam} {i.collegeCutoff}%ile
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-semibold text-slate-600">
                    Eligibility (10/12/Grad)
                  </td>
                  {items.map((i) => (
                    <td key={i.college.id} className="py-3 px-3 tabular-nums">
                      {i.college.minTenth}% / {i.college.minTwelfth}% /{" "}
                      {i.college.minGraduation}%
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-semibold text-slate-600">
                    Matching Tracks
                  </td>
                  {items.map((i) => (
                    <td key={i.college.id} className="py-3 px-3 text-xs">
                      {i.matchingSpecializations.join(", ")}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-semibold text-slate-600">
                    Official Website
                  </td>
                  {items.map((i) => (
                    <td key={i.college.id} className="py-3 px-3">
                      <a
                        href={i.college.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-indigo-700 font-semibold hover:underline"
                      >
                        Visit Site <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
