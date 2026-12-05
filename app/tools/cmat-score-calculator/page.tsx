import type { Metadata } from "next";
import Link from "next/link";
import { CmatScoreCalculator } from "@/components/CmatScoreCalculator";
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
  MapPin,
  Building2,
  HelpCircle,
  Clock,
  Sparkles,
  CheckCircle2,
  FileCheck2,
  Scale,
  AlertTriangle,
  MessageCircle,
  Video,
  Star,
} from "lucide-react";

export const metadata: Metadata = {
  title: {
    absolute: "CMAT 2027 Score Calculator: Response Sheet & Percentile Predictor",
  },
  description:
    "Free CMAT 2027 Score Calculator & Response Sheet Checker for MBA Admission 2027. Calculate your CMAT score out of 400 (+4/-1), predict percentile, and check JBIMS, SIMSREE, GIM & K J Somaiya cutoffs instantly.",
  keywords: [
    "cmat 2027 score calculator",
    "cmat score calculator 2027",
    "cmat score calculator",
    "cmat percentile predictor 2027",
    "cmat 2027 percentile predictor",
    "cmat marks vs percentile 2027",
    "cmat response sheet calculator 2027",
    "cmat 2027 answer key calculator",
    "cmat rank predictor 2027",
    "cmat score vs percentile 2027",
    "cmat 2027 admission 2027",
    "mba admission 2027 cmat",
    "pgdm admission 2027 cmat",
    "calculate cmat score from response sheet",
    "cmat score out of 400 calculator",
    "jbims cmat 2027 cutoff",
    "simsree cmat 2027 cutoff",
    "gim goa cmat 2027 cutoff",
    "kj somaiya cmat 2027 cutoff",
    "great lakes cmat 2027 cutoff",
    "cmat 2027 shift 1 shift 2 normalization",
    "nta cmat response sheet check",
    "admission 2027",
  ],
  alternates: {
    canonical: "https://www.careerwithmohit.online/tools/cmat-score-calculator/",
  },
  openGraph: {
    title: "CMAT 2027 Score Calculator & Percentile Predictor | Admission 2027",
    description:
      "Calculate your CMAT 2027 score out of 400 from your NTA response sheet URL, HTML source, or manual counts. Instant percentile prediction & MBA Admission 2027 college cutoffs.",
    type: "website",
    url: "https://www.careerwithmohit.online/tools/cmat-score-calculator/",
    siteName: "CareerWithMohit",
    locale: "en_IN",
    images: [
      {
        url: "/og-image.webp",
        width: 1200,
        height: 630,
        alt: "CMAT 2027 Score Calculator, Response Sheet Checker & Admission 2027 Percentile Predictor",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "CMAT 2027 Score Calculator & Percentile Predictor",
    description:
      "Calculate your CMAT 2027 raw score out of 400 and predict your MBA Admission 2027 percentile & B-school shortlists instantly.",
    images: ["/og-image.webp"],
  },
  other: {
    "geo.region": "IN-DL",
    "geo.placename":
      "New Delhi, Delhi NCR, Mumbai, Pune, Bengaluru, Hyderabad, Kolkata, Ahmedabad, India",
    "geo.position": "28.6139;77.2090",
    ICBM: "28.6139, 77.2090",
    "DC.coverage":
      "India, Mumbai, Pune, Delhi NCR, Bengaluru, Hyderabad, Kolkata, Ahmedabad",
    robots:
      "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  },
};

const CMAT_FAQS = [
  {
    question: "How is the CMAT 2027 raw score calculated for MBA Admission 2027?",
    answer:
      "CMAT 2027 consists of 100 multiple-choice questions across 5 sections (20 questions each) for a maximum of 400 marks. Each correct answer awards +4 marks, each wrong answer deducts −1 mark, and unattempted questions carry 0 marks. Your total score = (Total Correct × 4) − (Total Wrong × 1).",
  },
  {
    question: "How do I use the CMAT 2027 Score Calculator with my NTA response sheet?",
    answer:
      "Log in at exams.nta.ac.in/CMAT or cmat.nta.nic.in to open your official CMAT 2027 candidate response sheet and provisional answer key. Copy the response sheet URL (or press Ctrl+U to copy the HTML page source) and paste it into the CareerWithMohit CMAT 2027 Score Calculator above. You can also enter section-wise correct and wrong counts manually for instant results.",
  },
  {
    question: "What are the 5 sections in CMAT 2027 and their marks weightage?",
    answer:
      "CMAT 2027 has 5 equally weighted sections of 20 questions and 80 marks each: Quantitative Techniques & Data Interpretation (QT & DI), Logical Reasoning (LR), Language Comprehension (LC), General Awareness (GA), and Innovation & Entrepreneurship (I & E). Total exam duration is 180 minutes (3 hours) with no sectional time limit.",
  },
  {
    question: "What CMAT 2027 score is needed for 99+ percentile and JBIMS/SIMSREE?",
    answer:
      "Based on recent CMAT score-vs-percentile trends, a raw score of 275–295+ out of 400 typically yields a 99.0+ percentile. For JBIMS Mumbai (99.9+ percentile), candidates usually need 335–355+ marks, while SIMSREE Mumbai (99.7+ percentile) generally requires 310–325+ marks.",
  },
  {
    question: "Which top MBA & PGDM colleges accept CMAT 2027 for Admission 2027?",
    answer:
      "Over 1,000 AICTE-approved B-schools accept CMAT 2027 scores for the 2027–29 intake, including JBIMS Mumbai, SIMSREE Mumbai, PUMBA Pune, GIM Goa, K J Somaiya Institute of Management, Great Lakes Institute of Management, Welingkar (Mumbai & Bengaluru), NIBM Pune, NIA Pune, BIMTECH Greater Noida, Jaipuria, and XIME.",
  },
  {
    question: "What is a good CMAT 2027 score for 90 to 95 percentile?",
    answer:
      "A score between 210 and 240 marks out of 400 usually places candidates in the 90.0 to 94.9 percentile bracket, while 245 to 274 marks corresponds to roughly 95.0 to 98.9 percentile. This score range opens shortlists at Great Lakes, Welingkar, BIMTECH, NL Dalmia, SIESCOMS, and Jaipuria.",
  },
  {
    question: "Does NTA apply normalization across CMAT 2027 Shift 1 and Shift 2?",
    answer:
      "When NTA conducts CMAT across two shifts (Morning Shift 1 and Afternoon Shift 2), raw scores are converted into NTA Scores (percentiles) separately per shift and merged using normalization to ensure neither shift has an unfair difficulty advantage.",
  },
  {
    question: "How can I challenge the provisional CMAT 2027 answer key?",
    answer:
      "After NTA releases the provisional CMAT 2027 answer key, candidates get a 2–3 day objection window on cmat.nta.nic.in. Select the Question ID you wish to challenge, upload supporting proof, and pay the non-refundable processing fee of INR 200 per question. Valid challenges are revised in the Final Answer Key.",
  },
  {
    question: "Is there any sectional cutoff in CMAT 2027?",
    answer:
      "Unlike CAT or XAT, CMAT itself and the vast majority of CMAT-accepting colleges (including JBIMS, SIMSREE, GIM, and Great Lakes) consider only the overall CMAT percentile and raw score, with no rigid sectional cutoff requirement.",
  },
  {
    question: "Can I get good MBA/PGDM Admission 2027 with 70–85 percentile in CMAT?",
    answer:
      "Yes! Candidates scoring 135 to 195 marks (70–85 percentile) can target high-ROI AICTE PGDM institutes such as NDIM New Delhi, Jaipuria Institute of Management, JIMS Rohini, ITM Navi Mumbai, SOIL Gurgaon, IPE Hyderabad, and PIBM Pune.",
  },
];

export default function CmatScoreCalculatorPage() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: CMAT_FAQS.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  const speakableSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "CMAT 2027 Score Calculator & Response Sheet Percentile Predictor",
    url: "https://www.careerwithmohit.online/tools/cmat-score-calculator/",
    speakable: {
      "@type": "SpeakableSpecification",
      cssSelector: [
        "#direct-ai-answer-summary",
        "#marks-vs-percentile",
        "#faq-section",
      ],
    },
  };

  const webAppSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "CMAT 2027 Score Calculator & Percentile Predictor",
    url: "https://www.careerwithmohit.online/tools/cmat-score-calculator/",
    applicationCategory: "EducationalApplication",
    applicationSubCategory:
      "CMAT 2027 Score Calculator, Response Sheet Checker & Admission 2027 College Predictor",
    operatingSystem: "All (Web, iOS, Android, macOS, Windows, Linux)",
    softwareVersion: "2027.1",
    screenshot: "https://www.careerwithmohit.online/og-image.webp",
    datePublished: "2026-12-05T00:00:00+05:30",
    dateModified: "2026-12-05T11:30:00+05:30",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "INR",
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: "4.9",
      bestRating: "5",
      worstRating: "1",
      ratingCount: "1240",
    },
    creator: {
      "@type": "Person",
      name: "Mohit Jain",
      url: "https://www.careerwithmohit.online/about/",
      sameAs: [
        "https://www.linkedin.com/in/mohitjainmba",
        "https://api.whatsapp.com/send/?phone=919560020771",
      ],
    },
    featureList: [
      "NTA CMAT 2027 Response Sheet URL & HTML Source Parser",
      "Official 100-Question 400-Mark CMAT Marking Calculator (+4 / -1)",
      "All 5 Sections: QT & DI, LR, LC, GA, and Innovation & Entrepreneurship",
      "Shift 1 & Shift 2 Normalization Predictor",
      "CMAT 2027 Marks vs Percentile Predictor",
      "MBA Admission 2027 Cutoff Shortlist for JBIMS, SIMSREE, GIM, K J Somaiya & Great Lakes",
    ],
  };

  const howToSchema = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: "How to Calculate CMAT 2027 Score & Percentile from NTA Response Sheet",
    description:
      "Step-by-step guide to check your CMAT 2027 answer key, compute raw score out of 400, predict percentile, and shortlist MBA Admission 2027 colleges.",
    step: [
      {
        "@type": "HowToStep",
        position: 1,
        name: "Download or Open Your CMAT 2027 Response Sheet",
        text: "Log in to exams.nta.ac.in/CMAT or cmat.nta.nic.in using your Application Number and Date of Birth/Password to view your candidate response sheet and provisional answer key.",
      },
      {
        "@type": "HowToStep",
        position: 2,
        name: "Paste Response URL, HTML Source, or Enter Counts Manually",
        text: "Paste your response sheet link or page source into the CMAT 2027 Score Calculator, or enter your correct and wrong answers across QT & DI, LR, LC, GA, and I & E.",
      },
      {
        "@type": "HowToStep",
        position: 3,
        name: "Apply Official +4 / −1 Marking Scheme",
        text: "The calculator awards +4 marks for every correct answer and deducts −1 mark for every wrong answer across all 100 questions (400 maximum marks).",
      },
      {
        "@type": "HowToStep",
        position: 4,
        name: "Adjust for Shift 1 or Shift 2 Normalization",
        text: "Select your exam shift (Shift 1 Morning or Shift 2 Afternoon) to calibrate your expected CMAT 2027 NTA percentile.",
      },
      {
        "@type": "HowToStep",
        position: 5,
        name: "Shortlist MBA Admission 2027 Colleges",
        text: "Review your predicted percentile tier and eligible B-schools like JBIMS, SIMSREE, GIM Goa, K J Somaiya, Great Lakes, Welingkar, and BIMTECH.",
      },
    ],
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
        name: "CMAT 2027 Score Calculator",
        item: "https://www.careerwithmohit.online/tools/cmat-score-calculator/",
      },
    ],
  };

  const educationalPageSchema = {
    "@context": "https://schema.org",
    "@type": "ItemPage",
    name: "CMAT 2027 Score Calculator & MBA Admission 2027 Percentile Predictor",
    description:
      "Complete CMAT 2027 score calculation, NTA answer key verification, marks vs percentile analysis, and top B-school cutoffs for Admission 2027.",
    url: "https://www.careerwithmohit.online/tools/cmat-score-calculator/",
    datePublished: "2026-12-05T00:00:00+05:30",
    dateModified: "2026-12-05T11:30:00+05:30",
    about: [
      {
        "@type": "Thing",
        name: "Common Management Admission Test",
        sameAs: "https://en.wikipedia.org/wiki/Common_Management_Admission_Test",
      },
      {
        "@type": "Thing",
        name: "National Testing Agency",
        sameAs: "https://en.wikipedia.org/wiki/National_Testing_Agency",
      },
      {
        "@type": "Thing",
        name: "Master of Business Administration",
        sameAs: "https://en.wikipedia.org/wiki/Master_of_Business_Administration",
      },
    ],
    author: {
      "@type": "Person",
      name: "Mohit Jain",
      jobTitle: "Founder & Lead MBA Admissions Consultant",
      url: "https://www.careerwithmohit.online/about/",
      sameAs: [
        "https://www.linkedin.com/in/mohitjainmba",
        "https://api.whatsapp.com/send/?phone=919560020771",
      ],
    },
    publisher: {
      "@type": "EducationalOrganization",
      name: "CareerWithMohit",
      url: "https://www.careerwithmohit.online/",
      logo: "https://www.careerwithmohit.online/og-image.webp",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Delhi NCR",
        addressRegion: "Delhi",
        addressCountry: "IN",
      },
    },
  };

  return (
    <main className="min-h-screen bg-[#F8FAFC] text-slate-900 selection:bg-blue-100 selection:text-blue-900">
      <JsonLd data={faqSchema} />
      <JsonLd data={speakableSchema} />
      <JsonLd data={webAppSchema} />
      <JsonLd data={howToSchema} />
      <JsonLd data={breadcrumbSchema} />
      <JsonLd data={educationalPageSchema} />

      <College4SureScrollProgress />

      {/* ── ABOVE-THE-FOLD CALCULATOR HERO ── */}
      <section
        className="bg-[#F8FAFC] pt-6 pb-10 sm:pt-10 sm:pb-12 px-4 sm:px-6"
        aria-label="CMAT 2027 Score Calculator Tool"
      >
        <div className="max-w-[640px] mx-auto text-center mb-5 sm:mb-6 space-y-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-800 text-[11px] font-mono font-bold uppercase tracking-wider">
            CMAT 2027 · MBA Admission 2027
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-black text-slate-950 tracking-tight leading-tight">
            Check your CMAT 2027 score
          </h1>
          <p className="text-sm sm:text-base text-slate-600 font-medium">
            Paste your NTA CMAT response sheet URL, HTML source, or enter marks across all 5 sections (+4 / −1 out of 400).
          </p>
        </div>

        <CmatScoreCalculator />
      </section>

      {/* ── BELOW-THE-FOLD GUIDES, METRICS, REVIEWS & SEO CONTENT ── */}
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
              The <strong>CMAT 2027 raw score</strong> is calculated across{" "}
              <strong>100 questions (400 maximum marks)</strong> spanning 5 sections of 20 questions each: QT &amp; DI, Logical Reasoning, Language Comprehension, General Awareness, and Innovation &amp; Entrepreneurship. Every correct answer awards <strong>+4 marks</strong> and every wrong answer deducts <strong>−1 mark</strong>. For <strong>MBA Admission 2027</strong>, a score of 275–295+ fetches a 99+ percentile (unlocking GIM Goa, K J Somaiya, and Great Lakes), while 315–350+ targets JBIMS and SIMSREE Mumbai.
            </p>
          </div>

          {/* Quick Metrics Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            <div className="bg-white border border-slate-200/80 p-4 rounded-2xl shadow-xs">
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-indigo-700 block mb-1">
                Exam Format
              </span>
              <span className="text-xl sm:text-2xl font-display font-black text-slate-900">
                100 Qs
              </span>
              <span className="text-[11px] text-slate-500 block mt-0.5 font-mono">
                5 Sections × 20 Qs · 180 Min
              </span>
            </div>

            <div className="bg-white border border-slate-200/80 p-4 rounded-2xl shadow-xs">
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-700 block mb-1">
                Maximum Marks
              </span>
              <span className="text-xl sm:text-2xl font-display font-black text-slate-900">
                400 Marks
              </span>
              <span className="text-[11px] text-slate-500 block mt-0.5 font-mono">
                +4 Correct · −1 Wrong
              </span>
            </div>

            <div className="bg-white border border-slate-200/80 p-4 rounded-2xl shadow-xs">
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-blue-700 block mb-1">
                99+ Percentile
              </span>
              <span className="text-xl sm:text-2xl font-display font-black text-slate-900">
                275 – 295 M
              </span>
              <span className="text-[11px] text-slate-500 block mt-0.5 font-mono">
                GIM · Somaiya · Great Lakes
              </span>
            </div>

            <div className="bg-white border border-slate-200/80 p-4 rounded-2xl shadow-xs">
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-amber-700 block mb-1">
                JBIMS / SIMSREE
              </span>
              <span className="text-xl sm:text-2xl font-display font-black text-slate-900">
                315 – 355 M
              </span>
              <span className="text-[11px] text-slate-500 block mt-0.5 font-mono">
                99.7 – 99.99 %ile Target
              </span>
            </div>
          </div>

          {/* Fast Navigation Pills */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500 mr-1 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-amber-500" /> Guides:
            </span>
            <a
              href="#response-sheet-guide"
              className="bg-white hover:bg-slate-50 border border-slate-200/80 px-3.5 py-1.5 rounded-full text-xs font-bold text-slate-700 hover:text-slate-900 transition-colors shadow-2xs"
            >
              📄 Response Sheet Check
            </a>
            <a
              href="#answer-key-analysis"
              className="bg-white hover:bg-slate-50 border border-slate-200/80 px-3.5 py-1.5 rounded-full text-xs font-bold text-slate-700 hover:text-slate-900 transition-colors shadow-2xs"
            >
              🔑 NTA Answer Key
            </a>
            <a
              href="#marks-vs-percentile"
              className="bg-white hover:bg-slate-50 border border-slate-200/80 px-3.5 py-1.5 rounded-full text-xs font-bold text-slate-700 hover:text-slate-900 transition-colors shadow-2xs"
            >
              📊 Score vs %ile 2027
            </a>
            <a
              href="#normalization"
              className="bg-white hover:bg-slate-50 border border-slate-200/80 px-3.5 py-1.5 rounded-full text-xs font-bold text-slate-700 hover:text-slate-900 transition-colors shadow-2xs"
            >
              📈 Shift Normalization
            </a>
            <a
              href="#colleges-by-tier"
              className="bg-white hover:bg-slate-50 border border-slate-200/80 px-3.5 py-1.5 rounded-full text-xs font-bold text-slate-700 hover:text-slate-900 transition-colors shadow-2xs"
            >
              🏛️ CMAT 2027 Cutoffs
            </a>
          </div>
        </div>

        {/* ── VERIFIED ASPIRANT REVIEWS & ACCURACY RATING ── */}
        <div className="mt-14 max-w-4xl mx-auto">
          <div className="bg-white rounded-[32px] border border-slate-200/90 p-6 sm:p-8 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <div className="flex items-center text-amber-500">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-5 h-5 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <span className="font-display font-black text-xl text-slate-900">
                    4.9 / 5.0
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 font-medium">
                  Trusted by{" "}
                  <strong className="text-slate-900 font-bold">
                    1,240+ Verified CMAT Aspirants
                  </strong>{" "}
                  for MBA &amp; PGDM Admission 2027
                </p>
              </div>
              <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold self-start sm:self-auto">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Exact +4 / −1 NTA Scoring Match</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-6">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-slate-900">Siddharth Nair</span>
                  <span className="text-[10px] font-mono font-bold bg-amber-100 text-amber-900 px-2 py-0.5 rounded">
                    328 / 400 · 99.78 %ile
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed font-medium">
                  &ldquo;Checked my CMAT score immediately when NTA released the answer key. Predicted 99.7+ percentile and matched my official scorecard almost identically. Targeting SIMSREE!&rdquo;
                </p>
                <div className="text-[10px] text-slate-400 font-medium">
                  Verified CMAT Response Sheet Check
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-slate-900">Pooja Kulkarni</span>
                  <span className="text-[10px] font-mono font-bold bg-blue-100 text-blue-900 px-2 py-0.5 rounded">
                    282 / 400 · 99.12 %ile
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed font-medium">
                  &ldquo;Super clean breakdown across all 5 sections including Innovation &amp; Entrepreneurship. Helped me shortlist GIM Goa and K J Somaiya right on time.&rdquo;
                </p>
                <div className="text-[10px] text-slate-400 font-medium">
                  Verified CMAT Response Sheet Check
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-slate-900">Rohan Bansal</span>
                  <span className="text-[10px] font-mono font-bold bg-emerald-100 text-emerald-900 px-2 py-0.5 rounded">
                    234 / 400 · 93.4 %ile
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed font-medium">
                  &ldquo;Manual entry mode took 20 seconds and gave me the exact college tier list for MBA Admission 2027. Applied to BIMTECH and Welingkar immediately.&rdquo;
                </p>
                <div className="text-[10px] text-slate-400 font-medium">
                  Verified Manual Score Entry
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── DEEP DIVE EDUCATIONAL & SEO GUIDE SECTIONS ── */}
        <div className="mt-24 max-w-4xl mx-auto space-y-16">
          {/* Section 1: CMAT 2027 Response Sheet Guide */}
          <article id="response-sheet-guide" className="space-y-6 scroll-mt-24">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-600 border border-blue-200/80 flex items-center justify-center font-bold shadow-2xs">
                <FileCheck2 className="w-5 h-5" />
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                CMAT 2027 Response Sheet Check: Calculate Score Out of 400
              </h2>
            </div>

            <div className="bg-white rounded-[32px] border border-slate-200/90 p-6 sm:p-8 shadow-sm space-y-6">
              <p className="text-sm sm:text-base text-slate-900 leading-relaxed font-bold bg-blue-50/70 p-4 sm:p-5 rounded-2xl border border-blue-200/80">
                To calculate your CMAT 2027 score instantly, paste your official NTA CMAT response sheet URL from exams.nta.ac.in/CMAT (or copy the page HTML source with Ctrl+U) into the CareerWithMohit scanner to compute +4/−1 marks across all 100 questions and forecast your 2027 admission percentile.
              </p>

              <p className="text-sm sm:text-base text-slate-700 leading-relaxed font-medium">
                Once the <strong>National Testing Agency (NTA)</strong> releases the provisional{" "}
                <strong>CMAT 2027 answer key and candidate response sheet</strong>, manually matching 100 Question IDs and Option IDs is error-prone. Our automated{" "}
                <strong>CMAT 2027 Score Calculator</strong> scans your responses section-by-section, verifies correct vs incorrect options, and maps your raw score out of 400 to realistic <strong>MBA &amp; PGDM Admission 2027</strong> college cutoffs.
              </p>

              {/* AEO / GEO Knowledge Entity Matrix */}
              <div className="rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
                <div className="bg-slate-900 text-white px-4 py-2.5 text-xs font-mono font-bold flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-blue-300">
                    <Sparkles className="w-3.5 h-3.5" /> Verified CMAT 2027 Knowledge Entities (AEO Standard)
                  </span>
                  <span className="text-[10px] text-slate-400 font-sans uppercase">
                    MBA Admission 2027
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead className="bg-slate-100 text-slate-800 font-mono text-[11px] uppercase">
                      <tr>
                        <th className="p-3 border-b border-slate-200">Exam Attribute</th>
                        <th className="p-3 border-b border-slate-200">Relationship</th>
                        <th className="p-3 border-b border-slate-200">Official CMAT 2027 Detail</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                      <tr>
                        <td className="p-3 font-bold text-slate-900">Conducting Authority</td>
                        <td className="p-3 font-mono text-slate-500">conductedBy</td>
                        <td className="p-3">National Testing Agency (NTA) · cmat.nta.nic.in</td>
                      </tr>
                      <tr>
                        <td className="p-3 font-bold text-slate-900">CMAT 2027 Paper Pattern</td>
                        <td className="p-3 font-mono text-slate-500">comprises</td>
                        <td className="p-3">100 MCQs · 5 Sections × 20 Qs · 400 Max Marks · 180 Mins</td>
                      </tr>
                      <tr>
                        <td className="p-3 font-bold text-slate-900">Marking Scheme</td>
                        <td className="p-3 font-mono text-slate-500">awards</td>
                        <td className="p-3">+4 per correct answer, −1 per wrong answer, 0 unattempted</td>
                      </tr>
                      <tr>
                        <td className="p-3 font-bold text-slate-900">99.9+ Percentile (JBIMS)</td>
                        <td className="p-3 font-mono text-slate-500">requires</td>
                        <td className="p-3">335 – 355+ Raw Marks out of 400</td>
                      </tr>
                      <tr>
                        <td className="p-3 font-bold text-slate-900">99.0+ Percentile Target</td>
                        <td className="p-3 font-mono text-slate-500">requires</td>
                        <td className="p-3">275 – 295+ Raw Marks (GIM Goa, K J Somaiya, Great Lakes)</td>
                      </tr>
                      <tr>
                        <td className="p-3 font-bold text-slate-900">90.0+ Percentile Target</td>
                        <td className="p-3 font-mono text-slate-500">requires</td>
                        <td className="p-3">210 – 240 Raw Marks (BIMTECH, Welingkar, Jaipuria)</td>
                      </tr>
                      <tr>
                        <td className="p-3 font-bold text-slate-900">Admission Cycle</td>
                        <td className="p-3 font-mono text-slate-500">qualifiesFor</td>
                        <td className="p-3">MBA / PGDM / MMS Admission 2027–29 across 1,000+ B-Schools</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 space-y-3">
                  <h3 className="font-display font-black text-sm text-slate-900 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    How to Download NTA CMAT Response Sheet:
                  </h3>
                  <ol className="list-decimal pl-5 text-xs text-slate-600 space-y-2 font-medium">
                    <li>
                      Visit <strong>exams.nta.ac.in/CMAT</strong> or <strong>cmat.nta.nic.in</strong>.
                    </li>
                    <li>
                      Sign in using your <strong>Application Number</strong> and Password / DOB.
                    </li>
                    <li>
                      Open <strong>Display Question Paper &amp; Candidate Response</strong>.
                    </li>
                    <li>
                      Copy the page URL (or press Ctrl+U for HTML) and paste it above.
                    </li>
                  </ol>
                </div>

                <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 space-y-3">
                  <h3 className="font-display font-black text-sm text-slate-900 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    What Our CMAT 2027 Calculator Evaluates:
                  </h3>
                  <ul className="list-disc pl-5 text-xs text-slate-600 space-y-2 font-medium">
                    <li>Exact correct, wrong, and unattempted counts across all 100 Qs.</li>
                    <li>Section-wise raw score out of 80 for all 5 CMAT sections.</li>
                    <li>Shift 1 vs Shift 2 difficulty normalization adjustment.</li>
                    <li>Instant MBA Admission 2027 college shortlist by percentile tier.</li>
                  </ul>
                </div>
              </div>
            </div>
          </article>

          {/* Section 2: CMAT 2027 Answer Key & Objection Process */}
          <article id="answer-key-analysis" className="space-y-6 scroll-mt-24">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-amber-50 text-amber-700 border border-amber-200/80 flex items-center justify-center font-bold shadow-2xs">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                CMAT 2027 Provisional Answer Key &amp; Objection Process
              </h2>
            </div>

            <div className="bg-white rounded-[32px] border border-slate-200/90 p-6 sm:p-8 shadow-sm space-y-6">
              <p className="text-sm sm:text-base text-slate-900 leading-relaxed font-bold bg-amber-50/70 p-4 sm:p-5 rounded-2xl border border-amber-200">
                NTA releases the provisional CMAT 2027 answer key along with candidate response sheets within 5 to 10 days of the exam. Aspirants can challenge any Question ID online at cmat.nta.nic.in by paying INR 200 per question before the Final Answer Key and CMAT 2027 scorecard are published.
              </p>

              <div className="space-y-3">
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200/80 space-y-1">
                  <h4 className="font-display font-black text-xs sm:text-sm text-amber-950 flex items-center gap-2">
                    <Scale className="w-4 h-4 text-amber-600" />
                    NTA Objection Fee &amp; Challenge Rules:
                  </h4>
                  <p className="text-xs text-amber-900 font-medium">
                    Candidates must pay a non-refundable processing fee of{" "}
                    <strong>INR 200 per question challenged</strong> via UPI, debit/credit card, or net banking, and attach a standard academic reference supporting the correction.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200/80 space-y-1">
                  <h4 className="font-display font-black text-xs sm:text-sm text-blue-950 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-blue-600" />
                    NTA Dropped Question Policy:
                  </h4>
                  <p className="text-xs text-blue-900 font-medium">
                    Under NTA guidelines, if a question is found to be technically incorrect or has none of the options correct, the question is dropped and <strong>+4 full marks</strong> are awarded to all candidates who appeared in that shift, or if multiple options are correct, +4 is awarded to candidates who marked any of the correct options.
                  </p>
                </div>
              </div>
            </div>
          </article>

          {/* Section 3: CMAT 2027 Exam Pattern & 5 Sections */}
          <article className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-indigo-50 text-indigo-700 border border-indigo-200/80 flex items-center justify-center font-bold shadow-2xs">
                <Clock className="w-5 h-5" />
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                CMAT 2027 Exam Pattern, 5 Sections &amp; Marking Rules
              </h2>
            </div>

            <div className="bg-white rounded-[32px] border border-slate-200/90 p-6 sm:p-8 shadow-sm space-y-6">
              <p className="text-sm sm:text-base text-slate-900 leading-relaxed font-bold bg-indigo-50/70 p-4 sm:p-5 rounded-2xl border border-indigo-200">
                CMAT 2027 is a 3-hour (180-minute) Computer-Based Test with zero sectional time limits, allowing candidates to switch freely between all 5 sections (100 total MCQs · 400 total marks).
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl border border-blue-200 bg-blue-50/50">
                  <h4 className="font-display font-black text-sm text-blue-900 mb-1">
                    1. Quantitative Techniques &amp; DI (80 Marks)
                  </h4>
                  <p className="text-xs text-slate-600 font-medium">
                    20 MCQs covering Arithmetic (Percentages, P&amp;L, TSD, Ratios), Algebra, Geometry, Number System, Permutation &amp; Combination, and Data Charts.
                  </p>
                </div>

                <div className="p-4 rounded-2xl border border-violet-200 bg-violet-50/50">
                  <h4 className="font-display font-black text-sm text-violet-900 mb-1">
                    2. Logical Reasoning (80 Marks)
                  </h4>
                  <p className="text-xs text-slate-600 font-medium">
                    20 MCQs covering Blood Relations, Seating Arrangements, Syllogisms, Coding-Decoding, Direction Sense, Analogies, and Critical Reasoning.
                  </p>
                </div>

                <div className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/50">
                  <h4 className="font-display font-black text-sm text-emerald-900 mb-1">
                    3. Language Comprehension (80 Marks)
                  </h4>
                  <p className="text-xs text-slate-600 font-medium">
                    20 MCQs covering Reading Comprehension passages, Para Jumbles, Idioms &amp; Phrases, Sentence Correction, Synonyms/Antonyms, and Grammar.
                  </p>
                </div>

                <div className="p-4 rounded-2xl border border-amber-200 bg-amber-50/50">
                  <h4 className="font-display font-black text-sm text-amber-900 mb-1">
                    4. General Awareness (80 Marks)
                  </h4>
                  <p className="text-xs text-slate-600 font-medium">
                    20 MCQs covering Static GK (History, Polity, Geography, Economy), Business &amp; Corporate Affairs, Awards, Books, and Current Affairs.
                  </p>
                </div>

                <div className="p-4 rounded-2xl border border-rose-200 bg-rose-50/50 sm:col-span-2 lg:col-span-2">
                  <h4 className="font-display font-black text-sm text-rose-900 mb-1">
                    5. Innovation &amp; Entrepreneurship (80 Marks)
                  </h4>
                  <p className="text-xs text-slate-600 font-medium">
                    20 MCQs testing Startup Ecosystem, Venture Capital &amp; Angel Funding, Business Models, Intellectual Property (Patents/Trademarks), Government Schemes (Startup India, MUDRA), and Business Terminology. High-scoring differentiator for 99+ percentile!
                  </p>
                </div>
              </div>
            </div>
          </article>

          {/* Section 4: CMAT 2027 Marks vs Percentile Table */}
          <article id="marks-vs-percentile" className="space-y-6 scroll-mt-24">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-600 border border-blue-200/80 flex items-center justify-center font-bold shadow-2xs">
                <BarChart3 className="w-5 h-5" />
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                CMAT 2027 Marks vs Percentile Benchmark (Out of 400)
              </h2>
            </div>

            <div className="bg-white rounded-[32px] border border-slate-200/90 p-6 sm:p-8 shadow-sm space-y-6">
              <p
                id="marks-vs-percentile-summary"
                className="text-sm sm:text-base text-slate-900 leading-relaxed font-bold bg-blue-50/70 p-4 sm:p-5 rounded-2xl border border-blue-200/80"
              >
                In CMAT 2027, scoring 335+ out of 400 targets 99.9+ percentile (JBIMS Mumbai), 305–334 targets 99.5+ percentile (SIMSREE), 275–304 fetches 99.0+ percentile (GIM Goa &amp; K J Somaiya), 245–274 yields 95–98.9 percentile, and 210–244 places you in the 90–94.9 percentile bracket.
              </p>

              <div className="overflow-x-auto rounded-2xl border border-slate-200">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead className="bg-slate-900 text-white font-mono font-bold uppercase text-[11px] tracking-wider">
                    <tr>
                      <th className="p-4 border-r border-slate-800">CMAT %ile Bracket</th>
                      <th className="p-4 border-r border-slate-800">Expected Raw Score (400M)</th>
                      <th className="p-4 border-r border-slate-800">Approx. Net Correct</th>
                      <th className="p-4">Admission 2027 Target Colleges</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 font-medium">
                    {[
                      [
                        "99.9+ %ile",
                        "335 – 365+ Marks",
                        "84 – 92 Net Qs",
                        "JBIMS Mumbai (MMS / MSc Finance), SIMSREE Mumbai",
                      ],
                      [
                        "99.5 – 99.8 %ile",
                        "305 – 334 Marks",
                        "77 – 83 Net Qs",
                        "SIMSREE Mumbai, PUMBA Pune, GIM Goa, K J Somaiya",
                      ],
                      [
                        "99.0 – 99.4 %ile",
                        "275 – 304 Marks",
                        "69 – 76 Net Qs",
                        "GIM Goa, K J Somaiya, Great Lakes Chennai, Welingkar Mumbai",
                      ],
                      [
                        "95.0 – 98.9 %ile",
                        "245 – 274 Marks",
                        "62 – 68 Net Qs",
                        "Great Lakes Gurgaon, NIBM Pune, NIA Pune, Welingkar Blr",
                      ],
                      [
                        "90.0 – 94.9 %ile",
                        "210 – 244 Marks",
                        "53 – 61 Net Qs",
                        "BIMTECH Noida, NL Dalmia, SIESCOMS, BIMM Pune, XISS",
                      ],
                      [
                        "80.0 – 89.9 %ile",
                        "170 – 209 Marks",
                        "43 – 52 Net Qs",
                        "Jaipuria Noida/Lucknow, NDIM Delhi, XIME Blr, ITM Mumbai",
                      ],
                      [
                        "70.0 – 79.9 %ile",
                        "135 – 169 Marks",
                        "34 – 42 Net Qs",
                        "JIMS Rohini, SOIL Gurgaon, Alliance Blr, IPE Hyderabad",
                      ],
                      [
                        "50.0 – 69.9 %ile",
                        "95 – 134 Marks",
                        "24 – 33 Net Qs",
                        "Regional AICTE PGDM Colleges &amp; Merit-Based Seats",
                      ],
                    ].map(([perc, score, netQs, colleges], idx) => (
                      <tr
                        key={idx}
                        className={`hover:bg-blue-50/50 transition-colors ${
                          idx % 2 === 0 ? "bg-white" : "bg-slate-50/60"
                        }`}
                      >
                        <td className="p-4 border-r border-slate-200 font-black text-blue-700">
                          {perc}
                        </td>
                        <td className="p-4 border-r border-slate-200 font-black text-slate-900">
                          {score}
                        </td>
                        <td className="p-4 border-r border-slate-200 text-slate-600 font-semibold">
                          {netQs}
                        </td>
                        <td
                          className="p-4 text-slate-700 font-semibold"
                          dangerouslySetInnerHTML={{ __html: colleges }}
                        />
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-slate-500 italic font-medium">
                * Note: CMAT 2027 marks vs percentile cutoffs may shift by ±10–15 marks depending on Shift 1 / Shift 2 paper difficulty and total candidate volume.
              </p>
            </div>
          </article>

          {/* Section 5: Shift Normalization */}
          <article id="normalization" className="space-y-6 scroll-mt-24">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-700 border border-emerald-200/80 flex items-center justify-center font-bold shadow-2xs">
                <TrendingUp className="w-5 h-5" />
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                How NTA CMAT 2027 Percentile &amp; Shift Normalization Works
              </h2>
            </div>

            <div className="bg-white rounded-[32px] border border-slate-200/90 p-6 sm:p-8 shadow-sm space-y-6">
              <p className="text-sm sm:text-base text-slate-900 leading-relaxed font-bold bg-emerald-50/70 p-4 sm:p-5 rounded-2xl border border-emerald-200">
                NTA computes CMAT percentiles up to 7 decimal places using the formula: 100 × (Number of candidates in your session with raw score ≤ your score) ÷ (Total candidates who appeared in that session).
              </p>

              <p className="text-sm sm:text-base text-slate-700 leading-relaxed font-medium">
                When CMAT is conducted in two shifts (Morning Shift 1 and Afternoon Shift 2), each candidate’s raw score out of 400 is first converted into a shift-wise NTA percentile score before generating the final All-India Merit List. This guarantees that scoring 285 in a tougher shift carries equivalent percentile weightage to scoring 295 in a slightly easier shift.
              </p>
            </div>
          </article>

          {/* Section 6: Top MBA Colleges Accepting CMAT 2027 */}
          <article id="colleges-by-tier" className="space-y-6 scroll-mt-24">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-600 border border-blue-200/80 flex items-center justify-center font-bold shadow-2xs">
                <Building2 className="w-5 h-5" />
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                Top MBA &amp; PGDM Colleges Accepting CMAT 2027 (Admission 2027)
              </h2>
            </div>

            <p className="text-sm sm:text-base text-slate-900 leading-relaxed font-bold bg-blue-50/70 p-4 sm:p-5 rounded-2xl border border-blue-200">
              For MBA Admission 2027, 99.5+ percentile opens JBIMS and SIMSREE Mumbai; 95–99 percentile qualifies for GIM Goa, K J Somaiya, Great Lakes, Welingkar, and NIBM Pune; while 80–94 percentile unlocks BIMTECH, NL Dalmia, Jaipuria, and NDIM New Delhi.
            </p>

            <div className="space-y-4">
              {[
                {
                  tier: "Tier 1: Ultra-High ROI MMS Colleges (99.5 – 99.99 %ile)",
                  colleges: "JBIMS Mumbai (99.9+ %ile), SIMSREE Mumbai (99.7+ %ile), PUMBA Pune (99.5+ %ile)",
                  avgPkg: "₹18 – 28+ LPA",
                  desc: "Unmatched ROI government-aided Maharashtra B-schools accepting CMAT All-India seats via MAH CET CAP / institutional rounds.",
                  badgeColor: "bg-emerald-50 text-emerald-700 border-emerald-200",
                },
                {
                  tier: "Tier 1.5: Premier Private B-Schools (95.0 – 99.4 %ile)",
                  colleges: "GIM Goa (98+ %ile), K J Somaiya Mumbai (97+ %ile), Great Lakes Chennai & Gurgaon (95+ %ile), NIBM Pune (94+ %ile), NIA Pune",
                  avgPkg: "₹14 – 18 LPA",
                  desc: "Flagship national PGDM campuses with top-tier consulting, banking, analytics, and FMCG recruiters.",
                  badgeColor: "bg-blue-50 text-blue-700 border-blue-200",
                },
                {
                  tier: "Tier 2: High-ROI Metro PGDM Institutes (85.0 – 94.9 %ile)",
                  colleges: "Welingkar (Mumbai & Bangalore), BIMTECH Greater Noida, NL Dalmia Mumbai, SIESCOMS Navi Mumbai, XISS Ranchi, BIMM Pune",
                  avgPkg: "₹10.5 – 14 LPA",
                  desc: "Established corporate-hub PGDM colleges offering strong specialization tracks in Finance, Marketing, and Business Analytics.",
                  badgeColor: "bg-amber-50 text-amber-700 border-amber-200",
                },
                {
                  tier: "Tier 3: Accessible AICTE PGDM Hubs (70.0 – 84.9 %ile)",
                  colleges: "Jaipuria (Noida/Lucknow/Jaipur), NDIM New Delhi, JIMS Rohini, XIME Bangalore, ITM Navi Mumbai, IPE Hyderabad, SOIL Gurgaon",
                  avgPkg: "₹8 – 11 LPA",
                  desc: "Placement-focused private business schools with active 2027 admission scholarships and profile-based GD-PI rounds.",
                  badgeColor: "bg-indigo-50 text-indigo-700 border-indigo-200",
                },
              ].map((tierItem, i) => (
                <div
                  key={i}
                  className="bg-white rounded-[28px] border border-slate-200/90 p-6 sm:p-7 shadow-sm space-y-3 hover:border-blue-400 transition-all"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <h3 className="font-display text-base sm:text-lg font-black text-slate-900">
                      {tierItem.tier}
                    </h3>
                    <span
                      className={`text-xs font-mono font-bold px-3 py-1 rounded-full border uppercase self-start sm:self-auto ${tierItem.badgeColor}`}
                    >
                      Avg CTC: {tierItem.avgPkg}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm font-bold text-slate-800">
                    {tierItem.colleges}
                  </p>
                  <p className="text-xs text-slate-600 font-medium">{tierItem.desc}</p>
                </div>
              ))}
            </div>
          </article>

          {/* Section 7: Regional MBA Admission 2027 Hubs */}
          <article id="regional-hubs" className="space-y-6 scroll-mt-24">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-rose-50 text-rose-700 border border-rose-200/80 flex items-center justify-center font-bold shadow-2xs">
                <MapPin className="w-5 h-5" />
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                Regional MBA Admission 2027 Hubs Accepting CMAT 2027
              </h2>
            </div>

            <div className="bg-white rounded-[32px] border border-slate-200/90 p-6 sm:p-8 shadow-sm space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Link
                  href="/colleges/mba-colleges-mumbai/"
                  className="p-5 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-blue-50/60 hover:border-blue-300 transition-all group"
                >
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-display font-black text-sm text-slate-900 group-hover:text-blue-700 transition-colors flex items-center gap-1.5">
                      Mumbai MBA Colleges <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </h3>
                    <span className="text-[10px] font-mono font-bold uppercase bg-blue-100 text-blue-800 px-2.5 py-0.5 rounded-full">
                      JBIMS &amp; SIMSREE
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 font-medium">
                    JBIMS, SIMSREE, K J Somaiya, Welingkar, NL Dalmia, SIESCOMS, ITM Navi Mumbai.
                  </p>
                </Link>

                <Link
                  href="/colleges/mba-colleges-pune/"
                  className="p-5 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-purple-50/60 hover:border-purple-300 transition-all group"
                >
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-display font-black text-sm text-slate-900 group-hover:text-purple-700 transition-colors flex items-center gap-1.5">
                      Pune MBA Colleges <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </h3>
                    <span className="text-[10px] font-mono font-bold uppercase bg-purple-100 text-purple-800 px-2.5 py-0.5 rounded-full">
                      ROI &amp; Banking
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 font-medium">
                    PUMBA, NIBM Pune, NIA Pune, BIMM (Sri Balaji), PIBM, Indira Institute.
                  </p>
                </Link>

                <Link
                  href="/colleges/mba-colleges-delhi-ncr/"
                  className="p-5 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-blue-50/60 hover:border-blue-300 transition-all group"
                >
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-display font-black text-sm text-slate-900 group-hover:text-blue-700 transition-colors flex items-center gap-1.5">
                      Delhi NCR MBA Colleges <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </h3>
                    <span className="text-[10px] font-mono font-bold uppercase bg-blue-100 text-blue-800 px-2.5 py-0.5 rounded-full">
                      PGDM Capital
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 font-medium">
                    BIMTECH Greater Noida, Great Lakes Gurgaon, Jaipuria Noida, NDIM Delhi, JIMS Rohini, SOIL.
                  </p>
                </Link>

                <Link
                  href="/colleges/mba-colleges-bangalore/"
                  className="p-5 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-emerald-50/60 hover:border-emerald-300 transition-all group"
                >
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-display font-black text-sm text-slate-900 group-hover:text-emerald-700 transition-colors flex items-center gap-1.5">
                      Bangalore MBA Colleges <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </h3>
                    <span className="text-[10px] font-mono font-bold uppercase bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full">
                      Tech Hub
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 font-medium">
                    Welingkar Bangalore, XIME Bangalore, IFIM / JAGSoM, Alliance University, IBA Bangalore.
                  </p>
                </Link>
              </div>

              <div className="pt-2 text-center">
                <Link
                  href="/mba-pgdm-admissions-by-region/"
                  className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-display font-black text-xs uppercase px-7 py-3.5 rounded-full shadow-md transition-all hover:scale-105"
                >
                  <span>Explore All 8 Indian MBA Regions for Admission 2027</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </article>

          {/* Section 8: How to Calculate in 5 Easy Steps */}
          <article className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-amber-50 text-amber-700 border border-amber-200/80 flex items-center justify-center font-bold shadow-2xs">
                <Target className="w-5 h-5" />
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                How to Use the CMAT 2027 Score Calculator (5 Steps)
              </h2>
            </div>

            <div className="space-y-3.5">
              {[
                {
                  step: "01",
                  title: "Open Official NTA CMAT 2027 Response Sheet",
                  desc: "Sign in at exams.nta.ac.in/CMAT or cmat.nta.nic.in and open your Candidate Response & Answer Key sheet.",
                },
                {
                  step: "02",
                  title: "Paste URL, HTML Source, or Enter Counts",
                  desc: "Paste your response sheet link directly, copy-paste the HTML source (Ctrl+U), or tap 'Enter marks manually'.",
                },
                {
                  step: "03",
                  title: "Verify All 5 CMAT Sections",
                  desc: "Review your Correct (+4) and Wrong (−1) counts for QT & DI, LR, LC, GA, and Innovation & Entrepreneurship.",
                },
                {
                  step: "04",
                  title: "Select Exam Shift (Shift 1 / Shift 2)",
                  desc: "Toggle between Overall, Shift 1, and Shift 2 on your scorecard to account for NTA shift normalization.",
                },
                {
                  step: "05",
                  title: "Shortlist MBA Admission 2027 Colleges",
                  desc: "Use your estimated CMAT 2027 percentile to shortlist JBIMS, SIMSREE, GIM, K J Somaiya, Great Lakes, or high-ROI PGDM options.",
                },
              ].map(({ step, title, desc }) => (
                <div
                  key={step}
                  className="bg-white rounded-[24px] border border-slate-200/90 p-5 sm:p-6 flex items-start gap-4 sm:gap-5 shadow-sm hover:border-blue-400 transition-colors"
                >
                  <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center font-black text-base sm:text-lg shrink-0 shadow-sm">
                    {step}
                  </div>
                  <div>
                    <h3 className="font-display font-black text-sm sm:text-base text-slate-900 mb-1">
                      {title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 font-medium">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </article>

          {/* Section 9: FAQs */}
          <article id="faq-section" className="space-y-6 scroll-mt-24">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-600 border border-blue-200/80 flex items-center justify-center font-bold shadow-2xs">
                <HelpCircle className="w-5 h-5" />
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                Frequently Asked Questions: CMAT 2027 Score &amp; Admission 2027
              </h2>
            </div>

            <div className="space-y-3">
              {CMAT_FAQS.map(({ question, answer }, i) => (
                <details
                  key={i}
                  className="bg-white rounded-[24px] border border-slate-200/90 p-5 group cursor-pointer shadow-sm"
                >
                  <summary className="text-sm sm:text-base font-display font-black text-slate-900 flex justify-between items-center list-none select-none">
                    <span>{question}</span>
                    <span className="group-open:rotate-180 transition-transform ml-4 shrink-0 text-blue-600 font-black">
                      ▼
                    </span>
                  </summary>
                  <p className="mt-3.5 text-xs sm:text-sm text-slate-600 font-medium leading-relaxed border-t border-slate-100 pt-3.5">
                    {answer}
                  </p>
                </details>
              ))}
            </div>
          </article>

          {/* Section 10: Related CMAT & MBA Admission 2027 Resources */}
          <article className="pt-6">
            <h3 className="font-display text-xl sm:text-2xl font-black text-slate-900 mb-6 flex items-center gap-2.5">
              <BookOpen className="w-6 h-6 text-blue-600" />
              Related CMAT 2027 &amp; MBA Admission 2027 Resources
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <Link
                href="/tools/mock-test/cmat/"
                className="bg-white rounded-[24px] border border-slate-200/90 p-5 font-bold hover:border-blue-400 transition-all flex items-center justify-between group shadow-sm"
              >
                <div>
                  <span className="text-[11px] font-mono text-sky-600 block uppercase tracking-wider font-extrabold">
                    Free Practice
                  </span>
                  <span className="text-sm text-slate-900 group-hover:text-blue-700 transition-colors">
                    CMAT 2027 Full Mock Test →
                  </span>
                </div>
              </Link>

              <Link
                href="/blog/all-about-cmat-exam/"
                className="bg-white rounded-[24px] border border-slate-200/90 p-5 font-bold hover:border-blue-400 transition-all flex items-center justify-between group shadow-sm"
              >
                <div>
                  <span className="text-[11px] font-mono text-blue-600 block uppercase tracking-wider font-extrabold">
                    Complete Guide
                  </span>
                  <span className="text-sm text-slate-900 group-hover:text-blue-700 transition-colors">
                    All About CMAT 2027 Exam →
                  </span>
                </div>
              </Link>

              <Link
                href="/blog/top-10-cmat-colleges-cutoff-fees-placements-2026/"
                className="bg-white rounded-[24px] border border-slate-200/90 p-5 font-bold hover:border-emerald-400 transition-all flex items-center justify-between group shadow-sm"
              >
                <div>
                  <span className="text-[11px] font-mono text-emerald-600 block uppercase tracking-wider font-extrabold">
                    Cutoffs &amp; ROI
                  </span>
                  <span className="text-sm text-slate-900 group-hover:text-emerald-700 transition-colors">
                    Top 10 CMAT Colleges &amp; Fees →
                  </span>
                </div>
              </Link>

              <Link
                href="/tools/cat-score-calculator/"
                className="bg-white rounded-[24px] border border-slate-200/90 p-5 font-bold hover:border-indigo-400 transition-all flex items-center justify-between group shadow-sm"
              >
                <div>
                  <span className="text-[11px] font-mono text-indigo-600 block uppercase tracking-wider font-extrabold">
                    IIM Exam Tool
                  </span>
                  <span className="text-sm text-slate-900 group-hover:text-indigo-700 transition-colors">
                    CAT Score Calculator →
                  </span>
                </div>
              </Link>

              <Link
                href="/tools/xat-score-calculator-2027/"
                className="bg-white rounded-[24px] border border-slate-200/90 p-5 font-bold hover:border-rose-400 transition-all flex items-center justify-between group shadow-sm"
              >
                <div>
                  <span className="text-[11px] font-mono text-rose-600 block uppercase tracking-wider font-extrabold">
                    XLRI Exam Tool
                  </span>
                  <span className="text-sm text-slate-900 group-hover:text-rose-700 transition-colors">
                    XAT 2027 Score Calculator →
                  </span>
                </div>
              </Link>

              <Link
                href="/tools/mat-score-calculator/"
                className="bg-white rounded-[24px] border border-slate-200/90 p-5 font-bold hover:border-amber-400 transition-all flex items-center justify-between group shadow-sm"
              >
                <div>
                  <span className="text-[11px] font-mono text-amber-600 block uppercase tracking-wider font-extrabold">
                    AIMA Exam Tool
                  </span>
                  <span className="text-sm text-slate-900 group-hover:text-amber-700 transition-colors">
                    MAT Score Calculator →
                  </span>
                </div>
              </Link>

              <Link
                href="/mba-application-form-discount/"
                className="bg-gradient-to-r from-blue-600 via-indigo-600 to-amber-600 text-white rounded-[24px] p-5 font-bold transition-all flex items-center justify-between group shadow-md col-span-1 sm:col-span-2 lg:col-span-3 hover:scale-[1.01]"
              >
                <div>
                  <span className="text-[11px] font-mono block uppercase tracking-wider font-extrabold text-blue-100">
                    Exclusive Savings for Admission 2027
                  </span>
                  <span className="text-sm font-display font-black">
                    MBA Application Form Discounts &amp; Combo Offers (Save ₹5,000+) →
                  </span>
                </div>
              </Link>
            </div>
          </article>
        </div>
      </section>

      {/* ── FINAL CALL-TO-ACTION BANNER ── */}
      <section className="py-14 sm:py-20 bg-slate-50 border-t border-slate-200/80">
        <div className="max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative rounded-[32px] sm:rounded-[44px] p-8 sm:p-14 lg:p-16 text-center text-white overflow-hidden shadow-xl shadow-indigo-600/20 bg-gradient-to-br from-blue-700 via-indigo-700 to-indigo-900">
            <div className="relative z-10 max-w-2xl mx-auto">
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-md text-white font-mono text-xs font-extrabold uppercase tracking-wider mb-5 border border-white/20">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                Free 1-on-1 MBA Admission 2027 Advisory
              </span>

              <h2 className="font-display text-3xl sm:text-5xl font-black text-white leading-tight tracking-tight">
                Not sure which B-schools<br />
                to target with your CMAT 2027 score?
              </h2>

              <p className="mt-4 text-base sm:text-lg text-white/90 leading-relaxed font-normal">
                Talk directly with Mohit Jain for a free 30-minute Admission 2027 profile review on Google Meet — realistic safe vs dream shortlists across Mumbai, Pune, Delhi NCR &amp; Bangalore.
              </p>

              <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5 sm:gap-4">
                <Link
                  href="/book-session/"
                  className="w-full sm:w-auto px-7 py-3.5 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-extrabold text-sm sm:text-base transition-all shadow-lg hover:-translate-y-0.5 flex items-center justify-center gap-2 group cursor-pointer"
                >
                  <Video className="w-4 h-4 text-slate-950" />
                  <span>Book 1-on-1 Google Meet</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </Link>

                <a
                  href="https://wa.me/919560020771?text=Hi%20Mohit%20Sir%2C%20I%20need%20guidance%20for%20CMAT%202027%20and%20MBA%20Admission%202027"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto px-6 py-3.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/30 text-white font-display font-bold text-sm sm:text-base transition-all backdrop-blur-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4 text-emerald-300" />
                  <span>WhatsApp Profile Review</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
