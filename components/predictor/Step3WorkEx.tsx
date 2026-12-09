"use client";

import React from "react";
import { Briefcase, Building2 } from "lucide-react";
import {
  StudentProfile,
  WORK_EX_OPTIONS,
  WORK_INDUSTRIES,
  WorkExBucket,
} from "@/lib/predictor/types";
import { SelectableChip } from "./FormControls";

interface Step3WorkExProps {
  profile: StudentProfile;
  onChange: (updater: (prev: StudentProfile) => StudentProfile) => void;
}

export function Step3WorkEx({ profile, onChange }: Step3WorkExProps) {
  const currentIndex = Math.max(
    0,
    WORK_EX_OPTIONS.findIndex((o) => o.value === profile.workEx)
  );

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-5">
        <div className="flex items-center gap-2">
          <Briefcase className="w-4 h-4 text-indigo-600" />
          <h3 className="text-sm sm:text-base font-semibold text-slate-900">
            Select Total Full-Time Work Experience
          </h3>
        </div>

        {/* Chips */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {WORK_EX_OPTIONS.map((opt) => (
            <SelectableChip
              key={opt.value}
              label={opt.label}
              selected={profile.workEx === opt.value}
              onClick={() =>
                onChange((prev) => ({
                  ...prev,
                  workEx: opt.value,
                  industry: opt.value === "Fresher" ? "" : prev.industry,
                }))
              }
            />
          ))}
        </div>

        {/* Synced Slider */}
        <div className="pt-2 border-t border-slate-100">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-600 mb-2">
            <span>Quick Slide</span>
            <span className="text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-lg">
              {WORK_EX_OPTIONS[currentIndex]?.label}
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={WORK_EX_OPTIONS.length - 1}
            step={1}
            value={currentIndex}
            aria-label="Work experience slider"
            onChange={(e) => {
              const idx = Number(e.target.value);
              const val = WORK_EX_OPTIONS[idx]?.value as WorkExBucket;
              onChange((prev) => ({
                ...prev,
                workEx: val,
                industry: val === "Fresher" ? "" : prev.industry,
              }));
            }}
            className="w-full h-2.5 rounded-full accent-indigo-600 cursor-pointer"
          />
          <div className="flex justify-between text-[11px] font-medium text-slate-500 mt-1.5">
            {WORK_EX_OPTIONS.map((o) => (
              <span key={o.value}>{o.value}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Optional Industry / Sector Dropdown */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs">
        <label
          htmlFor="work-industry"
          className="flex items-center gap-2 text-sm sm:text-base font-semibold text-slate-900 mb-1"
        >
          <Building2 className="w-4 h-4 text-indigo-600" />
          Industry / Sector{" "}
          <span className="text-xs font-normal text-slate-500">(Optional)</span>
        </label>
        <p className="text-xs sm:text-sm text-slate-600 mb-3">
          {profile.workEx === "Fresher"
            ? "Optional for freshers — internships or target industry if any."
            : "Helps highlight domain-aligned MBA programs (e.g. Consulting, Product, Analytics)."}
        </p>
        <select
          id="work-industry"
          value={profile.industry || ""}
          onChange={(e) =>
            onChange((prev) => ({ ...prev, industry: e.target.value }))
          }
          className="w-full min-h-[48px] rounded-xl border border-slate-300 bg-slate-50 px-3.5 text-sm sm:text-base font-medium text-slate-900 focus:border-indigo-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
        >
          <option value="">Select industry / sector (optional)</option>
          {WORK_INDUSTRIES.map((ind) => (
            <option key={ind} value={ind}>
              {ind}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
