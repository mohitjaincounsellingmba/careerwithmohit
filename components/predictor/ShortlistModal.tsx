"use client";

import React from "react";
import { Bookmark, ExternalLink, Trash2, X } from "lucide-react";
import { formatFeesINR } from "@/lib/predictor/matcher";
import { CollegeRecord, MatchedCollegeResult } from "@/lib/predictor/types";

interface ShortlistModalProps {
  open: boolean;
  shortlistedColleges: CollegeRecord[];
  matchedMap: Map<string, MatchedCollegeResult>;
  onRemove: (collegeId: string) => void;
  onShareWhatsApp: () => void;
  onPrintPdf: () => void;
  onClose: () => void;
}

export function ShortlistModal({
  open,
  shortlistedColleges,
  matchedMap,
  onRemove,
  onShareWhatsApp,
  onPrintPdf,
  onClose,
}: ShortlistModalProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="shortlist-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-2xl max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white shadow-2xl border border-slate-200 p-5 sm:p-7 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="h-10 w-10 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center">
              <Bookmark className="w-5 h-5" />
            </div>
            <div>
              <h3
                id="shortlist-modal-title"
                className="text-lg sm:text-xl font-bold text-slate-900"
              >
                Your Saved Shortlist ({shortlistedColleges.length})
              </h3>
              <p className="text-xs sm:text-sm text-slate-600">
                Saved locally in your browser so you can revisit anytime.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close shortlist"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {shortlistedColleges.length === 0 ? (
          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-8 text-center">
            <p className="text-sm font-medium text-slate-700">
              Your shortlist is empty.
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Tap &ldquo;Save&rdquo; on any predicted college card to build your target list.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {shortlistedColleges.map((c) => {
              const matched = matchedMap.get(c.id);
              const name = c.name.replace(/\s*\(Sample Data\)\s*/gi, "").trim();
              return (
                <div
                  key={c.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-slate-200 p-4"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="font-bold text-slate-900">{name}</span>
                      {matched && (
                        <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-800">
                          {matched.category} • {matched.matchScore}/100
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 tabular-nums">
                      {c.city}, {c.state} • Avg ₹{c.avgPlacementLPA} LPA • Fees{" "}
                      {formatFeesINR(c.totalFees)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <a
                      href={c.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[40px] inline-flex items-center gap-1 rounded-xl border border-indigo-200 bg-indigo-50 px-3 text-xs font-semibold text-indigo-800"
                    >
                      Visit <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                    <button
                      type="button"
                      onClick={() => onRemove(c.id)}
                      aria-label={`Remove ${name}`}
                      className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {shortlistedColleges.length > 0 && (
          <div className="flex flex-col sm:flex-row gap-2.5 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onPrintPdf}
              className="min-h-[44px] flex-1 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
            >
              Download Results as PDF
            </button>
            <button
              type="button"
              onClick={onShareWhatsApp}
              className="min-h-[44px] flex-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-4 text-sm font-semibold cursor-pointer"
            >
              Share via WhatsApp
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
