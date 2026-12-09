"use client";

import React, { useMemo, useState } from "react";
import { MapPin, Search, Wallet, Building, GraduationCap, Navigation, X } from "lucide-react";
import {
  CITY_COORDINATES,
  CollegeRecord,
  CollegeType,
  ProgramType,
  StudentProfile,
} from "@/lib/predictor/types";
import { SelectableChip } from "./FormControls";

interface Step6PreferencesProps {
  profile: StudentProfile;
  colleges: CollegeRecord[];
  onChange: (updater: (prev: StudentProfile) => StudentProfile) => void;
}

const COLLEGE_TYPES: CollegeType[] = ["Government", "Private", "Deemed"];
const PROGRAM_TYPES: ProgramType[] = ["MBA", "PGDM"];

const BUDGET_PRESETS = [
  { label: "Any Budget", min: 0, max: 35 },
  { label: "Under ₹5L", min: 0, max: 5 },
  { label: "₹5L – ₹12L", min: 5, max: 12 },
  { label: "₹12L – ₹20L", min: 12, max: 20 },
  { label: "₹20L+", min: 20, max: 35 },
];

export function Step6Preferences({
  profile,
  colleges,
  onChange,
}: Step6PreferencesProps) {
  const [locQuery, setLocQuery] = useState("");

  // Build unique city & state options from dataset
  const locationOptions = useMemo(() => {
    const cityMap = new Map<string, string>();
    const stateSet = new Set<string>();
    for (const c of colleges) {
      cityMap.set(c.city, c.state);
      stateSet.add(c.state);
    }
    const cities = Array.from(cityMap.entries())
      .map(([city, state]) => ({ label: city, sublabel: state, kind: "city" as const }))
      .sort((a, b) => a.label.localeCompare(b.label));

    const states = Array.from(stateSet)
      .map((state) => ({ label: state, sublabel: "Entire State", kind: "state" as const }))
      .sort((a, b) => a.label.localeCompare(b.label));

    return [...cities, ...states];
  }, [colleges]);

  const filteredLocations = useMemo(() => {
    const q = locQuery.trim().toLowerCase();
    if (!q) return locationOptions;
    return locationOptions.filter(
      (l) =>
        l.label.toLowerCase().includes(q) ||
        l.sublabel.toLowerCase().includes(q)
    );
  }, [locQuery, locationOptions]);

  const toggleLocation = (loc: string) => {
    onChange((prev) => {
      const exists = prev.preferredLocations.includes(loc);
      const nextLocs = exists
        ? prev.preferredLocations.filter((l) => l !== loc)
        : [...prev.preferredLocations, loc];
      return {
        ...prev,
        anywhereInIndia: nextLocs.length === 0,
        preferredLocations: nextLocs,
      };
    });
  };

  const toggleCollegeType = (t: CollegeType) => {
    onChange((prev) => {
      const exists = prev.collegeTypes.includes(t);
      return {
        ...prev,
        collegeTypes: exists
          ? prev.collegeTypes.filter((x) => x !== t)
          : [...prev.collegeTypes, t],
      };
    });
  };

  const toggleProgramType = (p: ProgramType) => {
    onChange((prev) => {
      const exists = prev.programTypes.includes(p);
      return {
        ...prev,
        programTypes: exists
          ? prev.programTypes.filter((x) => x !== p)
          : [...prev.programTypes, p],
      };
    });
  };

  const referenceCities = Object.keys(CITY_COORDINATES).sort();

  return (
    <div className="space-y-5">
      {/* Preferred Cities / States */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm sm:text-base font-semibold text-slate-900 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-indigo-600" />
              Preferred Cities or States
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              Choose specific cities/states or keep &ldquo;Anywhere in India&rdquo; active.
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              onChange((prev) => ({
                ...prev,
                anywhereInIndia: !prev.anywhereInIndia,
                preferredLocations: !prev.anywhereInIndia
                  ? []
                  : prev.preferredLocations,
              }))
            }
            aria-pressed={profile.anywhereInIndia}
            className={`min-h-[44px] rounded-xl border px-4 py-2 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
              profile.anywhereInIndia
                ? "border-indigo-600 bg-indigo-600 text-white shadow-2xs"
                : "border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-300"
            }`}
          >
            Anywhere in India
          </button>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={locQuery}
            onChange={(e) => setLocQuery(e.target.value)}
            placeholder="Search cities or states (e.g. Mumbai, Pune, Maharashtra, Delhi)..."
            aria-label="Search preferred cities or states"
            className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-slate-50 pl-10 pr-9 text-sm text-slate-900 placeholder-slate-500 focus:border-indigo-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
          {locQuery && (
            <button
              type="button"
              onClick={() => setLocQuery("")}
              aria-label="Clear location search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="max-h-56 overflow-y-auto custom-scrollbar pr-1 flex flex-wrap gap-2">
          {filteredLocations.map((loc) => (
            <SelectableChip
              key={`${loc.kind}-${loc.label}`}
              label={loc.label}
              sublabel={loc.sublabel}
              selected={
                !profile.anywhereInIndia &&
                profile.preferredLocations.includes(loc.label)
              }
              onClick={() => toggleLocation(loc.label)}
            />
          ))}
        </div>
      </div>

      {/* Total Fees Budget Range */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm sm:text-base font-semibold text-slate-900 flex items-center gap-2">
              <Wallet className="w-4 h-4 text-indigo-600" />
              Total Fees Budget{" "}
              <span className="text-xs font-normal text-slate-500">
                (Optional)
              </span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              Filter by total 2-year tuition fees (in ₹ Lakhs).
            </p>
          </div>
          <span className="rounded-xl bg-indigo-50 border border-indigo-200 px-3 py-1.5 text-xs sm:text-sm font-bold text-indigo-800 tabular-nums">
            ₹{profile.minBudgetLakhs}L – ₹{profile.maxBudgetLakhs}L
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {BUDGET_PRESETS.map((preset) => {
            const active =
              profile.minBudgetLakhs === preset.min &&
              profile.maxBudgetLakhs === preset.max;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() =>
                  onChange((prev) => ({
                    ...prev,
                    minBudgetLakhs: preset.min,
                    maxBudgetLakhs: preset.max,
                  }))
                }
                className={`min-h-[44px] rounded-xl border px-3.5 py-2 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  active
                    ? "border-indigo-600 bg-indigo-50 text-indigo-800"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-300"
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
          <div>
            <div className="flex justify-between text-xs font-medium text-slate-600 mb-1.5">
              <label htmlFor="min-budget-slider">Min Budget</label>
              <span className="tabular-nums font-semibold">
                ₹{profile.minBudgetLakhs} Lakhs
              </span>
            </div>
            <input
              id="min-budget-slider"
              type="range"
              min={0}
              max={30}
              step={1}
              value={profile.minBudgetLakhs}
              onChange={(e) => {
                const v = Number(e.target.value);
                onChange((prev) => ({
                  ...prev,
                  minBudgetLakhs: Math.min(v, prev.maxBudgetLakhs),
                }));
              }}
              className="w-full h-2.5 rounded-full accent-indigo-600 cursor-pointer"
            />
          </div>
          <div>
            <div className="flex justify-between text-xs font-medium text-slate-600 mb-1.5">
              <label htmlFor="max-budget-slider">Max Budget</label>
              <span className="tabular-nums font-semibold">
                ₹{profile.maxBudgetLakhs} Lakhs
              </span>
            </div>
            <input
              id="max-budget-slider"
              type="range"
              min={2}
              max={35}
              step={1}
              value={profile.maxBudgetLakhs}
              onChange={(e) => {
                const v = Number(e.target.value);
                onChange((prev) => ({
                  ...prev,
                  maxBudgetLakhs: Math.max(v, prev.minBudgetLakhs),
                }));
              }}
              className="w-full h-2.5 rounded-full accent-indigo-600 cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* College Type, Program Type & Home City */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-3">
          <h3 className="text-sm sm:text-base font-semibold text-slate-900 flex items-center gap-2">
            <Building className="w-4 h-4 text-indigo-600" />
            College Type{" "}
            <span className="text-xs font-normal text-slate-500">
              (Optional)
            </span>
          </h3>
          <div className="flex flex-wrap gap-2.5">
            {COLLEGE_TYPES.map((t) => (
              <SelectableChip
                key={t}
                label={t}
                selected={profile.collegeTypes.includes(t)}
                onClick={() => toggleCollegeType(t)}
              />
            ))}
          </div>
          <p className="text-xs text-slate-500">
            Leave unselected to include all Government, Private, and Deemed institutes.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-3">
          <h3 className="text-sm sm:text-base font-semibold text-slate-900 flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-indigo-600" />
            Program Type{" "}
            <span className="text-xs font-normal text-slate-500">
              (Optional)
            </span>
          </h3>
          <div className="flex flex-wrap gap-2.5">
            {PROGRAM_TYPES.map((p) => (
              <SelectableChip
                key={p}
                label={p}
                selected={profile.programTypes.includes(p)}
                onClick={() => toggleProgramType(p)}
              />
            ))}
          </div>
          <p className="text-xs text-slate-500">
            Leave unselected to see both MBA (University) and PGDM (AICTE) programs.
          </p>
        </div>
      </div>

      {/* Home / Reference City for Nearest City sorting */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs">
        <label
          htmlFor="reference-city"
          className="flex items-center gap-2 text-sm sm:text-base font-semibold text-slate-900 mb-1"
        >
          <Navigation className="w-4 h-4 text-indigo-600" />
          Your Current City{" "}
          <span className="text-xs font-normal text-slate-500">
            (Used for &ldquo;Nearest city&rdquo; sorting)
          </span>
        </label>
        <select
          id="reference-city"
          value={profile.referenceCity}
          onChange={(e) =>
            onChange((prev) => ({ ...prev, referenceCity: e.target.value }))
          }
          className="mt-2 w-full min-h-[48px] rounded-xl border border-slate-300 bg-slate-50 px-3.5 text-sm sm:text-base font-medium text-slate-900 focus:border-indigo-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
        >
          {referenceCities.map((city) => (
            <option key={city} value={city}>
              {city}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
