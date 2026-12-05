"use client";

import Link from "next/link";

export function College4SureSeoLinks() {
  const cityHubs = [
    { name: "🏛️ MBA Colleges in Delhi NCR", href: "/colleges/mba-colleges-delhi-ncr/" },
    { name: "🏰 MBA Colleges in Pune", href: "/colleges/mba-colleges-pune/" },
    { name: "🌊 MBA Colleges in Mumbai", href: "/colleges/mba-colleges-mumbai/" },
    { name: "💻 MBA Colleges in Bangalore", href: "/colleges/mba-colleges-bangalore/" },
    { name: "🕌 MBA Colleges in Hyderabad", href: "/colleges/mba-colleges-hyderabad/" },
    { name: "👑 MBA Colleges in Jaipur", href: "/colleges/mba-colleges-jaipur/" },
    { name: "🪁 MBA Colleges in Ahmedabad", href: "/colleges/mba-colleges-ahmedabad/" },
    { name: "🌉 MBA Colleges in Kolkata", href: "/colleges/mba-colleges-kolkata/" },
    { name: "🏎️ MBA Colleges in Noida & Greater Noida", href: "/colleges/mba-colleges-delhi-ncr/" },
    { name: "🏙️ Top Engineering Colleges in Delhi", href: "/colleges/top-engineering-colleges-in-delhi/" },
  ];

  const toolsAndExams = [
    { name: "CAT 2026 Score & Percentile Calculator", href: "/tools/cat-score-calculator/" },
    { name: "CMAT 2027 Score & Percentile Calculator", href: "/tools/cmat-score-calculator/" },
    { name: "CUET UG 2026 Score Calculator", href: "/calculator/cuet-ug-2026/" },
    { name: "CUET PG 2027 Score & Rank Predictor", href: "/calculator/cuet-pg-2026/" },
    { name: "MAH MBA CET 2027 Score Calculator", href: "/calculator/mhcet-mba-2026/" },
    { name: "JEE Main 2026 Score & Rank Predictor", href: "/calculator/jee-main-2026/" },
    { name: "XAT 2027 Score Calculator", href: "/tools/xat-score-calculator-2027/" },
    { name: "All Calculators & Predictors Hub", href: "/calculator/" },
    { name: "Free CAT 2026 Mock Test", href: "/tools/cat-mock-test/" },
    { name: "Free XAT 2027 Mock Test", href: "/tools/xat-mock-test/" },
    { name: "Free NMAT 2026 Practice Test", href: "/tools/nmat-mock-test/" },
    { name: "Free SNAP 2026 Mock Test", href: "/tools/snap-mock-test/" },
    { name: "Free MAT Mock Test", href: "/tools/mat-mock-test/" },
    { name: "Free GMAT Focus Practice Test", href: "/tools/gmat-mock-test/" },
    { name: "MBA Form Combo Discounts", href: "/mba-application-form-discount/" },
    { name: "Interactive Academic & ROI Calculators", href: "/tools/academic-calculators/" },
    { name: "UGC Online MBA Degrees", href: "/online-degree-certification/" },
    { name: "Study Abroad Admissions", href: "/abroad-education/" },
  ];

  const latestReviews = [
    { name: "⚖️ AICTE & UGC Fee Refund Policy 2026", href: "/blog/fee-refund-policy-aicte-ugc-2026/" },
    { name: "🛡️ Recover College Fee Refund (Legal Guide)", href: "/blog/how-to-recover-college-fee-refund-legal-action/" },
    { name: "🎓 B.Tech Colleges Under 5 Lakhs (2026)", href: "/blog/btech-colleges-under-5-lakhs-budget-2026/" },
    { name: "🎯 IIM Calcutta MBA Review 2027", href: "/blog/iim-calcutta-mba-review-2027-fees-placements-cutoff/" },
    { name: "⭐ IIM Ahmedabad MBA Review 2027", href: "/blog/iim-ahmedabad-mba-review-2027-fees-placements-cutoff/" },
    { name: "📝 FMS Delhi SOP & Form Guide 2027", href: "/blog/fms-delhi-sop-application-form-2027-guide-samples/" },
    { name: "🏆 IIM Amritsar MBA Review 2027", href: "/blog/iim-amritsar-mba-review-2027-fees-placements-cutoff/" },
    { name: "📈 IIM Bodh Gaya MBA Review 2027", href: "/blog/iim-bodh-gaya-mba-review-2027-fees-placements-cutoff/" },
    { name: "📚 Explore All 2027 Admissions Guides →", href: "/blog/" },
  ];

  return (
    <section className="bg-[#F8FAFC] text-slate-600 py-12 border-t border-slate-200/80 text-xs">
      <div className="max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div>
          <h3 className="font-mono text-xs uppercase tracking-[0.15em] font-extrabold text-[#0F1026] mb-4">
            🔥 Latest 2027 Admissions Guides &amp; B-School Reviews
          </h3>
          <div className="flex flex-wrap gap-2">
            {latestReviews.map((link, idx) => (
              <Link
                key={idx}
                href={link.href}
                className="px-3.5 py-1.5 rounded-full bg-white hover:bg-amber-50 text-slate-800 hover:text-amber-800 border border-slate-200/80 shadow-2xs transition-colors font-medium"
              >
                {link.name}
              </Link>
            ))}
          </div>
        </div>

        <div className="pt-6 border-t border-slate-200/80">
          <h3 className="font-mono text-xs uppercase tracking-[0.15em] font-extrabold text-[#0F1026] mb-4">
            Popular B-School Hubs by City
          </h3>
          <div className="flex flex-wrap gap-2">
            {cityHubs.map((link, idx) => (
              <Link
                key={idx}
                href={link.href}
                className="px-3.5 py-1.5 rounded-full bg-white hover:bg-blue-50 text-slate-700 hover:text-blue-700 border border-slate-200/80 shadow-2xs transition-colors font-medium"
              >
                {link.name}
              </Link>
            ))}
          </div>
        </div>

        <div className="pt-6 border-t border-slate-200/80">
          <h3 className="font-mono text-xs uppercase tracking-[0.15em] font-extrabold text-[#0F1026] mb-4">
            Free Entrance Exam Test Engines &amp; Admissions Tools
          </h3>
          <div className="flex flex-wrap gap-2">
            {toolsAndExams.map((link, idx) => (
              <Link
                key={idx}
                href={link.href}
                className="px-3.5 py-1.5 rounded-full bg-white hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 border border-slate-200/80 shadow-2xs transition-colors font-medium"
              >
                {link.name}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
