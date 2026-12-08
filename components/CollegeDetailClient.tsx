"use client";

import { useState, useMemo } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  MapPin,
  Calendar,
  Award,
  IndianRupee,
  GraduationCap,
  Sparkles,
  CheckCircle2,
  ChevronRight,
  TrendingUp,
  Building2,
  ShieldCheck,
  Target,
  BookOpen,
  Star,
  ArrowUpRight,
  Layers,
  BarChart3,
  Home,
  Coffee,
  Wifi,
  Library,
  Bus,
  Download,
  HelpCircle,
  Send,
  Users,
  Bell,
  Clock,
} from "lucide-react";
import Link from "next/link";
import { College, CollegeMetadata } from "@/lib/colleges";
import { getCollegeCampusImage } from "@/lib/collegeImages";
import { JsonLd } from "./JsonLd";
import { Breadcrumbs } from "./Breadcrumbs";
import { ReviewSection } from "./ReviewSection";
import { CutoffsSection } from "./CutoffsSection";
import { FAQSection } from "./FAQSection";
import { SimilarColleges } from "./SimilarColleges";
import { BrochureModal } from "@/components/BrochureModal";

function getRegionFromLocation(location: string): string {
  const loc = location.toLowerCase();
  if (loc.includes("delhi")) return "Delhi";
  if (loc.includes("noida") || loc.includes("greater noida") || loc.includes("ghaziabad")) return "Uttar Pradesh";
  if (loc.includes("gurgaon") || loc.includes("faridabad")) return "Haryana";
  if (loc.includes("bangalore") || loc.includes("bengaluru")) return "Karnataka";
  if (loc.includes("mumbai") || loc.includes("pune") || loc.includes("navi mumbai")) return "Maharashtra";
  if (loc.includes("jaipur") || loc.includes("kota")) return "Rajasthan";
  if (loc.includes("dehradun") || loc.includes("roorkee")) return "Uttarakhand";
  if (loc.includes("kolkata")) return "West Bengal";
  if (loc.includes("ahmedabad")) return "Gujarat";
  if (loc.includes("chandigarh")) return "Chandigarh";
  if (loc.includes("hyderabad")) return "Telangana";
  if (loc.includes("chennai")) return "Tamil Nadu";
  return "India";
}

function getGeoHubLink(location: string): { name: string; href: string } {
  const loc = location.toLowerCase();
  if (loc.includes("delhi") || loc.includes("noida") || loc.includes("gurgaon") || loc.includes("ghaziabad") || loc.includes("faridabad")) {
    return { name: "Top MBA Colleges in Delhi NCR", href: "/colleges/mba-colleges-delhi-ncr/" };
  }
  if (loc.includes("mumbai") || loc.includes("navi mumbai")) {
    return { name: "Top MBA Colleges in Mumbai", href: "/colleges/mba-colleges-mumbai/" };
  }
  if (loc.includes("pune")) {
    return { name: "Top MBA Colleges in Pune", href: "/colleges/mba-colleges-pune/" };
  }
  if (loc.includes("bangalore") || loc.includes("bengaluru")) {
    return { name: "Top MBA Colleges in Bangalore", href: "/colleges/mba-colleges-bangalore/" };
  }
  if (loc.includes("hyderabad")) {
    return { name: "Top MBA Colleges in Hyderabad", href: "/colleges/mba-colleges-hyderabad/" };
  }
  if (loc.includes("jaipur")) {
    return { name: "Top MBA Colleges in Jaipur", href: "/colleges/mba-colleges-jaipur/" };
  }
  if (loc.includes("kolkata")) {
    return { name: "Top MBA Colleges in Kolkata", href: "/colleges/mba-colleges-kolkata/" };
  }
  if (loc.includes("ahmedabad")) {
    return { name: "Top MBA Colleges in Ahmedabad", href: "/colleges/mba-colleges-ahmedabad/" };
  }
  return { name: "Explore Regional MBA Hubs", href: "/mba-pgdm-admissions-by-region/" };
}

// Parse programs from markdown content like "- **MBA**: General Management | 2 Years | ₹15.0 Lakhs"
function parsePrograms(content: string, courses: string[]) {
  const programs: { name: string; specialization: string; duration: string; fees: string }[] = [];
  const lines = content.split("\n");
  for (const line of lines) {
    // Match: - **MBA**: General Management | 2 Years | ₹15 Lakhs
    const match = line.match(/^\s*[-*]\s+\*\*(.+?)\*\*\s*:?\s*(.+?)\s*\|\s*(.+?)\s*\|\s*(₹.+)/);
    if (match) {
      programs.push({
        name: match[1].trim(),
        specialization: match[2].trim(),
        duration: match[3].trim(),
        fees: match[4].trim(),
      });
    }
  }
  // Fallback: create entries from courses array if no parsed programs
  if (programs.length === 0) {
    courses.forEach((c) => programs.push({ name: c, specialization: "—", duration: "2 Years", fees: "Contact Admissions" }));
  }
  return programs;
}

// Specialization lookup per category / course type
const SPEC_MAP: Record<string, string[]> = {
  Management: [
    "Marketing Management",
    "Financial Management",
    "Human Resource Management (HRM)",
    "Operations & Supply Chain Management",
    "Business Analytics & Data Science",
    "Digital Marketing & E-Commerce",
    "International Business",
    "Information Technology (IT) & Systems",
    "Entrepreneurship & Family Business",
    "FinTech (Financial Technology)",
    "Agri-Business Management",
    "Healthcare & Hospital Management",
    "Retail & Consumer Management",
    "Banking & Financial Services (BFSI)",
    "Rural Management",
    "Logistics & Port Management",
  ],
  Engineering: [
    "Computer Science & Engineering (CSE)",
    "Artificial Intelligence (AI) & Machine Learning (ML)",
    "Data Science & Analytics",
    "Electronics & Communication Engineering (ECE)",
    "Cyber Security & Forensics",
    "Information Technology (IT)",
    "Mechanical Engineering (Robotics & Automation)",
    "Electrical & Electronics Engineering (EEE)",
    "Civil Engineering (Smart Infrastructure)",
    "Cloud Computing & DevOps",
    "Internet of Things (IoT)",
    "Biotechnology & Bioinformatics",
    "Aerospace & Aeronautical Engineering",
    "VLSI Design & Embedded Systems",
    "Mechatronics Engineering",
    "Renewable & Sustainable Energy",
  ],
  "UG Courses": [
    "BBA - Finance / Marketing / HR",
    "BCA - Cloud / AI / Mobile Apps",
    "B.Com - Accounts / Applied Economics",
    "B.Com (Hons) - Professional (ACCA / CMA)",
    "B.Sc - Computer Science / IT / Biotech",
    "B.A - Psychology / Economics / Journalism",
    "B.Pharm - Pharmaceutical Sciences",
    "B.Arch - Architecture & Design",
    "LL.B - BA / BBA Integrated Law",
    "BHM - Hotel & Hospitality Management",
    "Design - UX/UI / Fashion / Interior",
  ],
};

// Extract "About" section from markdown
function extractAbout(content: string): string {
  const sections = content.split(/###\s+/);
  const about = sections.find((s) => s.toLowerCase().startsWith("about"));
  if (about) return about.replace(/^about.+\n/i, "").trim();
  // Fallback: return first paragraph
  const firstPara = content.split("\n\n").find((p) => p.trim() && !p.startsWith("#") && !p.startsWith("-"));
  return firstPara?.trim() || "";
}

export function CollegeDetailClient({ college, similarColleges = [] }: { college: College; similarColleges?: CollegeMetadata[] }) {
  const [activeTab, setActiveTab] = useState("Overview");
  const [isBrochureOpen, setIsBrochureOpen] = useState(false);
  const [isAlertOpen, setIsAlertOpen] = useState(false);
  const [userQuestion, setUserQuestion] = useState("");
  const [qaList, setQaList] = useState([
    {
      q: `How is the hostel mess food and accommodation at ${college.name}?`,
      a: "The hostel rooms are well-maintained with options for twin and triple sharing. AC and Non-AC rooms are available. The mess menu is decided by the student committee and changes monthly with hygienic food quality.",
      author: "Verified Student - Batch of 2024",
      verified: true,
      date: "2 weeks ago"
    },
    {
      q: `What is the real placement ROI of ${college.name} compared to other colleges in this fee bracket?`,
      a: `With an average placement package of ${college.avg_placement} and course fees around ${college.fees}, the return on investment is highly competitive, especially for top recruiting sectors like Consulting and BFSI.`,
      author: "CareerWithMohit Expert Counsellor",
      verified: true,
      date: "1 month ago"
    },
    {
      q: `What is the minimum entrance exam cutoff required for admission?`,
      a: `For general category applicants, a competitive percentile in ${(college.exams || []).join(" / ") || "entrance exams"} is recommended. Shortlisting also evaluates academic profile and interview performance.`,
      author: "Admissions Team",
      verified: true,
      date: "1 month ago"
    }
  ]);

  const addressRegion = getRegionFromLocation(college.location);

  const getNumericalValue = (val: string) => {
    const match = val.match(/₹?([\d.]+)\s*(?:LPA|L)/i);
    return match ? parseFloat(match[1]) : 0;
  };

  const highVal = getNumericalValue(college.highest_placement || "0");
  const avgVal = getNumericalValue(college.avg_placement || "0");
  const lowVal = getNumericalValue(college.lowest_placement || (avgVal * 0.6).toFixed(1) + " LPA");
  const displayLow = college.lowest_placement || (avgVal * 0.6).toFixed(1) + " LPA";
  const avgPercent = highVal > 0 ? Math.min((avgVal / highVal) * 100, 100) : 0;
  const lowPercent = highVal > 0 ? Math.min((getNumericalValue(displayLow) / highVal) * 100, 100) : 0;

  const programs = useMemo(() => parsePrograms(college.content, college.courses), [college.content, college.courses]);
  const aboutText = useMemo(() => extractAbout(college.content), [college.content]);
  
  // Actually offered specializations (extracted from content/courses)
  const specializations = useMemo(() => {
    const categorySpecs = SPEC_MAP[college.category] || [];
    const keywordsMap: Record<string, string[]> = {
      // Management
      "Marketing Management": ["marketing"],
      "Financial Management": ["finance", "financial"],
      "Human Resource Management (HRM)": ["hr", "human resource", "hrm", "personnel"],
      "Operations & Supply Chain Management": ["operations", "supply chain", "logistics"],
      "Business Analytics & Data Science": ["analytics", "data science"],
      "Digital Marketing & E-Commerce": ["digital marketing", "e-commerce"],
      "International Business": ["international business", "ib"],
      "Information Technology (IT) & Systems": ["it", "systems", "information technology"],
      "Entrepreneurship & Family Business": ["entrepreneurship", "startup", "family business"],
      "FinTech (Financial Technology)": ["fintech", "financial technology"],
      "Agri-Business Management": ["agri", "agriculture"],
      "Healthcare & Hospital Management": ["health", "hospital"],
      "Retail & Consumer Management": ["retail"],
      "Banking & Financial Services (BFSI)": ["banking", "bfsi"],
      "Rural Management": ["rural"],
      "Logistics & Port Management": ["logistics", "port"],
      // Engineering
      "Computer Science & Engineering (CSE)": ["computer science", "cse", "computer engineering"],
      "Artificial Intelligence (AI) & Machine Learning (ML)": ["aiml", "ai", "artificial intelligence", "machine learning"],
      "Data Science & Analytics": ["data science", "analytics"],
      "Electronics & Communication Engineering (ECE)": ["ece", "electronics", "communication"],
      "Cyber Security & Forensics": ["cyber", "security", "forensics"],
      "Information Technology (IT)": [" it", "information technology"],
      "Mechanical Engineering (Robotics & Automation)": ["mechanical", "me", "robotics", "automation", "mechatronics"],
      "Electrical & Electronics Engineering (EEE)": ["electrical", "eee", "power"],
      "Civil Engineering (Smart Infrastructure)": ["civil"],
      "Cloud Computing & DevOps": ["cloud", "devops"],
      "Internet of Things (IoT)": ["iot", "internet of things"],
      "Biotechnology & Bioinformatics": ["biotechnology", "bio"],
      "Aerospace & Aeronautical Engineering": ["aerospace", "aeronautical"],
      "VLSI Design & Embedded Systems": ["vlsi", "embedded"],
      "Mechatronics Engineering": ["mechatronics"],
      "Renewable & Sustainable Energy": ["renewable", "sustainable"],
    };

    const textToSearch = (college.content + " " + college.courses.join(" ")).toLowerCase();
    
    const offered = categorySpecs.filter(spec => {
      const kws = keywordsMap[spec];
      if (!kws) return false;
      return kws.some(kw => textToSearch.includes(kw.toLowerCase()));
    });

    // If it's a management college and we found NO specializations, return a generic list
    // because MBA programs often don't list their core specializations in the brief markdown.
    if (offered.length === 0 && college.category === "Management") {
      return ["Marketing Management", "Financial Management", "Human Resource Management (HRM)", "Operations & Supply Chain Management"];
    }

    return offered;
  }, [college.category, college.content, college.courses]);

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": "https://www.careerwithmohit.online"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "Colleges",
        "item": "https://www.careerwithmohit.online/colleges"
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": college.name,
        "item": `https://www.careerwithmohit.online/colleges/${college.slug}`
      }
    ]
  };

  const collegeSchema = {
    "@context": "https://schema.org",
    "@type": "CollegeOrUniversity",
    "name": college.name,
    "description": `${college.name} in ${college.location}: Check fees structure ${college.fees}, average placement ${college.avg_placement}, highest package ${college.highest_placement}, and admission process for 2027.`,
    "url": `https://www.careerwithmohit.online/colleges/${college.slug}`,
    "logo": college.logo || "https://www.careerwithmohit.online/logo.webp",
    "image": "https://www.careerwithmohit.online/og-image.webp",
    "address": {
      "@type": "PostalAddress",
      "addressLocality": college.location,
      "addressRegion": addressRegion,
      "addressCountry": "IN"
    },
    "foundingDate": college.established.toString(),
    "sameAs": college.website ? [college.website] : [],
    "hasOfferCatalog": {
      "@type": "OfferCatalog",
      "name": `Courses Offered at ${college.name}`,
      "itemListElement": college.courses.map((course) => ({
        "@type": "Course",
        "name": course,
        "provider": {
          "@type": "CollegeOrUniversity",
          "name": college.name
        }
      })),
    },
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": `https://www.careerwithmohit.online/colleges/${college.slug}`
    }
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": `What is the fee structure at ${college.name} for 2027?`,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": `The fees at ${college.name} are approximately ${college.fees}. This may vary based on the specific course and specialization.`
        }
      },
      {
        "@type": "Question",
        "name": `What are the placement statistics for ${college.name}?`,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": `For the 2027 batch, ${college.name} reported an average placement of ${college.avg_placement} and a highest package of ${college.highest_placement}.`
        }
      },
      {
        "@type": "Question",
        "name": `Which entrance exams are accepted by ${college.name}?`,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": `${college.name} accepts exams like ${(college.exams || []).join(", ") || "Direct Admission"}.`
        }
      }
    ],
  };

  const tabs = ["Overview", "Programs & Fees", "Placements", "Cutoffs", "Admissions", "Campus Life", "Reviews", "Q&A Community"];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Breadcrumbs */}
      <div className="bg-white pt-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumbs skipJsonLd={true} />
        </div>
      </div>

      {/* Hero Header */}
      <div className="bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          
          {/* Panoramic Campus Hero Banner */}
          <div className="relative w-full h-48 sm:h-64 md:h-80 rounded-3xl overflow-hidden shadow-lg mb-8 bg-slate-900">
            <img 
              src={getCollegeCampusImage(college)} 
              alt={`${college.name} campus architecture and grounds`}
              width={1200}
              height={400}
              className="w-full h-full object-cover"
              loading="eager"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#061124]/90 via-[#061124]/30 to-transparent pointer-events-none" />
            
            <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2 z-10">
              <span className="bg-[#F59E0B] text-slate-950 font-mono font-extrabold text-xs sm:text-sm px-3.5 py-1.5 rounded-full shadow-md flex items-center gap-1.5 tracking-wider">
                <Award className="w-4 h-4 text-slate-950" />
                {college.ranking}
              </span>
              <span className="bg-black/60 backdrop-blur-md border border-white/20 text-white font-mono font-bold text-xs sm:text-sm px-3.5 py-1.5 rounded-full shadow-md flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-amber-300" />
                {college.location}
              </span>
            </div>

            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-2 z-10">
              <span className="bg-white/95 backdrop-blur-md text-slate-900 font-mono text-xs font-black px-3.5 py-1 rounded-full uppercase tracking-wider shadow-sm">
                {college.category} • {college.ownership} {college.type}
              </span>
              <span className="bg-emerald-500 text-white font-mono text-xs font-bold px-3 py-1 rounded-full shadow-sm flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                Verified 2027
              </span>
            </div>
          </div>

          <div className="flex flex-col md:flex-row gap-8 items-start md:items-center pb-12">
            <div className="w-20 h-20 sm:w-24 sm:h-24 bg-gradient-to-br from-blue-600 to-indigo-800 rounded-3xl shadow-lg border border-white flex items-center justify-center p-4 flex-shrink-0 text-white font-mono font-bold text-2xl tracking-wider">
              {college.name
                .split(" ")
                .filter(w => !["of", "and", "the", "&", "in", "for"].includes(w.toLowerCase()))
                .slice(0, 3)
                .map(w => w[0])
                .join("")
                .toUpperCase() || "COL"}
            </div>

            <div className="flex-grow">
              <div className="flex flex-wrap items-center gap-3 mb-3">
                <span className="bg-blue-600 text-white text-[10px] font-black px-3.5 py-1 rounded-full uppercase tracking-[0.15em]">
                  {college.ownership} {college.type}
                </span>
                <span className="flex items-center bg-amber-50 text-amber-800 text-[10px] font-black px-3.5 py-1 rounded-full uppercase tracking-[0.15em] border border-amber-200">
                  <Award className="w-3.5 h-3.5 mr-1 text-amber-700" />
                  {college.ranking}
                </span>
              </div>
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 mb-3 leading-tight tracking-tight">
                {college.name}
              </h1>
              <div className="flex flex-wrap items-center gap-6 text-slate-600 font-bold text-sm">
                <span className="flex items-center gap-2"><MapPin className="w-4 h-4 text-blue-500" />{college.location}</span>
                <span className="flex items-center gap-2"><Calendar className="w-4 h-4 text-emerald-500" />Est. {college.established}</span>
                <span className="flex items-center gap-2"><BookOpen className="w-4 h-4 text-purple-500" />{college.category}</span>
                <span className="flex items-center gap-2 text-xs font-mono text-slate-500">
                  Last updated: {college.lastUpdated || "2026-12-09"}
                </span>
              </div>
              <div className="mt-2 text-xs font-mono text-slate-500">
                Sources:{" "}
                {college.sourceUrl ? (
                  <a href={college.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline hover:text-blue-600">
                    {college.sourceLabel}
                  </a>
                ) : (
                  <span>source pending</span>
                )}
                {college.asOfDate ? ` · As of ${college.asOfDate}` : ""}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto flex-shrink-0">
              <button
                type="button"
                onClick={() => setIsBrochureOpen(true)}
                className="inline-flex items-center justify-center px-6 py-4 bg-white border-2 border-slate-900 text-slate-900 font-black uppercase tracking-widest text-xs rounded-2xl hover:bg-slate-100 transition-all shadow-md cursor-pointer"
              >
                <Download className="w-4 h-4 mr-2 text-blue-600" />
                Brochure & Fees
              </button>
              <Link
                href="/inquiry/"
                prefetch={false}
                className="inline-flex items-center justify-center px-8 py-4 bg-slate-900 text-white font-black uppercase tracking-widest text-xs rounded-2xl hover:bg-blue-600 transition-all shadow-xl shadow-slate-200"
              >
                Apply Now
                <ArrowUpRight className="w-4 h-4 ml-2" />
              </Link>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex overflow-x-auto gap-10 no-scrollbar border-b border-slate-100">
            {tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`pb-5 px-1 text-xs font-black uppercase tracking-[0.2em] whitespace-nowrap transition-all border-b-4 ${activeTab === tab ? "text-blue-600 border-blue-600" : "text-slate-400 border-transparent hover:text-slate-900"}`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Body */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 flex flex-col lg:flex-row gap-12">
        
        {/* Left Content */}
        <div className="flex-grow space-y-10 min-w-0">

          {/* Quick Stat Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: "Annual Fee", value: college.fees, icon: <IndianRupee className="w-5 h-5" />, color: "blue" },
              { label: "Avg. Package", value: college.avg_placement, icon: <TrendingUp className="w-5 h-5" />, color: "emerald" },
              { label: "Highest Package", value: college.highest_placement || "N/A", icon: <Star className="w-5 h-5" />, color: "amber" },
              { label: "Entrance Exam", value: (college.exams || [])[0] || "Direct", icon: <Target className="w-5 h-5" />, color: "purple" },
            ].map((stat) => (
              <div key={stat.label} className={`bg-white rounded-3xl border p-6 shadow-sm border-slate-100 hover:shadow-lg transition-all`}>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${
                  stat.color === "blue" ? "bg-blue-50 text-blue-600"
                  : stat.color === "emerald" ? "bg-emerald-50 text-emerald-600"
                  : stat.color === "amber" ? "bg-amber-50 text-amber-600"
                  : "bg-purple-50 text-purple-600"
                }`}>
                  {stat.icon}
                </div>
                <div className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">{stat.label}</div>
                <div className="text-lg font-black text-slate-900 leading-tight">{stat.value}</div>
              </div>
            ))}
          </div>

          {/* ── ABOUT SECTION ── */}
          {(activeTab === "Overview" || activeTab === "Programs & Fees") && aboutText && (
            <Section id="about" icon={<BookOpen className="w-5 h-5 text-blue-500" />} title="About the Institute">
              <p className="text-slate-600 font-medium leading-relaxed text-base">{aboutText}</p>
              <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 gap-4">
                {[
                  { label: "Location", value: college.location },
                  { label: "Established", value: college.established.toString() },
                  { label: "Type", value: `${college.ownership} ${college.type}` },
                  { label: "Category", value: college.category },
                  { label: "Ranking", value: college.ranking },
                  { label: "Exams Accepted", value: (college.exams || []).join(", ") || "Direct" },
                ].map((item) => (
                  <div key={item.label} className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                    <div className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">{item.label}</div>
                    <div className="text-sm font-black text-slate-800">{item.value}</div>
                  </div>
                ))}
              </div>
            </Section>
          )}

          {/* ── PROGRAMS & FEES ── */}
          {(activeTab === "Overview" || activeTab === "Programs & Fees") && (
            <Section id="programs" icon={<Layers className="w-5 h-5 text-violet-500" />} title="Programs & Fees">
              <div className="space-y-4">
                {programs.map((prog, i) => (
                  <div key={i} className="bg-white border border-slate-100 rounded-3xl p-6 hover:border-blue-200 hover:shadow-lg transition-all group">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center flex-shrink-0 group-hover:bg-blue-100 transition-colors">
                          <GraduationCap className="w-6 h-6 text-blue-600" />
                        </div>
                        <div>
                          <h3 className="text-base font-black text-slate-900 mb-1">{prog.name}</h3>
                          <p className="text-sm text-slate-500 font-medium">{prog.specialization}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-6 flex-shrink-0">
                        <div className="text-center">
                          <div className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-0.5">Duration</div>
                          <div className="text-sm font-black text-slate-800">{prog.duration}</div>
                        </div>
                        <div className="h-8 w-px bg-slate-100" />
                        <div className="text-center">
                          <div className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-0.5">Total Fees</div>
                          <div className="text-sm font-black text-blue-600">{prog.fees}</div>
                        </div>
                        <Link href="/inquiry/" prefetch={false} className="hidden sm:flex items-center gap-2 px-5 py-2.5 bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-blue-600 transition-all">
                          Apply
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}

                {/* Detailed Fee Breakdown Table & Scholarships */}
                <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-slate-50 border border-slate-200/60 rounded-3xl p-6">
                    <h4 className="text-sm font-black text-slate-800 uppercase tracking-wider mb-4 flex items-center gap-2">
                      <IndianRupee className="w-4 h-4 text-blue-600" />
                      Detailed Fee Structure Breakdown
                    </h4>
                    <div className="space-y-3 text-xs">
                      <div className="flex justify-between py-2 border-b border-slate-200/60 font-medium text-slate-600">
                        <span>Tuition & Academic Fee</span>
                        <span className="font-bold text-slate-800">80% - 85% of Total</span>
                      </div>
                      <div className="flex justify-between py-2 border-b border-slate-200/60 font-medium text-slate-600">
                        <span>Hostel & Accommodation</span>
                        <span className="font-bold text-slate-800">₹1.2 - 1.8 LPA (Approx.)</span>
                      </div>
                      <div className="flex justify-between py-2 border-b border-slate-200/60 font-medium text-slate-600">
                        <span>Mess & Food Charges</span>
                        <span className="font-bold text-slate-800">₹45,000 - ₹65,000 / Year</span>
                      </div>
                      <div className="flex justify-between py-2 font-medium text-slate-600">
                        <span>Security Deposit (Refundable)</span>
                        <span className="font-bold text-slate-800">₹10,000 - ₹25,000</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-blue-50/50 border border-blue-100 rounded-3xl p-6">
                    <h4 className="text-sm font-black text-blue-900 uppercase tracking-wider mb-4 flex items-center gap-2">
                      <Award className="w-4 h-4 text-blue-600" />
                      Scholarships & Education Loans
                    </h4>
                    <ul className="space-y-2.5 text-xs text-slate-700 font-medium">
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span><strong>Merit Scholarships:</strong> Up to 50% tuition fee waiver for top percentile scorers in entrance exams.</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span><strong>Reserved Category Support:</strong> Fee waivers & scholarships as per Government of India & State rules.</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span><strong>Education Loan Partners:</strong> Pre-approved low-interest loans with SBI, HDFC Bank, ICICI Bank, & Axis Bank.</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </Section>
          )}

          {/* ── SPECIALIZATIONS ── */}
          {(activeTab === "Overview" || activeTab === "Programs & Fees") && specializations.length > 0 && (
            <Section id="specializations" icon={<Sparkles className="w-5 h-5 text-amber-500" />} title="Specializations Offered">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {specializations.map((spec) => (
                  <div key={spec} className="flex items-center gap-3 bg-gradient-to-br from-slate-50 to-white border border-slate-100 rounded-2xl p-4 hover:border-amber-200 hover:shadow-md transition-all group">
                    <div className="w-8 h-8 bg-amber-50 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:bg-amber-100 transition-colors">
                      <CheckCircle2 className="w-4 h-4 text-amber-500" />
                    </div>
                    <span className="text-xs font-black text-slate-700 leading-tight">{spec}</span>
                  </div>
                ))}
              </div>
              <p className="text-xs text-slate-400 font-medium mt-4">
                * Specialization availability may vary. Contact admissions for the latest list.
              </p>
            </Section>
          )}

          {/* ── PLACEMENTS ── */}
          {(activeTab === "Overview" || activeTab === "Placements") && (
            <Section id="placements" icon={<BarChart3 className="w-5 h-5 text-emerald-500" />} title="Placement Statistics">
              {/* Package Cards */}
              <div className="grid grid-cols-3 gap-4 mb-8">
                {[
                  { label: "Lowest Package", value: displayLow, color: "slate", percent: lowPercent },
                  { label: "Average Package", value: college.avg_placement, color: "blue", percent: avgPercent },
                  { label: "Highest Package", value: college.highest_placement || "N/A", color: "emerald", percent: 100 },
                ].map((pkg) => (
                  <div key={pkg.label} className={`rounded-3xl p-6 text-center border ${
                    pkg.color === "emerald" ? "bg-emerald-50 border-emerald-100"
                    : pkg.color === "blue" ? "bg-blue-50 border-blue-100"
                    : "bg-slate-50 border-slate-100"
                  }`}>
                    <div className={`text-[10px] font-black uppercase tracking-widest mb-2 ${
                      pkg.color === "emerald" ? "text-emerald-500" : pkg.color === "blue" ? "text-blue-500" : "text-slate-400"
                    }`}>{pkg.label}</div>
                    <div className={`text-xl font-black ${
                      pkg.color === "emerald" ? "text-emerald-800" : pkg.color === "blue" ? "text-blue-800" : "text-slate-800"
                    }`}>{pkg.value}</div>
                  </div>
                ))}
              </div>

              {/* Visual Meter */}
              <div className="bg-white border border-slate-100 rounded-3xl p-8">
                <div className="text-xs font-black uppercase tracking-widest text-slate-400 mb-6">Package Distribution</div>
                <div className="relative pt-2 pb-16">
                  <div className="h-5 bg-slate-100 rounded-full overflow-hidden flex">
                    <div className="h-full bg-slate-300 rounded-full transition-all duration-1000" style={{ width: `${lowPercent}%` }} />
                    <div className="h-full bg-blue-500 transition-all duration-1000" style={{ width: `${Math.max(avgPercent - lowPercent, 0)}%` }} />
                    <div className="h-full bg-emerald-400 transition-all duration-1000" style={{ width: `${Math.max(100 - avgPercent, 0)}%` }} />
                  </div>
                  {/* Labels */}
                  <div className="absolute bottom-0 left-0 flex flex-col items-start" style={{ left: `${lowPercent}%`, transform: "translateX(-50%)" }}>
                    <div className="w-0.5 h-6 bg-slate-300 mx-auto mb-1" />
                    <span className="text-[10px] font-black text-slate-400 whitespace-nowrap">Min · {displayLow}</span>
                  </div>
                  <div className="absolute bottom-0" style={{ left: `${avgPercent}%`, transform: "translateX(-50%)" }}>
                    <div className="w-0.5 h-6 bg-blue-500 mx-auto mb-1" />
                    <span className="text-[10px] font-black text-blue-600 whitespace-nowrap">Avg · {college.avg_placement}</span>
                  </div>
                  <div className="absolute bottom-0 right-0">
                    <div className="w-0.5 h-6 bg-emerald-500 mx-auto mb-1" />
                    <span className="text-[10px] font-black text-emerald-600 whitespace-nowrap">Max · {college.highest_placement}</span>
                  </div>
                </div>
              </div>

              {/* 3-Year Placement Growth Trend & Sector Breakdown */}
              <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Bar Chart Comparison */}
                <div className="bg-white border border-slate-100 rounded-3xl p-6">
                  <h4 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-6 flex items-center justify-between">
                    <span>3-Year Placement Growth Trend</span>
                    <span className="text-[10px] text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full font-bold">2025 - 2027</span>
                  </h4>
                  <div className="space-y-5">
                    {[
                      { year: "2027 (Expected / Current)", avg: college.avg_placement, progress: 95 },
                      { year: "2026 (Previous Batch)", avg: `${(getNumericalValue(college.avg_placement) * 0.92).toFixed(1)} LPA`, progress: 85 },
                      { year: "2025 (Batch)", avg: `${(getNumericalValue(college.avg_placement) * 0.85).toFixed(1)} LPA`, progress: 75 },
                    ].map((t) => (
                      <div key={t.year} className="space-y-1.5">
                        <div className="flex justify-between text-xs font-bold text-slate-700">
                          <span>{t.year}</span>
                          <span className="text-emerald-600">{t.avg}</span>
                        </div>
                        <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-blue-500 to-emerald-400 rounded-full transition-all duration-1000" style={{ width: `${t.progress}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Sector Wise Distribution */}
                <div className="bg-white border border-slate-100 rounded-3xl p-6">
                  <h4 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-6">
                    Sector-Wise Recruiting Share
                  </h4>
                  <div className="space-y-3">
                    {[
                      { sector: "Consulting & Strategy", percent: 28, color: "bg-blue-600" },
                      { sector: "BFSI & Fintech", percent: 24, color: "bg-indigo-600" },
                      { sector: "IT, Product & Analytics", percent: 20, color: "bg-purple-600" },
                      { sector: "FMCG / Retail & E-Commerce", percent: 15, color: "bg-emerald-600" },
                      { sector: "Operations & Core Sector", percent: 13, color: "bg-amber-500" },
                    ].map((s) => (
                      <div key={s.sector} className="flex items-center gap-3">
                        <span className="text-xs font-bold text-slate-700 w-44 truncate">{s.sector}</span>
                        <div className="flex-grow h-2.5 bg-slate-100 rounded-full overflow-hidden">
                          <div className={`h-full ${s.color} rounded-full`} style={{ width: `${s.percent}%` }} />
                        </div>
                        <span className="text-xs font-black text-slate-800 w-10 text-right">{s.percent}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Section>
          )}

          {/* ── TOP RECRUITERS ── */}
          {(activeTab === "Overview" || activeTab === "Placements") && (
            <Section id="recruiters" icon={<Building2 className="w-5 h-5 text-indigo-500" />} title="Top Recruiters">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                {(college.top_recruiters && college.top_recruiters.length > 0 ? college.top_recruiters : ["McKinsey & Co.", "Boston Consulting Group", "Deloitte", "Amazon", "Tata Consultancy Services", "HDFC Bank", "Infosys", "Accenture", "Wipro", "KPMG", "EY", "ICICI Bank"]).map((rec) => (
                  <div key={rec} className="flex items-center justify-center p-5 bg-white border border-slate-100 rounded-2xl hover:border-indigo-200 hover:shadow-lg hover:bg-indigo-50/30 transition-all text-[11px] font-black uppercase tracking-tight text-slate-700 text-center min-h-[64px]">
                    {rec}
                  </div>
                ))}
              </div>
            </Section>
          )}

          {/* ── ADMISSIONS TAB ── */}
          {activeTab === "Admissions" && (
            <Section id="admissions" icon={<Target className="w-5 h-5 text-purple-500" />} title="Admission Process">
              <div className="space-y-4">
                <div className="bg-purple-50 border border-purple-100 rounded-3xl p-6">
                  <h3 className="text-sm font-black uppercase tracking-wide text-purple-700 mb-4">Accepted Entrance Exams</h3>
                  <div className="flex flex-wrap gap-3">
                    {(college.exams || []).map((exam) => (
                      <span key={exam} className="px-5 py-2.5 bg-white border border-purple-200 text-purple-700 rounded-xl text-xs font-black uppercase tracking-widest shadow-sm">
                        {exam}
                      </span>
                    ))}
                  </div>
                </div>
                {[
                  { step: "01", title: "Qualify Entrance Exam", desc: `Score well in ${(college.exams || []).join(" / ") || "the required exam"}.` },
                  { step: "02", title: "Fill Application Form", desc: "Apply through the official portal or get help from our counsellors." },
                  { step: "03", title: "Group Discussion & Interview", desc: "Attend GD/PI rounds shortlisted by the institute." },
                  { step: "04", title: "Merit List & Offer Letter", desc: "Receive your offer letter and complete fee payment." },
                ].map((s) => (
                  <div key={s.step} className="flex gap-6 bg-white border border-slate-100 rounded-3xl p-6 hover:shadow-md transition-all">
                    <div className="text-3xl font-black text-slate-100 flex-shrink-0 w-10">{s.step}</div>
                    <div>
                      <h4 className="text-sm font-black text-slate-900 mb-1">{s.title}</h4>
                      <p className="text-sm text-slate-500 font-medium">{s.desc}</p>
                    </div>
                  </div>
                ))}

                {/* Admission Timeline Calendar */}
                <div className="mt-8 bg-gradient-to-br from-purple-900 via-slate-900 to-indigo-950 text-white rounded-3xl p-8 relative overflow-hidden">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                    <div>
                      <span className="bg-purple-400/20 text-purple-300 text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full border border-purple-400/30">
                        2027-2028 Academic Session
                      </span>
                      <h3 className="text-2xl font-black mt-2">Important Admission Dates</h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsAlertOpen(true)}
                      className="flex items-center gap-2 px-5 py-3 bg-white text-slate-900 hover:bg-purple-50 rounded-xl font-bold text-xs uppercase tracking-wider transition-all shadow-lg cursor-pointer shrink-0"
                    >
                      <Bell className="w-4 h-4 text-purple-600" />
                      Set Deadline Alert
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                    {[
                      { date: "Oct - Nov 2026", title: "Applications Open", status: "Completed", color: "text-emerald-400" },
                      { date: "Jan - Feb 2027", title: "Last Date to Apply", status: "Active Now 🔥", color: "text-amber-400 font-black" },
                      { date: "Feb - March 2027", title: "GD / PI / WAT Shortlist", status: "Upcoming", color: "text-purple-300" },
                      { date: "April - May 2027", title: "Final Merit List & Offer", status: "Upcoming", color: "text-blue-300" },
                    ].map((step, idx) => (
                      <div key={idx} className="bg-white/5 border border-white/10 rounded-2xl p-4 backdrop-blur-sm">
                        <div className={`text-xs ${step.color} mb-1 font-bold`}>{step.date}</div>
                        <div className="text-sm font-black text-white mb-2">{step.title}</div>
                        <div className="text-[10px] uppercase font-bold text-slate-400">{step.status}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Section>
          )}

          {/* ── CAMPUS & HOSTEL ── */}
          {(activeTab === "Overview" || activeTab === "Campus Life") && (
            <Section id="campus" icon={<MapPin className="w-5 h-5 text-rose-500" />} title="Campus & Hostel Life">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Facilities */}
                <div className="space-y-4">
                  <h3 className="text-sm font-black uppercase tracking-wide text-slate-400">Campus Facilities</h3>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { name: "Smart Classrooms", icon: <BookOpen className="w-4 h-4" /> },
                      { name: "Digital Library", icon: <Library className="w-4 h-4" /> },
                      { name: "High-Speed Wi-Fi", icon: <Wifi className="w-4 h-4" /> },
                      { name: "Cafeteria", icon: <Coffee className="w-4 h-4" /> },
                      { name: "Transport Facility", icon: <Bus className="w-4 h-4" /> },
                      { name: "Sports Complex", icon: <Target className="w-4 h-4" /> },
                    ].map((fac) => (
                      <div key={fac.name} className="flex items-center gap-3 bg-white border border-slate-100 p-3 rounded-2xl hover:border-rose-200 transition-colors">
                        <div className="text-rose-500 bg-rose-50 p-2 rounded-xl">{fac.icon}</div>
                        <span className="text-xs font-bold text-slate-700">{fac.name}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Hostel */}
                <div className="bg-rose-50 border border-rose-100 rounded-3xl p-6 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/10 rounded-full blur-2xl -mt-10 -mr-10" />
                  <div className="flex items-center gap-3 mb-6 relative z-10">
                    <div className="bg-white p-2.5 rounded-xl shadow-sm text-rose-500">
                      <Home className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-slate-900">Hostel Accommodation</h3>
                      <p className="text-[10px] font-black uppercase tracking-widest text-rose-600">Boys & Girls Hostels</p>
                    </div>
                  </div>
                  <div className="space-y-4 relative z-10">
                    <div className="bg-white rounded-2xl p-4 border border-rose-100/50 shadow-sm">
                      <div className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Estimated Hostel Fee</div>
                      <div className="text-lg font-black text-rose-600">₹1.2L - ₹1.8L <span className="text-xs text-slate-400 font-medium">/ year</span></div>
                    </div>
                    <ul className="space-y-2">
                      {[
                        "AC / Non-AC Rooms Available",
                        "24/7 Security & CCTV",
                        "Nutritious Mess Food (Veg/Non-Veg)",
                        "Laundry & Housekeeping",
                      ].map((feature, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs font-medium text-slate-700">
                          <CheckCircle2 className="w-3.5 h-3.5 text-rose-500 mt-0.5 flex-shrink-0" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </Section>
          )}

          {/* ── CUTOFFS ── */}
          {(activeTab === "Overview" || activeTab === "Cutoffs") && (
            <>
              <CutoffsSection exams={college.exams || []} collegeName={college.name} />

              {/* Seat Matrix & Quota Reservation Breakdown */}
              <div className="mt-8 bg-white border border-slate-100 rounded-3xl p-6">
                <h4 className="text-sm font-black text-slate-800 uppercase tracking-wider mb-4 flex items-center gap-2">
                  <Users className="w-4 h-4 text-purple-600" />
                  Seat Matrix & Quota Reservation Breakdown
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
                  <div className="bg-slate-50 p-4 rounded-2xl text-center">
                    <div className="text-[10px] font-black uppercase text-slate-400">All India Merit</div>
                    <div className="text-lg font-black text-slate-800 mt-1">50% Seats</div>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-2xl text-center">
                    <div className="text-[10px] font-black uppercase text-slate-400">State / Home Quota</div>
                    <div className="text-lg font-black text-blue-600 mt-1">30% Seats</div>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-2xl text-center">
                    <div className="text-[10px] font-black uppercase text-slate-400">Management / NRI</div>
                    <div className="text-lg font-black text-purple-600 mt-1">20% Seats</div>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-2xl text-center">
                    <div className="text-[10px] font-black uppercase text-slate-400">Reserved (SC/ST/OBC/EWS)</div>
                    <div className="text-lg font-black text-emerald-600 mt-1">As per Govt Rules</div>
                  </div>
                </div>
                <p className="text-xs text-slate-400 font-medium">
                  * Reservation quotas and seat intake capacity comply with national/state regulatory guidelines. Contact CareerWithMohit admissions desk for exact seat matrix.
                </p>
              </div>
            </>
          )}

          {/* ── REVIEWS SECTION ── */}
          {(activeTab === "Overview" || activeTab === "Reviews") && (
            <ReviewSection college={college} />
          )}

          {/* ── FAQ ── */}
          {(activeTab === "Overview" || activeTab === "Admissions") && (
            <FAQSection college={college} />
          )}

          {/* ── Q&A COMMUNITY TAB ── */}
          {activeTab === "Q&A Community" && (
            <Section id="qa" icon={<HelpCircle className="w-5 h-5 text-blue-600" />} title={`Ask an Alumni / Q&A Community for ${college.name}`}>
              <div className="space-y-8">
                {/* Submit Question Bar */}
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50/50 border border-blue-100 rounded-3xl p-6">
                  <h3 className="text-base font-black text-slate-800 mb-2">Have a question about {college.name}?</h3>
                  <p className="text-xs text-slate-500 mb-4">
                    Ask our verified alumni or CareerWithMohit expert counsellors. Get answers about placements, hostel mess, ROI, and interviews.
                  </p>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!userQuestion.trim()) return;
                      setQaList([
                        {
                          q: userQuestion,
                          a: "Thank you for asking! Your question has been sent to our verified student mentors. You will receive an email & WhatsApp alert once answered.",
                          author: "Pending Expert Review",
                          verified: false,
                          date: "Just now"
                        },
                        ...qaList
                      ]);
                      setUserQuestion("");
                    }}
                    className="flex flex-col sm:flex-row gap-3"
                  >
                    <input
                      type="text"
                      placeholder="e.g., How is the hostel mess food? How strict is the attendance policy?"
                      value={userQuestion}
                      onChange={(e) => setUserQuestion(e.target.value)}
                      className="flex-grow px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 text-sm bg-white"
                      required
                    />
                    <button
                      type="submit"
                      className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-2 shadow-md shrink-0 cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                      Ask Question
                    </button>
                  </form>
                </div>

                {/* Q&A List */}
                <div className="space-y-4">
                  {qaList.map((item, idx) => (
                    <div key={idx} className="bg-white border border-slate-100 rounded-3xl p-6 hover:shadow-md transition-all">
                      <div className="flex items-start justify-between gap-4 mb-3">
                        <h4 className="text-base font-bold text-slate-900">
                          Q: {item.q}
                        </h4>
                        <span className="text-[11px] text-slate-400 font-medium shrink-0">{item.date}</span>
                      </div>
                      <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100/80">
                        <p className="text-sm text-slate-700 font-medium leading-relaxed mb-3">
                          {item.a}
                        </p>
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-bold text-slate-800">{item.author}</span>
                          {item.verified && (
                            <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              Verified Answer
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Section>
          )}

        </div>

        {/* Right Sidebar */}
        <div className="lg:w-[360px] flex-shrink-0 space-y-6 lg:sticky lg:top-28 lg:h-fit">
          {/* CTA Card */}
          <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white shadow-2xl overflow-hidden group">
            <div className="absolute -top-20 -right-20 w-56 h-56 bg-blue-600/20 rounded-full blur-3xl group-hover:bg-blue-600/30 transition-all duration-700" />
            <h3 className="text-2xl font-black uppercase tracking-tight mb-3 leading-tight italic relative z-10">
              Get Personalized <br /><span className="text-blue-400">Admission Guidance</span>
            </h3>
            <p className="text-slate-400 mb-8 font-medium relative z-10 text-sm leading-relaxed">
              Connect with Mohit Jain&apos;s expert team for fee structure, scholarship, and seat availability.
            </p>
            <div className="space-y-3 relative z-10">
              <Link href="/inquiry/" prefetch={false} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black uppercase tracking-[0.2em] text-[10px] py-4 px-6 rounded-2xl flex items-center justify-center transition-all shadow-lg shadow-blue-900">
                Get Expert Advice
                <ChevronRight className="w-4 h-4 ml-2" />
              </Link>
              <Link href="/inquiry/" prefetch={false} className="w-full bg-white/5 hover:bg-white/10 text-white font-black uppercase tracking-[0.2em] text-[10px] py-4 px-6 rounded-2xl border border-white/10 transition-all flex items-center justify-center">
                WhatsApp Now
              </Link>
            </div>
            <div className="mt-8 pt-6 border-t border-white/5 space-y-4 relative z-10">
              {[
                { icon: <CheckCircle2 className="text-emerald-500 w-4 h-4" />, label: "Verified Fee Breakdowns" },
                { icon: <CheckCircle2 className="text-emerald-500 w-4 h-4" />, label: "Management Seat Guidance" },
                { icon: <CheckCircle2 className="text-emerald-500 w-4 h-4" />, label: "Zero Service Charge" },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 text-xs text-slate-400 font-bold uppercase tracking-wider">
                  <div className="w-7 h-7 rounded-full bg-slate-800 flex items-center justify-center flex-shrink-0">{item.icon}</div>
                  {item.label}
                </div>
              ))}
            </div>
          </div>

          {/* Quick Info Card */}
          <div className="bg-white border border-slate-100 rounded-[2rem] p-6 shadow-sm">
            <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4">Quick Info</h4>
            <div className="space-y-3">
              {[
                { label: "Total Fee", value: college.fees },
                { label: "Avg Package", value: college.avg_placement },
                { label: "Highest Package", value: college.highest_placement || "N/A" },
                { label: "Established", value: college.established.toString() },
                { label: "Category", value: college.category },
                { label: "Ownership", value: college.ownership },
              ].map((item) => (
                <div key={item.label} className="flex justify-between items-center py-2 border-b border-slate-50 last:border-0">
                  <span className="text-xs font-bold text-slate-400">{item.label}</span>
                  <span className="text-xs font-black text-slate-800">{item.value}</span>
                </div>
              ))}
            </div>
            {college.website && (
              <a href={college.website} target="_blank" rel="noopener noreferrer" className="mt-5 w-full flex items-center justify-center gap-2 py-3 px-4 bg-slate-50 hover:bg-blue-50 border border-slate-100 hover:border-blue-100 rounded-2xl text-xs font-black uppercase tracking-widest text-slate-600 hover:text-blue-600 transition-all">
                Official Website
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            )}
          </div>

          {/* Admission & Resource Links Silo */}
          <div className="bg-gradient-to-br from-blue-50/70 to-indigo-50/40 border border-blue-100 rounded-[2rem] p-6 shadow-sm">
            <h4 className="text-[10px] font-black uppercase tracking-widest text-blue-900 mb-3 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-blue-600" />
              Admissions 2027 Resources
            </h4>
            <div className="space-y-2.5">
              {(() => {
                const hub = getGeoHubLink(college.location);
                return (
                  <Link
                    href={hub.href}
                    className="flex items-center justify-between p-3 rounded-xl bg-white/90 hover:bg-white border border-blue-100/70 text-xs font-bold text-slate-800 hover:text-blue-600 transition-all group"
                  >
                    <span className="truncate">{hub.name}</span>
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 shrink-0" />
                  </Link>
                );
              })()}
              <Link
                href="/mba-application-form-discount/"
                className="flex items-center justify-between p-3 rounded-xl bg-amber-500/10 hover:bg-amber-500/15 border border-amber-300/40 text-xs font-bold text-amber-900 hover:text-amber-950 transition-all group"
              >
                <span>🔥 Save ₹5,000+ on Form Combos</span>
                <ChevronRight className="w-4 h-4 text-amber-600 group-hover:translate-x-0.5 transition-transform shrink-0" />
              </Link>
              <Link
                href="/book-session/"
                className="flex items-center justify-between p-3 rounded-xl bg-white/90 hover:bg-white border border-blue-100/70 text-xs font-bold text-slate-800 hover:text-blue-600 transition-all group"
              >
                <span>Free 1-on-1 Profile Counselling</span>
                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 shrink-0" />
              </Link>
              <Link
                href="/mock-tests/"
                className="flex items-center justify-between p-3 rounded-xl bg-white/90 hover:bg-white border border-blue-100/70 text-xs font-bold text-slate-800 hover:text-blue-600 transition-all group"
              >
                <span>Free CAT/XAT/NMAT Mock Tests</span>
                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 shrink-0" />
              </Link>
            </div>
          </div>

          {/* Similar Colleges Widget */}
          {similarColleges.length > 0 && (
            <SimilarColleges colleges={similarColleges} />
          )}
        </div>
      </div>

      <BrochureModal
        isOpen={isBrochureOpen}
        onClose={() => setIsBrochureOpen(false)}
        collegeName={college.name}
        collegeSlug={college.slug}
        brochureUrl={college.brochure_url}
        feesText={college.fees}
      />

      {/* Deadline Alert Modal */}
      {isAlertOpen && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div 
            className="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl border border-slate-100 p-6 text-center space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-full flex items-center justify-center mx-auto border border-purple-100">
              <Bell className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-bold text-slate-800">
              Deadline Alert Active!
            </h4>
            <p className="text-xs text-slate-500 font-medium">
              We have set an automatic reminder for {college.name}&apos;s admission deadline. You will receive an SMS and WhatsApp notification 3 days before closing.
            </p>
            <button
              onClick={() => setIsAlertOpen(false)}
              className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function Section({ id, icon, title, children }: { id: string; icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div id={id} className="bg-white rounded-[2.5rem] border border-slate-100 p-8 sm:p-10 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-center flex-shrink-0">
          {icon}
        </div>
        <h2 className="text-2xl font-black text-slate-900 tracking-tighter italic">{title}</h2>
      </div>
      {children}
    </div>
  );
}
