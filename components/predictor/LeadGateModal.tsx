"use client";

import React, { useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Lock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  User,
  X,
} from "lucide-react";
import {
  CITY_COORDINATES,
  MatchedCollegeResult,
  StudentProfile,
} from "@/lib/predictor/types";
import {
  savePredictorStudentLead,
  StudentContactInfo,
} from "@/lib/predictor/leadHelper";

interface LeadGateModalProps {
  open: boolean;
  profile: StudentProfile;
  matches: MatchedCollegeResult[];
  cityCount: number;
  initialContact?: StudentContactInfo | null;
  onSuccess: (contact: StudentContactInfo) => void;
  onClose: () => void;
}

export function LeadGateModal({
  open,
  profile,
  matches,
  cityCount,
  initialContact,
  onSuccess,
  onClose,
}: LeadGateModalProps) {
  const [name, setName] = useState(initialContact?.name || "");
  const [number, setNumber] = useState(initialContact?.number || "");
  const [email, setEmail] = useState(initialContact?.email || "");
  const [location, setLocation] = useState(
    initialContact?.location || profile.referenceCity || ""
  );
  const [consent, setConsent] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  const safeCount = matches.filter((m) => m.category === "Safe").length;
  const moderateCount = matches.filter((m) => m.category === "Moderate").length;
  const ambitiousCount = matches.filter(
    (m) => m.category === "Ambitious"
  ).length;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const trimmedName = name.trim();
    const cleanedPhone = number.replace(/\D/g, "");
    const trimmedEmail = email.trim();
    const trimmedLocation = location.trim();

    if (trimmedName.length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (!/^[6-9]\d{9}$/.test(cleanedPhone)) {
      setError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (trimmedLocation.length < 2) {
      setError("Please enter your current city / location.");
      return;
    }
    if (!consent) {
      setError("Please tick the consent box to unlock your college list.");
      return;
    }

    setSubmitting(true);
    const contact: StudentContactInfo = {
      name: trimmedName,
      number: cleanedPhone,
      email: trimmedEmail,
      location: trimmedLocation,
      consent: true,
    };

    const res = await savePredictorStudentLead(
      contact,
      profile,
      matches,
      "MBA/PGDM College Predictor (Requirement Gate)"
    );

    setSubmitting(false);
    if (res.success) {
      onSuccess(contact);
    } else {
      setError(res.error || "Unable to save your details. Please try again.");
    }
  };

  const cityList = Object.keys(CITY_COORDINATES).sort();

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="lead-gate-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/60 backdrop-blur-xs p-0 sm:p-4"
    >
      <div className="w-full sm:max-w-lg max-h-[94vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white shadow-2xl border border-slate-200 p-5 sm:p-7 space-y-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 border border-indigo-200 px-3 py-1 text-xs font-bold text-indigo-800 mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              {matches.length > 0
                ? `${matches.length} Colleges Found Across ${cityCount} ${
                    cityCount === 1 ? "City" : "Cities"
                  }`
                : "Personalised Profile Report Ready"}
            </span>
            <h3
              id="lead-gate-title"
              className="text-xl sm:text-2xl font-bold text-slate-900 leading-snug"
            >
              Enter Your Details to Unlock Results
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              Fill in your name, phone, email, and location to view your city-wise Safe, Moderate &amp; Ambitious B-school matches.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Go back to preferences"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Teaser Breakdown */}
        {matches.length > 0 && (
          <div className="grid grid-cols-3 gap-2.5 rounded-2xl bg-slate-50 border border-slate-200/80 p-3 text-center">
            <div className="rounded-xl bg-white border border-emerald-200 py-2 px-2">
              <span className="block text-lg font-extrabold text-emerald-700 tabular-nums">
                {safeCount}
              </span>
              <span className="text-[11px] font-semibold text-emerald-800">
                Safe
              </span>
            </div>
            <div className="rounded-xl bg-white border border-amber-200 py-2 px-2">
              <span className="block text-lg font-extrabold text-amber-700 tabular-nums">
                {moderateCount}
              </span>
              <span className="text-[11px] font-semibold text-amber-800">
                Moderate
              </span>
            </div>
            <div className="rounded-xl bg-white border border-red-200 py-2 px-2">
              <span className="block text-lg font-extrabold text-red-700 tabular-nums">
                {ambitiousCount}
              </span>
              <span className="text-[11px] font-semibold text-red-800">
                Ambitious
              </span>
            </div>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label
              htmlFor="gate-name"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Full Name *
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="gate-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Aarav Sharma"
                className="w-full min-h-[46px] rounded-xl border border-slate-300 bg-slate-50 pl-10 pr-3.5 text-sm text-slate-900 focus:border-indigo-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="gate-phone"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Mobile Number *
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="gate-phone"
                  type="tel"
                  inputMode="numeric"
                  required
                  value={number}
                  onChange={(e) => setNumber(e.target.value)}
                  placeholder="10-digit mobile"
                  className="w-full min-h-[46px] rounded-xl border border-slate-300 bg-slate-50 pl-10 pr-3.5 text-sm text-slate-900 focus:border-indigo-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="gate-location"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Your City / Location *
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="gate-location"
                  type="text"
                  list="predictor-indian-cities"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Mumbai, Delhi"
                  className="w-full min-h-[46px] rounded-xl border border-slate-300 bg-slate-50 pl-10 pr-3.5 text-sm text-slate-900 focus:border-indigo-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
                />
                <datalist id="predictor-indian-cities">
                  {cityList.map((city) => (
                    <option key={city} value={city} />
                  ))}
                </datalist>
              </div>
            </div>
          </div>

          <div>
            <label
              htmlFor="gate-email"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Email Address *
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="gate-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full min-h-[46px] rounded-xl border border-slate-300 bg-slate-50 pl-10 pr-3.5 text-sm text-slate-900 focus:border-indigo-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>
          </div>

          {/* Requirement summary preview */}
          <div className="rounded-xl bg-indigo-50/70 border border-indigo-100 p-3 text-xs text-indigo-950 space-y-1">
            <span className="font-bold flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600" />
              Requirements included with your report:
            </span>
            <p className="text-indigo-900/90 leading-relaxed">
              {profile.tenthPct}% / {profile.twelfthPct}% /{" "}
              {profile.graduationPct}% •{" "}
              {profile.noExam
                ? "No Exam"
                : profile.selectedExams
                    .map((ex) => `${ex.exam} ${ex.percentile}%ile`)
                    .join(", ")}{" "}
              • {profile.workEx} Work-Ex • Min ₹{profile.minPlacementLPA} LPA •{" "}
              {profile.specializations.length || "All"} Specialisations
            </p>
          </div>

          <label className="flex items-start gap-2.5 cursor-pointer text-xs text-slate-700">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            <span>
              I agree to receive my personalised B-school report, cut-off alerts, and MBA admissions guidance via WhatsApp, call, or email.
            </span>
          </label>

          {error && (
            <p
              role="alert"
              className="text-xs sm:text-sm font-medium text-red-700"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[50px] inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-3 text-sm sm:text-base font-bold shadow-sm transition-all cursor-pointer disabled:opacity-60"
          >
            <Lock className="w-4 h-4" />
            <span>
              {submitting ? "Unlocking Your List..." : "Unlock My College List"}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <p className="text-[11px] text-center text-slate-500 flex items-center justify-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            100% Free • Instant Access • No Spam Guarantee
          </p>
        </form>
      </div>
    </div>
  );
}
