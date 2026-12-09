"use client";

import React from "react";
import { CheckCircle2, GraduationCap, Calculator } from "lucide-react";
import {
  GRADUATION_STREAMS,
  GraduationStream,
  StudentProfile,
} from "@/lib/predictor/types";
import { SelectableChip, SliderNumberField } from "./FormControls";

interface Step1AcademicsProps {
  profile: StudentProfile;
  onChange: (updater: (prev: StudentProfile) => StudentProfile) => void;
  errors: Record<string, string>;
}

export function Step1Academics({
  profile,
  onChange,
  errors,
}: Step1AcademicsProps) {
  const computePctFromCgpa = (
    cgpa: number,
    scale: StudentProfile["cgpaScale"],
    customMultiplier: number
  ) => {
    if (Number.isNaN(cgpa)) return NaN;
    const factor =
      scale === "9.5" ? 9.5 : scale === "10" ? 10 : customMultiplier || 9.5;
    return Math.min(100, Math.max(0, Number((cgpa * factor).toFixed(1))));
  };

  return (
    <div className="space-y-5">
      {/* 10th & 12th */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <SliderNumberField
          id="tenth-pct"
          label="10th Board Percentage"
          helper="Aggregate percentage across all subjects"
          value={profile.tenthPct}
          min={35}
          max={100}
          step={0.5}
          unit="%"
          placeholder="e.g. 85"
          error={errors.tenthPct}
          onChange={(val) =>
            onChange((prev) => ({
              ...prev,
              tenthPct: val,
              marksConfirmed: false,
            }))
          }
        />

        <SliderNumberField
          id="twelfth-pct"
          label="12th / Diploma Percentage"
          helper="Best of 5 / board aggregate percentage"
          value={profile.twelfthPct}
          min={35}
          max={100}
          step={0.5}
          unit="%"
          placeholder="e.g. 82"
          error={errors.twelfthPct}
          onChange={(val) =>
            onChange((prev) => ({
              ...prev,
              twelfthPct: val,
              marksConfirmed: false,
            }))
          }
        />
      </div>

      {/* Graduation Percentage / CGPA Converter */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm sm:text-base font-semibold text-slate-900 flex items-center gap-2">
              <Calculator className="w-4 h-4 text-indigo-600" />
              Graduation Score
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              Enter percentage directly or convert your university CGPA.
            </p>
          </div>

          <div
            role="group"
            aria-label="Graduation score input mode"
            className="inline-flex rounded-xl bg-slate-100 p-1"
          >
            <button
              type="button"
              onClick={() =>
                onChange((prev) => ({
                  ...prev,
                  gradInputMode: "percentage",
                  marksConfirmed: false,
                }))
              }
              className={`min-h-[40px] rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                profile.gradInputMode === "percentage"
                  ? "bg-white text-indigo-700 shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Percentage (%)
            </button>
            <button
              type="button"
              onClick={() =>
                onChange((prev) => ({
                  ...prev,
                  gradInputMode: "cgpa",
                  graduationPct: computePctFromCgpa(
                    prev.cgpaValue,
                    prev.cgpaScale,
                    prev.cgpaMultiplier
                  ),
                  marksConfirmed: false,
                }))
              }
              className={`min-h-[40px] rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                profile.gradInputMode === "cgpa"
                  ? "bg-white text-indigo-700 shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              CGPA Converter
            </button>
          </div>
        </div>

        {profile.gradInputMode === "percentage" ? (
          <SliderNumberField
            id="grad-pct"
            label="Graduation Percentage"
            helper="Till latest completed semester if still in final year"
            value={profile.graduationPct}
            min={35}
            max={100}
            step={0.5}
            unit="%"
            placeholder="e.g. 72"
            error={errors.graduationPct}
            onChange={(val) =>
              onChange((prev) => ({
                ...prev,
                graduationPct: val,
                marksConfirmed: false,
              }))
            }
          />
        ) : (
          <div className="space-y-4 rounded-2xl bg-slate-50 border border-slate-200/80 p-4">
            <SliderNumberField
              id="grad-cgpa"
              label="Enter CGPA (on 10-point scale)"
              helper="Automatically converts to equivalent percentage"
              value={profile.cgpaValue}
              min={4}
              max={10}
              step={0.1}
              unit="CGPA"
              placeholder="e.g. 7.8"
              error={errors.graduationPct}
              onChange={(cgpa) =>
                onChange((prev) => ({
                  ...prev,
                  cgpaValue: cgpa,
                  graduationPct: computePctFromCgpa(
                    cgpa,
                    prev.cgpaScale,
                    prev.cgpaMultiplier
                  ),
                  marksConfirmed: false,
                }))
              }
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Conversion Formula:
                </span>
                {(
                  [
                    { id: "9.5", label: "× 9.5 (Standard)" },
                    { id: "10", label: "× 10" },
                    { id: "custom", label: "Custom Factor" },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      onChange((prev) => ({
                        ...prev,
                        cgpaScale: opt.id,
                        graduationPct: computePctFromCgpa(
                          prev.cgpaValue,
                          opt.id,
                          prev.cgpaMultiplier
                        ),
                        marksConfirmed: false,
                      }))
                    }
                    className={`min-h-[40px] rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      profile.cgpaScale === opt.id
                        ? "border-indigo-600 bg-indigo-50 text-indigo-800"
                        : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
                {profile.cgpaScale === "custom" && (
                  <input
                    type="number"
                    min={5}
                    max={12}
                    step={0.1}
                    value={profile.cgpaMultiplier}
                    aria-label="Custom CGPA multiplier"
                    onChange={(e) => {
                      const mult = parseFloat(e.target.value) || 9.5;
                      onChange((prev) => ({
                        ...prev,
                        cgpaMultiplier: mult,
                        graduationPct: computePctFromCgpa(
                          prev.cgpaValue,
                          "custom",
                          mult
                        ),
                        marksConfirmed: false,
                      }));
                    }}
                    className="w-20 min-h-[40px] rounded-xl border border-slate-300 bg-white px-2.5 text-sm font-semibold text-slate-900 tabular-nums"
                  />
                )}
              </div>

              <div className="rounded-xl bg-indigo-600 text-white px-3.5 py-2 text-sm font-semibold tabular-nums">
                Converted: {Number.isNaN(profile.graduationPct) ? "--" : `${profile.graduationPct}%`}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Graduation Stream (optional) */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs">
        <div className="flex items-center gap-2 mb-1">
          <GraduationCap className="w-4 h-4 text-indigo-600" />
          <h3 className="text-sm sm:text-base font-semibold text-slate-900">
            Graduation Stream{" "}
            <span className="text-xs font-normal text-slate-500">
              (Optional)
            </span>
          </h3>
        </div>
        <p className="text-xs sm:text-sm text-slate-600 mb-3">
          Academic diversity can improve non-engineer shortlist chances at select B-schools.
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
          {GRADUATION_STREAMS.map((stream) => (
            <SelectableChip
              key={stream}
              label={stream}
              selected={profile.graduationStream === stream}
              onClick={() =>
                onChange((prev) => ({
                  ...prev,
                  graduationStream:
                    prev.graduationStream === stream
                      ? undefined
                      : (stream as GraduationStream),
                }))
              }
            />
          ))}
        </div>
      </div>

      {/* Confirm your marks summary card */}
      <div
        className={`rounded-2xl border-2 p-4 sm:p-5 transition-all ${
          profile.marksConfirmed
            ? "border-emerald-500 bg-emerald-50/70"
            : "border-indigo-200 bg-indigo-50/60"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <CheckCircle2
              className={`w-5 h-5 ${
                profile.marksConfirmed ? "text-emerald-600" : "text-indigo-600"
              }`}
            />
            <h3 className="text-sm sm:text-base font-bold text-slate-900">
              Confirm your marks
            </h3>
          </div>
          <span className="text-xs font-semibold uppercase tracking-wide px-2.5 py-1 rounded-full bg-white text-slate-700 border border-slate-200">
            Eligibility Check
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
          <div className="rounded-xl bg-white p-3 border border-slate-200/80">
            <span className="block text-xs text-slate-500">10th Marks</span>
            <span className="text-lg font-bold text-slate-900 tabular-nums">
              {Number.isNaN(profile.tenthPct) ? "--" : `${profile.tenthPct}%`}
            </span>
          </div>
          <div className="rounded-xl bg-white p-3 border border-slate-200/80">
            <span className="block text-xs text-slate-500">12th Marks</span>
            <span className="text-lg font-bold text-slate-900 tabular-nums">
              {Number.isNaN(profile.twelfthPct)
                ? "--"
                : `${profile.twelfthPct}%`}
            </span>
          </div>
          <div className="rounded-xl bg-white p-3 border border-slate-200/80">
            <span className="block text-xs text-slate-500">
              Graduation {profile.gradInputMode === "cgpa" ? "(Conv.)" : ""}
            </span>
            <span className="text-lg font-bold text-slate-900 tabular-nums">
              {Number.isNaN(profile.graduationPct)
                ? "--"
                : `${profile.graduationPct}%`}
            </span>
          </div>
          <div className="rounded-xl bg-white p-3 border border-slate-200/80">
            <span className="block text-xs text-slate-500">Stream</span>
            <span className="text-lg font-bold text-slate-900">
              {profile.graduationStream || "Not specified"}
            </span>
          </div>
        </div>

        <label className="flex items-center gap-3 cursor-pointer min-h-[44px] rounded-xl bg-white px-3.5 py-2.5 border border-slate-200 hover:border-indigo-300 transition-colors">
          <input
            type="checkbox"
            checked={profile.marksConfirmed}
            onChange={(e) =>
              onChange((prev) => ({
                ...prev,
                marksConfirmed: e.target.checked,
              }))
            }
            className="h-5 w-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
          />
          <span className="text-sm font-medium text-slate-800">
            I confirm these academic percentages are accurate for checking college eligibility.
          </span>
        </label>

        {errors.marksConfirmed && (
          <p role="alert" className="mt-2 text-xs sm:text-sm font-medium text-red-700">
            {errors.marksConfirmed}
          </p>
        )}
      </div>
    </div>
  );
}
