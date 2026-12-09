"use client";

import React, { useState } from "react";
import { CheckCircle2, Send, Shield } from "lucide-react";
import { MatchedCollegeResult, StudentProfile } from "@/lib/predictor/types";
import {
  savePredictorStudentLead,
  StudentContactInfo,
} from "@/lib/predictor/leadHelper";

interface LeadCaptureCardProps {
  profile: StudentProfile;
  topMatches: MatchedCollegeResult[];
  existingContact?: StudentContactInfo | null;
}

export function LeadCaptureCard({
  profile,
  topMatches,
  existingContact,
}: LeadCaptureCardProps) {
  const [name, setName] = useState(existingContact?.name || "");
  const [phone, setPhone] = useState(existingContact?.number || "");
  const [email, setEmail] = useState(existingContact?.email || "");
  const [location, setLocation] = useState(
    existingContact?.location || profile.referenceCity || ""
  );
  const [consent, setConsent] = useState(true);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const trimmedName = name.trim();
    const cleanedPhone = phone.replace(/\D/g, "");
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
      setError("Please enter your city / location.");
      return;
    }
    if (!consent) {
      setError("Please tick the consent box before submitting.");
      return;
    }

    setSubmitting(true);
    const res = await savePredictorStudentLead(
      {
        name: trimmedName,
        number: cleanedPhone,
        email: trimmedEmail,
        location: trimmedLocation,
        consent: true,
      },
      profile,
      topMatches,
      "MBA/PGDM College Predictor (1-on-1 Callback)"
    );

    setSubmitting(false);
    if (res.success) {
      setSubmitted(true);
    } else {
      setError(res.error || "Unable to submit request. Please try again.");
    }
  };

  if (submitted) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 sm:p-6 text-emerald-950 print:hidden">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-base sm:text-lg font-bold">
              Priority Counselling Request Received!
            </h4>
            <p className="text-sm text-emerald-800 mt-1">
              Thank you, {name}. Your complete profile &amp; college requirements have been shared with our MBA counselling team.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <section
      aria-labelledby="lead-capture-title"
      className="rounded-2xl border border-indigo-200 bg-white p-5 sm:p-6 shadow-xs print:hidden"
    >
      <div className="mb-4">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-800 mb-2">
          <Shield className="w-3.5 h-3.5" /> 1-on-1 MBA Counselling
        </span>
        <h3
          id="lead-capture-title"
          className="text-lg sm:text-xl font-bold text-slate-900"
        >
          {existingContact
            ? `Want a 1-on-1 Strategy Call, ${existingContact.name}?`
            : "Want a 1-on-1 Profile Review & Application Fee Discount Codes?"}
        </h3>
        <p className="text-xs sm:text-sm text-slate-600 mt-1">
          {existingContact
            ? "Updated your filters above? Confirm or send your latest requirements for GD-PI prep & form waiver codes."
            : "Leave your details to get personalised GD-PI & form-filling guidance with your saved requirements."}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label
              htmlFor="lead-name"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Full Name
            </label>
            <input
              id="lead-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Aarav Sharma"
              className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-slate-50 px-3.5 text-sm text-slate-900 focus:border-indigo-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="lead-phone"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Mobile Number
            </label>
            <input
              id="lead-phone"
              type="tel"
              inputMode="numeric"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="10-digit mobile"
              className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-slate-50 px-3.5 text-sm text-slate-900 focus:border-indigo-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="lead-email"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Email Address
            </label>
            <input
              id="lead-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-slate-50 px-3.5 text-sm text-slate-900 focus:border-indigo-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="lead-location"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              City / Location
            </label>
            <input
              id="lead-location"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Mumbai, Delhi"
              className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-slate-50 px-3.5 text-sm text-slate-900 focus:border-indigo-600 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <label className="flex items-start gap-2.5 cursor-pointer text-xs sm:text-sm text-slate-700">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
          />
          <span>
            I agree to receive personalised MBA/PGDM admission updates and counselling assistance via WhatsApp, call, or email.
          </span>
        </label>

        {error && (
          <p role="alert" className="text-xs sm:text-sm font-medium text-red-700">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 text-sm font-semibold transition-all cursor-pointer disabled:opacity-60"
        >
          <Send className="w-4 h-4" />
          {submitting
            ? "Submitting..."
            : existingContact
            ? "Request Priority Callback"
            : "Get Free Profile Review"}
        </button>
      </form>
    </section>
  );
}
