"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import Link from "next/link";
import {
  ClipboardPaste,
  ChevronDown,
  AlertCircle,
  Loader2,
  RotateCcw,
  CheckCircle2,
  XCircle,
  MinusCircle,
  HelpCircle,
  FileCode2,
  Sliders,
  Plus,
  Minus,
  Building2,
  ArrowRight,
  Lock,
  User,
  Phone,
  Mail,
  MapPin,
} from "lucide-react";
import { submitLead } from "@/lib/leads";
import {
  validateCmatResponseUrl,
  parseCmatResponseSheetHtml,
  type CmatSectionKey,
  type CmatShiftKey,
} from "@/lib/cmat-response-parser";

// ─── Official CMAT 2027 Exam Pattern (100 Qs · 400 Marks · +4 / -1) ──────────
const SECTIONS: Array<{
  key: CmatSectionKey;
  label: string;
  fullName: string;
  totalQuestions: number;
  maxScore: number;
  accentText: string;
  accentBg: string;
  accentBorder: string;
}> = [
  {
    key: "qt",
    label: "QT & DI",
    fullName: "Quantitative Techniques & Data Interpretation",
    totalQuestions: 20,
    maxScore: 80,
    accentText: "text-blue-700",
    accentBg: "bg-blue-50",
    accentBorder: "border-blue-200",
  },
  {
    key: "lr",
    label: "LR",
    fullName: "Logical Reasoning",
    totalQuestions: 20,
    maxScore: 80,
    accentText: "text-violet-700",
    accentBg: "bg-violet-50",
    accentBorder: "border-violet-200",
  },
  {
    key: "lc",
    label: "LC",
    fullName: "Language Comprehension",
    totalQuestions: 20,
    maxScore: 80,
    accentText: "text-emerald-700",
    accentBg: "bg-emerald-50",
    accentBorder: "border-emerald-200",
  },
  {
    key: "ga",
    label: "GA",
    fullName: "General Awareness",
    totalQuestions: 20,
    maxScore: 80,
    accentText: "text-amber-700",
    accentBg: "bg-amber-50",
    accentBorder: "border-amber-200",
  },
  {
    key: "ie",
    label: "I & E",
    fullName: "Innovation & Entrepreneurship",
    totalQuestions: 20,
    maxScore: 80,
    accentText: "text-rose-700",
    accentBg: "bg-rose-50",
    accentBorder: "border-rose-200",
  },
];

interface SectionInput {
  correct: number | "";
  wrong: number | "";
}

const emptySection: SectionInput = {
  correct: "",
  wrong: "",
};

type FallbackTab = "none" | "html" | "manual";

function estimateCmatPercentileRange(
  rawScore: number,
  shift: CmatShiftKey = "overall"
): { range: string; tierLabel: string; colleges: string } {
  let score = rawScore;
  if (shift === "shift1") score = rawScore * 1.015;
  if (shift === "shift2") score = rawScore * 0.99;

  if (score >= 340) {
    return {
      range: "99.9 – 100 %ile",
      tierLabel: "Top 0.1% Elite Bracket (Admission 2027)",
      colleges: "JBIMS Mumbai (MMS/MSc Finance), SIMSREE Mumbai, PUMBA Pune",
    };
  }
  if (score >= 305) {
    return {
      range: "99.5 – 99.8 %ile",
      tierLabel: "Tier 1 Merit Bracket (Admission 2027)",
      colleges: "SIMSREE Mumbai, GIM Goa, K J Somaiya Mumbai, Great Lakes Chennai",
    };
  }
  if (score >= 275) {
    return {
      range: "99.0 – 99.4 %ile",
      tierLabel: "Premier B-School Calls (Admission 2027)",
      colleges: "GIM Goa, K J Somaiya, Great Lakes, Welingkar Mumbai, NIBM Pune",
    };
  }
  if (score >= 245) {
    return {
      range: "95.0 – 98.9 %ile",
      tierLabel: "Strong PGDM Shortlist Bracket",
      colleges: "Great Lakes Gurgaon, Welingkar Bangalore, BIMTECH, XIME, NL Dalmia, NIA Pune",
    };
  }
  if (score >= 210) {
    return {
      range: "90.0 – 94.9 %ile",
      tierLabel: "Competitive Tier-2 B-School Bracket",
      colleges: "BIMTECH Noida, Jaipuria Noida/Lucknow, Balaji (BIMM) Pune, SIESCOMS, XISS Ranchi",
    };
  }
  if (score >= 170) {
    return {
      range: "80.0 – 89.9 %ile",
      tierLabel: "High-ROI PGDM Admission Bracket",
      colleges: "Jaipuria Institute, NDIM Delhi, JIMS Rohini, ITM Navi Mumbai, IPE Hyderabad",
    };
  }
  if (score >= 135) {
    return {
      range: "70.0 – 79.9 %ile",
      tierLabel: "Metro Private PGDM Options",
      colleges: "NDIM New Delhi, SOIL Gurgaon, Alliance Bangalore, IBA Bangalore, PIBM Pune",
    };
  }
  if (score >= 95) {
    return {
      range: "50.0 – 69.9 %ile",
      tierLabel: "AICTE PGDM & Regional Universities",
      colleges: "Regional Private Universities & Profile-Based PGDM Programs (2027 Intake)",
    };
  }
  if (score > 0) {
    return {
      range: "20.0 – 49.9 %ile",
      tierLabel: "Profile & Merit Backup Options",
      colleges: "Consider Direct PGDM / MAT / ATMA / State CET Backup Routes for 2027",
    };
  }
  return {
    range: "Below 20 %ile",
    tierLabel: "Alternative Exam / Profile Admission Recommended",
    colleges: "Explore MAT, ATMA, or Profile-Based MBA/PGDM Admissions 2027",
  };
}

export function CmatScoreCalculator() {
  const urlInputRef = useRef<HTMLInputElement>(null);

  const [responseUrl, setResponseUrl] = useState("");
  const [pageHtml, setPageHtml] = useState("");
  const [urlError, setUrlError] = useState("");
  const [clipboardMessage, setClipboardMessage] = useState("");

  const [showHowToGetLink, setShowHowToGetLink] = useState(false);
  const [fallbackTab, setFallbackTab] = useState<FallbackTab>("none");
  const [isLoading, setIsLoading] = useState(false);
  const [hasResult, setHasResult] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [isSubmittingLead, setIsSubmittingLead] = useState(false);
  const [leadError, setLeadError] = useState("");
  const [leadData, setLeadData] = useState({
    name: "",
    number: "",
    email: "",
    location: "",
  });
  const [resultSource, setResultSource] = useState<"url" | "html" | "manual">("url");
  const [selectedShift, setSelectedShift] = useState<CmatShiftKey>("overall");

  const [sections, setSections] = useState<Record<CmatSectionKey, SectionInput>>({
    qt: { ...emptySection },
    lr: { ...emptySection },
    lc: { ...emptySection },
    ga: { ...emptySection },
    ie: { ...emptySection },
  });

  // Autofocus on desktop only (>= 768px) so mobile doesn't pop up the keyboard on load
  useEffect(() => {
    if (typeof window !== "undefined" && window.innerWidth >= 768) {
      const raf = window.requestAnimationFrame(() => {
        urlInputRef.current?.focus({ preventScroll: true });
      });
      return () => window.cancelAnimationFrame(raf);
    }
  }, []);

  const computed = useMemo(() => {
    const breakdown = SECTIONS.map((sect) => {
      const inp = sections[sect.key];
      const correct = Number(inp.correct) || 0;
      const wrong = Number(inp.wrong) || 0;
      const unattempted = Math.max(0, sect.totalQuestions - correct - wrong);
      const rawScore = correct * 4 - wrong * 1;
      const attempted = correct + wrong;
      const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;

      return {
        ...sect,
        correct,
        wrong,
        unattempted,
        rawScore,
        accuracy,
      };
    });

    const totalRaw = breakdown.reduce((sum, s) => sum + s.rawScore, 0);
    const totalCorrect = breakdown.reduce((sum, s) => sum + s.correct, 0);
    const totalWrong = breakdown.reduce((sum, s) => sum + s.wrong, 0);
    const totalUnattempted = breakdown.reduce((sum, s) => sum + s.unattempted, 0);
    const totalAttempted = totalCorrect + totalWrong;
    const overallAccuracy =
      totalAttempted > 0 ? Math.round((totalCorrect / totalAttempted) * 100) : 0;
    const prediction = estimateCmatPercentileRange(totalRaw, selectedShift);

    return {
      breakdown,
      totalRaw,
      totalCorrect,
      totalWrong,
      totalUnattempted,
      overallAccuracy,
      percentileRange: prediction.range,
      tierLabel: prediction.tierLabel,
      eligibleColleges: prediction.colleges,
    };
  }, [sections, selectedShift]);

  const applyServerResult = (data: any, source: "url" | "html") => {
    if (data?.sections) {
      setSections({
        qt: {
          correct: data.sections.qt?.correct ?? 0,
          wrong: data.sections.qt?.wrong ?? 0,
        },
        lr: {
          correct: data.sections.lr?.correct ?? 0,
          wrong: data.sections.lr?.wrong ?? 0,
        },
        lc: {
          correct: data.sections.lc?.correct ?? 0,
          wrong: data.sections.lc?.wrong ?? 0,
        },
        ga: {
          correct: data.sections.ga?.correct ?? 0,
          wrong: data.sections.ga?.wrong ?? 0,
        },
        ie: {
          correct: data.sections.ie?.correct ?? 0,
          wrong: data.sections.ie?.wrong ?? 0,
        },
      });
    }
    if (data?.detectedShift) {
      setSelectedShift(data.detectedShift);
    }
    setResultSource(source);
    setHasResult(true);
    setIsUnlocked(false);
    setLeadError("");
    setUrlError("");
  };

  const handlePasteFromClipboard = async () => {
    setClipboardMessage("");
    setUrlError("");
    if (typeof navigator === "undefined" || !navigator.clipboard?.readText) {
      setClipboardMessage(
        "Clipboard paste isn't supported here — long-press or Ctrl+V inside the box."
      );
      urlInputRef.current?.focus();
      return;
    }
    try {
      const text = await navigator.clipboard.readText();
      if (!text.trim()) {
        setClipboardMessage(
          "Your clipboard looks empty. Copy your CMAT response sheet link first."
        );
        return;
      }
      setResponseUrl(text.trim());
    } catch {
      setClipboardMessage(
        "Clipboard permission was blocked — tap the box and paste directly."
      );
      urlInputRef.current?.focus();
    }
  };

  const handleCheckUrlScore = async (e: React.FormEvent) => {
    e.preventDefault();
    setClipboardMessage("");
    const validation = validateCmatResponseUrl(responseUrl);
    if (!validation.valid || !validation.normalizedUrl) {
      setUrlError(
        validation.error || "Please enter a valid CMAT 2027 response sheet URL."
      );
      return;
    }

    setIsLoading(true);
    setUrlError("");

    try {
      const res = await fetch("/api/analyze-cmat-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: validation.normalizedUrl }),
      });

      const payload = await res.json();
      if (!res.ok) {
        setUrlError(
          payload?.error ||
            "Could not fetch your NTA response sheet directly. Try 'Paste HTML source' below."
        );
        if (payload?.suggestHtmlFallback) {
          setFallbackTab("html");
        }
        return;
      }

      applyServerResult(payload.data, "url");
    } catch {
      setUrlError(
        "Unable to connect right now. Try 'Paste HTML source' below or enter marks manually."
      );
      setFallbackTab("html");
    } finally {
      setIsLoading(false);
    }
  };

  const handleParseHtml = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pageHtml.trim()) {
      setUrlError("Please paste the HTML source of your CMAT response sheet first.");
      return;
    }

    setIsLoading(true);
    setUrlError("");

    try {
      // Parse client-side first for instant zero-latency evaluation
      const localParsed = parseCmatResponseSheetHtml(pageHtml);
      if (localParsed.ok) {
        applyServerResult(localParsed.data, "html");
        return;
      }

      // Fallback to API endpoint if needed
      const res = await fetch("/api/analyze-cmat-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ html: pageHtml }),
      });

      const payload = await res.json();
      if (!res.ok) {
        setUrlError(
          payload?.error ||
            localParsed.error ||
            "Could not find CMAT score data in that HTML."
        );
        return;
      }

      applyServerResult(payload.data, "html");
    } catch {
      setUrlError(
        "Could not parse that HTML. Please check that you copied the complete page source."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const updateManualField = (
    section: CmatSectionKey,
    field: keyof SectionInput,
    value: string
  ) => {
    if (value === "") {
      setSections((prev) => ({
        ...prev,
        [section]: { ...prev[section], [field]: "" },
      }));
      return;
    }

    const num = parseInt(value, 10);
    if (isNaN(num) || num < 0) return;

    const sect = SECTIONS.find((s) => s.key === section)!;
    const cur = sections[section];
    const other = field === "correct" ? "wrong" : "correct";
    const maxAllowed = Math.max(0, sect.totalQuestions - (Number(cur[other]) || 0));

    setSections((prev) => ({
      ...prev,
      [section]: { ...prev[section], [field]: Math.min(num, maxAllowed) },
    }));
  };

  const stepManualField = (
    section: CmatSectionKey,
    field: keyof SectionInput,
    delta: number
  ) => {
    const curVal = Number(sections[section][field]) || 0;
    updateManualField(section, field, String(Math.max(0, curVal + delta)));
  };

  const handleCalculateManual = (e: React.FormEvent) => {
    e.preventDefault();
    setUrlError("");
    setResultSource("manual");
    setHasResult(true);
    setIsUnlocked(false);
    setLeadError("");
  };

  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = leadData.name.trim();
    const number = leadData.number.trim();
    const email = leadData.email.trim();
    const location = leadData.location.trim();

    if (!name) {
      setLeadError("Please enter your full name.");
      return;
    }
    const digits = number.replace(/\D/g, "");
    if (digits.length < 10) {
      setLeadError("Please enter a valid 10-digit mobile / WhatsApp number.");
      return;
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setLeadError("Please enter a valid email address.");
      return;
    }
    if (!location) {
      setLeadError("Please enter your city / location.");
      return;
    }

    setLeadError("");
    setIsSubmittingLead(true);

    try {
      await submitLead({
        name,
        number,
        email,
        location,
        source: "CMAT 2027 Score Calculator",
        category: "calculator",
        targetExam: "CMAT 2027",
        slot: selectedShift,
        score: computed.totalRaw,
        percentile: computed.percentileRange,
        details: {
          rawScore: computed.totalRaw,
          percentileRange: computed.percentileRange,
          shift: selectedShift,
          accuracy: computed.overallAccuracy,
          resultSource,
          qtScore: computed.breakdown.find((s) => s.key === "qt")?.rawScore ?? 0,
          lrScore: computed.breakdown.find((s) => s.key === "lr")?.rawScore ?? 0,
          lcScore: computed.breakdown.find((s) => s.key === "lc")?.rawScore ?? 0,
          gaScore: computed.breakdown.find((s) => s.key === "ga")?.rawScore ?? 0,
          ieScore: computed.breakdown.find((s) => s.key === "ie")?.rawScore ?? 0,
        },
        timestamp: new Date().toISOString(),
      });
    } catch {
      // Never block score display if webhook/network fails
    } finally {
      setIsSubmittingLead(false);
      setIsUnlocked(true);
    }
  };

  const handleReset = () => {
    setResponseUrl("");
    setPageHtml("");
    setUrlError("");
    setClipboardMessage("");
    setHasResult(false);
    setIsUnlocked(false);
    setLeadError("");
    setFallbackTab("none");
    setSelectedShift("overall");
    setSections({
      qt: { ...emptySection },
      lr: { ...emptySection },
      lc: { ...emptySection },
      ga: { ...emptySection },
      ie: { ...emptySection },
    });
    if (typeof window !== "undefined" && window.innerWidth >= 768) {
      setTimeout(() => urlInputRef.current?.focus(), 50);
    }
  };

  const toggleFallbackTab = (tab: Exclude<FallbackTab, "none">) => {
    setUrlError("");
    setFallbackTab((prev) => (prev === tab ? "none" : tab));
  };

  return (
    <div id="cmat-calculator-app" className="w-full max-w-[640px] mx-auto">
      {!hasResult ? (
        /* ── PRIMARY ABOVE-THE-FOLD SCREEN ── */
        <div className="space-y-4">
          <form onSubmit={handleCheckUrlScore} noValidate className="space-y-3">
            {/* Large URL Input Box with Clipboard Paste Button */}
            <div className="relative flex items-center">
              <label htmlFor="cmat-response-sheet-input" className="sr-only">
                Paste your CMAT 2027 response sheet URL here
              </label>
              <input
                ref={urlInputRef}
                id="cmat-response-sheet-input"
                type="url"
                inputMode="url"
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                value={responseUrl}
                onChange={(e) => {
                  setResponseUrl(e.target.value);
                  if (urlError) setUrlError("");
                }}
                placeholder="Paste your CMAT 2027 response sheet URL here"
                className="w-full h-14 pl-3.5 pr-13 rounded-2xl bg-white border-2 border-slate-300 text-base text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-700 focus:ring-4 focus:ring-blue-600/10 transition-all shadow-xs"
              />
              <button
                type="button"
                onClick={handlePasteFromClipboard}
                aria-label="Paste URL from clipboard"
                title="Paste from clipboard"
                className="absolute right-2 h-10 w-10 rounded-xl bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-700 flex items-center justify-center transition-colors cursor-pointer"
              >
                <ClipboardPaste className="w-5 h-5" />
              </button>
            </div>

            {clipboardMessage && (
              <p className="text-sm text-slate-600 px-1">{clipboardMessage}</p>
            )}

            {/* Friendly Inline Validation Error */}
            {urlError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-medium"
              >
                <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                <span>{urlError}</span>
              </div>
            )}

            {/* Big Primary Button (>= 48px tall, high-contrast) */}
            <button
              type="submit"
              id="scan-cmat-key-btn"
              disabled={isLoading}
              className="w-full min-h-[52px] px-6 py-3.5 rounded-2xl bg-blue-700 hover:bg-blue-800 active:scale-[0.99] text-white font-display font-bold text-base tracking-tight shadow-md shadow-blue-700/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Checking your CMAT response sheet...</span>
                </>
              ) : (
                <span>Check My Score</span>
              )}
            </button>

            {/* Privacy Assurance Line */}
            <p className="text-center text-sm text-slate-500">
              Your response link is used only to calculate your score out of 400 and is not saved.
            </p>
          </form>

          {/* Small "How to get your link" Accordion */}
          <div className="text-center pt-1">
            <button
              type="button"
              onClick={() => setShowHowToGetLink((prev) => !prev)}
              aria-expanded={showHowToGetLink}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-900 py-1 px-2 cursor-pointer"
            >
              <HelpCircle className="w-4 h-4" />
              <span>How to get your NTA CMAT response sheet link</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform ${showHowToGetLink ? "rotate-180" : ""}`}
              />
            </button>

            {showHowToGetLink && (
              <div className="mt-2 text-left bg-white border border-slate-200 rounded-2xl p-4 text-sm text-slate-700 space-y-1.5 shadow-xs">
                <p className="font-bold text-slate-900">
                  Get your CMAT 2027 response sheet URL in 3 steps:
                </p>
                <ol className="list-decimal pl-5 space-y-1">
                  <li>
                    Log in at <strong>exams.nta.ac.in/CMAT</strong> or{" "}
                    <strong>cmat.nta.nic.in</strong> using your Application Number &amp; DOB/Password.
                  </li>
                  <li>
                    Click <strong>View / Challenge Answer Key &amp; Response Sheet</strong>.
                  </li>
                  <li>
                    Copy the response sheet URL from your browser address bar and paste it above — or enter your section-wise counts manually below.
                  </li>
                </ol>
              </div>
            )}
          </div>

          {/* Fallback Tabs (Collapsed by Default) */}
          <div className="pt-2 border-t border-slate-200/80">
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                id="cmat-tab-source-mode"
                aria-expanded={fallbackTab === "html"}
                onClick={() => toggleFallbackTab("html")}
                className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold border transition-colors cursor-pointer ${
                  fallbackTab === "html"
                    ? "bg-slate-900 text-white border-slate-900"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                }`}
              >
                <FileCode2 className="w-4 h-4" />
                <span>Paste HTML source</span>
              </button>

              <button
                type="button"
                id="cmat-tab-manual-mode"
                aria-expanded={fallbackTab === "manual"}
                onClick={() => toggleFallbackTab("manual")}
                className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold border transition-colors cursor-pointer ${
                  fallbackTab === "manual"
                    ? "bg-slate-900 text-white border-slate-900"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                }`}
              >
                <Sliders className="w-4 h-4" />
                <span>Enter marks manually</span>
              </button>
            </div>

            {/* Fallback 1: Paste HTML source */}
            {fallbackTab === "html" && (
              <form
                onSubmit={handleParseHtml}
                className="mt-4 bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3 shadow-xs text-left"
              >
                <div>
                  <h2 className="font-display text-base font-bold text-slate-900">
                    Paste HTML source
                  </h2>
                  <p className="text-sm text-slate-600 mt-0.5">
                    Open your CMAT response sheet link, view page source (
                    <kbd className="font-mono text-xs bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded">
                      Ctrl+U
                    </kbd>{" "}
                    on desktop or{" "}
                    <code className="font-mono text-xs bg-slate-100 px-1 py-0.5 rounded">
                      view-source:
                    </code>{" "}
                    before the URL on mobile), select all, and paste below.
                  </p>
                </div>

                <textarea
                  id="cmat-page-source-input"
                  value={pageHtml}
                  onChange={(e) => setPageHtml(e.target.value)}
                  placeholder="<!DOCTYPE html><html>..."
                  rows={5}
                  className="w-full rounded-xl bg-slate-50 border border-slate-300 p-3 font-mono text-base text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-600/15"
                />

                <button
                  type="submit"
                  id="cmat-parse-source-btn"
                  disabled={isLoading}
                  className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-display font-bold text-base transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Checking HTML...</span>
                    </>
                  ) : (
                    <span>Check Score from HTML</span>
                  )}
                </button>
              </form>
            )}

            {/* Fallback 2: Enter marks manually */}
            {fallbackTab === "manual" && (
              <form
                onSubmit={handleCalculateManual}
                className="mt-4 space-y-3 text-left"
              >
                {SECTIONS.map((sect) => {
                  const cur = sections[sect.key];
                  return (
                    <div
                      key={sect.key}
                      className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3 shadow-xs"
                    >
                      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                        <div>
                          <span className={`font-display font-bold text-base ${sect.accentText}`}>
                            {sect.label}
                          </span>
                          <span className="text-sm text-slate-500 ml-2">
                            {sect.fullName} · {sect.totalQuestions} Qs · {sect.maxScore} marks
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {[
                          { field: "correct" as const, label: "Correct (+4)", max: sect.totalQuestions },
                          { field: "wrong" as const, label: "Wrong (−1)", max: sect.totalQuestions },
                        ].map((item) => (
                          <div
                            key={item.field}
                            className="flex items-center justify-between bg-slate-50 border border-slate-200/80 rounded-xl px-3 py-2"
                          >
                            <label
                              htmlFor={`${sect.key}-${item.field}`}
                              className="text-sm font-medium text-slate-800"
                            >
                              {item.label}
                            </label>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                aria-label={`Decrease ${sect.label} ${item.label}`}
                                onClick={() => stepManualField(sect.key, item.field, -1)}
                                className="w-9 h-9 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-100 cursor-pointer"
                              >
                                <Minus className="w-4 h-4" />
                              </button>
                              <input
                                id={`${sect.key}-${item.field}`}
                                type="number"
                                inputMode="numeric"
                                min={0}
                                max={item.max}
                                value={cur[item.field]}
                                onChange={(e) =>
                                  updateManualField(sect.key, item.field, e.target.value)
                                }
                                placeholder="0"
                                className="w-14 h-9 rounded-lg bg-white border border-slate-200 text-center font-mono text-base font-bold text-slate-900"
                              />
                              <button
                                type="button"
                                aria-label={`Increase ${sect.label} ${item.label}`}
                                onClick={() => stepManualField(sect.key, item.field, 1)}
                                className="w-9 h-9 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-100 cursor-pointer"
                              >
                                <Plus className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}

                <button
                  type="submit"
                  className="w-full min-h-[48px] px-6 py-3 rounded-2xl bg-blue-700 hover:bg-blue-800 text-white font-display font-bold text-base transition-colors cursor-pointer"
                >
                  Calculate My CMAT 2027 Score
                </button>
              </form>
            )}
          </div>
        </div>
      ) : !isUnlocked ? (
        /* ── STUDENT DETAILS GATE BEFORE REVEALING SCORE ── */
        <div
          id="cmat-lead-gate"
          className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-7 shadow-sm space-y-5 text-left"
        >
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-1 rounded-full mb-2">
                <Lock className="w-3.5 h-3.5" /> Score Ready
              </span>
              <h2 className="font-display text-xl sm:text-2xl font-black text-slate-950 tracking-tight">
                Enter your details to view your CMAT 2027 score
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Get your raw score out of 400, predicted CMAT 2027 percentile, and Admission 2027 college shortlist.
              </p>
            </div>
            <div className="hidden sm:flex flex-col items-end shrink-0 bg-slate-50 border border-slate-200 rounded-2xl px-4 py-2.5">
              <span className="text-[11px] font-mono font-bold uppercase text-slate-500">
                Raw Score
              </span>
              <span className="text-2xl font-display font-black text-slate-900 blur-[5px] select-none tabular-nums">
                {computed.totalRaw} / 400
              </span>
            </div>
          </div>

          <form onSubmit={handleLeadSubmit} noValidate className="space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="cmat-lead-name"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                >
                  Full Name *
                </label>
                <div className="relative flex items-center">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
                  <input
                    id="cmat-lead-name"
                    type="text"
                    required
                    autoComplete="name"
                    value={leadData.name}
                    onChange={(e) => {
                      setLeadData((prev) => ({ ...prev, name: e.target.value }));
                      if (leadError) setLeadError("");
                    }}
                    placeholder="Enter your full name"
                    className="w-full h-12 pl-10 pr-3.5 rounded-xl bg-slate-50 border border-slate-300 text-base text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-600/15"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="cmat-lead-number"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                >
                  Mobile / WhatsApp Number *
                </label>
                <div className="relative flex items-center">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
                  <input
                    id="cmat-lead-number"
                    type="tel"
                    inputMode="tel"
                    required
                    autoComplete="tel"
                    value={leadData.number}
                    onChange={(e) => {
                      setLeadData((prev) => ({ ...prev, number: e.target.value }));
                      if (leadError) setLeadError("");
                    }}
                    placeholder="10-digit mobile number"
                    className="w-full h-12 pl-10 pr-3.5 rounded-xl bg-slate-50 border border-slate-300 text-base text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-600/15"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="cmat-lead-email"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                >
                  Email Address *
                </label>
                <div className="relative flex items-center">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
                  <input
                    id="cmat-lead-email"
                    type="email"
                    inputMode="email"
                    required
                    autoComplete="email"
                    value={leadData.email}
                    onChange={(e) => {
                      setLeadData((prev) => ({ ...prev, email: e.target.value }));
                      if (leadError) setLeadError("");
                    }}
                    placeholder="you@example.com"
                    className="w-full h-12 pl-10 pr-3.5 rounded-xl bg-slate-50 border border-slate-300 text-base text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-600/15"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="cmat-lead-location"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                >
                  City / Location *
                </label>
                <div className="relative flex items-center">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
                  <input
                    id="cmat-lead-location"
                    type="text"
                    required
                    autoComplete="address-level2"
                    value={leadData.location}
                    onChange={(e) => {
                      setLeadData((prev) => ({ ...prev, location: e.target.value }));
                      if (leadError) setLeadError("");
                    }}
                    placeholder="e.g. Delhi, Mumbai, Pune"
                    className="w-full h-12 pl-10 pr-3.5 rounded-xl bg-slate-50 border border-slate-300 text-base text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-600/15"
                  />
                </div>
              </div>
            </div>

            {leadError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-medium"
              >
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{leadError}</span>
              </div>
            )}

            <button
              type="submit"
              id="cmat-unlock-score-btn"
              disabled={isSubmittingLead}
              className="w-full min-h-[52px] px-6 py-3.5 rounded-2xl bg-blue-700 hover:bg-blue-800 active:scale-[0.99] text-white font-display font-bold text-base tracking-tight shadow-md shadow-blue-700/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {isSubmittingLead ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Unlocking your CMAT 2027 score...</span>
                </>
              ) : (
                <>
                  <span>View My CMAT 2027 Score</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setHasResult(false);
                setLeadError("");
              }}
              className="w-full text-xs font-semibold text-slate-500 hover:text-slate-900 py-1 text-center cursor-pointer"
            >
              ← Back to edit response sheet or marks
            </button>
          </form>
        </div>
      ) : (
        /* ── RESULT CARD ── */
        <div
          id="live-scorecard"
          className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-7 shadow-sm space-y-6"
        >
          {/* Overall Raw Score + Estimated Percentile Range */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200">
            <div>
              <span className="text-sm font-semibold text-slate-500 block">
                Your CMAT 2027 Raw Score
              </span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-5xl sm:text-6xl font-display font-black tracking-tight tabular-nums text-slate-950">
                  {computed.totalRaw}
                </span>
                <span className="text-xl font-mono font-bold text-slate-400">
                  / 400
                </span>
              </div>
              <p className="text-sm text-slate-500 mt-1">
                +4 correct · −1 wrong · {computed.overallAccuracy}% accuracy across{" "}
                {computed.totalCorrect + computed.totalWrong} attempts
              </p>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 sm:text-right shrink-0">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-blue-700 block">
                Expected CMAT 2027 %ile
              </span>
              <span className="text-2xl font-display font-black text-slate-950 tabular-nums block mt-0.5">
                {computed.percentileRange}
              </span>
              <span className="text-xs font-semibold text-slate-600 block mt-1">
                Estimate only, not the official NTA percentile
              </span>
            </div>
          </div>

          {/* Shift Adjuster (Optional, compact) */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className="font-semibold text-slate-700">Exam Shift:</span>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { key: "overall", label: "Overall" },
                  { key: "shift1", label: "Shift 1 (Morning)" },
                  { key: "shift2", label: "Shift 2 (Afternoon)" },
                ] as const
              ).map((s) => (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => setSelectedShift(s.key)}
                  className={`px-3 py-1.5 rounded-xl text-sm font-semibold border transition-colors cursor-pointer ${
                    selectedShift === s.key
                      ? "bg-slate-900 text-white border-slate-900"
                      : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Eligible MBA Admission 2027 Colleges Preview */}
          <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-800 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5" /> {computed.tierLabel}
              </span>
              <Link
                href="/book-session/"
                className="text-xs font-bold text-emerald-800 hover:text-emerald-950 underline flex items-center gap-1"
              >
                Free Shortlist Call <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
            <p className="text-sm font-bold text-slate-900">
              {computed.eligibleColleges}
            </p>
          </div>

          {/* Section-Wise Breakdown */}
          <div className="space-y-3">
            <h2 className="font-display text-base font-bold text-slate-900">
              Section-Wise CMAT Breakdown (5 Sections × 80 Marks)
            </h2>

            <div className="grid grid-cols-1 gap-3">
              {computed.breakdown.map((sect) => (
                <div
                  key={sect.key}
                  className="bg-slate-50/80 border border-slate-200/90 rounded-2xl p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className={`font-display font-black text-base ${sect.accentText}`}>
                          {sect.label}
                        </span>
                        <span className="text-sm text-slate-500">
                          ({sect.totalQuestions} Qs, {sect.maxScore} marks)
                        </span>
                      </div>
                      <p className="text-xs text-slate-500">{sect.fullName}</p>
                    </div>
                    <div
                      className={`px-3 py-1 rounded-xl border font-mono font-black text-base tabular-nums ${sect.accentBg} ${sect.accentText} ${sect.accentBorder}`}
                    >
                      {sect.rawScore} / {sect.maxScore}
                    </div>
                  </div>

                  {/* Correct / Wrong / Unattempted counts */}
                  <div className="grid grid-cols-3 gap-2 pt-1">
                    <div className="bg-white border border-slate-200/80 rounded-xl px-3 py-2 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <div>
                        <span className="text-xs text-slate-500 block leading-none">
                          Correct
                        </span>
                        <span className="font-mono font-bold text-base text-slate-900 tabular-nums">
                          {sect.correct}
                        </span>
                      </div>
                    </div>

                    <div className="bg-white border border-slate-200/80 rounded-xl px-3 py-2 flex items-center gap-2">
                      <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                      <div>
                        <span className="text-xs text-slate-500 block leading-none">
                          Wrong
                        </span>
                        <span className="font-mono font-bold text-base text-slate-900 tabular-nums">
                          {sect.wrong}
                        </span>
                      </div>
                    </div>

                    <div className="bg-white border border-slate-200/80 rounded-xl px-3 py-2 flex items-center gap-2">
                      <MinusCircle className="w-4 h-4 text-slate-400 shrink-0" />
                      <div>
                        <span className="text-xs text-slate-500 block leading-none">
                          Unattempted
                        </span>
                        <span className="font-mono font-bold text-base text-slate-900 tabular-nums">
                          {sect.unattempted}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {resultSource === "manual" && (
            <p className="text-xs text-slate-500">
              Calculated from your manual inputs across all 5 CMAT sections.
            </p>
          )}

          {/* Reset Button */}
          <button
            type="button"
            id="cmat-reset-calculator-btn"
            onClick={handleReset}
            className="w-full min-h-[48px] px-5 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-display font-bold text-base transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Check another CMAT response sheet</span>
          </button>
        </div>
      )}
    </div>
  );
}
