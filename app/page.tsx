import Link from "next/link";
import dynamic from "next/dynamic";
import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { College4SureScrollProgress } from "@/components/College4SureScrollProgress";
import { College4SureHero } from "@/components/College4SureHero";
import { College4SureStreamGrid } from "@/components/College4SureStreamGrid";
import { College4SureOffersBand } from "@/components/College4SureOffersBand";
import { College4SureCollegeGrid } from "@/components/College4SureCollegeGrid";
import { College4SureWhyGrid } from "@/components/College4SureWhyGrid";
import { College4SureCtaBanner } from "@/components/College4SureCtaBanner";
import { College4SureSeoLinks } from "@/components/College4SureSeoLinks";
import { getHomeCollegeData } from "@/lib/homeCollegeData";
import { TOTAL_COLLEGES_COUNT } from "@/lib/collegeStats";
import { getPersonSchema } from "@/lib/schema";

const HomeCollegeExplorer = dynamic(
  () => import("@/components/HomeCollegeExplorer").then((m) => m.HomeCollegeExplorer)
);
const InteractiveRoiCalculator = dynamic(
  () => import("@/components/InteractiveRoiCalculator").then((m) => m.InteractiveRoiCalculator)
);
const HomeMockTestSlider = dynamic(() => import("@/components/HomeMockTestSlider"));
const ExamTrackerSection = dynamic(
  () => import("@/components/ExamTrackerSection").then((m) => m.ExamTrackerSection)
);
const College4SureReviewsMarquee = dynamic(
  () => import("@/components/College4SureReviewsMarquee").then((m) => m.College4SureReviewsMarquee)
);
const HomeInquirySection = dynamic(
  () => import("@/components/HomeInquirySection").then((m) => m.HomeInquirySection)
);

const HOME_FAQS = [
  {
    // TODO: Owner to confirm exact verified credential wording before referencing specific institutions here.
    question: "How does Mohit Jain assist students with MBA & PGDM admissions 2027?",
    answer: "Mohit Jain provides 1-on-1 profile evaluation, B-school shortlist mapping (Dream, Target, Safe), application review, GD-PI-WAT interview training, and guidance on AICTE/UGC approved business schools across India.",
  },
  {
    question: "How do I compare colleges side by side on fees and placement rate?",
    answer: "Our interactive Live College Compare engine lets you compare institutions across placement rates, highest CTC packages, average salaries, total 2-year course fees, and accepted entrance exams using our single canonical college dataset.",
  },
  {
    question: "How do I save money on MBA application forms with the Form Discount Tool?",
    answer: "CareerWithMohit offers an MBA Application Form Discount Calculator covering 55+ accredited business schools. Applying via curated institutional discount codes can reduce official application fees (some links may earn us a referral fee without changing recommendations).",
  },
  {
    question: "Are UGC-DEB approved online degrees legally valid for UPSC, government jobs, and corporate promotions?",
    answer: "Under Regulation 22 of the UGC (Open and Distance Learning Programmes and Online Programmes) Regulations, 2020 (https://deb.ugc.ac.in/), degrees awarded in online mode by UGC-DEB entitled higher educational institutions are treated as equivalent to corresponding conventional degrees for higher education and employment, subject to statutory council norms.",
  },
  {
    question: "Which entrance exam mock tests are available for free on CareerWithMohit?",
    answer: "CareerWithMohit offers free full-length simulated practice mock tests with live countdown timers and instant score breakdowns for CAT 2026, XAT 2027, NMAT 2026, SNAP 2026, MAT, ATMA, GMAT Focus Edition, and IELTS.",
  },
  {
    question: "How do I book a free 1-on-1 video counselling session?",
    answer: "You can schedule a free 30-minute 1-on-1 video call on Google Meet directly through our Calendly booking portal (/book-session/) to evaluate your academic profile, budget, and target B-schools with Mohit Jain.",
  },
];

export const metadata: Metadata = {
  title: {
    absolute: "Top Colleges & MBA Admissions in India | CareerWithMohit",
  },
  description: `Compare ${TOTAL_COLLEGES_COUNT} colleges on fees and placements. Practice free CBT mock tests, track exam dates, and get 1-on-1 MBA guidance with Mohit Jain.`,
  alternates: {
    canonical: "https://www.careerwithmohit.online/",
    languages: {
      "en-IN": "https://www.careerwithmohit.online/",
      "x-default": "https://www.careerwithmohit.online/",
    },
  },
  openGraph: {
    title: "Top Colleges & MBA Admissions in India | CareerWithMohit",
    description: `Compare ${TOTAL_COLLEGES_COUNT} colleges on fees and placements. Practice free CBT mock tests, track exam dates, and get 1-on-1 MBA guidance with Mohit Jain.`,
    url: "https://www.careerwithmohit.online/",
    siteName: "CareerWithMohit",
    type: "website",
    locale: "en_IN",
    images: [
      {
        url: "/og-image.webp",
        width: 1200,
        height: 630,
        alt: "Mohit Jain Education & Admissions Portal",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@careerwithmohit",
    creator: "@careerwithmohit",
    title: "Top Colleges & MBA Admissions in India | CareerWithMohit",
    description: `Compare ${TOTAL_COLLEGES_COUNT} colleges on fees and placements with 1-on-1 MBA guidance.`,
    images: ["/og-image.webp"],
  },
};

export default function Home() {
  const homeData = getHomeCollegeData();
  const personSchema = getPersonSchema();
  // TODO: Do not add Review or AggregateRating JSON-LD schema until testimonials are verified and independently attributable.

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: HOME_FAQS.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  return (
    <div className="w-full bg-[#F8FAFC] text-[#061124] selection:bg-[#F59E0B] selection:text-[#061124]">
      <JsonLd data={personSchema} />
      <JsonLd data={faqSchema} />

      {/* Top Multi-Color Gradient Scroll Progress & Back to Top */}
      <College4SureScrollProgress />

      {/* 1. Hero Section with Search & Live Compare HUD */}
      <College4SureHero
        totalCollegesCount={homeData.totalCollegesCount}
        comparePairs={homeData.comparePairs}
        lastUpdated={homeData.lastUpdated}
      />

      {/* 1.5 Answer-First Quick Summary & Plain HTML Top-Colleges Table (Server-Rendered GEO/Crawler View) */}
      <section aria-label="India MBA admissions summary and top colleges table" className="bg-white border-b border-[#061124]/10 py-10">
        <div className="max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <span className="font-mono text-xs font-extrabold uppercase tracking-wider text-blue-700">
                Quick Answer Summary · India MBA &amp; College Admissions 2027
              </span>
              <span className="font-mono text-xs text-slate-500">
                Last updated: {homeData.lastUpdated}
              </span>
            </div>
            <p className="text-sm sm:text-base text-slate-700 leading-relaxed speakable-summary">
              CareerWithMohit indexes {homeData.totalCollegesCount} Indian colleges across MBA, PGDM, B.Tech, UG, and UGC-DEB online programs. Top management institutes charge ₹2.32L to ₹29.4L in total fees, report average CTCs from ₹14.5 LPA to ₹35.9 LPA, and accept CAT, XAT, NMAT, SNAP, CMAT, or MAT scores.
            </p>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200">
            <table className="w-full text-left text-xs border-collapse bg-white">
              <caption className="sr-only">
                Top MBA and PGDM colleges in India with fees, placements, accepted exams, and data sources
              </caption>
              <thead>
                <tr className="bg-slate-900 text-white uppercase tracking-wider text-[11px]">
                  <th className="p-3.5">College</th>
                  <th className="p-3.5">City</th>
                  <th className="p-3.5">Fees</th>
                  <th className="p-3.5">Avg CTC</th>
                  <th className="p-3.5">Highest CTC</th>
                  <th className="p-3.5">Exam</th>
                  <th className="p-3.5">Source</th>
                  <th className="p-3.5">As-of Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {homeData.summaryTableRows.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50">
                    <td className="p-3.5 font-bold text-slate-900">
                      <Link href={`/${row.slug.replace(/^\/|\/$/g, '')}/`} className="hover:text-blue-600 hover:underline">
                        {row.name}
                      </Link>
                    </td>
                    <td className="p-3.5 whitespace-nowrap">{row.city}</td>
                    <td className="p-3.5 whitespace-nowrap font-semibold">{row.fees}</td>
                    <td className="p-3.5 whitespace-nowrap font-bold text-emerald-700">{row.avgPlacement}</td>
                    <td className="p-3.5 whitespace-nowrap font-semibold">{row.highestPlacement || '—'}</td>
                    <td className="p-3.5 whitespace-nowrap">{row.exams.join(', ')}</td>
                    <td className="p-3.5 whitespace-nowrap">
                      {row.sourceUrl ? (
                        <a href={row.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">
                          {row.sourceLabel}
                        </a>
                      ) : (
                        <span className="text-slate-500">source pending</span>
                      )}
                    </td>
                    <td className="p-3.5 whitespace-nowrap font-mono text-[11px] text-slate-500">
                      {row.asOfDate || homeData.lastUpdated}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 2. Browse by Field & Stream ("Where to start") */}
      <College4SureStreamGrid />

      {/* 3. Application Fee Discounts & Combo Offers Band */}
      <div className="section-deferred">
        <College4SureOffersBand />
      </div>

      {/* 4. Top Ranked Colleges Grid ("Compare before you apply") */}
      <div className="section-deferred">
        <College4SureCollegeGrid colleges={homeData.featuredCards} />
      </div>

      {/* 5. Unified Pan-India Colleges & B-Schools Discovery Hub */}
      <div className="bg-white py-12 border-b border-[#061124]/10 section-deferred">
        <HomeCollegeExplorer
          colleges={homeData.explorerColleges}
          totalCollegesCount={homeData.totalCollegesCount}
        />
      </div>

      {/* 6. Why Students Talk to Mohit Jain First ("Before you apply") */}
      <div className="section-deferred">
        <College4SureWhyGrid />
      </div>

      {/* 7. Live Interactive MBA ROI & Financial Payback Calculator */}
      <div className="section-deferred">
        <InteractiveRoiCalculator defaults={homeData.roiDefaults} />
      </div>

      {/* 8. Free Full-Length CBT Mock Tests Radar */}
      <div className="section-deferred bg-white py-14 border-b border-[#061124]/10">
        <HomeMockTestSlider />
      </div>

      {/* 9. National Entrance Exam Radar & Deadline Tracker */}
      <div className="section-deferred bg-[#F1F5F9]/80 py-14 border-b border-[#061124]/10">
        <ExamTrackerSection />
      </div>


      {/* 11. Verified Student Reviews Marquee / Wall of Admits ("After the call") */}
      <div className="section-deferred">
        <College4SureReviewsMarquee />
      </div>

      {/* 12. Dedicated Student Inquiry & Profile Assessment Form */}
      <div className="section-deferred bg-white py-16 border-b border-[#061124]/10">
        <HomeInquirySection />
      </div>

      {/* 13. Comprehensive MBA Admissions & College Guide (Authority SEO Text) */}
      <section className="bg-white py-16 border-b border-[#061124]/10">
        <div className="max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto space-y-10">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold uppercase tracking-wider mb-3">
                <span>Admissions 2027 Intelligence Guide</span>
              </div>
              <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-[#061124] tracking-tight leading-tight">
                Strategic Guidance for Top MBA Colleges &amp; Competitive Entrance Exams in India
              </h2>
              <p className="mt-4 text-slate-600 text-base leading-relaxed speakable-summary">
                Choosing the right business school is one of the most significant investments in your career. With {homeData.totalCollegesCount} institutions indexed across India offering MBA, PGDM, and degree programs, candidates often struggle with confusing placement statistics, unverified average packages, and fluctuating cutoffs. <strong>CareerWithMohit</strong> provides transparent, data-driven admissions consulting led by <strong>Mohit Jain</strong>.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
              <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200/80">
                <h3 className="font-display text-lg font-bold text-slate-900 mb-2.5">
                  Top MBA Colleges in Delhi NCR, Pune, Mumbai &amp; Bangalore
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Explore leading management institutes across prime educational hubs including <strong>Delhi NCR</strong> (Noida, Greater Noida, Gurgaon), Pune, Mumbai, Bangalore, and Jaipur. We evaluate colleges based on faculty-to-student ratios, NIRF rankings, corporate recruiter networks, and specializations across Finance, Marketing, Business Analytics, HR, and Operations.
                </p>
              </div>

              <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200/80">
                <h3 className="font-display text-lg font-bold text-slate-900 mb-2.5">
                  Total Fees, Scholarships &amp; Real ROI Payback Analysis
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Understand true educational costs beyond brochure tuition. Our interactive comparison tools factor in hostel charges, mess fees, and mandatory security deposits against verified median CTC packages ranging from ₹8 <strong>Lakhs</strong> to ₹35+ <strong>Lakhs</strong> per annum, ensuring you select institutions offering a rapid 2 to 3-year return on investment (ROI).
                </p>
              </div>

              <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200/80">
                <h3 className="font-display text-lg font-bold text-slate-900 mb-2.5">
                  Free Full-Length CBT Mock Test Engine (CAT, XAT, NMAT, SNAP)
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Practice under real exam pressure with our 100% free Computer Based Test (CBT) simulator. Take simulated full-length <strong>mock test</strong> papers for CAT 2026, XAT 2027, NMAT, SNAP, MAT, and ATMA featuring sectional countdown timers, negative marking calculations, and detailed post-exam solution analytics.
                </p>
              </div>

              <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200/80">
                <h3 className="font-display text-lg font-bold text-slate-900 mb-2.5">
                  1-on-1 Profile Assessment &amp; MBA Form Combo Discounts
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Save up to ₹5,000+ on application fees across 55+ accredited institutions using our exclusive institutional form discounts. Book a personalized 1-on-1 Google Meet session with <strong>Mohit Jain</strong> to evaluate your profile (Dream, Target, Safe colleges) and craft winning GD-PI-WAT interview strategies.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 14. Frequently Asked Questions (FAQ) Interactive Section */}
      <section className="bg-[#F8FAFC] py-16 border-b border-[#061124]/10">
        <div className="max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-10">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold uppercase tracking-wider mb-3">
                <span>Frequently Asked Questions</span>
              </div>
              <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-[#061124] tracking-tight">
                Everything You Need to Know About Admissions &amp; Mock Tests
              </h2>
            </div>

            <div className="space-y-4">
              {HOME_FAQS.map((faq, idx) => (
                <details
                  key={idx}
                  className="group rounded-2xl bg-white border border-slate-200/80 p-5 sm:p-6 shadow-sm transition-all open:shadow-md open:border-blue-400/50"
                >
                  <summary className="font-display font-bold text-base sm:text-lg text-slate-900 cursor-pointer list-none flex items-center justify-between gap-4">
                    <span>{faq.question}</span>
                    <span className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 group-open:rotate-180 group-open:bg-blue-600 group-open:text-white transition-all shrink-0">
                      ↓
                    </span>
                  </summary>
                  <p className="mt-3 text-slate-600 text-sm sm:text-base leading-relaxed pt-2 border-t border-slate-100">
                    {faq.answer}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 15. Final Cosmic Call-To-Action Banner */}
      <div className="section-deferred">
        <College4SureCtaBanner />
      </div>

      {/* 16. SEO City Hubs & Tools Footer Ribbon */}
      <div className="section-deferred">
        <College4SureSeoLinks />
      </div>
    </div>
  );
}
