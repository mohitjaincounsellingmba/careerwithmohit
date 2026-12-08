"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Calendar,
  Target,
  Award,
  Zap,
} from "lucide-react";
import {
  EXAMS_DATA,
  EXAMS_LAST_UPDATED,
  computeExamStatus,
} from "@/data/exams";

export function ExamTrackerSection() {
  const [activeFilter, setActiveFilter] = useState<"all" | "mba" | "global" | "ug">("all");

  const filteredExams = EXAMS_DATA.filter((exam) => {
    if (activeFilter === "all") return true;
    return exam.category === activeFilter;
  });

  return (
    <section id="exam-tracker" className="bg-white py-16 sm:py-24 px-6 sm:px-12 border-b border-slate-200 content-auto">
      <div className="mx-auto max-w-7xl">
        {/* Header with Title & Filter Buttons */}
        <div className="mb-12 flex flex-col md:flex-row md:items-end md:justify-between border-b border-slate-200 pb-8 gap-6">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-xs font-bold uppercase tracking-wider mb-3">
              <Calendar className="w-3.5 h-3.5" />
              National Entrance Exam Radar 2026-2027
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-black tracking-tight text-slate-900 leading-tight">
              Exam Calendar &amp; <span className="text-blue-600">Cutoff Tracker</span>
            </h2>
            <p className="mt-3 text-base sm:text-lg font-normal text-slate-600">
              Real-time exam dates, registration timelines, target scores, and 100% free full-length CBT mock tests.{" "}
              <span className="inline-block font-mono text-xs text-slate-500">
                Last updated: {EXAMS_LAST_UPDATED}
              </span>
            </p>
          </div>

          {/* Filter Pill Buttons */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            {[
              { id: "all", label: "All National Exams" },
              { id: "mba", label: "MBA / PGDM" },
              { id: "global", label: "Global / Study Abroad" },
              { id: "ug", label: "B.Tech & UG" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveFilter(tab.id as any)}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all cursor-pointer ${
                  activeFilter === tab.id
                    ? "bg-slate-900 text-white shadow-md shadow-slate-900/20"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Exams Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredExams.map((exam) => {
            const computed = computeExamStatus(exam);
            return (
            <div
              key={exam.id}
              className="group relative rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between hover:border-blue-300"
            >
              <div>
                {/* Top badges */}
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className={`px-2 py-0.5 rounded-md text-[11px] font-bold border uppercase tracking-wider ${exam.badgeColor}`}>
                    {exam.badge}
                  </span>
                  <span className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border ${computed.color}`}>
                    {computed.label}
                  </span>
                </div>

                {/* Exam Title */}
                <h3 className="font-display text-xl font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                  {exam.name}
                </h3>
                <p className="text-xs text-slate-500 mb-4 font-medium">
                  {exam.fullName}
                </p>

                {/* Key Metrics */}
                <div className="space-y-2.5 pt-3 border-t border-slate-100 text-xs">
                  <div className="flex items-start gap-2">
                    <Calendar className="w-3.5 h-3.5 text-blue-600 mt-0.5 shrink-0" />
                    <div>
                      <span className="text-slate-500 font-medium">Exam Date: </span>
                      <strong className="text-slate-900 font-bold">{exam.examDate}</strong>
                    </div>
                  </div>

                  <div className="flex items-start gap-2">
                    <Target className="w-3.5 h-3.5 text-amber-600 mt-0.5 shrink-0" />
                    <div>
                      <span className="text-slate-500 font-medium">Target Cutoff: </span>
                      <strong className="text-amber-700 font-bold">{exam.targetScore}</strong>
                    </div>
                  </div>

                  <div className="flex items-start gap-2">
                    <Award className="w-3.5 h-3.5 text-emerald-600 mt-0.5 shrink-0" />
                    <div>
                      <span className="text-slate-500 font-medium">Top Institutes: </span>
                      <span className="text-slate-700 font-medium line-clamp-2">{exam.targetColleges}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-6 pt-4 border-t border-slate-100 flex flex-col gap-2">
                <Link
                  href={exam.mockHref}
                  className="w-full py-2.5 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-98 text-white font-bold text-xs text-center flex items-center justify-center gap-1.5 transition-all shadow-sm"
                >
                  <Zap className="w-3.5 h-3.5 text-amber-300" />
                  <span>Attempt Free CBT Mock</span>
                </Link>

                <div className="flex items-center gap-2">
                  {exam.calcHref ? (
                    <Link
                      href={exam.calcHref}
                      className="flex-1 py-1.5 px-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-center text-[11px] font-bold transition-colors"
                      title={exam.id === "cat" ? "CAT Score Calculator 2026" : `${exam.name} Score Calculator`}
                    >
                      📊 {exam.id === "cat" ? "CAT Score Calculator 2026" : "Score Calculator"}
                    </Link>
                  ) : null}
                  <Link
                    href={exam.guideHref}
                    className="flex-1 py-1.5 px-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-center text-[11px] font-bold transition-colors"
                  >
                    🏛️ Top Colleges
                  </Link>
                </div>
                <div className="text-[10px] font-mono text-slate-500 pt-1 flex items-center justify-between gap-2">
                  <span>
                    Source:{" "}
                    {exam.sourceUrl ? (
                      <a href={exam.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline hover:text-blue-600">
                        {exam.sourceLabel}
                      </a>
                    ) : (
                      <span>source pending</span>
                    )}
                  </span>
                  <span>Updated {exam.lastUpdated}</span>
                </div>
              </div>
            </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
