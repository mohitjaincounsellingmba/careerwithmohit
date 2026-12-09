"use client";

import React from "react";
import { TrendingUp } from "lucide-react";
import { CollegeRecord, StudentProfile } from "@/lib/predictor/types";
import { SliderNumberField } from "./FormControls";

interface Step5PlacementProps {
  profile: StudentProfile;
  colleges: CollegeRecord[];
  onChange: (updater: (prev: StudentProfile) => StudentProfile) => void;
  errors: Record<string, string>;
}

const QUICK_LPA_PRESETS = [6, 10, 14, 18, 25];

export function Step5Placement({
  profile,
  colleges,
  onChange,
  errors,
}: Step5PlacementProps) {
  const collegesMeetingLPA = Number.isNaN(profile.minPlacementLPA)
    ? colleges.length
    : colleges.filter((c) => c.avgPlacementLPA >= profile.minPlacementLPA)
        .length;

  return (
    <div className="space-y-5">
      <SliderNumberField
        id="min-placement-lpa"
        label="Desired Minimum Average Package (LPA)"
        helper="Colleges with an average CTC below this figure will be filtered out."
        value={profile.minPlacementLPA}
        min={3}
        max={40}
        step={0.5}
        unit="LPA"
        placeholder="e.g. 10"
        error={errors.minPlacementLPA}
        onChange={(val) =>
          onChange((prev) => ({ ...prev, minPlacementLPA: val }))
        }
      />

      {/* Quick Presets */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-3">
        <span className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
          Quick Select Target CTC
        </span>
        <div className="flex flex-wrap gap-2.5">
          {QUICK_LPA_PRESETS.map((lpa) => {
            const active = profile.minPlacementLPA === lpa;
            return (
              <button
                key={lpa}
                type="button"
                onClick={() =>
                  onChange((prev) => ({ ...prev, minPlacementLPA: lpa }))
                }
                className={`min-h-[44px] rounded-xl border px-4 py-2 text-sm font-semibold tabular-nums transition-all cursor-pointer ${
                  active
                    ? "border-indigo-600 bg-indigo-600 text-white shadow-2xs"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-300"
                }`}
              >
                ₹{lpa}+ LPA
              </button>
            );
          })}
        </div>

        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3 text-sm">
          <span className="flex items-center gap-2 text-slate-700 font-medium">
            <TrendingUp className="w-4 h-4 text-indigo-600 shrink-0" />
            Sample B-Schools meeting ₹
            {Number.isNaN(profile.minPlacementLPA) ? "--" : profile.minPlacementLPA}{" "}
            LPA+
          </span>
          <span className="rounded-full bg-indigo-50 border border-indigo-200 px-3 py-1 text-xs font-bold text-indigo-800 tabular-nums">
            {collegesMeetingLPA} of {colleges.length}
          </span>
        </div>
      </div>
    </div>
  );
}
