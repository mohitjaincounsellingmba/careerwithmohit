"use client";

import { useState, useMemo, useEffect, useRef } from "react";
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
} from "lucide-react";
import {
  validateCatResponseUrl,
  type SectionKey,
  type SlotKey,
} from "@/lib/cat-response-parser";

// ─── Official CAT 2026 Exam Pattern (66 Qs · 198 Marks) ──────────────────────
const SECTIONS: Array<{
  key: SectionKey;
  label: string;
  fullName: string;
  totalQuestions: number;
  totalMcq: number;
  totalTita: number;
  maxScore: number;
  accentText: string;
  accentBg: string;
  accentBorder: string;
}> = [
  {
    key: "varc",
    label: "VARC",
    fullName: "Verbal Ability & Reading Comprehension",
    totalQuestions: 24,
    totalMcq: 19,
    totalTita: 5,
    maxScore: 72,
    accentText: "text-violet-700",
    accentBg: "bg-violet-50",
    accentBorder: "border-violet-200",
  },
  {
    key: "dilr",
    label: "DILR",
    fullName: "Data Interpretation & Logical Reasoning",
    totalQuestions: 20,
    totalMcq: 16,
    totalTita: 4,
    maxScore: 60,
    accentText: "text-sky-700",
    accentBg: "bg-sky-50",
    accentBorder: "border-sky-200",
  },
  {
    key: "qa",
    label: "QA",
    fullName: "Quantitative Aptitude",
    totalQuestions: 22,
    totalMcq: 14,
    totalTita: 8,
    maxScore: 66,
    accentText: "text-emerald-700",
    accentBg: "bg-emerald-50",
    accentBorder: "border-emerald-200",
  },
];

interface SectionInput {
  correctMcq: number | "";
  wrongMcq: number | "";
  correctTita: number | "";
  wrongTita: number | "";
}

const emptySection: SectionInput = {
  correctMcq: "",
  wrongMcq: "",
  correctTita: "",
  wrongTita: "",
};

type FallbackTab = "none" | "html" | "manual";

function estimatePercentileRange(rawScore: number, slot: SlotKey = "general"): string {
  let score = rawScore;
  if (slot === "slot2") score = rawScore * 1.015;
  if (slot === "slot3") score = rawScore * 1.03;

  if (score >= 115) return "99.9 – 100 %ile";
  if (score >= 105) return "99.7 – 99.9 %ile";
  if (score >= 95) return "99.5 – 99.7 %ile";
  if (score >= 82) return "99.0 – 99.4 %ile";
  if (score >= 75) return "98.0 – 98.9 %ile";
  if (score >= 60) return "95.0 – 97.9 %ile";
  if (score >= 48) return "90.0 – 94.9 %ile";
  if (score >= 38) return "85.0 – 89.9 %ile";
  if (score >= 32) return "80.0 – 84.9 %ile";
  if (score >= 22) return "70.0 – 79.9 %ile";
  if (score >= 14) return "50.0 – 69.9 %ile";
  if (score > 0) return "20.0 – 49.9 %ile";
  return "Below 20 %ile";
}

export function CatScoreCalculator() {
  const urlInputRef = useRef<HTMLInputElement>(null);

  const [responseUrl, setResponseUrl] = useState("");
  const [pageHtml, setPageHtml] = useState("");
  const [urlError, setUrlError] = useState("");
  const [clipboardMessage, setClipboardMessage] = useState("");

  const [showHowToGetLink, setShowHowToGetLink] = useState(false);
  const [fallbackTab, setFallbackTab] = useState<FallbackTab>("none");
  const [isLoading, setIsLoading] = useState(false);
  const [hasResult, setHasResult] = useState(false);
  const [resultSource, setResultSource] = useState<"url" | "html" | "manual">("url");
  const [selectedSlot, setSelectedSlot] = useState<SlotKey>("general");

  const [sections, setSections] = useState<Record<SectionKey, SectionInput>>({
    varc: { ...emptySection },
    dilr: { ...emptySection },
    qa: { ...emptySection },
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
      const cMcq = Number(inp.correctMcq) || 0;
      const wMcq = Number(inp.wrongMcq) || 0;
      const cTita = Number(inp.correctTita) || 0;
      const wTita = Number(inp.wrongTita) || 0;

      const correct = cMcq + cTita;
      const wrong = wMcq + wTita;
      const unattempted = Math.max(0, sect.totalQuestions - correct - wrong);
      const rawScore = cMcq * 3 - wMcq * 1 + cTita * 3;

      return {
        ...sect,
        cMcq,
        wMcq,
        cTita,
        wTita,
        correct,
        wrong,
        unattempted,
        rawScore,
      };
    });

    const totalRaw = breakdown.reduce((sum, s) => sum + s.rawScore, 0);
    const totalCorrect = breakdown.reduce((sum, s) => sum + s.correct, 0);
    const totalWrong = breakdown.reduce((sum, s) => sum + s.wrong, 0);
    const totalUnattempted = breakdown.reduce((sum, s) => sum + s.unattempted, 0);
    const percentileRange = estimatePercentileRange(totalRaw, selectedSlot);

    return {
      breakdown,
      totalRaw,
      totalCorrect,
      totalWrong,
      totalUnattempted,
      percentileRange,
    };
  }, [sections, selectedSlot]);

  const applyServerResult = (data: any, source: "url" | "html") => {
    if (data?.sections) {
      setSections({
        varc: {
          correctMcq: data.sections.varc.correctMcq ?? 0,
          wrongMcq: data.sections.varc.wrongMcq ?? 0,
          correctTita: data.sections.varc.correctTita ?? 0,
          wrongTita: data.sections.varc.wrongTita ?? 0,
        },
        dilr: {
          correctMcq: data.sections.dilr.correctMcq ?? 0,
          wrongMcq: data.sections.dilr.wrongMcq ?? 0,
          correctTita: data.sections.dilr.correctTita ?? 0,
          wrongTita: data.sections.dilr.wrongTita ?? 0,
        },
        qa: {
          correctMcq: data.sections.qa.correctMcq ?? 0,
          wrongMcq: data.sections.qa.wrongMcq ?? 0,
          correctTita: data.sections.qa.correctTita ?? 0,
          wrongTita: data.sections.qa.wrongTita ?? 0,
        },
      });
    }
    if (data?.detectedSlot) {
      setSelectedSlot(data.detectedSlot);
    }
    setResultSource(source);
    setHasResult(true);
    setUrlError("");
  };

  const handlePasteFromClipboard = async () => {
    setClipboardMessage("");
    setUrlError("");
    if (typeof navigator === "undefined" || !navigator.clipboard?.readText) {
      setClipboardMessage("Clipboard paste isn't supported here — long-press or Ctrl+V inside the box.");
      urlInputRef.current?.focus();
      return;
    }
    try {
      const text = await navigator.clipboard.readText();
      if (!text.trim()) {
        setClipboardMessage("Your clipboard looks empty. Copy your CAT response sheet link first.");
        return;
      }
      setResponseUrl(text.trim());
    } catch {
      setClipboardMessage("Clipboard permission was blocked — tap the box and paste directly.");
      urlInputRef.current?.focus();
    }
  };

  const handleCheckUrlScore = async (e: React.FormEvent) => {
    e.preventDefault();
    setClipboardMessage("");
    const validation = validateCatResponseUrl(responseUrl);
    if (!validation.valid || !validation.normalizedUrl) {
      setUrlError(validation.error || "Please enter a valid CAT response sheet URL.");
      return;
    }

    setIsLoading(true);
    setUrlError("");

    try {
      const res = await fetch("/api/analyze-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: validation.normalizedUrl }),
      });

      const payload = await res.json();
      if (!res.ok) {
        setUrlError(
          payload?.error ||
            "Could not fetch your response sheet directly. Try 'Paste HTML source' below."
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
      setUrlError("Please paste the HTML source of your response sheet first.");
      return;
    }

    setIsLoading(true);
    setUrlError("");

    try {
      const res = await fetch("/api/analyze-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ html: pageHtml }),
      });

      const payload = await res.json();
      if (!res.ok) {
        setUrlError(payload?.error || "Could not find CAT score data in that HTML.");
        return;
      }

      applyServerResult(payload.data, "html");
    } catch {
      setUrlError("Could not parse that HTML. Please check that you copied the complete page source.");
    } finally {
      setIsLoading(false);
    }
  };

  const updateManualField = (
    section: SectionKey,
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

    if (field === "correctMcq" || field === "wrongMcq") {
      const other = field === "correctMcq" ? "wrongMcq" : "correctMcq";
      const maxAllowed = Math.max(0, sect.totalMcq - (Number(cur[other]) || 0));
      setSections((prev) => ({
        ...prev,
        [section]: { ...prev[section], [field]: Math.min(num, maxAllowed) },
      }));
      return;
    }

    const otherTita = field === "correctTita" ? "wrongTita" : "correctTita";
    const maxAllowedTita = Math.max(0, sect.totalTita - (Number(cur[otherTita]) || 0));
    setSections((prev) => ({
      ...prev,
      [section]: { ...prev[section], [field]: Math.min(num, maxAllowedTita) },
    }));
  };

  const stepManualField = (section: SectionKey, field: keyof SectionInput, delta: number) => {
    const curVal = Number(sections[section][field]) || 0;
    updateManualField(section, field, String(Math.max(0, curVal + delta)));
  };

  const handleCalculateManual = (e: React.FormEvent) => {
    e.preventDefault();
    setUrlError("");
    setResultSource("manual");
    setHasResult(true);
  };

  const handleReset = () => {
    setResponseUrl("");
    setPageHtml("");
    setUrlError("");
    setClipboardMessage("");
    setHasResult(false);
    setFallbackTab("none");
    setSelectedSlot("general");
    setSections({
      varc: { ...emptySection },
      dilr: { ...emptySection },
      qa: { ...emptySection },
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
    <div id="cat-calculator-app" className="w-full max-w-[640px] mx-auto">
      {!hasResult ? (
        /* ── PRIMARY ABOVE-THE-FOLD SCREEN ── */
        <div className="space-y-4">
          <form onSubmit={handleCheckUrlScore} noValidate className="space-y-3">
            {/* Large URL Input Box with Clipboard Paste Button */}
            <div className="relative flex items-center">
              <label htmlFor="response-sheet-input" className="sr-only">
                Paste your CAT response sheet URL here
              </label>
              <input
                ref={urlInputRef}
                id="response-sheet-input"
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
                placeholder="Paste your CAT response sheet URL here"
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
              id="scan-answer-key-btn"
              disabled={isLoading}
              className="w-full min-h-[52px] px-6 py-3.5 rounded-2xl bg-blue-700 hover:bg-blue-800 active:scale-[0.99] text-white font-display font-bold text-base tracking-tight shadow-md shadow-blue-700/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Checking your response sheet...</span>
                </>
              ) : (
                <span>Check My Score</span>
              )}
            </button>

            {/* Privacy Assurance Line */}
            <p className="text-center text-sm text-slate-500">
              Your link is used only to calculate your score and is not saved.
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
              <span>How to get your link</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform ${showHowToGetLink ? "rotate-180" : ""}`}
              />
            </button>

            {showHowToGetLink && (
              <div className="mt-2 text-left bg-white border border-slate-200 rounded-2xl p-4 text-sm text-slate-700 space-y-1.5 shadow-xs">
                <p className="font-bold text-slate-900">Get your CAT response sheet URL in 3 steps:</p>
                <ol className="list-decimal pl-5 space-y-1">
                  <li>Log in at <strong>iimcat.ac.in</strong> with your User ID and password.</li>
                  <li>Tap <strong>Candidate Response</strong> and open your response sheet.</li>
                  <li>Copy the page link from your browser address bar (<code className="font-mono text-xs bg-slate-100 px-1 py-0.5 rounded">cdn.digialm.com</code>) and paste it above.</li>
                </ol>
              </div>
            )}
          </div>

          {/* Fallback Tabs (Collapsed by Default) */}
          <div className="pt-2 border-t border-slate-200/80">
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                id="tab-source-mode"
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
                id="tab-manual-mode"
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
                    Open your CAT response sheet link, view page source (<kbd className="font-mono text-xs bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded">Ctrl+U</kbd> on desktop or <code className="font-mono text-xs bg-slate-100 px-1 py-0.5 rounded">view-source:</code> before the URL on mobile), select all, and paste below.
                  </p>
                </div>

                <textarea
                  id="page-source-input"
                  value={pageHtml}
                  onChange={(e) => setPageHtml(e.target.value)}
                  placeholder="<!DOCTYPE html><html>..."
                  rows={5}
                  className="w-full rounded-xl bg-slate-50 border border-slate-300 p-3 font-mono text-base text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-600/15"
                />

                <button
                  type="submit"
                  id="parse-source-btn"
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
                            {sect.totalQuestions} Qs · {sect.maxScore} marks
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {[
                          { field: "correctMcq" as const, label: "Correct MCQ (+3)", max: sect.totalMcq },
                          { field: "wrongMcq" as const, label: "Wrong MCQ (−1)", max: sect.totalMcq },
                          { field: "correctTita" as const, label: "Correct TITA (+3)", max: sect.totalTita },
                          { field: "wrongTita" as const, label: "Wrong TITA (0)", max: sect.totalTita },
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
                  Calculate My Score
                </button>
              </form>
            )}
          </div>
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
                Your CAT 2026 Raw Score
              </span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-5xl sm:text-6xl font-display font-black tracking-tight tabular-nums text-slate-950">
                  {computed.totalRaw}
                </span>
                <span className="text-xl font-mono font-bold text-slate-400">
                  / 198
                </span>
              </div>
              <p className="text-sm text-slate-500 mt-1">
                +3 correct MCQ · −1 wrong MCQ · +3 correct TITA · 0 wrong TITA
              </p>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 sm:text-right shrink-0">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-blue-700 block">
                Estimated Percentile Range
              </span>
              <span className="text-2xl font-display font-black text-slate-950 tabular-nums block mt-0.5">
                {computed.percentileRange}
              </span>
              <span className="text-xs font-semibold text-slate-600 block mt-1">
                Estimate only, not the official percentile
              </span>
            </div>
          </div>

          {/* Slot Adjuster (Optional, compact) */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className="font-semibold text-slate-700">Slot:</span>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { key: "general", label: "Overall" },
                  { key: "slot1", label: "Slot 1" },
                  { key: "slot2", label: "Slot 2" },
                  { key: "slot3", label: "Slot 3" },
                ] as const
              ).map((s) => (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => setSelectedSlot(s.key)}
                  className={`px-3 py-1.5 rounded-xl text-sm font-semibold border transition-colors cursor-pointer ${
                    selectedSlot === s.key
                      ? "bg-slate-900 text-white border-slate-900"
                      : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Section-Wise Breakdown */}
          <div className="space-y-3">
            <h2 className="font-display text-base font-bold text-slate-900">
              Section-Wise Breakdown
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
                    <div className={`px-3 py-1 rounded-xl border font-mono font-black text-base tabular-nums ${sect.accentBg} ${sect.accentText} ${sect.accentBorder}`}>
                      {sect.rawScore} / {sect.maxScore}
                    </div>
                  </div>

                  {/* Correct / Wrong / Unattempted counts */}
                  <div className="grid grid-cols-3 gap-2 pt-1">
                    <div className="bg-white border border-slate-200/80 rounded-xl px-3 py-2 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <div>
                        <span className="text-xs text-slate-500 block leading-none">Correct</span>
                        <span className="font-mono font-bold text-base text-slate-900 tabular-nums">
                          {sect.correct}
                        </span>
                      </div>
                    </div>

                    <div className="bg-white border border-slate-200/80 rounded-xl px-3 py-2 flex items-center gap-2">
                      <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                      <div>
                        <span className="text-xs text-slate-500 block leading-none">Wrong</span>
                        <span className="font-mono font-bold text-base text-slate-900 tabular-nums">
                          {sect.wrong}
                        </span>
                      </div>
                    </div>

                    <div className="bg-white border border-slate-200/80 rounded-xl px-3 py-2 flex items-center gap-2">
                      <MinusCircle className="w-4 h-4 text-slate-400 shrink-0" />
                      <div>
                        <span className="text-xs text-slate-500 block leading-none">Unattempted</span>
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
              Calculated from your manual inputs.
            </p>
          )}

          {/* Reset Button */}
          <button
            type="button"
            id="reset-calculator-btn"
            onClick={handleReset}
            className="w-full min-h-[48px] px-5 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-display font-bold text-base transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Check another response sheet</span>
          </button>
        </div>
      )}
    </div>
  );
}
