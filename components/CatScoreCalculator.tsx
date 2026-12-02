"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import {
  Calculator,
  RefreshCw,
  Trophy,
  AlertCircle,
  ChevronRight,
  ChevronDown,
  Zap,
  Building2,
  Sparkles,
  CheckCircle2,
  Clock,
  Sliders,
  Copy,
  Check,
  MessageCircle,
  ArrowRight,
  ArrowDown,
  Terminal,
  Plus,
  Minus,
  Link2,
  FileCode2,
  Target,
  TrendingUp,
  Send,
} from "lucide-react";
import Link from "next/link";
import { submitLead } from "@/lib/leads";

// ─── CAT 2026 Exam Structure (66 Questions · 198 Marks) ──────────────────────
const SECTIONS = [
  {
    key: "varc",
    label: "VARC",
    fullName: "Verbal Ability & Reading Comprehension",
    shortDesc: "24 Qs (19 MCQ + 5 TITA)",
    totalMcq: 19,
    totalTita: 5,
    maxScore: 72,
    dotColor: "bg-violet-500",
    pillBg: "bg-violet-50 text-violet-700 border-violet-200",
    ringAccent: "focus-within:border-violet-400",
    barColor: "bg-violet-500",
  },
  {
    key: "dilr",
    label: "DILR",
    fullName: "Data Interpretation & Logical Reasoning",
    shortDesc: "20 Qs (16 MCQ + 4 TITA)",
    totalMcq: 16,
    totalTita: 4,
    maxScore: 60,
    dotColor: "bg-sky-500",
    pillBg: "bg-sky-50 text-sky-700 border-sky-200",
    ringAccent: "focus-within:border-sky-400",
    barColor: "bg-sky-500",
  },
  {
    key: "qa",
    label: "QA",
    fullName: "Quantitative Aptitude",
    shortDesc: "22 Qs (14 MCQ + 8 TITA)",
    totalMcq: 14,
    totalTita: 8,
    maxScore: 66,
    dotColor: "bg-emerald-500",
    pillBg: "bg-emerald-50 text-emerald-700 border-emerald-200",
    ringAccent: "focus-within:border-emerald-400",
    barColor: "bg-emerald-500",
  },
] as const;

type SectionKey = "varc" | "dilr" | "qa";
type SlotKey = "slot1" | "slot2" | "slot3" | "general";
type InputMode = "manual" | "url" | "source" | "target";

interface SectionInput {
  correctMcq: number | "";
  wrongMcq: number | "";
  correctTita: number | "";
}

const defaultSection: SectionInput = {
  correctMcq: "",
  wrongMcq: "",
  correctTita: "",
};

const SLOT_OPTIONS: Array<{ key: SlotKey; label: string; time: string }> = [
  { key: "general", label: "Not Sure / Overall", time: "Unadjusted" },
  { key: "slot1", label: "Slot 1", time: "8:30 AM" },
  { key: "slot2", label: "Slot 2", time: "12:30 PM" },
  { key: "slot3", label: "Slot 3", time: "4:30 PM" },
];

// Target Percentile Blueprint for Goal Planner
const TARGET_PERCENTILE_PLANS = [
  {
    percentile: "99.9+ %ile",
    rawScoreNeeded: "110 – 125+ Marks",
    netCorrect: "38 – 42+ Net Qs",
    varcTarget: "15 Qs (45M)",
    dilrTarget: "12 Qs (36M)",
    qaTarget: "13 Qs (39M)",
    sample: {
      varc: { correctMcq: 13, wrongMcq: 2, correctTita: 3 },
      dilr: { correctMcq: 11, wrongMcq: 1, correctTita: 2 },
      qa: { correctMcq: 10, wrongMcq: 1, correctTita: 4 },
    },
    iimCall: "IIM Ahmedabad, Bangalore, Calcutta (BLACKI)",
    desc: "Elite Tier. Target for Top 3 IIMs, FMS Delhi & SPJIMR Mumbai.",
  },
  {
    percentile: "99.5+ %ile",
    rawScoreNeeded: "95 – 109 Marks",
    netCorrect: "33 – 37 Net Qs",
    varcTarget: "14 Qs (42M)",
    dilrTarget: "10 Qs (30M)",
    qaTarget: "11 Qs (33M)",
    sample: {
      varc: { correctMcq: 12, wrongMcq: 3, correctTita: 2 },
      dilr: { correctMcq: 9, wrongMcq: 1, correctTita: 2 },
      qa: { correctMcq: 9, wrongMcq: 2, correctTita: 3 },
    },
    iimCall: "IIM Lucknow, Kozhikode, Indore, MDI Gurgaon",
    desc: "Calls from almost all Old IIMs with decent academic profile.",
  },
  {
    percentile: "99.0+ %ile",
    rawScoreNeeded: "82 – 94 Marks",
    netCorrect: "29 – 32 Net Qs",
    varcTarget: "12 Qs (36M)",
    dilrTarget: "9 Qs (27M)",
    qaTarget: "9 Qs (27M)",
    sample: {
      varc: { correctMcq: 11, wrongMcq: 3, correctTita: 2 },
      dilr: { correctMcq: 8, wrongMcq: 2, correctTita: 2 },
      qa: { correctMcq: 8, wrongMcq: 2, correctTita: 2 },
    },
    iimCall: "IIM Shillong, IIT Delhi, IIT Bombay, IIFT Delhi",
    desc: "Qualifies for all New IIMs, top IIT DMS, and premier private B-schools.",
  },
  {
    percentile: "98.0+ %ile",
    rawScoreNeeded: "75 – 81 Marks",
    netCorrect: "26 – 28 Net Qs",
    varcTarget: "11 Qs (33M)",
    dilrTarget: "8 Qs (24M)",
    qaTarget: "8 Qs (24M)",
    sample: {
      varc: { correctMcq: 10, wrongMcq: 3, correctTita: 2 },
      dilr: { correctMcq: 7, wrongMcq: 1, correctTita: 1 },
      qa: { correctMcq: 7, wrongMcq: 2, correctTita: 2 },
    },
    iimCall: "New IIMs (Udaipur, Trichy, Ranchi, Raipur)",
    desc: "Strong call probability for New IIM CAP round and IIT Kharagpur/Madras.",
  },
  {
    percentile: "95.0+ %ile",
    rawScoreNeeded: "60 – 74 Marks",
    netCorrect: "21 – 25 Net Qs",
    varcTarget: "9 Qs (27M)",
    dilrTarget: "6 Qs (18M)",
    qaTarget: "7 Qs (21M)",
    sample: {
      varc: { correctMcq: 8, wrongMcq: 3, correctTita: 2 },
      dilr: { correctMcq: 6, wrongMcq: 2, correctTita: 1 },
      qa: { correctMcq: 6, wrongMcq: 2, correctTita: 2 },
    },
    iimCall: "IMT Ghaziabad, IMI New Delhi, IIM Rohtak",
    desc: "Premier high-ROI management institutes with average package ₹16-20 LPA.",
  },
  {
    percentile: "90.0+ %ile",
    rawScoreNeeded: "48 – 59 Marks",
    netCorrect: "17 – 20 Net Qs",
    varcTarget: "8 Qs (24M)",
    dilrTarget: "5 Qs (15M)",
    qaTarget: "5 Qs (15M)",
    sample: {
      varc: { correctMcq: 7, wrongMcq: 3, correctTita: 2 },
      dilr: { correctMcq: 5, wrongMcq: 2, correctTita: 1 },
      qa: { correctMcq: 5, wrongMcq: 2, correctTita: 1 },
    },
    iimCall: "Baby IIMs (Nagpur, Vizag, Amritsar, Bodh Gaya), FORE, GIM Goa",
    desc: "Baby IIMs CAP cutoff and top private PGDM institutions.",
  },
  {
    percentile: "85.0+ %ile",
    rawScoreNeeded: "38 – 47 Marks",
    netCorrect: "14 – 16 Net Qs",
    varcTarget: "6 Qs (18M)",
    dilrTarget: "4 Qs (12M)",
    qaTarget: "4 Qs (12M)",
    sample: {
      varc: { correctMcq: 6, wrongMcq: 3, correctTita: 1 },
      dilr: { correctMcq: 4, wrongMcq: 2, correctTita: 1 },
      qa: { correctMcq: 4, wrongMcq: 2, correctTita: 1 },
    },
    iimCall: "TAPMI, Great Lakes Chennai, BIMTECH, LBSIM Delhi",
    desc: "Established PGDM colleges with strong metro alumni networks.",
  },
  {
    percentile: "80.0+ %ile",
    rawScoreNeeded: "32 – 37 Marks",
    netCorrect: "11 – 13 Net Qs",
    varcTarget: "5 Qs (15M)",
    dilrTarget: "3 Qs (9M)",
    qaTarget: "4 Qs (12M)",
    sample: {
      varc: { correctMcq: 5, wrongMcq: 3, correctTita: 1 },
      dilr: { correctMcq: 3, wrongMcq: 2, correctTita: 1 },
      qa: { correctMcq: 4, wrongMcq: 2, correctTita: 1 },
    },
    iimCall: "K J Somaiya Mumbai, Welingkar, LIBA Chennai",
    desc: "Quality metro B-schools offering specialized marketing & finance programs.",
  },
  {
    percentile: "70.0+ %ile",
    rawScoreNeeded: "22 – 31 Marks",
    netCorrect: "8 – 10 Net Qs",
    varcTarget: "4 Qs (12M)",
    dilrTarget: "2 Qs (6M)",
    qaTarget: "3 Qs (9M)",
    sample: {
      varc: { correctMcq: 4, wrongMcq: 3, correctTita: 1 },
      dilr: { correctMcq: 2, wrongMcq: 2, correctTita: 1 },
      qa: { correctMcq: 3, wrongMcq: 2, correctTita: 1 },
    },
    iimCall: "Jaipuria, NDIM New Delhi, JIMS Rohini, SOIL, IBS Hyderabad",
    desc: "Direct & merit admissions in metro PGDM hubs.",
  },
];

// Precise Percentile lookup based on official 66-question CAT score distributions (198 max marks)
function estimatePercentile(rawScore: number, slot: SlotKey = "general"): number {
  let adjustedScore = rawScore;
  if (slot === "slot2") adjustedScore = rawScore * 1.015;
  if (slot === "slot3") adjustedScore = rawScore * 1.03;

  if (adjustedScore >= 115) return 99.99;
  if (adjustedScore >= 105) return 99.9;
  if (adjustedScore >= 95) return 99.7;
  if (adjustedScore >= 88) return 99.5;
  if (adjustedScore >= 82) return 99.0;
  if (adjustedScore >= 75) return 98.0;
  if (adjustedScore >= 68) return 97.0;
  if (adjustedScore >= 60) return 95.0;
  if (adjustedScore >= 52) return 92.0;
  if (adjustedScore >= 45) return 90.0;
  if (adjustedScore >= 38) return 85.0;
  if (adjustedScore >= 32) return 80.0;
  if (adjustedScore >= 26) return 75.0;
  if (adjustedScore >= 21) return 70.0;
  if (adjustedScore >= 16) return 60.0;
  if (adjustedScore >= 11) return 50.0;
  return Math.max(10, Math.round(adjustedScore * 4.2));
}

function estimateSectionPercentile(rawScore: number, section: string): number {
  const table: Record<string, Array<[number, number]>> = {
    varc: [
      [50, 99.9],
      [42, 99.0],
      [36, 97.0],
      [30, 93.0],
      [24, 85.0],
      [18, 70.0],
      [12, 50.0],
    ],
    dilr: [
      [42, 99.9],
      [32, 99.0],
      [26, 97.0],
      [20, 93.0],
      [15, 85.0],
      [11, 70.0],
      [7, 50.0],
    ],
    qa: [
      [45, 99.9],
      [35, 99.0],
      [29, 97.0],
      [22, 93.0],
      [16, 85.0],
      [11, 70.0],
      [7, 50.0],
    ],
  };
  const rows = table[section] || [];
  for (const [score, percentile] of rows) {
    if (rawScore >= score) return percentile;
  }
  return 30.0;
}

function getTargetColleges(percentile: number) {
  if (percentile >= 99.5) {
    return {
      tier: "Tier 1: Mega Premier IIMs & Top B-Schools",
      colleges: ["IIM Ahmedabad", "IIM Bangalore", "IIM Calcutta", "FMS Delhi", "SPJIMR Mumbai", "SJMSOM IIT Bombay"],
      badge: "IIM A/B/C Call Range",
      color: "text-emerald-700 bg-emerald-50 border-emerald-200",
      avgCtc: "₹32 – 35+ LPA",
    };
  }
  if (percentile >= 98.0) {
    return {
      tier: "Tier 1.5: Legacy IIMs & Premier B-Schools",
      colleges: ["IIM Lucknow", "IIM Kozhikode", "IIM Indore", "IIM Shillong", "MDI Gurgaon", "DMS IIT Delhi", "IIFT Delhi"],
      badge: "BLACKI & MDI Calls Likely",
      color: "text-blue-700 bg-blue-50 border-blue-200",
      avgCtc: "₹24 – 28 LPA",
    };
  }
  if (percentile >= 90.0) {
    return {
      tier: "Tier 2 Top: New IIMs, IITs & Top Private",
      colleges: ["New IIMs (Udaipur, Trichy, Ranchi, Raipur)", "IMT Ghaziabad", "IMI New Delhi", "VGSoM IIT Kharagpur", "DoMS IIT Madras", "GIM Goa"],
      badge: "CAP / New IIMs Strong Call",
      color: "text-amber-800 bg-amber-50 border-amber-200",
      avgCtc: "₹16 – 20 LPA",
    };
  }
  if (percentile >= 80.0) {
    return {
      tier: "Tier 2: Baby IIMs & Reputed PGDM",
      colleges: ["Baby IIMs (Nagpur, Vizag, Amritsar, Bodh Gaya)", "FORE Delhi", "TAPMI Manipal", "Great Lakes Chennai", "BIMTECH", "LBSIM Delhi"],
      badge: "Baby IIMs & Top PGDM",
      color: "text-indigo-700 bg-indigo-50 border-indigo-200",
      avgCtc: "₹12 – 15 LPA",
    };
  }
  if (percentile >= 70.0) {
    return {
      tier: "Tier 3: Quality Metro PGDM Hubs",
      colleges: ["K J Somaiya Mumbai", "Welingkar Mumbai/BLR", "Jaipuria Institute", "NDIM Delhi", "JIMS Rohini", "SOIL Institute", "IBS Hyderabad"],
      badge: "Metro PGDM & Direct Range",
      color: "text-purple-700 bg-purple-50 border-purple-200",
      avgCtc: "₹9 – 12 LPA",
    };
  }
  return {
    tier: "Profile-Based & Alternative MBA Paths",
    colleges: ["ITM Navi Mumbai", "FOSTIIMA Delhi", "Regional University MBA", "CMAT / MAT / CUET-PG Options"],
    badge: "Profile Guidance Recommended",
    color: "text-slate-700 bg-slate-100 border-slate-200",
    avgCtc: "₹7 – 10 LPA",
  };
}

function calcSectionRaw(input: SectionInput) {
  const cMcq = Number(input.correctMcq) || 0;
  const wMcq = Number(input.wrongMcq) || 0;
  const cTita = Number(input.correctTita) || 0;
  return cMcq * 3 - wMcq * 1 + cTita * 3;
}

export function CatScoreCalculator() {
  const [inputs, setInputs] = useState<Record<SectionKey, SectionInput>>({
    varc: { ...defaultSection },
    dilr: { ...defaultSection },
    qa: { ...defaultSection },
  });

  const [selectedSlot, setSelectedSlot] = useState<SlotKey>("general");
  const [inputMode, setInputMode] = useState<InputMode>("manual");
  const [selectedTargetIndex, setSelectedTargetIndex] = useState(2); // Default 99.0%ile
  const [showConsoleHelp, setShowConsoleHelp] = useState(false);

  // Lead / full report drawer state (non-blocking: score & %ile are always visible immediately)
  const [showLeadForm, setShowLeadForm] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [isSubmittingLead, setIsSubmittingLead] = useState(false);
  const [leadData, setLeadData] = useState({
    name: "",
    number: "",
    email: "",
    location: "",
  });

  const [copied, setCopied] = useState(false);
  const [shared, setShared] = useState(false);

  // Link & Page Source parsing state
  const [responseSheetUrl, setResponseSheetUrl] = useState("");
  const [pageSource, setPageSource] = useState("");
  const [isParsing, setIsParsing] = useState(false);
  const [parseError, setParseError] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [consoleCodeCopied, setConsoleCodeCopied] = useState(false);

  // Track whether the live scorecard is visible on mobile so sticky bar only shows when scrolled away
  const scorecardRef = useRef<HTMLDivElement>(null);
  const [isScorecardVisible, setIsScorecardVisible] = useState(true);

  useEffect(() => {
    const el = scorecardRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsScorecardVisible(entry.isIntersecting);
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Read URL query parameter if candidate arrives from bookmarklet or referral link
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const urlParam = params.get("url");
      if (urlParam) {
        setResponseSheetUrl(decodeURIComponent(urlParam));
        setInputMode("url");
      }
    }
  }, []);

  const hasAnyInput = SECTIONS.some((s) => {
    const inp = inputs[s.key];
    return inp.correctMcq !== "" || inp.wrongMcq !== "" || inp.correctTita !== "";
  });

  const stats = useMemo(() => {
    const sections = SECTIONS.map((s) => {
      const inp = inputs[s.key];
      const cMcq = Number(inp.correctMcq) || 0;
      const wMcq = Number(inp.wrongMcq) || 0;
      const cTita = Number(inp.correctTita) || 0;
      const raw = calcSectionRaw(inp);
      const maxRaw = s.maxScore;
      const percentile = estimateSectionPercentile(raw, s.key);
      const attempted = cMcq + wMcq + cTita;
      const totalQuestions = s.totalMcq + s.totalTita;
      return {
        key: s.key,
        label: s.label,
        raw,
        maxRaw,
        percentile,
        attempted,
        totalQuestions,
        correctTotal: cMcq + cTita,
        wrongTotal: wMcq,
      };
    });

    const totalRaw = sections.reduce((a, b) => a + b.raw, 0);
    const maxTotal = sections.reduce((a, b) => a + b.maxRaw, 0);
    const totalAttempted = sections.reduce((a, b) => a + b.attempted, 0);
    const totalCorrect = sections.reduce((a, b) => a + b.correctTotal, 0);
    const totalWrong = sections.reduce((a, b) => a + b.wrongTotal, 0);
    const overallPercentile = estimatePercentile(totalRaw, selectedSlot);

    const slotMultiplier = selectedSlot === "slot3" ? 1.03 : selectedSlot === "slot2" ? 1.015 : 1.0;
    const scaledScore = Math.min(Math.round(totalRaw * slotMultiplier), 198);
    const recommendedColleges = getTargetColleges(overallPercentile);
    const scoreProgressPct = Math.max(0, Math.min(100, Math.round((totalRaw / 198) * 100)));

    return {
      sections,
      totalRaw,
      maxTotal,
      totalAttempted,
      totalCorrect,
      totalWrong,
      overallPercentile,
      scaledScore,
      recommendedColleges,
      scoreProgressPct,
    };
  }, [inputs, selectedSlot]);

  const handleCopyConsoleCode = () => {
    const code =
      "copy(document.documentElement.outerHTML);alert('CAT Response Sheet HTML copied to clipboard! Now paste it in the Paste HTML tab on CareerWithMohit.');";
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(code);
      setConsoleCodeCopied(true);
      setTimeout(() => setConsoleCodeCopied(false), 3000);
    }
  };

  const applyParsedSections = (data: any) => {
    if (data?.sections) {
      setInputs({
        varc: {
          correctMcq: data.sections.varc.correctMcq,
          wrongMcq: data.sections.varc.wrongMcq,
          correctTita: data.sections.varc.correctTita,
        },
        dilr: {
          correctMcq: data.sections.dilr.correctMcq,
          wrongMcq: data.sections.dilr.wrongMcq,
          correctTita: data.sections.dilr.correctTita,
        },
        qa: {
          correctMcq: data.sections.qa.correctMcq,
          wrongMcq: data.sections.qa.wrongMcq,
          correctTita: data.sections.qa.correctTita,
        },
      });
      if (data.detectedSlot && data.detectedSlot !== "general") {
        setSelectedSlot(data.detectedSlot);
      }
    }
  };

  const handleAnalyzeUrl = async () => {
    if (!responseSheetUrl.trim()) {
      setParseError("Please paste your official CAT candidate response sheet URL first.");
      return;
    }

    setIsAnalyzing(true);
    setParseError("");
    setAnalysisResult(null);

    try {
      const res = await fetch("/api/analyze-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: responseSheetUrl.trim() }),
      });

      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Analysis failed");

      setAnalysisResult(result.data);
      applyParsedSections(result.data);
    } catch (err: any) {
      setParseError(
        err.message ||
          "Could not directly fetch response sheet from this network. You can paste your Page Source in the 'Paste HTML' tab or enter your attempts manually."
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleParseSource = async () => {
    if (!pageSource.trim()) {
      setParseError("Please paste the page source HTML first.");
      return;
    }

    setIsParsing(true);
    setParseError("");

    try {
      const res = await fetch("/api/analyze-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ html: pageSource }),
      });

      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Failed to parse page source");

      setAnalysisResult(result.data);
      applyParsedSections(result.data);
    } catch (err: any) {
      setParseError(err.message || "Failed to extract data from HTML source.");
    } finally {
      setIsParsing(false);
    }
  };

  const updateInput = (section: SectionKey, field: keyof SectionInput, value: string) => {
    if (value === "") {
      setInputs((prev) => ({
        ...prev,
        [section]: { ...prev[section], [field]: "" },
      }));
      return;
    }

    const num = parseInt(value, 10);
    if (isNaN(num) || num < 0) return;

    const sect = SECTIONS.find((s) => s.key === section)!;
    const current = inputs[section];

    if (field === "correctTita") {
      const clamped = Math.min(num, sect.totalTita);
      setInputs((prev) => ({
        ...prev,
        [section]: { ...prev[section], correctTita: clamped },
      }));
      return;
    }

    // Ensure correctMcq + wrongMcq never exceeds totalMcq in the section
    const otherField = field === "correctMcq" ? "wrongMcq" : "correctMcq";
    const otherVal = Number(current[otherField]) || 0;
    const maxAllowed = Math.max(0, sect.totalMcq - otherVal);
    const clamped = Math.min(num, maxAllowed);

    setInputs((prev) => ({
      ...prev,
      [section]: { ...prev[section], [field]: clamped },
    }));
  };

  const stepInput = (section: SectionKey, field: keyof SectionInput, delta: number) => {
    const currentVal = Number(inputs[section][field]) || 0;
    const nextVal = Math.max(0, currentVal + delta);
    updateInput(section, field, String(nextVal));
  };

  const loadSampleScore = (targetSample?: Record<SectionKey, SectionInput>) => {
    setInputs(
      targetSample || {
        varc: { correctMcq: 10, wrongMcq: 3, correctTita: 2 },
        dilr: { correctMcq: 8, wrongMcq: 2, correctTita: 2 },
        qa: { correctMcq: 7, wrongMcq: 3, correctTita: 2 },
      }
    );
    setInputMode("manual");
    setParseError("");
  };

  const reset = () => {
    setInputs({
      varc: { ...defaultSection },
      dilr: { ...defaultSection },
      qa: { ...defaultSection },
    });
    setIsUnlocked(false);
    setShowLeadForm(false);
    setAnalysisResult(null);
    setResponseSheetUrl("");
    setPageSource("");
    setParseError("");
  };

  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingLead(true);
    try {
      await submitLead({
        name: leadData.name,
        number: leadData.number,
        email: leadData.email,
        location: leadData.location,
        source: "CAT 2026 Score Calculator (2027 Admission)",
        category: "calculator",
        score: stats.totalRaw,
        percentile: stats.overallPercentile,
        slot: selectedSlot,
        details: {
          slot: selectedSlot,
          rawScore: stats.totalRaw,
          percentile: stats.overallPercentile,
          varcScore: stats.sections.find((s) => s.key === "varc")?.raw,
          dilrScore: stats.sections.find((s) => s.key === "dilr")?.raw,
          qaScore: stats.sections.find((s) => s.key === "qa")?.raw,
        },
        timestamp: new Date().toISOString(),
      });
    } catch {
      // Unlock report regardless of network error
    } finally {
      setIsSubmittingLead(false);
      setIsUnlocked(true);
      setShowLeadForm(false);
    }
  };

  const handleCopyResults = () => {
    const varc = stats.sections.find((s) => s.key === "varc")?.raw || 0;
    const dilr = stats.sections.find((s) => s.key === "dilr")?.raw || 0;
    const qa = stats.sections.find((s) => s.key === "qa")?.raw || 0;

    const summaryText = `📊 My Predicted CAT 2026 Score Breakdown:
• Raw Score: ${stats.totalRaw} / 198 Marks
• Predicted Percentile: ~${stats.overallPercentile}+ %ile
• Sectional Scores: VARC: ${varc}M | DILR: ${dilr}M | QA: ${qa}M
• Slot: ${selectedSlot.toUpperCase()}
• Eligible B-Schools: ${stats.recommendedColleges.tier}

Calculate your score here: https://careerwithmohit.online/tools/cat-score-calculator/`;

    navigator.clipboard.writeText(summaryText);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const handleShareWhatsApp = () => {
    const varc = stats.sections.find((s) => s.key === "varc")?.raw || 0;
    const dilr = stats.sections.find((s) => s.key === "dilr")?.raw || 0;
    const qa = stats.sections.find((s) => s.key === "qa")?.raw || 0;

    const shareMsg = encodeURIComponent(`🔥 My CAT 2026 Score Prediction:
📊 Raw Score: ${stats.totalRaw}/198 Marks
🎯 Predicted Percentile: ~${stats.overallPercentile}+ %ile
📈 Sectionals: VARC: ${varc}M | DILR: ${dilr}M | QA: ${qa}M
🏛️ Shortlist Target: ${stats.recommendedColleges.tier}

Check your CAT score here:
👉 https://careerwithmohit.online/tools/cat-score-calculator/`);

    window.open(`https://api.whatsapp.com/send?text=${shareMsg}`, "_blank");
    setShared(true);
    setTimeout(() => setShared(false), 3000);
  };

  const scrollToScorecard = () => {
    scorecardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const activeTargetPlan = TARGET_PERCENTILE_PLANS[selectedTargetIndex];

  return (
    <div className="w-full max-w-[1220px] mx-auto" id="cat-calculator-app">
      {/* Main Clean Calculator Shell */}
      <div className="bg-white rounded-3xl sm:rounded-[32px] border border-slate-200/90 shadow-[0_20px_50px_-20px_rgba(15,23,42,0.08)] overflow-hidden">
        {/* Top Bar: Mode Switcher + Slot Selector */}
        <div className="bg-slate-50/80 border-b border-slate-200/80 p-4 sm:p-6 space-y-4">
          {/* Row 1: How do you want to check? */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="grid grid-cols-2 sm:inline-flex bg-slate-200/70 p-1 rounded-2xl gap-1">
              <button
                type="button"
                id="tab-manual-mode"
                onClick={() => setInputMode("manual")}
                className={`px-3.5 py-2.5 sm:py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  inputMode === "manual"
                    ? "bg-white text-blue-700 shadow-sm font-black"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Sliders className="w-3.5 h-3.5 shrink-0" />
                <span>Enter Attempts</span>
              </button>

              <button
                type="button"
                id="tab-url-mode"
                onClick={() => setInputMode("url")}
                className={`px-3.5 py-2.5 sm:py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  inputMode === "url"
                    ? "bg-white text-blue-700 shadow-sm font-black"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Link2 className="w-3.5 h-3.5 shrink-0" />
                <span>Response Link</span>
              </button>

              <button
                type="button"
                id="tab-source-mode"
                onClick={() => setInputMode("source")}
                className={`px-3.5 py-2.5 sm:py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  inputMode === "source"
                    ? "bg-white text-blue-700 shadow-sm font-black"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <FileCode2 className="w-3.5 h-3.5 shrink-0" />
                <span>Paste HTML</span>
              </button>

              <button
                type="button"
                id="tab-target-mode"
                onClick={() => setInputMode("target")}
                className={`px-3.5 py-2.5 sm:py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  inputMode === "target"
                    ? "bg-slate-900 text-white shadow-sm font-black"
                    : "text-amber-800 hover:bg-amber-100/60"
                }`}
              >
                <Target className="w-3.5 h-3.5 shrink-0" />
                <span>%ile Planner</span>
              </button>
            </div>

            {/* Quick actions: Try Example + Reset */}
            <div className="flex items-center justify-between sm:justify-end gap-2">
              <button
                type="button"
                onClick={() => loadSampleScore()}
                className="text-xs font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200/80 px-3 py-1.5 rounded-xl transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Try 99%ile Example</span>
              </button>
              <button
                type="button"
                onClick={reset}
                id="reset-calculator-btn"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-100 border border-slate-200 px-3 py-1.5 rounded-xl transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          {/* Row 2: Simple Exam Slot Picker */}
          {inputMode !== "target" && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-3 border-t border-slate-200/70">
              <div className="flex items-center gap-2 text-xs text-slate-700 font-semibold">
                <Clock className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                <span>Which exam slot did you take?</span>
                <span className="hidden md:inline text-[11px] text-slate-400 font-normal">
                  (Adjusts percentile for slot difficulty)
                </span>
              </div>
              <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-1.5">
                {SLOT_OPTIONS.map((s) => (
                  <button
                    key={s.key}
                    type="button"
                    onClick={() => setSelectedSlot(s.key)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 border ${
                      selectedSlot === s.key
                        ? "bg-blue-600 text-white border-blue-600 shadow-xs"
                        : "bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                    }`}
                  >
                    <span>{s.label}</span>
                    {s.key !== "general" && (
                      <span
                        className={`text-[10px] font-mono ${
                          selectedSlot === s.key ? "text-blue-100" : "text-slate-400"
                        }`}
                      >
                        {s.time}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Main Workspace Body */}
        <div className="p-4 sm:p-6 lg:p-8 bg-[#F8FAFC]">
          {/* MODE: GOAL PLANNER (Full-width clean interactive view) */}
          {inputMode === "target" ? (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-lg sm:text-xl font-black text-slate-900">
                    Pick Your Target CAT Percentile
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600">
                    See exact marks and section-wise questions needed for your dream IIM or B-school.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => loadSampleScore(activeTargetPlan.sample)}
                  className="self-start sm:self-auto inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-sm transition-all cursor-pointer"
                >
                  <Calculator className="w-3.5 h-3.5" />
                  <span>Test {activeTargetPlan.percentile} in Calculator</span>
                </button>
              </div>

              {/* Percentile Pills */}
              <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-2">
                {TARGET_PERCENTILE_PLANS.map((plan, idx) => (
                  <button
                    key={plan.percentile}
                    type="button"
                    onClick={() => setSelectedTargetIndex(idx)}
                    className={`py-2.5 px-2 rounded-xl text-xs font-bold transition-all text-center cursor-pointer border ${
                      selectedTargetIndex === idx
                        ? "bg-blue-600 text-white border-blue-600 shadow-sm font-black"
                        : "bg-white text-slate-700 border-slate-200 hover:border-blue-300"
                    }`}
                  >
                    {plan.percentile.replace(" %ile", "%")}
                  </button>
                ))}
              </div>

              {/* Target Strategy Card */}
              <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-7 shadow-xs space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                  <div>
                    <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-blue-700 block mb-1">
                      {activeTargetPlan.percentile} Blueprint
                    </span>
                    <h3 className="text-xl sm:text-2xl font-display font-black text-slate-950">
                      Target Score: {activeTargetPlan.rawScoreNeeded}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 mt-0.5">{activeTargetPlan.desc}</p>
                  </div>
                  <div className="bg-emerald-50 border border-emerald-200 px-4 py-2 rounded-2xl self-start sm:self-auto shrink-0">
                    <span className="text-[10px] font-mono font-bold uppercase text-emerald-700 block">
                      Net Correct Needed
                    </span>
                    <span className="text-base font-black text-emerald-900">
                      {activeTargetPlan.netCorrect}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div className="bg-violet-50/70 p-4 rounded-2xl border border-violet-200/80">
                    <span className="text-[11px] font-mono font-bold text-violet-700 uppercase block">
                      VARC Target
                    </span>
                    <span className="text-lg font-black text-slate-900 mt-0.5 block">
                      {activeTargetPlan.varcTarget}
                    </span>
                    <span className="text-xs text-slate-600 block mt-0.5">3 RCs + 4–5 VA questions</span>
                  </div>

                  <div className="bg-sky-50/70 p-4 rounded-2xl border border-sky-200/80">
                    <span className="text-[11px] font-mono font-bold text-sky-700 uppercase block">
                      DILR Target
                    </span>
                    <span className="text-lg font-black text-slate-900 mt-0.5 block">
                      {activeTargetPlan.dilrTarget}
                    </span>
                    <span className="text-xs text-slate-600 block mt-0.5">2 full sets with high accuracy</span>
                  </div>

                  <div className="bg-emerald-50/70 p-4 rounded-2xl border border-emerald-200/80">
                    <span className="text-[11px] font-mono font-bold text-emerald-700 uppercase block">
                      QA Target
                    </span>
                    <span className="text-lg font-black text-slate-900 mt-0.5 block">
                      {activeTargetPlan.qaTarget}
                    </span>
                    <span className="text-xs text-slate-600 block mt-0.5">Arithmetic + Algebra core</span>
                  </div>
                </div>

                <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 flex items-start sm:items-center gap-3 text-xs sm:text-sm">
                  <Building2 className="w-5 h-5 text-blue-600 shrink-0 mt-0.5 sm:mt-0" />
                  <div>
                    <span className="font-bold text-slate-700">Likely Calls: </span>
                    <span className="font-black text-slate-950">{activeTargetPlan.iimCall}</span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* CALCULATOR WORKSPACE: 2-Column on Desktop, Stacked + Sticky Bar on Mobile */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
              {/* LEFT COLUMN: Input Area (URL / HTML / Manual Section Steppers) */}
              <div className="lg:col-span-7 space-y-5">
                {/* Response Sheet URL Scanner Card */}
                {inputMode === "url" && (
                  <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4 animate-in fade-in duration-200">
                    <div>
                      <h2 className="font-display text-base sm:text-lg font-black text-slate-900">
                        Paste Your CAT Response Sheet Link
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Copy the link from <code className="bg-slate-100 px-1.5 py-0.5 rounded font-mono text-[11px] text-slate-700">iimcat.ac.in</code> → Candidate Response (<code className="bg-slate-100 px-1.5 py-0.5 rounded font-mono text-[11px] text-slate-700">cdn.digialm.com</code>).
                      </p>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2.5">
                      <input
                        type="url"
                        id="response-sheet-input"
                        value={responseSheetUrl}
                        onChange={(e) => setResponseSheetUrl(e.target.value)}
                        placeholder="https://cdn.digialm.com/.../CandidateResponseSheet.html"
                        className="flex-1 bg-slate-50 border border-slate-300 rounded-2xl px-4 py-3.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                      <button
                        type="button"
                        id="scan-answer-key-btn"
                        onClick={handleAnalyzeUrl}
                        disabled={isAnalyzing}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-display font-black px-6 py-3.5 rounded-2xl shadow-md shadow-blue-500/20 active:scale-95 transition-all text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer shrink-0 disabled:opacity-50"
                      >
                        {isAnalyzing ? (
                          <>
                            <RefreshCw className="w-4 h-4 animate-spin" />
                            <span>Scanning...</span>
                          </>
                        ) : (
                          <>
                            <Zap className="w-4 h-4 text-amber-300" />
                            <span>Calculate Score</span>
                          </>
                        )}
                      </button>
                    </div>

                    {/* Collapsible Desktop Console Helper (doesn't clutter mobile!) */}
                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={() => setShowConsoleHelp((v) => !v)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-blue-700 transition-colors cursor-pointer"
                      >
                        <Terminal className="w-3.5 h-3.5" />
                        <span>Link blocked by Digialm? Use Desktop 1-Click Copy</span>
                        <ChevronDown
                          className={`w-3.5 h-3.5 transition-transform ${showConsoleHelp ? "rotate-180" : ""}`}
                        />
                      </button>

                      {showConsoleHelp && (
                        <div className="mt-3 p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 text-xs text-slate-600">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-bold text-slate-800">
                              Desktop Shortcut (F12 Console)
                            </span>
                            <button
                              type="button"
                              onClick={handleCopyConsoleCode}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-slate-100 text-slate-800 font-bold border border-slate-200 cursor-pointer"
                            >
                              {consoleCodeCopied ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                                  <span className="text-emerald-700">Copied!</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5 text-blue-600" />
                                  <span>Copy 1-Click Script</span>
                                </>
                              )}
                            </button>
                          </div>
                          <ol className="list-decimal pl-4 space-y-1">
                            <li>Open your response sheet on <strong>digialm.com</strong> in Chrome/Edge and press <kbd className="bg-white border border-slate-200 px-1 rounded font-mono text-[11px]">F12</kbd> → Console.</li>
                            <li>Paste the copied script and press <strong>Enter</strong>.</li>
                            <li>Switch to the <strong>Paste HTML</strong> tab above and paste (<kbd className="bg-white border border-slate-200 px-1 rounded font-mono text-[11px]">Ctrl+V</kbd>).</li>
                          </ol>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* HTML Source Parser Card */}
                {inputMode === "source" && (
                  <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4 animate-in fade-in duration-200">
                    <div>
                      <h2 className="font-display text-base sm:text-lg font-black text-slate-900">
                        Paste Response Sheet Page HTML
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        On your response sheet tab, press{" "}
                        <kbd className="bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded font-mono text-[11px] text-slate-800">
                          Ctrl+U
                        </kbd>{" "}
                        (or View Page Source), copy everything, and paste below.
                      </p>
                    </div>
                    <textarea
                      id="page-source-input"
                      value={pageSource}
                      onChange={(e) => setPageSource(e.target.value)}
                      placeholder="<!DOCTYPE html><html>... paste full page source here ..."
                      rows={4}
                      className="w-full bg-slate-50 border border-slate-300 rounded-2xl p-3.5 font-mono text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                    <button
                      type="button"
                      id="parse-source-btn"
                      onClick={handleParseSource}
                      disabled={isParsing}
                      className="w-full sm:w-auto bg-slate-900 hover:bg-slate-800 text-white font-display font-black px-6 py-3.5 rounded-2xl shadow-sm transition-all text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      {isParsing ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          <span>Reading HTML...</span>
                        </>
                      ) : (
                        <span>Extract &amp; Calculate Score</span>
                      )}
                    </button>
                  </div>
                )}

                {/* Parse Error Alert */}
                {parseError && (
                  <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-xs font-semibold text-rose-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                      <span>{parseError}</span>
                    </div>
                    {inputMode === "url" && (
                      <button
                        type="button"
                        onClick={() => {
                          setInputMode("source");
                          setParseError("");
                        }}
                        className="self-start sm:self-auto shrink-0 bg-white border border-rose-200 text-rose-700 hover:bg-rose-100 px-3 py-1.5 rounded-xl font-bold cursor-pointer"
                      >
                        Try Paste HTML →
                      </button>
                    )}
                  </div>
                )}

                {/* Parse Success Banner */}
                {analysisResult && (
                  <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 font-bold text-emerald-900">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>
                        Response sheet parsed ({analysisResult.answeredCount} answered out of {analysisResult.totalFetched || 66} Qs).
                        {analysisResult.candidateName && analysisResult.candidateName !== "Candidate"
                          ? ` Candidate: ${analysisResult.candidateName}`
                          : ""}
                      </span>
                    </div>
                    <span className="text-[11px] font-medium text-emerald-700">
                      Numbers filled below — adjust anytime
                    </span>
                  </div>
                )}

                {/* ALL 3 SECTIONS VISIBLE AT ONCE (Clean, Thumb-Friendly Cards) */}
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between px-1">
                    <div>
                      <h2 className="font-display text-base sm:text-lg font-black text-slate-900">
                        {inputMode === "manual"
                          ? "Enter Your Attempts by Section"
                          : "Section-Wise Breakdown (Editable)"}
                      </h2>
                      <p className="text-xs text-slate-500">
                        Tap <strong className="text-slate-700">+ / −</strong> or type your counts. Score updates live.
                      </p>
                    </div>
                  </div>

                  {SECTIONS.map((sect) => {
                    const inp = inputs[sect.key];
                    const sectStats = stats.sections.find((x) => x.key === sect.key)!;

                    return (
                      <div
                        key={sect.key}
                        id={`tab-${sect.key}`}
                        className="bg-white rounded-3xl border border-slate-200/90 p-4 sm:p-5 shadow-2xs transition-colors"
                      >
                        {/* Section Header */}
                        <div className="flex items-center justify-between gap-2 pb-3.5 mb-3.5 border-b border-slate-100">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${sect.dotColor}`} />
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <h3 className="font-display text-sm sm:text-base font-black text-slate-950">
                                  {sect.label}
                                </h3>
                                <span className="text-[11px] font-mono font-semibold text-slate-500 truncate">
                                  {sect.shortDesc}
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-500 hidden sm:block truncate">
                                {sect.fullName}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <span className="text-[11px] font-mono font-semibold text-slate-400 hidden sm:inline">
                              {sectStats.attempted}/{sectStats.totalQuestions} Qs
                            </span>
                            <div className={`px-2.5 py-1 rounded-xl border text-xs font-mono font-black tabular-nums ${sect.pillBg}`}>
                              {sectStats.raw} / {sect.maxScore}
                            </div>
                          </div>
                        </div>

                        {/* 3 Stepper Fields: Compact horizontal rows on Mobile, 3-col grid on Tablet/Desktop */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3.5">
                          {/* Correct MCQ */}
                          <div className="flex items-center justify-between sm:block bg-slate-50/80 rounded-2xl px-3.5 py-2.5 sm:p-3 border border-slate-200/70">
                            <div className="sm:flex sm:items-center sm:justify-between sm:mb-2">
                              <label
                                htmlFor={`correct-mcq-${sect.key}`}
                                className="text-xs font-bold text-slate-800 block"
                              >
                                Correct MCQs
                              </label>
                              <span className="text-[10px] font-mono font-bold text-emerald-700 sm:bg-emerald-50 sm:border sm:border-emerald-200 sm:px-1.5 sm:py-0.5 rounded">
                                +3 marks · max {sect.totalMcq}
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5 sm:justify-between">
                              <button
                                type="button"
                                aria-label={`Decrease ${sect.label} correct MCQs`}
                                onClick={() => stepInput(sect.key, "correctMcq", -1)}
                                className="w-10 h-10 sm:w-9 sm:h-9 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 active:scale-95 flex items-center justify-center text-slate-700 cursor-pointer shrink-0"
                              >
                                <Minus className="w-4 h-4" />
                              </button>
                              <input
                                type="number"
                                inputMode="numeric"
                                id={`correct-mcq-${sect.key}`}
                                min={0}
                                max={sect.totalMcq}
                                value={inp.correctMcq}
                                onChange={(e) => updateInput(sect.key, "correctMcq", e.target.value)}
                                placeholder="0"
                                className="w-14 sm:w-full bg-white border border-slate-200 rounded-xl py-1.5 text-center font-mono text-lg font-black text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500"
                              />
                              <button
                                type="button"
                                aria-label={`Increase ${sect.label} correct MCQs`}
                                onClick={() => stepInput(sect.key, "correctMcq", 1)}
                                className="w-10 h-10 sm:w-9 sm:h-9 rounded-xl bg-white border border-slate-200 hover:bg-emerald-50 hover:border-emerald-300 active:scale-95 flex items-center justify-center text-emerald-700 cursor-pointer shrink-0"
                              >
                                <Plus className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          {/* Wrong MCQ */}
                          <div className="flex items-center justify-between sm:block bg-slate-50/80 rounded-2xl px-3.5 py-2.5 sm:p-3 border border-slate-200/70">
                            <div className="sm:flex sm:items-center sm:justify-between sm:mb-2">
                              <label
                                htmlFor={`wrong-mcq-${sect.key}`}
                                className="text-xs font-bold text-slate-800 block"
                              >
                                Wrong MCQs
                              </label>
                              <span className="text-[10px] font-mono font-bold text-rose-700 sm:bg-rose-50 sm:border sm:border-rose-200 sm:px-1.5 sm:py-0.5 rounded">
                                −1 mark · max {sect.totalMcq}
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5 sm:justify-between">
                              <button
                                type="button"
                                aria-label={`Decrease ${sect.label} wrong MCQs`}
                                onClick={() => stepInput(sect.key, "wrongMcq", -1)}
                                className="w-10 h-10 sm:w-9 sm:h-9 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 active:scale-95 flex items-center justify-center text-slate-700 cursor-pointer shrink-0"
                              >
                                <Minus className="w-4 h-4" />
                              </button>
                              <input
                                type="number"
                                inputMode="numeric"
                                id={`wrong-mcq-${sect.key}`}
                                min={0}
                                max={sect.totalMcq}
                                value={inp.wrongMcq}
                                onChange={(e) => updateInput(sect.key, "wrongMcq", e.target.value)}
                                placeholder="0"
                                className="w-14 sm:w-full bg-white border border-slate-200 rounded-xl py-1.5 text-center font-mono text-lg font-black text-rose-600 tabular-nums focus:outline-none focus:ring-2 focus:ring-rose-500/40 focus:border-rose-500"
                              />
                              <button
                                type="button"
                                aria-label={`Increase ${sect.label} wrong MCQs`}
                                onClick={() => stepInput(sect.key, "wrongMcq", 1)}
                                className="w-10 h-10 sm:w-9 sm:h-9 rounded-xl bg-white border border-slate-200 hover:bg-rose-50 hover:border-rose-300 active:scale-95 flex items-center justify-center text-rose-700 cursor-pointer shrink-0"
                              >
                                <Plus className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          {/* Correct TITA */}
                          <div className="flex items-center justify-between sm:block bg-slate-50/80 rounded-2xl px-3.5 py-2.5 sm:p-3 border border-slate-200/70">
                            <div className="sm:flex sm:items-center sm:justify-between sm:mb-2">
                              <label
                                htmlFor={`correct-tita-${sect.key}`}
                                className="text-xs font-bold text-slate-800 block"
                              >
                                Correct TITA
                              </label>
                              <span className="text-[10px] font-mono font-bold text-amber-800 sm:bg-amber-50 sm:border sm:border-amber-200 sm:px-1.5 sm:py-0.5 rounded">
                                +3 / 0 neg · max {sect.totalTita}
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5 sm:justify-between">
                              <button
                                type="button"
                                aria-label={`Decrease ${sect.label} correct TITA`}
                                onClick={() => stepInput(sect.key, "correctTita", -1)}
                                className="w-10 h-10 sm:w-9 sm:h-9 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 active:scale-95 flex items-center justify-center text-slate-700 cursor-pointer shrink-0"
                              >
                                <Minus className="w-4 h-4" />
                              </button>
                              <input
                                type="number"
                                inputMode="numeric"
                                id={`correct-tita-${sect.key}`}
                                min={0}
                                max={sect.totalTita}
                                value={inp.correctTita}
                                onChange={(e) => updateInput(sect.key, "correctTita", e.target.value)}
                                placeholder="0"
                                className="w-14 sm:w-full bg-white border border-slate-200 rounded-xl py-1.5 text-center font-mono text-lg font-black text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500"
                              />
                              <button
                                type="button"
                                aria-label={`Increase ${sect.label} correct TITA`}
                                onClick={() => stepInput(sect.key, "correctTita", 1)}
                                className="w-10 h-10 sm:w-9 sm:h-9 rounded-xl bg-white border border-slate-200 hover:bg-amber-50 hover:border-amber-300 active:scale-95 flex items-center justify-center text-amber-700 cursor-pointer shrink-0"
                              >
                                <Plus className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* RIGHT COLUMN: Sticky Live Scorecard (Desktop) / Full Result Card (Mobile) */}
              <div ref={scorecardRef} id="live-scorecard" className="lg:col-span-5 lg:sticky lg:top-20 space-y-4">
                {/* Primary Live Result Card */}
                <div className="relative bg-slate-950 text-white rounded-3xl p-5 sm:p-6 shadow-xl shadow-slate-900/15 overflow-hidden border border-slate-800">
                  {/* Subtle ambient glow */}
                  <div className="absolute -top-24 -right-24 w-56 h-56 rounded-full bg-blue-600/25 blur-3xl pointer-events-none" />
                  <div className="absolute -bottom-24 -left-24 w-48 h-48 rounded-full bg-emerald-500/15 blur-3xl pointer-events-none" />

                  <div className="relative z-10 space-y-5">
                    {/* Header Row */}
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-300 bg-emerald-500/10 border border-emerald-500/25 px-2.5 py-1 rounded-full">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        Live CAT Scorecard
                      </span>
                      <span className="text-[11px] font-mono font-bold text-slate-300 bg-white/10 px-2.5 py-1 rounded-full">
                        {selectedSlot === "general"
                          ? "Raw Mode"
                          : selectedSlot.toUpperCase()}
                      </span>
                    </div>

                    {/* Hero Numbers: Raw Score + Expected Percentile */}
                    <div className="grid grid-cols-2 gap-3 items-end">
                      <div>
                        <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 block mb-1">
                          Total Raw Score
                        </span>
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-5xl sm:text-6xl font-display font-black tracking-tight tabular-nums text-white">
                            {hasAnyInput ? stats.totalRaw : "0"}
                          </span>
                          <span className="text-sm font-mono font-bold text-slate-400">
                            / 198
                          </span>
                        </div>
                      </div>

                      <div className="bg-white/10 border border-white/15 rounded-2xl p-3.5 text-right">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-amber-300 block mb-0.5">
                          Est. Percentile
                        </span>
                        <span className="text-2xl sm:text-3xl font-display font-black tabular-nums text-white">
                          {hasAnyInput ? `~${stats.overallPercentile}%` : "—"}
                        </span>
                      </div>
                    </div>

                    {/* Score Meter Bar */}
                    <div>
                      <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-blue-500 via-sky-400 to-emerald-400 transition-all duration-300 rounded-full"
                          style={{ width: `${hasAnyInput ? stats.scoreProgressPct : 0}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-[10px] font-mono text-slate-400 mt-1.5">
                        <span>0</span>
                        <span>60M (~95%ile)</span>
                        <span>82M (~99%ile)</span>
                        <span>198</span>
                      </div>
                    </div>

                    {/* Quick Stats Strip */}
                    <div className="grid grid-cols-3 gap-2 pt-1">
                      <div className="bg-white/5 border border-white/10 rounded-xl p-2.5 text-center">
                        <span className="text-[10px] font-mono text-slate-400 block">Scaled Score</span>
                        <span className="text-sm font-black font-mono tabular-nums text-white">
                          {hasAnyInput ? `${stats.scaledScore}/198` : "—"}
                        </span>
                      </div>
                      <div className="bg-white/5 border border-white/10 rounded-xl p-2.5 text-center">
                        <span className="text-[10px] font-mono text-emerald-300 block">Correct Qs</span>
                        <span className="text-sm font-black font-mono tabular-nums text-emerald-300">
                          {stats.totalCorrect}
                        </span>
                      </div>
                      <div className="bg-white/5 border border-white/10 rounded-xl p-2.5 text-center">
                        <span className="text-[10px] font-mono text-rose-300 block">Wrong MCQs</span>
                        <span className="text-sm font-black font-mono tabular-nums text-rose-300">
                          {stats.totalWrong}
                        </span>
                      </div>
                    </div>

                    {/* Sectional Breakdown Mini Cards */}
                    <div className="grid grid-cols-3 gap-2 pt-1">
                      {stats.sections.map((s) => (
                        <div
                          key={s.key}
                          className="bg-white/[0.06] border border-white/10 rounded-2xl p-3"
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-[11px] font-mono font-bold text-slate-300">
                              {s.label}
                            </span>
                            <span className="text-[10px] font-mono text-slate-400">
                              /{s.maxRaw}
                            </span>
                          </div>
                          <div className="text-lg font-display font-black tabular-nums text-white">
                            {s.raw}
                          </div>
                          <div className="text-[10px] font-mono text-sky-300 mt-0.5">
                            {hasAnyInput ? `~${s.percentile}%ile` : "0 Qs"}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Share / Copy Buttons */}
                    {hasAnyInput ? (
                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={handleShareWhatsApp}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 bg-[#25D366] hover:bg-[#1EBE5D] text-slate-950 px-3.5 py-2.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer"
                        >
                          {shared ? (
                            <>
                              <Check className="w-3.5 h-3.5" /> Shared!
                            </>
                          ) : (
                            <>
                              <MessageCircle className="w-3.5 h-3.5" /> WhatsApp Score
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={handleCopyResults}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 bg-white/10 hover:bg-white/20 border border-white/15 px-3.5 py-2.5 rounded-xl text-xs font-bold text-white transition-all cursor-pointer"
                        >
                          {copied ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-300" /> Copied!
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" /> Copy Summary
                            </>
                          )}
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => loadSampleScore()}
                        className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold text-slate-200 transition-colors cursor-pointer"
                      >
                        Not sure? Tap to preview a 99%ile example
                      </button>
                    )}
                  </div>
                </div>

                {/* Eligible B-Schools Card (Immediately Visible!) */}
                <div className="bg-white rounded-3xl border border-slate-200/90 p-5 shadow-xs space-y-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-200/80 text-blue-600 flex items-center justify-center shrink-0">
                        <Building2 className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="font-display text-sm font-black text-slate-900">
                          {hasAnyInput
                            ? stats.recommendedColleges.tier
                            : "Expected B-Schools for Your Score"}
                        </h3>
                        <p className="text-[11px] text-slate-500 font-medium">
                          Avg CTC:{" "}
                          <strong className="text-slate-800">
                            {hasAnyInput ? stats.recommendedColleges.avgCtc : "₹12 – 35+ LPA"}
                          </strong>
                        </p>
                      </div>
                    </div>
                    {hasAnyInput && (
                      <span
                        className={`text-[10px] font-mono font-bold px-2.5 py-1 rounded-full border shrink-0 ${stats.recommendedColleges.color}`}
                      >
                        {stats.recommendedColleges.badge}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {(hasAnyInput
                      ? stats.recommendedColleges.colleges
                      : ["IIM A/B/C", "FMS Delhi", "MDI Gurgaon", "New IIMs", "IMT Ghaziabad", "IMI Delhi"]
                    ).map((col, idx) => (
                      <span
                        key={idx}
                        className="text-xs font-semibold text-slate-800 bg-slate-50 border border-slate-200 px-2.5 py-1 rounded-xl"
                      >
                        {col}
                      </span>
                    ))}
                  </div>

                  {/* Optional Non-blocking Report & 1-on-1 Advisory CTA */}
                  {!isUnlocked && !showLeadForm && (
                    <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
                      <button
                        type="button"
                        id="see-results-btn"
                        onClick={() => setShowLeadForm(true)}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-display font-bold py-3 px-4 rounded-2xl text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs"
                      >
                        <Trophy className="w-4 h-4 text-amber-300" />
                        <span>Get Free IIM Call Chances &amp; Shortlist Report</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}

                  {/* Lead Form (Optional Personalized Report) */}
                  {showLeadForm && !isUnlocked && (
                    <form
                      onSubmit={handleLeadSubmit}
                      className="pt-3 border-t border-slate-200 space-y-2.5 animate-in fade-in duration-200"
                    >
                      <p className="text-xs font-bold text-slate-800">
                        Send my personalized B-school call report:
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          required
                          id="lead-name-input"
                          type="text"
                          placeholder="Full Name"
                          value={leadData.name}
                          onChange={(e) => setLeadData({ ...leadData, name: e.target.value })}
                          className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <input
                          required
                          id="lead-phone-input"
                          type="tel"
                          placeholder="WhatsApp Number"
                          value={leadData.number}
                          onChange={(e) => setLeadData({ ...leadData, number: e.target.value })}
                          className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <input
                          required
                          id="lead-email-input"
                          type="email"
                          placeholder="Email Address"
                          value={leadData.email}
                          onChange={(e) => setLeadData({ ...leadData, email: e.target.value })}
                          className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <input
                          required
                          id="lead-city-input"
                          type="text"
                          placeholder="City (e.g. Delhi, Mumbai)"
                          value={leadData.location}
                          onChange={(e) => setLeadData({ ...leadData, location: e.target.value })}
                          className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="submit"
                          id="reveal-score-btn"
                          disabled={isSubmittingLead}
                          className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-display font-bold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>{isSubmittingLead ? "Saving..." : "Get My Report"}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowLeadForm(false)}
                          className="text-xs font-bold text-slate-500 hover:text-slate-800 px-3 py-2.5 cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Unlocked Next Steps */}
                  {isUnlocked && (
                    <div className="pt-3 border-t border-slate-100 space-y-2.5 animate-in fade-in duration-200">
                      <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-xl">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>Saved! Explore your matching colleges or book a free 1-on-1 call.</span>
                      </div>
                      <div className="flex flex-wrap gap-2 text-xs font-bold">
                        <Link
                          href="/book-session/"
                          className="flex-1 text-center bg-amber-400 hover:bg-amber-300 text-slate-950 px-3 py-2.5 rounded-xl transition-colors"
                        >
                          Book Free 1-on-1 Meet →
                        </Link>
                        <Link
                          href="/colleges/"
                          className="flex-1 text-center bg-slate-100 hover:bg-slate-200 text-slate-800 px-3 py-2.5 rounded-xl transition-colors"
                        >
                          770+ Colleges →
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* MOBILE STICKY LIVE SCORE BAR: Visible only on < lg when user has inputs & scorecard is off-screen */}
      {inputMode !== "target" && hasAnyInput && !isScorecardVisible && (
        <div className="lg:hidden fixed bottom-3 left-3 right-3 z-40 animate-in slide-in-from-bottom-4 duration-200">
          <div className="bg-slate-950/95 backdrop-blur-md text-white rounded-2xl px-4 py-3 shadow-2xl border border-slate-800 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div>
                <span className="text-[10px] font-mono uppercase text-slate-400 block leading-none">
                  Raw Score
                </span>
                <span className="text-lg font-display font-black tabular-nums">
                  {stats.totalRaw}
                  <span className="text-xs text-slate-400 font-mono">/198</span>
                </span>
              </div>
              <div className="h-7 w-px bg-slate-800" />
              <div>
                <span className="text-[10px] font-mono uppercase text-amber-300 block leading-none">
                  Est. %ile
                </span>
                <span className="text-lg font-display font-black tabular-nums text-emerald-300">
                  ~{stats.overallPercentile}%
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={scrollToScorecard}
              className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold px-3.5 py-2 rounded-xl flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <span>Full Result</span>
              <ArrowDown className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
