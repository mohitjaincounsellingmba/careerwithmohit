"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Download,
  Globe,
  RotateCcw,
  Settings,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { PREDICTOR_TRANSLATIONS, SupportedLocale } from "@/lib/predictor/i18n";
import { groupMatchesByCity, matchColleges } from "@/lib/predictor/matcher";
import { getCollegeRepository } from "@/lib/predictor/repository";
import { StudentContactInfo } from "@/lib/predictor/leadHelper";
import {
  CollegeRecord,
  DEFAULT_STUDENT_PROFILE,
  EXAM_CONFIGS,
  MatchedCollegeResult,
  StudentProfile,
} from "@/lib/predictor/types";
import { Step1Academics } from "./Step1Academics";
import { Step2Exams } from "./Step2Exams";
import { Step3WorkEx } from "./Step3WorkEx";
import { Step4Specialisations } from "./Step4Specialisations";
import { Step5Placement } from "./Step5Placement";
import { Step6Preferences } from "./Step6Preferences";
import { Step7Results } from "./Step7Results";
import { CollegeDetailModal } from "./CollegeDetailModal";
import { CompareDrawerModal } from "./CompareDrawerModal";
import { ShortlistModal } from "./ShortlistModal";
import { LeadGateModal } from "./LeadGateModal";

const WIZARD_STATE_KEY = "cwm_mba_predictor_wizard_v1";
const TOTAL_STEPS = 7;

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function PredictorApp() {
  const [locale, setLocale] = useState<SupportedLocale>("en");
  const t = PREDICTOR_TRANSLATIONS[locale];

  const [step, setStep] = useState<number>(1);
  const [profile, setProfile] = useState<StudentProfile>(
    DEFAULT_STUDENT_PROFILE
  );
  const [shortlistIds, setShortlistIds] = useState<string[]>([]);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [colleges, setColleges] = useState<CollegeRecord[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [detailResult, setDetailResult] = useState<MatchedCollegeResult | null>(
    null
  );
  const [compareOpen, setCompareOpen] = useState(false);
  const [shortlistOpen, setShortlistOpen] = useState(false);
  const [leadGateOpen, setLeadGateOpen] = useState(false);
  const [studentContact, setStudentContact] =
    useState<StudentContactInfo | null>(null);

  // PWA install prompt & iOS guide
  const [installPrompt, setInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalledPwa, setIsInstalledPwa] = useState(false);
  const [showIosInstallHint, setShowIosInstallHint] = useState(false);

  // Load seed/custom colleges + saved wizard state from localStorage
  useEffect(() => {
    let active = true;
    getCollegeRepository()
      .getAll()
      .then((list) => {
        if (active) setColleges(list);
      });

    try {
      const saved = localStorage.getItem(WIZARD_STATE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.profile) {
          setProfile({ ...DEFAULT_STUDENT_PROFILE, ...parsed.profile });
        }
        if (parsed.studentContact && parsed.studentContact.name) {
          setStudentContact(parsed.studentContact);
        }
        if (
          typeof parsed.step === "number" &&
          parsed.step >= 1 &&
          parsed.step <= TOTAL_STEPS
        ) {
          // Ensure Step 7 cannot be resumed without unlocking contact details
          setStep(
            parsed.step === 7 && !parsed.studentContact?.name ? 6 : parsed.step
          );
        }
        if (Array.isArray(parsed.shortlistIds)) {
          setShortlistIds(parsed.shortlistIds);
        }
        if (parsed.locale === "en" || parsed.locale === "hi") {
          setLocale(parsed.locale);
        }
      }
    } catch {
      // Ignore corrupt storage
    }
    setIsLoaded(true);
    return () => {
      active = false;
    };
  }, []);

  // Auto-save progress to localStorage
  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem(
        WIZARD_STATE_KEY,
        JSON.stringify({
          step,
          profile,
          shortlistIds,
          locale,
          studentContact,
        })
      );
    } catch {
      // Ignore storage quota issues
    }
  }, [step, profile, shortlistIds, locale, isLoaded]);

  // Register Service Worker & listen for PWA install prompt
  useEffect(() => {
    if (typeof window === "undefined") return;

    const standalone =
      window.matchMedia?.("(display-mode: standalone)")?.matches ||
      (window.navigator as { standalone?: boolean }).standalone === true;
    setIsInstalledPwa(Boolean(standalone));

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/predictor-sw.js", { scope: "/college-predictor/" })
        .catch(() => {
          // Non-fatal if SW registration fails in restricted context
        });
    }

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
    };
  }, []);

  const handleInstallPwa = async () => {
    if (installPrompt) {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setIsInstalledPwa(true);
      }
      setInstallPrompt(null);
      return;
    }
    setShowIosInstallHint((prev) => !prev);
  };

  const validateStep = (targetStep: number): boolean => {
    const nextErrors: Record<string, string> = {};

    if (targetStep === 1) {
      if (
        Number.isNaN(profile.tenthPct) ||
        profile.tenthPct < 35 ||
        profile.tenthPct > 100
      ) {
        nextErrors.tenthPct = "Enter a valid 10th percentage between 35 and 100.";
      }
      if (
        Number.isNaN(profile.twelfthPct) ||
        profile.twelfthPct < 35 ||
        profile.twelfthPct > 100
      ) {
        nextErrors.twelfthPct =
          "Enter a valid 12th percentage between 35 and 100.";
      }
      if (
        Number.isNaN(profile.graduationPct) ||
        profile.graduationPct < 35 ||
        profile.graduationPct > 100
      ) {
        nextErrors.graduationPct =
          profile.gradInputMode === "cgpa"
            ? "Enter a valid CGPA so converted percentage is between 35% and 100%."
            : "Enter a valid graduation percentage between 35 and 100.";
      }
      if (!profile.marksConfirmed) {
        nextErrors.marksConfirmed =
          "Please tick the confirmation box in the 'Confirm your marks' card before continuing.";
      }
    }

    if (targetStep === 2) {
      if (!profile.noExam && profile.selectedExams.length === 0) {
        nextErrors.exams =
          "Select at least one entrance exam or choose 'Not taking any exam'.";
      }
      if (!profile.noExam) {
        for (const entry of profile.selectedExams) {
          const cfg = EXAM_CONFIGS[entry.exam];
          if (entry.mode === "percentile") {
            if (
              Number.isNaN(entry.percentile) ||
              entry.percentile < 0 ||
              entry.percentile > 100
            ) {
              nextErrors[`exam_${entry.exam}`] =
                `${entry.exam} percentile must be between 0 and 100.`;
            }
          } else {
            if (
              entry.rawScore === undefined ||
              Number.isNaN(entry.rawScore) ||
              entry.rawScore < cfg.scoreMin ||
              entry.rawScore > cfg.scoreMax
            ) {
              nextErrors[`exam_${entry.exam}`] =
                `${entry.exam} score must be between ${cfg.scoreMin} and ${cfg.scoreMax}.`;
            }
          }
        }
      }
    }

    if (targetStep === 4) {
      if (profile.specializations.length === 0) {
        nextErrors.specializations =
          "Select at least one specialisation (or tap 'Select All').";
      }
    }

    if (targetStep === 5) {
      if (
        Number.isNaN(profile.minPlacementLPA) ||
        profile.minPlacementLPA < 3 ||
        profile.minPlacementLPA > 40
      ) {
        nextErrors.minPlacementLPA =
          "Desired minimum package must be between 3 and 40 LPA.";
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleNext = () => {
    if (!validateStep(step)) return;
    setErrors({});
    if (step === 6 && !studentContact) {
      setLeadGateOpen(true);
      return;
    }
    setStep((s) => Math.min(TOTAL_STEPS, s + 1));
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleBack = () => {
    setErrors({});
    setStep((s) => Math.max(1, s - 1));
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleJumpToStep = (target: number) => {
    if (target <= step) {
      setErrors({});
      setStep(target);
    }
  };

  const handleReset = () => {
    setProfile(DEFAULT_STUDENT_PROFILE);
    setStep(1);
    setErrors({});
    setCompareIds([]);
    setStudentContact(null);
    setLeadGateOpen(false);
    try {
      localStorage.removeItem(WIZARD_STATE_KEY);
    } catch {
      // Ignore
    }
  };

  const toggleShortlist = (collegeId: string) => {
    setShortlistIds((prev) =>
      prev.includes(collegeId)
        ? prev.filter((id) => id !== collegeId)
        : [...prev, collegeId]
    );
  };

  const toggleCompare = (collegeId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(collegeId)) return prev.filter((id) => id !== collegeId);
      if (prev.length >= 3) return prev;
      return [...prev, collegeId];
    });
  };

  const matchedAll = useMemo(
    () => matchColleges(colleges, profile, "best_match"),
    [colleges, profile]
  );

  const matchedCityCount = useMemo(
    () => groupMatchesByCity(matchedAll, "best_match").length,
    [matchedAll]
  );

  const matchedMap = useMemo(() => {
    const map = new Map<string, MatchedCollegeResult>();
    for (const m of matchedAll) map.set(m.college.id, m);
    return map;
  }, [matchedAll]);

  const compareItems = useMemo(
    () =>
      compareIds
        .map((id) => matchedMap.get(id))
        .filter((x): x is MatchedCollegeResult => Boolean(x)),
    [compareIds, matchedMap]
  );

  const shortlistedColleges = useMemo(
    () => colleges.filter((c) => shortlistIds.includes(c.id)),
    [colleges, shortlistIds]
  );

  const handleShareWhatsApp = (matchesList: MatchedCollegeResult[]) => {
    const top5 = matchesList.slice(0, 5);
    const lines = [
      `My MBA/PGDM College Predictor Results:`,
      ...top5.map(
        (m, idx) =>
          `${idx + 1}. ${m.college.name.replace(/\s*\(Sample Data\)\s*/gi, "")} (${m.college.city}) - ${m.category} (${m.matchScore}/100) | Avg ₹${m.college.avgPlacementLPA} LPA`
      ),
      ``,
      `Try it here: https://www.careerwithmohit.online/college-predictor/`,
    ];
    const url = `https://wa.me/?text=${encodeURIComponent(lines.join("\n"))}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handlePrintPdf = () => {
    window.print();
  };

  const stepMeta = [
    t.steps.academics,
    t.steps.exams,
    t.steps.workEx,
    t.steps.specialisation,
    t.steps.placement,
    t.steps.preferences,
    t.steps.results,
  ][step - 1];

  const progressPct = Math.round((step / TOTAL_STEPS) * 100);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 pb-28 md:pb-12">
      {/* Top App Bar */}
      <div className="border-b border-slate-200 bg-white/95 backdrop-blur-sm sticky top-0 z-30 print:hidden">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-10 w-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-xs">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold text-slate-900 truncate">
                {t.appName}
              </h1>
              <p className="text-xs text-slate-500 hidden sm:block">
                {t.tagline}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Language Switcher (EN / HI ready) */}
            <button
              type="button"
              onClick={() => setLocale((l) => (l === "en" ? "hi" : "en"))}
              aria-label="Switch language"
              className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-indigo-600" />
              {locale === "en" ? "EN" : "हिं"}
            </button>

            {/* Shortlist Drawer Trigger */}
            <button
              type="button"
              onClick={() => setShortlistOpen(true)}
              className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-800 hover:border-indigo-300 cursor-pointer"
            >
              <Bookmark className="w-3.5 h-3.5 text-indigo-600" />
              <span className="hidden xs:inline">{t.shortlistLabel}</span>
              <span className="rounded-full bg-indigo-50 px-1.5 py-0.5 text-[11px] font-bold text-indigo-700 tabular-nums">
                {shortlistIds.length}
              </span>
            </button>

            {/* Install PWA Button */}
            {!isInstalledPwa && (
              <button
                type="button"
                onClick={handleInstallPwa}
                className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 border border-indigo-200 px-3 text-xs font-semibold text-indigo-800 hover:bg-indigo-100 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t.installApp}</span>
              </button>
            )}

            {/* Admin Link */}
            <Link
              href="/admin/college-predictor/"
              title="Manage colleges & CSV import (Admin)"
              className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:text-indigo-700 hover:border-indigo-300"
            >
              <Settings className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mx-auto max-w-5xl px-4 sm:px-6 pb-3">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-600 mb-1.5">
            <span className="text-indigo-700">
              {t.stepOf(step, TOTAL_STEPS)} — {stepMeta.title}
            </span>
            <div className="flex items-center gap-3">
              <span className="hidden sm:inline-flex items-center gap-1 text-emerald-700">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {t.progressSaved}
              </span>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                {t.resetWizard}
              </button>
            </div>
          </div>

          <div
            role="progressbar"
            aria-valuenow={progressPct}
            aria-valuemin={0}
            aria-valuemax={100}
            className="h-2 w-full rounded-full bg-slate-200 overflow-hidden"
          >
            <div
              className="h-full rounded-full bg-indigo-600 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          {/* Step Dots */}
          <div className="mt-2.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {[
              "Academics",
              "Exams",
              "Work-Ex",
              "Specialisation",
              "Package",
              "Preferences",
              "Results",
            ].map((label, idx) => {
              const stepNum = idx + 1;
              const isCurrent = stepNum === step;
              const isDone = stepNum < step;
              return (
                <button
                  key={label}
                  type="button"
                  disabled={stepNum > step}
                  onClick={() => handleJumpToStep(stepNum)}
                  className={`min-h-[32px] shrink-0 rounded-lg px-2.5 text-xs font-semibold transition-colors ${
                    isCurrent
                      ? "bg-indigo-600 text-white"
                      : isDone
                      ? "bg-indigo-50 text-indigo-800 hover:bg-indigo-100 cursor-pointer"
                      : "bg-slate-100 text-slate-400 cursor-not-allowed"
                  }`}
                >
                  {stepNum}. {label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* iOS / Manual PWA Install Instruction Banner */}
      {showIosInstallHint && !isInstalledPwa && (
        <div className="mx-auto max-w-5xl px-4 sm:px-6 pt-4 print:hidden">
          <div className="rounded-2xl border border-indigo-200 bg-indigo-50 p-4 flex items-start justify-between gap-3 text-xs sm:text-sm text-indigo-950">
            <div className="flex items-start gap-2.5">
              <Smartphone className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Install MBA Predictor on your device</p>
                <p className="mt-0.5 text-indigo-800">
                  On iPhone/iPad Safari, tap <strong>Share</strong> &rarr;{" "}
                  <strong>Add to Home Screen</strong>. On Chrome/Edge desktop or Android, use the browser address bar install icon.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowIosInstallHint(false)}
              className="text-indigo-700 font-bold px-2 py-1 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Main Step Container */}
      <div className="mx-auto max-w-5xl px-4 sm:px-6 pt-6 space-y-6">
        {/* Step Heading */}
        <div className="print:hidden">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            {stepMeta.title}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-1">
            {stepMeta.subtitle}
          </p>
        </div>

        {/* Active Step View */}
        {step === 1 && (
          <Step1Academics
            profile={profile}
            onChange={setProfile}
            errors={errors}
          />
        )}
        {step === 2 && (
          <Step2Exams
            profile={profile}
            onChange={setProfile}
            errors={errors}
          />
        )}
        {step === 3 && (
          <Step3WorkEx profile={profile} onChange={setProfile} />
        )}
        {step === 4 && (
          <Step4Specialisations
            profile={profile}
            onChange={setProfile}
            errors={errors}
          />
        )}
        {step === 5 && (
          <Step5Placement
            profile={profile}
            colleges={colleges}
            onChange={setProfile}
            errors={errors}
          />
        )}
        {step === 6 && (
          <Step6Preferences
            profile={profile}
            colleges={colleges}
            onChange={setProfile}
          />
        )}
        {step === 7 && (
          <Step7Results
            profile={profile}
            colleges={colleges}
            shortlistIds={shortlistIds}
            compareIds={compareIds}
            studentContact={studentContact}
            disclaimerText={t.disclaimer}
            onUpdateProfile={setProfile}
            onToggleShortlist={toggleShortlist}
            onToggleCompare={toggleCompare}
            onOpenCompare={() => setCompareOpen(true)}
            onOpenDetail={setDetailResult}
            onShareWhatsApp={handleShareWhatsApp}
            onPrintPdf={handlePrintPdf}
            onEditStep={(s) => setStep(s)}
          />
        )}

        {/* Desktop Action Bar */}
        <div className="hidden md:flex items-center justify-between pt-2 print:hidden">
          {step > 1 ? (
            <button
              type="button"
              onClick={handleBack}
              className="min-h-[48px] inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              {t.back}
            </button>
          ) : (
            <div />
          )}

          {step < TOTAL_STEPS && (
            <button
              type="button"
              onClick={handleNext}
              className="min-h-[48px] inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 text-sm font-semibold shadow-sm transition-all cursor-pointer"
            >
              <span>{step === 6 ? t.viewResults : t.next}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Sticky Bottom Action Bar on Mobile */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur-md px-4 py-3 shadow-lg print:hidden">
        <div className="flex items-center gap-3">
          {step > 1 && (
            <button
              type="button"
              onClick={handleBack}
              className="min-h-[48px] flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 active:scale-[0.98]"
            >
              <ArrowLeft className="w-4 h-4" />
              {t.back}
            </button>
          )}

          {step < TOTAL_STEPS ? (
            <button
              type="button"
              onClick={handleNext}
              className="min-h-[48px] flex-[2] inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 text-white px-5 text-sm font-semibold shadow-sm active:scale-[0.98]"
            >
              <span>{step === 6 ? t.viewResults : t.next}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleShareWhatsApp(matchedAll)}
              disabled={matchedAll.length === 0}
              className="min-h-[48px] flex-[2] inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 text-white px-5 text-sm font-semibold shadow-sm disabled:opacity-50"
            >
              Share via WhatsApp
            </button>
          )}
        </div>
      </div>

      {/* Modals */}
      <CollegeDetailModal
        result={detailResult}
        isShortlisted={
          detailResult ? shortlistIds.includes(detailResult.college.id) : false
        }
        onToggleShortlist={toggleShortlist}
        onClose={() => setDetailResult(null)}
      />

      <CompareDrawerModal
        open={compareOpen}
        items={compareItems}
        onRemove={(id) =>
          setCompareIds((prev) => prev.filter((x) => x !== id))
        }
        onClose={() => setCompareOpen(false)}
      />

      <ShortlistModal
        open={shortlistOpen}
        shortlistedColleges={shortlistedColleges}
        matchedMap={matchedMap}
        onRemove={toggleShortlist}
        onShareWhatsApp={() => handleShareWhatsApp(matchedAll)}
        onPrintPdf={handlePrintPdf}
        onClose={() => setShortlistOpen(false)}
      />

      <LeadGateModal
        open={leadGateOpen}
        profile={profile}
        matches={matchedAll}
        cityCount={matchedCityCount}
        initialContact={studentContact}
        onSuccess={(contact) => {
          setStudentContact(contact);
          setLeadGateOpen(false);
          setStep(7);
          if (typeof window !== "undefined") {
            window.scrollTo({ top: 0, behavior: "smooth" });
          }
        }}
        onClose={() => setLeadGateOpen(false)}
      />
    </div>
  );
}
