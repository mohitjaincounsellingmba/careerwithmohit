"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  Edit3,
  FileSpreadsheet,
  Lock,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Upload,
  Users,
  X,
} from "lucide-react";
import { getAdminSession, isSessionValid, loginAdmin } from "@/lib/admin-auth";
import { fetchAllLeads, LeadItem } from "@/lib/leads";
import {
  PREDICTOR_LEADS_STORAGE_KEY,
  PredictorLeadRecord,
} from "@/lib/predictor/leadHelper";
import {
  CSV_TEMPLATE_HEADER,
  getCollegeRepository,
  normalizeCollegeRecord,
} from "@/lib/predictor/repository";
import { formatFeesINR } from "@/lib/predictor/matcher";
import {
  CollegeRecord,
  CollegeType,
  ENTRANCE_EXAMS,
  EntranceExam,
  ProgramType,
  SPECIALISATIONS,
} from "@/lib/predictor/types";

const ADMIN_SESSION_KEY = "cwm_predictor_admin_unlocked_v1";
const EXPECTED_LOCAL_PASSCODE =
  process.env.NEXT_PUBLIC_PREDICTOR_ADMIN_PASSWORD || "MohitAdmin@2026";

const EMPTY_COLLEGE: CollegeRecord = {
  id: "",
  name: "",
  city: "Mumbai",
  state: "Maharashtra",
  type: "Private",
  programs: ["PGDM"],
  specializations: ["Finance", "Marketing"],
  acceptedExams: ["CAT"],
  examCutoffs: { CAT: 80 },
  minTenth: 50,
  minTwelfth: 50,
  minGraduation: 50,
  workExRequired: 0,
  avgPlacementLPA: 10,
  medianPlacementLPA: 9.5,
  highestPlacementLPA: 22,
  totalFees: 1200000,
  website: "https://",
  isSampleData: false,
};

export default function PredictorAdminPage() {
  const repo = useMemo(() => getCollegeRepository(), []);

  const [unlocked, setUnlocked] = useState(false);
  const [username, setUsername] = useState("careerwithmohit");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<"colleges" | "leads">("colleges");
  const [colleges, setColleges] = useState<CollegeRecord[]>([]);
  const [studentLeads, setStudentLeads] = useState<PredictorLeadRecord[]>([]);
  const [search, setSearch] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  // Add/Edit Modal
  const [editing, setEditing] = useState<CollegeRecord | null>(null);
  const [isNewRecord, setIsNewRecord] = useState(false);

  // CSV Import Modal
  const [csvModalOpen, setCsvModalOpen] = useState(false);
  const [csvText, setCsvText] = useState("");
  const [csvMode, setCsvMode] = useState<"append" | "replace">("append");
  const [csvErrors, setCsvErrors] = useState<string[]>([]);

  useEffect(() => {
    const token = getAdminSession();
    const localSession =
      typeof window !== "undefined" &&
      sessionStorage.getItem(ADMIN_SESSION_KEY) === "1";

    if (isSessionValid(token) || localSession) {
      setUnlocked(true);
    }
  }, []);

  useEffect(() => {
    if (!unlocked) return;
    repo.getAll().then(setColleges);

    const loadLeads = async () => {
      const merged: PredictorLeadRecord[] = [];
      const seenKeys = new Set<string>();

      try {
        const raw = localStorage.getItem(PREDICTOR_LEADS_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as PredictorLeadRecord[];
          if (Array.isArray(parsed)) {
            for (const item of parsed) {
              merged.push(item);
              seenKeys.add(`${item.number}_${item.email}_${item.submittedAt.slice(0, 16)}`);
            }
          }
        }
      } catch {
        // Ignore storage read error
      }

      try {
        const all = await fetchAllLeads();
        for (const l of all as LeadItem[]) {
          if (!String(l.source || "").includes("MBA/PGDM College Predictor")) {
            continue;
          }
          const d = (l.details || {}) as Record<string, unknown>;
          const key = `${l.number}_${l.email}_${String(l.timestamp || "").slice(0, 16)}`;
          if (seenKeys.has(key)) continue;
          seenKeys.add(key);
          merged.push({
            id: l.id,
            name: l.name,
            number: l.number,
            email: l.email,
            location: l.location,
            submittedAt: l.timestamp,
            requirements: {
              tenthPct: parseFloat(String(d.tenthPct || "0")) || 0,
              twelfthPct: parseFloat(String(d.twelfthPct || "0")) || 0,
              graduationPct: parseFloat(String(d.graduationPct || "0")) || 0,
              gradInputMode: String(d.gradInputMode || "percentage"),
              graduationStream: String(d.graduationStream || "Not specified"),
              exams: String(d.examsSummary || l.targetExam || ""),
              workExperience: String(d.workExperience || ""),
              workIndustry: String(d.workIndustry || "Not specified"),
              specializations: String(d.specializations || ""),
              minPlacementLPA: parseFloat(String(d.minPlacementLPA || "0").replace(/[^\d.]/g, "")) || 0,
              preferredLocations: String(d.preferredLocations || l.preferredLocation || ""),
              referenceCity: String(d.referenceCity || l.location || ""),
              budgetRange: String(d.budgetRange || l.budget || ""),
              collegeTypes: String(d.collegeTypes || "All"),
              programTypes: String(d.programTypes || l.course || "MBA / PGDM"),
              matchedCount: Number(d.matchedCount || 0),
              topMatches: String(d.topMatchedColleges || l.college || ""),
            },
          });
        }
      } catch {
        // Ignore remote error
      }

      setStudentLeads(merged);
    };

    loadLeads();
  }, [unlocked, repo]);

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthLoading(true);

    // 1. Check local/env predictor passcode first for seamless static/offline admin
    if (password === EXPECTED_LOCAL_PASSCODE) {
      sessionStorage.setItem(ADMIN_SESSION_KEY, "1");
      setUnlocked(true);
      setAuthLoading(false);
      return;
    }

    // 2. Otherwise verify against site /api/admin-auth endpoint
    const res = await loginAdmin(username, password);
    setAuthLoading(false);
    if (res.success) {
      sessionStorage.setItem(ADMIN_SESSION_KEY, "1");
      setUnlocked(true);
    } else {
      setAuthError(
        res.error || "Invalid password. Check your admin credentials."
      );
    }
  };

  const filteredColleges = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return colleges;
    return colleges.filter((c) =>
      `${c.name} ${c.city} ${c.state} ${c.type} ${c.acceptedExams.join(" ")}`
        .toLowerCase()
        .includes(q)
    );
  }, [colleges, search]);

  const handleSaveCollege = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const normalized = normalizeCollegeRecord(editing);
    const updated = await repo.upsert(normalized);
    setColleges(updated);
    setEditing(null);
    setStatusMessage(
      `${isNewRecord ? "Added" : "Updated"} "${normalized.name}" successfully.`
    );
  };

  const handleDelete = async (college: CollegeRecord) => {
    if (
      !window.confirm(
        `Delete "${college.name}" from the predictor dataset?`
      )
    ) {
      return;
    }
    const updated = await repo.remove(college.id);
    setColleges(updated);
    setStatusMessage(`Deleted "${college.name}".`);
  };

  const handleCsvFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setCsvText(String(reader.result || ""));
    };
    reader.readAsText(file);
  };

  const handleRunCsvImport = async () => {
    setCsvErrors([]);
    const res = await repo.importCsv(csvText, csvMode);
    setColleges(res.colleges);
    if (res.errors.length > 0) {
      setCsvErrors(res.errors);
    }
    if (res.importedCount > 0) {
      setStatusMessage(
        `Imported ${res.importedCount} ${
          res.importedCount === 1 ? "college" : "colleges"
        } via CSV (${csvMode} mode).`
      );
      if (res.errors.length === 0) {
        setCsvModalOpen(false);
        setCsvText("");
      }
    }
  };

  const handleDownloadCsv = async () => {
    const csv = await repo.exportCsv(colleges);
    downloadBlob(csv, "predictor-colleges.csv", "text/csv;charset=utf-8");
  };

  const handleDownloadTemplate = () => {
    const sampleRow = [
      "sample-bschool",
      "Sample Business School Mumbai",
      "Mumbai",
      "Maharashtra",
      "Private",
      "PGDM|MBA",
      "Finance|Marketing|Business Analytics",
      "CAT|XAT|CMAT",
      "CAT:85|XAT:83|CMAT:92",
      "60",
      "60",
      "50",
      "0",
      "14.5",
      "13.5",
      "28",
      "1650000",
      "https://example.edu.in",
    ].join(",");
    const content = `${CSV_TEMPLATE_HEADER.join(",")}\n${sampleRow}\n`;
    downloadBlob(content, "college-import-template.csv", "text/csv;charset=utf-8");
  };

  const handleDownloadJson = () => {
    downloadBlob(
      JSON.stringify(colleges, null, 2),
      "predictor-colleges.seed.json",
      "application/json"
    );
  };

  const handleDownloadLeadsCsv = () => {
    const header = [
      "Submitted At",
      "Name",
      "Phone",
      "Email",
      "Location",
      "10th %",
      "12th %",
      "Grad %",
      "Stream",
      "Exams & Percentiles",
      "Work-Ex",
      "Industry",
      "Specialisations",
      "Min Package (LPA)",
      "Preferred Locations",
      "Budget",
      "College Type",
      "Program Type",
      "Matched Count",
      "Top Matches",
    ];
    const esc = (v: unknown) => {
      const s = String(v ?? "");
      return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const rows = [
      header.join(","),
      ...studentLeads.map((l) =>
        [
          l.submittedAt,
          l.name,
          l.number,
          l.email,
          l.location,
          l.requirements.tenthPct,
          l.requirements.twelfthPct,
          l.requirements.graduationPct,
          l.requirements.graduationStream,
          l.requirements.exams,
          l.requirements.workExperience,
          l.requirements.workIndustry,
          l.requirements.specializations,
          l.requirements.minPlacementLPA,
          l.requirements.preferredLocations,
          l.requirements.budgetRange,
          l.requirements.collegeTypes,
          l.requirements.programTypes,
          l.requirements.matchedCount,
          l.requirements.topMatches,
        ]
          .map(esc)
          .join(",")
      ),
    ];
    downloadBlob(rows.join("\n"), "predictor-student-leads.csv", "text/csv;charset=utf-8");
  };

  const handleResetSeed = async () => {
    if (
      !window.confirm(
        "Reset all predictor colleges back to the default sample seed dataset?"
      )
    ) {
      return;
    }
    const seed = await repo.resetToSeed();
    setColleges(seed);
    setStatusMessage("Reset college list to default seed dataset.");
  };

  if (!unlocked) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
          <div className="text-center space-y-2">
            <div className="mx-auto h-12 w-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-bold text-slate-900">
              Predictor Admin Login
            </h1>
            <p className="text-sm text-slate-600">
              Sign in to add, edit, or bulk-import MBA/PGDM colleges via CSV.
            </p>
          </div>

          {authError && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-800">
              {authError}
            </div>
          )}

          <form onSubmit={handleUnlock} className="space-y-4">
            <div>
              <label
                htmlFor="admin-user"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1"
              >
                Username
              </label>
              <input
                id="admin-user"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-slate-50 px-3.5 text-sm text-slate-900 focus:border-indigo-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="admin-pass"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1"
              >
                Admin Password
              </label>
              <input
                id="admin-pass"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-slate-50 px-3.5 text-sm text-slate-900 focus:border-indigo-600 focus:bg-white focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={authLoading}
              className="w-full min-h-[48px] rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
            >
              {authLoading ? "Verifying..." : "Unlock College Manager"}
            </button>
          </form>

          <div className="text-center pt-2 border-t border-slate-100">
            <Link
              href="/college-predictor/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to College Predictor
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 py-8 px-4 sm:px-6">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div>
            <Link
              href="/college-predictor/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 hover:underline mb-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to MBA/PGDM College Predictor
            </Link>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
              College Predictor Data Manager ({colleges.length} Colleges)
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              Active Provider: <span className="font-semibold">{repo.providerName}</span>
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setIsNewRecord(true);
                setEditing({ ...EMPTY_COLLEGE, id: `college-${Date.now()}` });
              }}
              className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-4 text-xs sm:text-sm font-semibold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add College
            </button>
            <button
              type="button"
              onClick={() => setCsvModalOpen(true)}
              className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-800 px-4 text-xs sm:text-sm font-semibold cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              Import CSV
            </button>
            <button
              type="button"
              onClick={handleDownloadCsv}
              className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 px-3.5 text-xs sm:text-sm font-semibold cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Export CSV
            </button>
            <button
              type="button"
              onClick={handleDownloadJson}
              className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 px-3.5 text-xs sm:text-sm font-semibold cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4" />
              Export JSON
            </button>
            <button
              type="button"
              onClick={handleResetSeed}
              className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-800 px-3.5 text-xs sm:text-sm font-semibold cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reset Seed
            </button>
          </div>
        </div>

        {statusMessage && (
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              {statusMessage}
            </span>
            <button
              type="button"
              onClick={() => setStatusMessage("")}
              className="text-emerald-700 font-bold cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Section Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-2xl border border-slate-200 bg-white p-1 shadow-xs">
            <button
              type="button"
              onClick={() => setActiveTab("colleges")}
              className={`min-h-[42px] rounded-xl px-4 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                activeTab === "colleges"
                  ? "bg-indigo-600 text-white"
                  : "text-slate-700 hover:bg-slate-50"
              }`}
            >
              Colleges ({colleges.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("leads")}
              className={`min-h-[42px] inline-flex items-center gap-2 rounded-xl px-4 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                activeTab === "leads"
                  ? "bg-indigo-600 text-white"
                  : "text-slate-700 hover:bg-slate-50"
              }`}
            >
              <Users className="w-4 h-4" />
              Student Leads ({studentLeads.length})
            </button>
          </div>

          {activeTab === "leads" && studentLeads.length > 0 && (
            <button
              type="button"
              onClick={handleDownloadLeadsCsv}
              className="min-h-[42px] inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-4 text-xs sm:text-sm font-semibold cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Export Leads CSV
            </button>
          )}
        </div>

        {/* Search & Table */}
        {activeTab === "colleges" ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-4">
          <div className="relative max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by college name, city, exam, or type..."
              className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-slate-50 pl-10 pr-4 text-sm text-slate-900 focus:border-indigo-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                  <th className="py-3 pr-3">College</th>
                  <th className="py-3 px-3">Location</th>
                  <th className="py-3 px-3">Type / Program</th>
                  <th className="py-3 px-3">Exams &amp; Cutoffs</th>
                  <th className="py-3 px-3">Avg CTC</th>
                  <th className="py-3 px-3">Total Fees</th>
                  <th className="py-3 pl-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredColleges.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/70">
                    <td className="py-3 pr-3">
                      <span className="font-semibold text-slate-900 block">
                        {c.name}
                      </span>
                      <span className="text-xs text-slate-500">{c.id}</span>
                    </td>
                    <td className="py-3 px-3 text-slate-700">
                      {c.city}, {c.state}
                    </td>
                    <td className="py-3 px-3">
                      <span className="inline-block rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700 mr-1">
                        {c.type}
                      </span>
                      <span className="text-xs font-semibold text-indigo-700">
                        {c.programs.join("/")}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-xs tabular-nums text-slate-700">
                      {c.acceptedExams
                        .map((e) => `${e}:${c.examCutoffs[e] ?? "-"}`)
                        .join(", ")}
                    </td>
                    <td className="py-3 px-3 font-semibold tabular-nums">
                      ₹{c.avgPlacementLPA} LPA
                    </td>
                    <td className="py-3 px-3 tabular-nums">
                      {formatFeesINR(c.totalFees)}
                    </td>
                    <td className="py-3 pl-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setIsNewRecord(false);
                            setEditing({ ...c });
                          }}
                          aria-label={`Edit ${c.name}`}
                          className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 cursor-pointer"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(c)}
                          aria-label={`Delete ${c.name}`}
                          className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-red-50 hover:text-red-700 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        ) : (
        <div className="space-y-4">
          {studentLeads.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-600">
              No student requirement leads captured yet on this browser/session. Complete the predictor flow or check your Firestore/Google Sheets webhook.
            </div>
          ) : (
            studentLeads.map((lead) => (
              <div
                key={lead.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-slate-900">
                      {lead.name}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600">
                      <span className="font-semibold text-indigo-700">{lead.number}</span> •{" "}
                      <span>{lead.email}</span> •{" "}
                      <span className="font-medium">{lead.location}</span>
                    </p>
                  </div>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                    {new Date(lead.submittedAt).toLocaleString("en-IN")}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 rounded-xl bg-slate-50 border border-slate-200/70 p-3 text-xs">
                  <div>
                    <span className="block text-slate-500">Academics (10/12/Grad)</span>
                    <span className="font-semibold text-slate-900">
                      {lead.requirements.tenthPct}% / {lead.requirements.twelfthPct}% /{" "}
                      {lead.requirements.graduationPct}% ({lead.requirements.graduationStream})
                    </span>
                  </div>
                  <div>
                    <span className="block text-slate-500">Entrance Exams</span>
                    <span className="font-semibold text-slate-900">
                      {lead.requirements.exams || "N/A"}
                    </span>
                  </div>
                  <div>
                    <span className="block text-slate-500">Work-Ex &amp; Min Package</span>
                    <span className="font-semibold text-slate-900">
                      {lead.requirements.workExperience} ({lead.requirements.workIndustry}) • ₹
                      {lead.requirements.minPlacementLPA} LPA
                    </span>
                  </div>
                  <div>
                    <span className="block text-slate-500">Budget &amp; Preferences</span>
                    <span className="font-semibold text-slate-900">
                      {lead.requirements.budgetRange} • {lead.requirements.programTypes} •{" "}
                      {lead.requirements.preferredLocations}
                    </span>
                  </div>
                </div>

                <div className="text-xs text-slate-700 space-y-1">
                  <p>
                    <span className="font-semibold text-slate-900">Specialisations: </span>
                    {lead.requirements.specializations}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-900">
                      Matched ({lead.requirements.matchedCount}):{" "}
                    </span>
                    {lead.requirements.topMatches}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
        )}
      </div>

      {/* Add / Edit College Modal */}
      {editing && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          onClick={() => setEditing(null)}
        >
          <div
            className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white border border-slate-200 p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                {isNewRecord ? "Add New College" : `Edit: ${editing.name}`}
              </h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="p-2 rounded-xl hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCollege} className="space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    College Name *
                  </label>
                  <input
                    required
                    value={editing.name}
                    onChange={(e) =>
                      setEditing({ ...editing, name: e.target.value })
                    }
                    className="w-full min-h-[42px] rounded-xl border border-slate-300 px-3"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Slug ID *
                  </label>
                  <input
                    required
                    value={editing.id}
                    onChange={(e) =>
                      setEditing({ ...editing, id: e.target.value })
                    }
                    className="w-full min-h-[42px] rounded-xl border border-slate-300 px-3"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    City *
                  </label>
                  <input
                    required
                    value={editing.city}
                    onChange={(e) =>
                      setEditing({ ...editing, city: e.target.value })
                    }
                    className="w-full min-h-[42px] rounded-xl border border-slate-300 px-3"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    State *
                  </label>
                  <input
                    required
                    value={editing.state}
                    onChange={(e) =>
                      setEditing({ ...editing, state: e.target.value })
                    }
                    className="w-full min-h-[42px] rounded-xl border border-slate-300 px-3"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    College Type
                  </label>
                  <select
                    value={editing.type}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        type: e.target.value as CollegeType,
                      })
                    }
                    className="w-full min-h-[42px] rounded-xl border border-slate-300 px-3"
                  >
                    <option value="Government">Government</option>
                    <option value="Private">Private</option>
                    <option value="Deemed">Deemed</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Official Website
                  </label>
                  <input
                    type="url"
                    value={editing.website}
                    onChange={(e) =>
                      setEditing({ ...editing, website: e.target.value })
                    }
                    className="w-full min-h-[42px] rounded-xl border border-slate-300 px-3"
                  />
                </div>
              </div>

              {/* Programs */}
              <div>
                <span className="block text-xs font-semibold text-slate-600 mb-1">
                  Programs Offered
                </span>
                <div className="flex gap-3">
                  {(["MBA", "PGDM"] as ProgramType[]).map((p) => {
                    const checked = editing.programs.includes(p);
                    return (
                      <label
                        key={p}
                        className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => {
                            const next = checked
                              ? editing.programs.filter((x) => x !== p)
                              : [...editing.programs, p];
                            setEditing({
                              ...editing,
                              programs: next.length ? next : ["MBA"],
                            });
                          }}
                        />
                        <span className="font-semibold">{p}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Exams & Cutoffs */}
              <div>
                <span className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Accepted Exams &amp; Percentile Cutoffs
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {ENTRANCE_EXAMS.map((exam: EntranceExam) => {
                    const checked = editing.acceptedExams.includes(exam);
                    return (
                      <div
                        key={exam}
                        className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 px-3 py-2"
                      >
                        <label className="inline-flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => {
                              const nextExams = checked
                                ? editing.acceptedExams.filter((x) => x !== exam)
                                : [...editing.acceptedExams, exam];
                              const nextCutoffs = { ...editing.examCutoffs };
                              if (!checked && nextCutoffs[exam] === undefined) {
                                nextCutoffs[exam] = 75;
                              }
                              setEditing({
                                ...editing,
                                acceptedExams: nextExams,
                                examCutoffs: nextCutoffs,
                              });
                            }}
                          />
                          <span className="text-xs font-semibold">{exam}</span>
                        </label>
                        {checked && (
                          <input
                            type="number"
                            min={0}
                            max={100}
                            step={0.5}
                            value={editing.examCutoffs[exam] ?? 75}
                            onChange={(e) =>
                              setEditing({
                                ...editing,
                                examCutoffs: {
                                  ...editing.examCutoffs,
                                  [exam]: parseFloat(e.target.value) || 0,
                                },
                              })
                            }
                            className="w-16 rounded-lg border border-slate-300 px-2 py-1 text-xs text-right tabular-nums"
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Numeric Criteria & Placements */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Min 10th %
                  </label>
                  <input
                    type="number"
                    value={editing.minTenth}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        minTenth: Number(e.target.value),
                      })
                    }
                    className="w-full min-h-[40px] rounded-xl border border-slate-300 px-3"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Min 12th %
                  </label>
                  <input
                    type="number"
                    value={editing.minTwelfth}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        minTwelfth: Number(e.target.value),
                      })
                    }
                    className="w-full min-h-[40px] rounded-xl border border-slate-300 px-3"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Min Grad %
                  </label>
                  <input
                    type="number"
                    value={editing.minGraduation}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        minGraduation: Number(e.target.value),
                      })
                    }
                    className="w-full min-h-[40px] rounded-xl border border-slate-300 px-3"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Min Work-Ex (Yrs)
                  </label>
                  <input
                    type="number"
                    value={editing.workExRequired}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        workExRequired: Number(e.target.value),
                      })
                    }
                    className="w-full min-h-[40px] rounded-xl border border-slate-300 px-3"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Avg Placement (LPA)
                  </label>
                  <input
                    type="number"
                    step={0.1}
                    value={editing.avgPlacementLPA}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        avgPlacementLPA: Number(e.target.value),
                      })
                    }
                    className="w-full min-h-[40px] rounded-xl border border-slate-300 px-3"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Median (LPA)
                  </label>
                  <input
                    type="number"
                    step={0.1}
                    value={editing.medianPlacementLPA}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        medianPlacementLPA: Number(e.target.value),
                      })
                    }
                    className="w-full min-h-[40px] rounded-xl border border-slate-300 px-3"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Highest (LPA)
                  </label>
                  <input
                    type="number"
                    step={0.1}
                    value={editing.highestPlacementLPA}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        highestPlacementLPA: Number(e.target.value),
                      })
                    }
                    className="w-full min-h-[40px] rounded-xl border border-slate-300 px-3"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Total Fees (INR)
                  </label>
                  <input
                    type="number"
                    step={10000}
                    value={editing.totalFees}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        totalFees: Number(e.target.value),
                      })
                    }
                    className="w-full min-h-[40px] rounded-xl border border-slate-300 px-3"
                  />
                </div>
              </div>

              {/* Specialisations */}
              <div>
                <span className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Specialisations Offered
                </span>
                <div className="max-h-40 overflow-y-auto flex flex-wrap gap-1.5 border border-slate-200 rounded-xl p-3">
                  {SPECIALISATIONS.map((spec) => {
                    const active = editing.specializations.includes(spec);
                    return (
                      <button
                        key={spec}
                        type="button"
                        onClick={() => {
                          const next = active
                            ? editing.specializations.filter((s) => s !== spec)
                            : [...editing.specializations, spec];
                          setEditing({ ...editing, specializations: next });
                        }}
                        className={`rounded-lg border px-2.5 py-1 text-xs font-medium cursor-pointer ${
                          active
                            ? "border-indigo-600 bg-indigo-50 text-indigo-800"
                            : "border-slate-200 bg-white text-slate-600"
                        }`}
                      >
                        {spec}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="min-h-[44px] rounded-xl border border-slate-300 px-4 text-sm font-semibold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-5 text-sm font-semibold cursor-pointer"
                >
                  Save College
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CSV Import Modal */}
      {csvModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          onClick={() => setCsvModalOpen(false)}
        >
          <div
            className="w-full max-w-2xl rounded-3xl bg-white border border-slate-200 p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                Import Colleges via CSV
              </h2>
              <button
                type="button"
                onClick={() => setCsvModalOpen(false)}
                className="p-2 rounded-xl hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
              <span>
                Use pipe (<code>|</code>) separators for multi-value fields and{" "}
                <code>CAT:85|XAT:82</code> for cutoffs.
              </span>
              <button
                type="button"
                onClick={handleDownloadTemplate}
                className="font-semibold text-indigo-700 hover:underline cursor-pointer"
              >
                Download Sample CSV Template
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <input
                type="file"
                accept=".csv,text/csv"
                onChange={handleCsvFileUpload}
                className="text-xs text-slate-700"
              />
              <div className="flex items-center gap-2 ml-auto text-xs font-semibold">
                <label className="inline-flex items-center gap-1 cursor-pointer">
                  <input
                    type="radio"
                    name="csvMode"
                    checked={csvMode === "append"}
                    onChange={() => setCsvMode("append")}
                  />
                  Merge / Update
                </label>
                <label className="inline-flex items-center gap-1 cursor-pointer">
                  <input
                    type="radio"
                    name="csvMode"
                    checked={csvMode === "replace"}
                    onChange={() => setCsvMode("replace")}
                  />
                  Replace All
                </label>
              </div>
            </div>

            <textarea
              rows={8}
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              placeholder="Paste CSV rows here (including header row)..."
              className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 text-xs font-mono text-slate-900 focus:border-indigo-600 focus:bg-white focus:outline-none"
            />

            {csvErrors.length > 0 && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800 space-y-1 max-h-28 overflow-y-auto">
                {csvErrors.map((err, i) => (
                  <p key={i}>{err}</p>
                ))}
              </div>
            )}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCsvModalOpen(false)}
                className="min-h-[44px] rounded-xl border border-slate-300 px-4 text-sm font-semibold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleRunCsvImport}
                disabled={!csvText.trim()}
                className="min-h-[44px] rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-5 text-sm font-semibold cursor-pointer disabled:opacity-50"
              >
                Import Colleges
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function downloadBlob(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
