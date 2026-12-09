"use client";

import React from "react";
import { Award, Check, AlertCircle, Ban } from "lucide-react";
import {
  ENTRANCE_EXAMS,
  EXAM_CONFIGS,
  EntranceExam,
  StudentExamInput,
  StudentProfile,
} from "@/lib/predictor/types";
import { InlineAlert } from "./FormControls";

interface Step2ExamsProps {
  profile: StudentProfile;
  onChange: (updater: (prev: StudentProfile) => StudentProfile) => void;
  errors: Record<string, string>;
}

export function Step2Exams({ profile, onChange, errors }: Step2ExamsProps) {
  const isSelected = (exam: EntranceExam) =>
    !profile.noExam && profile.selectedExams.some((e) => e.exam === exam);

  const toggleExam = (exam: EntranceExam) => {
    onChange((prev) => {
      const exists = prev.selectedExams.some((e) => e.exam === exam);
      const nextList = exists
        ? prev.selectedExams.filter((e) => e.exam !== exam)
        : [
            ...prev.selectedExams,
            {
              exam,
              mode: "percentile" as const,
              percentile: 85,
              appearing: false,
            },
          ];
      return {
        ...prev,
        noExam: false,
        selectedExams: nextList,
      };
    });
  };

  const updateExamInput = (
    exam: EntranceExam,
    patch: Partial<StudentExamInput>
  ) => {
    onChange((prev) => ({
      ...prev,
      selectedExams: prev.selectedExams.map((item) =>
        item.exam === exam ? { ...item, ...patch } : item
      ),
    }));
  };

  return (
    <div className="space-y-5">
      {/* Exam Multi-Select Cards */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <p className="text-sm font-medium text-slate-700">
            Tap one or more entrance exams:
          </p>
          <button
            type="button"
            onClick={() =>
              onChange((prev) => ({
                ...prev,
                noExam: !prev.noExam,
                selectedExams: !prev.noExam ? [] : prev.selectedExams,
              }))
            }
            aria-pressed={profile.noExam}
            className={`min-h-[44px] inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
              profile.noExam
                ? "border-amber-500 bg-amber-50 text-amber-900 ring-1 ring-amber-400"
                : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
            }`}
          >
            <Ban className="w-4 h-4" />
            Not taking any exam
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {ENTRANCE_EXAMS.map((exam) => {
            const cfg = EXAM_CONFIGS[exam];
            const selected = isSelected(exam);
            return (
              <button
                key={exam}
                type="button"
                onClick={() => toggleExam(exam)}
                aria-pressed={selected}
                className={`min-h-[68px] flex flex-col justify-between rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${
                  selected
                    ? "border-indigo-600 bg-indigo-50/80 ring-1 ring-indigo-600/30 shadow-2xs"
                    : "border-slate-200 bg-white hover:border-indigo-300 hover:bg-slate-50/70"
                }`}
              >
                <div className="flex items-center justify-between gap-2 w-full">
                  <span className="text-base font-bold text-slate-900">
                    {exam}
                  </span>
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                      selected
                        ? "border-indigo-600 bg-indigo-600 text-white"
                        : "border-slate-300 bg-white"
                    }`}
                  >
                    {selected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </span>
                </div>
                <span className="text-xs text-slate-600 line-clamp-1 mt-1">
                  {cfg.fullName}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {profile.noExam && (
        <InlineAlert
          type="info"
          message="You selected 'Not taking any exam'. Note: Almost all AICTE/UGC-approved MBA & PGDM colleges in this predictor shortlist via an entrance exam percentile. You can still proceed or select an exam above with 'Appearing / expected' toggled on."
        />
      )}

      {errors.exams && <InlineAlert type="error" message={errors.exams} />}

      {/* Score / Percentile Inputs per Selected Exam */}
      {!profile.noExam && profile.selectedExams.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-sm sm:text-base font-semibold text-slate-900 flex items-center gap-2">
            <Award className="w-4 h-4 text-indigo-600" />
            Enter your Percentile or Score
          </h3>

          {profile.selectedExams.map((entry) => {
            const cfg = EXAM_CONFIGS[entry.exam];
            const errKey = `exam_${entry.exam}`;
            const examError = errors[errKey];

            return (
              <div
                key={entry.exam}
                className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-base font-bold text-slate-900">
                        {entry.exam}
                      </span>
                      <span className="text-xs font-medium text-slate-500">
                        {cfg.fullName}
                      </span>
                    </div>
                  </div>

                  {/* Appearing / expected toggle */}
                  <label className="inline-flex items-center gap-2.5 min-h-[44px] rounded-xl bg-slate-50 border border-slate-200 px-3 py-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={entry.appearing}
                      onChange={(e) =>
                        updateExamInput(entry.exam, {
                          appearing: e.target.checked,
                        })
                      }
                      className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span className="text-xs sm:text-sm font-medium text-slate-700">
                      Appearing / expected
                    </span>
                  </label>
                </div>

                {/* Percentile vs Raw Score mode switch */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex rounded-xl bg-slate-100 p-1">
                    <button
                      type="button"
                      onClick={() =>
                        updateExamInput(entry.exam, { mode: "percentile" })
                      }
                      className={`min-h-[38px] rounded-lg px-3 py-1 text-xs font-semibold transition-all cursor-pointer ${
                        entry.mode === "percentile"
                          ? "bg-white text-indigo-700 shadow-2xs"
                          : "text-slate-600"
                      }`}
                    >
                      Percentile (0–100)
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateExamInput(entry.exam, {
                          mode: "score",
                          rawScore:
                            entry.rawScore ??
                            Math.round((cfg.scoreMin + cfg.scoreMax) / 2),
                        })
                      }
                      className={`min-h-[38px] rounded-lg px-3 py-1 text-xs font-semibold transition-all cursor-pointer ${
                        entry.mode === "score"
                          ? "bg-white text-indigo-700 shadow-2xs"
                          : "text-slate-600"
                      }`}
                    >
                      Raw Score
                    </button>
                  </div>

                  {entry.mode === "score" && (
                    <span className="text-xs font-semibold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-lg tabular-nums">
                      Est. Percentile:{" "}
                      {Number.isNaN(entry.percentile)
                        ? "--"
                        : `${entry.percentile}%ile`}
                    </span>
                  )}
                </div>

                {entry.mode === "percentile" ? (
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-2">
                      <label
                        htmlFor={`pct-${entry.exam}`}
                        className="text-xs sm:text-sm font-medium text-slate-700"
                      >
                        {entry.appearing
                          ? "Expected Percentile (0–100)"
                          : "Actual Percentile (0–100)"}
                      </label>
                      <div className="flex items-center gap-1.5">
                        <input
                          id={`pct-${entry.exam}`}
                          type="number"
                          inputMode="decimal"
                          min={0}
                          max={100}
                          step={0.5}
                          placeholder="0 - 100"
                          value={
                            Number.isNaN(entry.percentile)
                              ? ""
                              : entry.percentile
                          }
                          onChange={(e) => {
                            const val =
                              e.target.value === ""
                                ? NaN
                                : parseFloat(e.target.value);
                            updateExamInput(entry.exam, { percentile: val });
                          }}
                          className="w-24 min-h-[44px] rounded-xl border border-slate-300 bg-slate-50 px-3 text-right font-semibold tabular-nums text-slate-900 focus:border-indigo-600 focus:bg-white focus:outline-none"
                        />
                        <span className="text-xs font-semibold text-slate-500">
                          %ile
                        </span>
                      </div>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={0.5}
                      value={
                        Number.isNaN(entry.percentile)
                          ? 0
                          : Math.min(100, Math.max(0, entry.percentile))
                      }
                      onChange={(e) =>
                        updateExamInput(entry.exam, {
                          percentile: parseFloat(e.target.value),
                        })
                      }
                      aria-label={`${entry.exam} percentile slider`}
                      className="w-full h-2.5 rounded-full accent-indigo-600 cursor-pointer"
                    />
                  </div>
                ) : (
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-2">
                      <label
                        htmlFor={`score-${entry.exam}`}
                        className="text-xs sm:text-sm font-medium text-slate-700"
                      >
                        {cfg.scoreLabel}
                      </label>
                      <input
                        id={`score-${entry.exam}`}
                        type="number"
                        inputMode="numeric"
                        min={cfg.scoreMin}
                        max={cfg.scoreMax}
                        step={1}
                        placeholder={`${cfg.scoreMin} to ${cfg.scoreMax}`}
                        value={
                          entry.rawScore === undefined ||
                          Number.isNaN(entry.rawScore)
                            ? ""
                            : entry.rawScore
                        }
                        onChange={(e) => {
                          const raw =
                            e.target.value === ""
                              ? NaN
                              : parseFloat(e.target.value);
                          const est = Number.isNaN(raw)
                            ? NaN
                            : cfg.estimatePercentileFromScore(raw);
                          updateExamInput(entry.exam, {
                            rawScore: raw,
                            percentile: est,
                          });
                        }}
                        className="w-28 min-h-[44px] rounded-xl border border-slate-300 bg-slate-50 px-3 text-right font-semibold tabular-nums text-slate-900 focus:border-indigo-600 focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                {examError && (
                  <p
                    role="alert"
                    className="flex items-center gap-1.5 text-xs sm:text-sm font-medium text-red-700"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{examError}</span>
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
