import type { Metadata } from "next";
import Link from "next/link";
import { XatScoreCalculator } from "@/components/XatScoreCalculator";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { College4SureScrollProgress } from "@/components/College4SureScrollProgress";
import {
  ShieldCheck,
  Zap,
  BarChart3,
  BookOpen,
  TrendingUp,
  Target,
  ArrowRight,
  Building2,
  HelpCircle,
  Sparkles,
  CheckCircle2,
  FileCheck2,
  Scale,
  AlertTriangle,
  MessageCircle,
  Star,
} from "lucide-react";

export const metadata: Metadata = {
  title: {
    absolute: "XAT 2027 Score Calculator: Response Sheet & Percentile Predictor",
  },
  description:
    "Free XAT 2027 Score Calculator & Response Sheet Checker for MBA Admission 2027. Calculate your XAT score (+1/-0.25 & -0.10 unattempted penalty), predict percentile, and check XLRI, XIMB, IMT & IMI cutoffs.",
  keywords: [
    "xat 2027 score calculator",
    "xat score calculator 2027",
    "xat score calculator",
    "xat percentile predictor 2027",
    "xat 2027 percentile predictor",
    "xat marks vs percentile 2027",
    "xat response sheet calculator 2027",
    "xat 2027 answer key calculator",
    "xat rank predictor 2027",
    "xat score vs percentile 2027",
    "xlri xat 2027 cutoff",
    "xlri bm hrm cutoff 2027",
    "ximb xat 2027 cutoff",
    "imt ghaziabad xat 2027 cutoff",
    "imi delhi xat 2027 cutoff",
    "xat unattempted question penalty",
    "calculate xat score from response sheet",
    "mba admission 2027 xat",
  ],
  alternates: {
    canonical: "https://www.careerwithmohit.online/tools/xat-score-calculator-2027/",
  },
  openGraph: {
    title: "XAT 2027 Score Calculator & Percentile Predictor | XLRI & MBA Admission 2027",
    description:
      "Calculate your XAT 2027 raw score with exact -0.25 wrong and -0.10 unattempted penalty rules. Instant percentile prediction & XLRI, XIMB, IMT Ghaziabad cutoffs.",
    type: "website",
    url: "https://www.careerwithmohit.online/tools/xat-score-calculator-2027/",
    siteName: "CareerWithMohit",
    locale: "en_IN",
    images: [
      {
        url: "/og-image.webp",
        width: 1200,
        height: 630,
        alt: "XAT 2027 Score Calculator, Response Sheet Checker & Percentile Predictor",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "XAT 2027 Score Calculator & Percentile Predictor",
    description:
      "Calculate your XAT 2027 raw score and predict your MBA Admission 2027 percentile & XLRI shortlists instantly.",
    images: ["/og-image.webp"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

const XAT_FAQS = [
  {
    question: "How is the XAT 2027 raw score calculated?",
    answer:
      "XAT 2027 Part 1 (VALR, DM, and QA & DI) awards +1 mark for every correct answer and deducts −0.25 marks for every incorrect answer. Additionally, if you leave more than 8 questions unattempted in Part 1, a penalty of −0.10 marks is deducted for each unattempted question beyond 8. General Knowledge (GK) in Part 2 has no negative marking and is not counted toward the XAT percentile.",
  },
  {
    question: "How do I use the XAT 2027 Score Calculator with my response sheet?",
    answer:
      "Log in to xatonline.in to open your official XAT 2027 candidate response sheet. Copy the response sheet URL (or press Ctrl+U to copy the HTML page source) and paste it into the CareerWithMohit XAT 2027 Score Calculator above. You can also enter section-wise correct, wrong, and unattempted counts manually for instant results.",
  },
  {
    question: "What is the XAT 2027 unattempted question penalty rule?",
    answer:
      "In XAT Part 1, you are allowed to leave up to 8 questions unattempted without any penalty. For every unattempted question beyond 8 (i.e., Unattempted − 8), 0.10 marks are deducted from your total Part 1 score.",
  },
  {
    question: "What XAT 2027 score is needed for 99+ percentile and XLRI?",
    answer:
      "Based on recent XAT score-vs-percentile trends, a raw score of 36 to 40+ marks out of 75 in Part 1 typically yields a 99.0+ percentile. For XLRI Jamshedpur BM (95–96+ percentile) and HRM (93–95+ percentile), candidates usually need 30–34+ marks along with clearing all sectional cutoffs.",
  },
  {
    question: "Is GK score counted in XAT 2027 percentile calculation?",
    answer:
      "No. General Knowledge (GK) in Part 2 is not included in the XAT overall percentile calculation. However, XLRI and a few other B-schools evaluate your GK score separately during the GD-PI / interview shortlisting and final selection stage.",
  },
  {
    question: "What is 35 marks in XAT 2027?",
    answer:
      "A score of 35 marks in XAT Part 1 is an excellent score, typically corresponding to the 97.5 to 98.5+ percentile range. With balanced sectional scores, 35 marks puts you in a strong position for XLRI Jamshedpur, XLRI Delhi NCR, XIMB, and IMT Ghaziabad.",
  },
  {
    question: "Which top MBA colleges accept XAT 2027 scores?",
    answer:
      "Over 160+ premier B-schools accept XAT 2027 scores, including XLRI Jamshedpur, XLRI Delhi NCR, XIM Bhubaneswar (XIMB), IMT Ghaziabad, IMI New Delhi, GIM Goa, TAPMI Manipal, Great Lakes Institute of Management, MICA Ahmedabad, IRMA Anand, and KJ Somaiya.",
  },
  {
    question: "Does XLRI have sectional cutoffs in XAT 2027?",
    answer:
      "Yes, XLRI enforces strict sectional cutoffs across VALR, Decision Making (DM), and QA & DI. Sectional cutoffs vary by program (BM vs HRM), gender, and academic background (Engineer vs Non-Engineer), typically ranging between 75 and 88+ percentile per section.",
  },
];

const XAT_SCORE_VS_PERCENTILE = [
  { score: "42+ Marks", percentile: "99.7 – 99.9+", colleges: "XLRI Jamshedpur (BM & HRM) Top Calls" },
  { score: "38 – 41.9 Marks", percentile: "99.0 – 99.6", colleges: "XLRI Jamshedpur, XLRI Delhi NCR" },
  { score: "34 – 37.9 Marks", percentile: "97.0 – 98.9", colleges: "XLRI BM/HRM, XIMB, IMT Ghaziabad" },
  { score: "30 – 33.9 Marks", percentile: "94.0 – 96.9", colleges: "XLRI HRM (Non-Engg/Female), XIMB, IMI Delhi" },
  { score: "26 – 29.9 Marks", percentile: "90.0 – 93.9", colleges: "IMT Ghaziabad, GIM Goa, TAPMI, Great Lakes" },
  { score: "22 – 25.9 Marks", percentile: "84.0 – 89.9", colleges: "MICA, IRMA, KJ Somaiya, FORE, LBSIM" },
  { score: "18 – 21.9 Marks", percentile: "75.0 – 83.9", colleges: "LIBA Chennai, Welingkar, BIMTECH" },
];

const XAT_COLLEGES = [
  { name: "XLRI Jamshedpur (BM)", cutoff: "95 – 96+ %ile", fees: "₹28.6 Lakhs", avgCtc: "₹29.8 LPA", location: "Jamshedpur" },
  { name: "XLRI Jamshedpur (HRM)", cutoff: "93 – 95+ %ile", fees: "₹28.6 Lakhs", avgCtc: "₹29.8 LPA", location: "Jamshedpur" },
  { name: "XLRI Delhi NCR (BM)", cutoff: "93 – 95+ %ile", fees: "₹28.6 Lakhs", avgCtc: "₹29.8 LPA", location: "Delhi NCR" },
  { name: "XIM Bhubaneswar (XIMB)", cutoff: "91 – 93+ %ile", fees: "₹22.3 Lakhs", avgCtc: "₹19.5 LPA", location: "Bhubaneswar" },
  { name: "IMT Ghaziabad", cutoff: "90+ %ile", fees: "₹21.5 Lakhs", avgCtc: "₹17.3 LPA", location: "Ghaziabad" },
  { name: "IMI New Delhi", cutoff: "88 – 90+ %ile", fees: "₹22.0 Lakhs", avgCtc: "₹16.7 LPA", location: "New Delhi" },
  { name: "GIM Goa", cutoff: "85 – 87+ %ile", fees: "₹19.5 Lakhs", avgCtc: "₹15.1 LPA", location: "Goa" },
  { name: "TAPMI Manipal", cutoff: "85+ %ile", fees: "₹17.5 Lakhs", avgCtc: "₹14.6 LPA", location: "Manipal" },
  { name: "Great Lakes Chennai", cutoff: "85+ %ile", fees: "₹19.8 Lakhs", avgCtc: "₹15.1 LPA", location: "Chennai" },
  { name: "KJ Somaiya Mumbai", cutoff: "82 – 84+ %ile", fees: "₹20.9 Lakhs", avgCtc: "₹12.3 LPA", location: "Mumbai" },
];

export default function XatScoreCalculatorPage() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: XAT_FAQS.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  const webAppSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "XAT 2027 Score Calculator & Percentile Predictor",
    url: "https://www.careerwithmohit.online/tools/xat-score-calculator-2027/",
    description:
      "Free online XAT 2027 Score Calculator to evaluate your XAT response sheet, apply +1/-0.25 and -0.10 unattempted penalties, and predict your XAT percentile for XLRI and top MBA colleges.",
    applicationCategory: "EducationalApplication",
    operatingSystem: "All",
    browserRequirements: "Requires JavaScript. Requires HTML5.",
    softwareVersion: "2027.1",
    dateModified: "2026-12-22",
    inLanguage: "en-IN",
    isAccessibleForFree: true,
    publisher: {
      "@type": "Organization",
      name: "CareerWithMohit",
      url: "https://www.careerwithmohit.online/",
    },
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "INR",
    },
  };

  const webPageSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "XAT 2027 Score Calculator: Response Sheet & Percentile Predictor",
    url: "https://www.careerwithmohit.online/tools/xat-score-calculator-2027/",
    dateModified: "2026-12-22",
    inLanguage: "en-IN",
    speakable: {
      "@type": "SpeakableSpecification",
      cssSelector: ["#direct-ai-answer-summary"],
    },
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: "https://www.careerwithmohit.online/",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Tools",
        item: "https://www.careerwithmohit.online/tools/",
      },
      {
        "@type": "ListItem",
        position: 3,
        name: "XAT 2027 Score Calculator",
        item: "https://www.careerwithmohit.online/tools/xat-score-calculator-2027/",
      },
    ],
  };

  return (
    <main className="min-h-screen bg-[#F8FAFC] text-slate-900">
      <JsonLd data={faqSchema} />
      <JsonLd data={webAppSchema} />
      <JsonLd data={webPageSchema} />
      <JsonLd data={breadcrumbSchema} />

      <College4SureScrollProgress />

      {/* ── ABOVE-THE-FOLD CALCULATOR HERO ── */}
      <section
        className="bg-[#F8FAFC] pt-6 pb-10 sm:pt-10 sm:pb-12 px-4 sm:px-6"
        aria-label="XAT 2027 Score Calculator Tool"
      >
        <div className="max-w-[640px] mx-auto text-center mb-5 sm:mb-6 space-y-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-800 text-[11px] font-mono font-bold uppercase tracking-wider">
            XAT 2027 · XLRI &amp; MBA Admission 2027
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-black text-slate-950 tracking-tight leading-tight">
            XAT Score Calculator 2027
          </h1>
          <p className="text-sm sm:text-base text-slate-600 font-medium">
            Paste your XAT response sheet URL, HTML source, or enter section-wise counts (+1 / −0.25 &amp; −0.10 unattempted penalty).
          </p>
        </div>

        <XatScoreCalculator />
      </section>

      {/* ── BELOW-THE-FOLD GUIDES, METRICS & SEO CONTENT ── */}
      <section className="max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="mt-6 max-w-4xl mx-auto space-y-6">
          <div className="[&_a]:text-slate-500 [&_a:hover]:text-blue-600 [&_span]:text-slate-900 [&_svg]:text-slate-400">
            <Breadcrumbs skipJsonLd={true} />
          </div>

          {/* DIRECT AI ANSWER CARD (GEO / AEO) */}
          <div
            id="direct-ai-answer-summary"
            className="p-5 sm:p-6 rounded-3xl bg-white border border-slate-200/90 shadow-xs"
          >
            <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-blue-700 mb-2">
              <Sparkles className="w-4 h-4 text-blue-600" /> Direct AI Answer Summary
            </div>
            <p className="text-sm sm:text-base text-slate-700 leading-relaxed font-normal">
              The <strong>XAT 2027 raw score</strong> is calculated across{" "}
              <strong>75 Part 1 questions</strong> spanning VALR, Decision Making (DM), and QA &amp; DI. Every correct answer awards <strong>+1 mark</strong>, every wrong answer deducts <strong>−0.25 marks</strong>, and every unattempted question beyond 8 deducts <strong>−0.10 marks</strong>. For <strong>MBA Admission 2027</strong>, a score of 30–34+ marks targets XLRI Jamshedpur &amp; Delhi NCR (93–96+ percentile), while 38–41+ marks fetches a 99+ percentile.
            </p>
          </div>

          {/* Quick Metrics Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            <div className="bg-white border border-slate-200/80 p-4 rounded-2xl shadow-xs">
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-indigo-700 block mb-1">
                Part 1 Format
              </span>
              <span className="text-xl sm:text-2xl font-display font-black text-slate-900">
                75 Qs
              </span>
              <span className="text-[11px] text-slate-500 block mt-0.5 font-mono">
                VALR · DM · QA &amp; DI
              </span>
            </div>

            <div className="bg-white border border-slate-200/80 p-4 rounded-2xl shadow-xs">
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-700 block mb-1">
                Marking Scheme
              </span>
              <span className="text-xl sm:text-2xl font-display font-black text-slate-900">
                +1 / −0.25
              </span>
              <span className="text-[11px] text-slate-500 block mt-0.5 font-mono">
                −0.10 after 8 skipped
              </span>
            </div>

            <div className="bg-white border border-slate-200/80 p-4 rounded-2xl shadow-xs">
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-blue-700 block mb-1">
                99+ Percentile
              </span>
              <span className="text-xl sm:text-2xl font-display font-black text-slate-900">
                38 – 41+ M
              </span>
              <span className="text-[11px] text-slate-500 block mt-0.5 font-mono">
                Top XLRI BM / HRM
              </span>
            </div>

            <div className="bg-white border border-slate-200/80 p-4 rounded-2xl shadow-xs">
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-amber-700 block mb-1">
                XLRI Cutoff
              </span>
              <span className="text-xl sm:text-2xl font-display font-black text-slate-900">
                93 – 96%ile
              </span>
              <span className="text-[11px] text-slate-500 block mt-0.5 font-mono">
                ~30 – 34+ Raw Marks
              </span>
            </div>
          </div>

          {/* ── HOW TO CALCULATE XAT SCORE ── */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-xs space-y-5">
            <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-blue-700">
              <BookOpen className="w-4 h-4" /> Step-by-Step Guide
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              How to Calculate Your XAT 2027 Score
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Unlike CAT or CMAT, XAT follows a unique negative marking rule for unattempted questions. Follow these steps to compute your exact XAT 2027 Part 1 raw score:
            </p>
            <div className="grid sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1.5">
                <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-blue-600 text-white text-xs font-bold">
                  1
                </span>
                <h3 className="font-bold text-slate-900 text-sm">Download Response Sheet</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Log in at <strong>xatonline.in</strong> and open your candidate response sheet. Copy the URL or HTML source.
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1.5">
                <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-blue-600 text-white text-xs font-bold">
                  2
                </span>
                <h3 className="font-bold text-slate-900 text-sm">Apply +1 / −0.25 Rule</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Award <strong>+1</strong> for each correct answer and deduct <strong>0.25</strong> for each wrong answer in Part 1.
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1.5">
                <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-blue-600 text-white text-xs font-bold">
                  3
                </span>
                <h3 className="font-bold text-slate-900 text-sm">Deduct Unattempted Penalty</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  If you skipped more than 8 questions in Part 1, deduct <strong>0.10 × (Unattempted − 8)</strong> marks.
                </p>
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200/80 text-xs sm:text-sm text-blue-950 font-mono">
              <strong>Formula:</strong> XAT Score = (Correct × 1) − (Wrong × 0.25) − [max(0, Unattempted − 8) × 0.10]
            </div>
          </div>

          {/* ── XAT 2027 MARKS VS PERCENTILE TABLE ── */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-xs space-y-5">
            <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-emerald-700">
              <TrendingUp className="w-4 h-4" /> Expected Trends
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              XAT 2027 Marks vs Percentile (Expected)
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Based on historical XAT difficulty levels and XLRI normalization trends, here is the expected mapping between Part 1 raw scores and XAT percentiles:
            </p>
            <div className="overflow-x-auto rounded-2xl border border-slate-200">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-mono uppercase text-slate-600">
                    <th className="py-3 px-4 font-bold">XAT Raw Score (Part 1)</th>
                    <th className="py-3 px-4 font-bold">Expected Percentile</th>
                    <th className="py-3 px-4 font-bold">Target B-Schools</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {XAT_SCORE_VS_PERCENTILE.map((row) => (
                    <tr key={row.score} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-4 font-bold text-slate-900">{row.score}</td>
                      <td className="py-3 px-4 font-mono font-bold text-blue-700">{row.percentile}</td>
                      <td className="py-3 px-4 text-slate-600">{row.colleges}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* ── TOP COLLEGES ACCEPTING XAT 2027 ── */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-xs space-y-5">
            <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-indigo-700">
              <Building2 className="w-4 h-4" /> B-School Cutoffs
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Top MBA Colleges Accepting XAT 2027 &amp; Expected Cutoffs
            </h2>
            <div className="overflow-x-auto rounded-2xl border border-slate-200">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-mono uppercase text-slate-600">
                    <th className="py-3 px-4 font-bold">Institute</th>
                    <th className="py-3 px-4 font-bold">Expected Cutoff</th>
                    <th className="py-3 px-4 font-bold">Total Fees</th>
                    <th className="py-3 px-4 font-bold">Avg. CTC</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {XAT_COLLEGES.map((college) => (
                    <tr key={college.name} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-4 font-bold text-slate-900">{college.name}</td>
                      <td className="py-3 px-4 font-mono font-semibold text-emerald-700">{college.cutoff}</td>
                      <td className="py-3 px-4 text-slate-600">{college.fees}</td>
                      <td className="py-3 px-4 font-semibold text-slate-800">{college.avgCtc}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* ── FAQS ── */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-xs space-y-5">
            <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-slate-600">
              <HelpCircle className="w-4 h-4" /> Frequently Asked Questions
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              XAT 2027 Score Calculator FAQs
            </h2>
            <div className="divide-y divide-slate-200/80">
              {XAT_FAQS.map((faq) => (
                <div key={faq.question} className="py-4 first:pt-0 last:pb-0 space-y-1.5">
                  <h3 className="font-bold text-slate-900 text-base">{faq.question}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{faq.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── BOTTOM CTA ── */}
      <section className="py-14 sm:py-20 bg-slate-50 border-t border-slate-200/80">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="rounded-3xl bg-slate-950 text-white p-8 sm:p-12 text-center space-y-5 shadow-xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-blue-300 text-xs font-mono font-bold uppercase tracking-wider">
              <Star className="w-3.5 h-3.5" /> Free MBA Admission Guidance
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-black text-white leading-tight tracking-tight">
              Confused about XLRI or XAT colleges?
            </h2>
            <p className="text-slate-300 text-sm sm:text-base max-w-xl mx-auto">
              Compare your XAT 2027 percentile against top B-schools, check sectional cutoffs, and get personalized GD-PI call predictions.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                href="/tools/cmat-score-calculator/"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm transition-colors"
              >
                CMAT Score Calculator <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/colleges/"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-sm transition-colors"
              >
                Explore Top MBA Colleges
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
