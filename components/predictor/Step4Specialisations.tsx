"use client";

import React, { useMemo, useState } from "react";
import { Search, Sparkles, X } from "lucide-react";
import { SPECIALISATIONS, StudentProfile } from "@/lib/predictor/types";
import { InlineAlert, SelectableChip } from "./FormControls";

interface Step4SpecialisationsProps {
  profile: StudentProfile;
  onChange: (updater: (prev: StudentProfile) => StudentProfile) => void;
  errors: Record<string, string>;
}

export function Step4Specialisations({
  profile,
  onChange,
  errors,
}: Step4SpecialisationsProps) {
  const [query, setQuery] = useState("");

  const filteredSpecs = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [...SPECIALISATIONS];
    return SPECIALISATIONS.filter((s) => s.toLowerCase().includes(q));
  }, [query]);

  const allSelected = profile.specializations.length === SPECIALISATIONS.length;

  const toggleSpec = (spec: string) => {
    onChange((prev) => {
      const exists = prev.specializations.includes(spec);
      return {
        ...prev,
        specializations: exists
          ? prev.specializations.filter((s) => s !== spec)
          : [...prev.specializations, spec],
      };
    });
  };

  return (
    <div className="space-y-4">
      {/* Search + Select All bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search specialisations (e.g. Finance, Analytics, Product)..."
              aria-label="Search MBA specialisations"
              className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-slate-50 pl-10 pr-9 text-sm text-slate-900 placeholder-slate-500 focus:border-indigo-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                onChange((prev) => ({
                  ...prev,
                  specializations: allSelected ? [] : [...SPECIALISATIONS],
                }))
              }
              className="min-h-[44px] rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2 text-xs sm:text-sm font-semibold text-indigo-800 hover:bg-indigo-100 transition-colors cursor-pointer"
            >
              {allSelected ? "Clear All" : "Select All (25)"}
            </button>
            {profile.specializations.length > 0 && !allSelected && (
              <button
                type="button"
                onClick={() =>
                  onChange((prev) => ({ ...prev, specializations: [] }))
                }
                className="min-h-[44px] rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between text-xs font-medium text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
            {profile.specializations.length} of {SPECIALISATIONS.length} selected
          </span>
          {query && (
            <span>
              Showing {filteredSpecs.length} matching{" "}
              {filteredSpecs.length === 1 ? "option" : "options"}
            </span>
          )}
        </div>

        {/* Chips grid */}
        {filteredSpecs.length === 0 ? (
          <p className="text-sm text-slate-600 py-6 text-center">
            No specialisations match &ldquo;{query}&rdquo;. Try another keyword.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2.5">
            {filteredSpecs.map((spec) => (
              <SelectableChip
                key={spec}
                label={spec}
                selected={profile.specializations.includes(spec)}
                onClick={() => toggleSpec(spec)}
              />
            ))}
          </div>
        )}
      </div>

      {errors.specializations && (
        <InlineAlert type="error" message={errors.specializations} />
      )}
    </div>
  );
}
