import type { Metadata } from "next";
import React from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { getPostData, getSortedPostsData } from "@/lib/markdown";
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import remarkGfm from 'remark-gfm';
import { ArrowLeft, Compass } from 'lucide-react';
import { JsonLd } from "@/components/JsonLd";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { InquiryCard } from "@/components/InquiryCard";
import { OnlineDegreeLeadBox } from "@/components/OnlineDegreeLeadBox";
import { AdUnit } from "@/components/AdUnit";
import { BlogViewCounter } from "@/components/BlogViewCounter";
import { BlogPostABHeader } from "@/components/BlogPostABHeader";
import { SocialShareButtons } from "@/components/SocialShareButtons";
import { AiOverviewBox } from "@/components/AiOverviewBox";
import { SxoTableOfContents } from "@/components/SxoTableOfContents";
import { SxoFloatingBar } from "@/components/SxoFloatingBar";
import { AuthorBox } from "@/components/AuthorBox";


function cleanMarkdown(text: string | undefined): string {
  if (!text) return "";
  return text
    // Replace markdown links: [text](url) -> text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    // Remove other formatting characters
    .replace(/[*_#`~]/g, '')
    .trim();
}

function extractNodeText(node: React.ReactNode): string {
  if (!node) return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(extractNodeText).join(" ");
  if (React.isValidElement(node) && (node.props as any)?.children) {
    return extractNodeText((node.props as any).children);
  }
  return "";
}

function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

function extractHeadingsFromMarkdown(content: string): { title: string; id: string }[] {
  if (!content) return [];
  const headingRegex = /^##\s+(.+)$/gm;
  const headings: { title: string; id: string }[] = [];
  const seenIds = new Set<string>();
  let match;
  while ((match = headingRegex.exec(content)) !== null) {
    const rawTitle = cleanMarkdown(match[1]);
    if (
      rawTitle &&
      !rawTitle.toLowerCase().includes("[inquirycard") &&
      !rawTitle.toLowerCase().includes("key takeaways")
    ) {
      let id = slugifyHeading(rawTitle);
      if (!id) id = `section-${headings.length + 1}`;
      if (seenIds.has(id)) {
        id = `${id}-${headings.length + 1}`;
      }
      seenIds.add(id);
      headings.push({
        title: rawTitle,
        id,
      });
      if (headings.length >= 20) break;
    }
  }
  return headings;
}

function parseAiOverviewData(postData: any, geoResult: GeoLocationResult) {
  const content = postData.content || "";
  const title = cleanMarkdown(postData.title || "");
  const description = cleanMarkdown(postData.description || "");

  let summaryText = "";
  const bullets: string[] = [];

  // Check if there is an existing blockquote with Key Takeaways
  const takeawayMatch = content.match(/>\s*(?:💡|🤖)?\s*\*\*Key Takeaways[^\n]*\*\*([\s\S]*?)(?=\n\n---|\n\n##|\n\n\[InquiryCard|$)/i);
  if (takeawayMatch) {
    const rawBlock = takeawayMatch[1];
    const bulletLines = rawBlock
      .split("\n")
      .map((line: string) => line.replace(/^>\s*[-*•]?\s*/, "").trim())
      .filter((line: string) => line.length > 5);

    if (bulletLines.length > 0) {
      summaryText = cleanMarkdown(bulletLines[0]);
      for (let i = 1; i < Math.min(bulletLines.length, 5); i++) {
        bullets.push(cleanMarkdown(bulletLines[i]));
      }
    }
  }

  // Fallback summary if no blockquote match
  if (!summaryText) {
    if (postData.faqs && postData.faqs.length > 0) {
      summaryText = cleanMarkdown(postData.faqs[0].answer);
      if (postData.faqs.length > 1) {
        bullets.push(cleanMarkdown(postData.faqs[1].answer));
      }
    } else if (description) {
      summaryText = description;
    } else {
      summaryText = `Comprehensive 2027 admissions guide for ${title}, covering verified fees, cutoffs, placements ROI, and direct admission counselling by Mohit Jain.`;
    }
  }

  // Extract Key Facts
  const facts: { label: string; value: string; icon?: "fees" | "placement" | "cutoff" | "location" | "degree" | "verdict" }[] = [];

  // Fees extraction (supports explicit frontmatter or robust regex)
  const explicitFees = postData.total_fees || postData.fees;
  let feesValue = explicitFees ? cleanMarkdown(explicitFees) : "";

  if (!feesValue) {
    const feesMatch =
      content.match(/(?:total\s*(?:program|academic|2-year|tuition)?\s*fees?|fee\s*structure)[^.\n]*?(?:of|is|:)?\s*(?:[*_]*\s*)?(₹\s*[\d,.]+\s*(?:Lakhs?|Cr|Crores?)(?:\s*(?:to|-)\s*₹?\s*[\d,.]+\s*Lakhs?)?)/i) ||
      content.match(/(?:fees?|tuition)[^.\n]*?(?:of|is|:)?\s*(?:[*_]*\s*)?(₹\s*[\d,.]+\s*(?:Lakhs?|Cr|Crores?)(?:\s*(?:to|-)\s*₹?\s*[\d,.]+\s*Lakhs?)?)/i) ||
      content.match(/(₹\s*[\d,.]+\s*(?:Lakhs?|Cr))/i) ||
      content.match(/(?:fees?|tuition|fee structure)[^.\n]*?(?:of|is|:)?\s*(?:[*_]*\s*)?(₹\s*[\d,.]+\s*(?:Lakhs?|LPA|Cr|Crores?|k)?(?:\s*(?:to|-)\s*₹?\s*[\d,.]+\s*(?:Lakhs?|LPA)?)?)/i);

    if (feesMatch && feesMatch[1]) {
      const candidate = feesMatch[1].trim();
      // Guard against broken matches like "₹60" when it was ₹60,818 or missing unit
      if (!candidate.match(/^₹\s*\d{1,2}$/)) {
        feesValue = candidate;
      }
    }
  }

  if (feesValue) {
    facts.push({
      label: "Total Fees",
      value: feesValue,
      icon: "fees",
    });
  }

  // Placement extraction
  const explicitPlacement = postData.avg_package || postData.placement || postData.average_package;
  let placementValue = explicitPlacement ? cleanMarkdown(explicitPlacement) : "";

  if (!placementValue) {
    const placementMatch =
      content.match(/(?:average\s*(?:domestic)?\s*(?:placement|package|salary)|median\s*package)[^.\n]*?(?:of|is|:)?\s*(₹\s*[\d.]+\s*LPA(?:\s*(?:to|-)\s*₹?\s*[\d.]+\s*LPA)?)/i) ||
      content.match(/(₹\s*[\d.]+\s*LPA)/i);

    if (placementMatch && placementMatch[1]) {
      placementValue = placementMatch[1].trim();
    }
  }

  if (placementValue) {
    facts.push({
      label: "Avg Package",
      value: placementValue,
      icon: "placement",
    });
  }

  // Cutoff extraction
  const explicitCutoff = postData.cutoff || postData.target_cutoff;
  let cutoffValue = explicitCutoff ? cleanMarkdown(explicitCutoff) : "";

  if (!cutoffValue) {
    const cutoffMatch =
      content.match(/(?:CAT|MAT|XAT|CMAT|ATMA|NMAT|SNAP|CET|CUET)[^.\n]*?(?:cutoff|percentile)[^.\n]*?(?:is|of|:)?\s*([0-9]+(?:\.[0-9]+)?\+?\s*(?:to|-)?\s*[0-9]*(?:\.[0-9]+)?\+?\s*(?:percentile|%ile))/i) ||
      content.match(/([0-9]{2,3}(?:\.[0-9]+)?\+?\s*(?:percentile|%ile))/i);

    if (cutoffMatch && cutoffMatch[1]) {
      cutoffValue = cutoffMatch[1].trim();
    }
  }

  if (cutoffValue) {
    facts.push({
      label: "Cutoff Target",
      value: cutoffValue,
      icon: "cutoff",
    });
  } else {
    const explicitExams = postData.exams_accepted || postData.exams;
    let examsValue = explicitExams ? cleanMarkdown(explicitExams) : "";
    if (!examsValue) {
      if (/FMS|IIM|XLRI|SPJIMR/i.test(title) || /FMS|Faculty of Management Studies/i.test(content)) {
        examsValue = "CAT (99+ %ile)";
      } else {
        examsValue = "CAT / MAT / CMAT / Direct";
      }
    }
    facts.push({
      label: "Exams Accepted",
      value: examsValue,
      icon: "cutoff",
    });
  }

  // Location
  const loc = postData.location || (geoResult.hasGeo ? geoResult.placename.split(",")[0] : "Delhi NCR / Pan-India");
  facts.push({
    label: "Location",
    value: loc,
    icon: "location",
  });

  return { summaryText, bullets, facts };
}

interface GeoLocationResult {
  hasGeo: boolean;
  regionCode: string;
  placename: string;
  position: string;
  keywords: string[];
}

function detectGeoFocus(title: string, content: string, keywords: string[], postLocation?: string): GeoLocationResult {
  const loc = (postLocation || "").toLowerCase();
  const tit = (title || "").toLowerCase();

  // Priority 1: Check explicit postLocation or title keywords first
  if (
    loc.includes("new delhi") ||
    loc === "delhi" ||
    loc.startsWith("delhi") ||
    tit.includes("fms delhi") ||
    tit.includes("fms") ||
    tit.includes("delhi university") ||
    tit.includes("iift delhi") ||
    tit.includes("iit delhi") ||
    tit.includes("dms iit delhi") ||
    tit.includes("dtu delhi") ||
    tit.includes("dtu") ||
    tit.includes("fore school") ||
    tit.includes("delhi school of economics") ||
    tit.includes("in delhi")
  ) {
    return {
      hasGeo: true,
      regionCode: "IN-DL",
      placename: "New Delhi, Delhi, India",
      position: "28.6139;77.2090",
      keywords: ["Delhi Colleges", "Best Colleges in Delhi", "Delhi Admissions 2027", "New Delhi Direct Admission", "Delhi Career Counselling"]
    };
  }

  if (loc.includes("noida") || tit.includes("greater noida") || tit.includes("noida") || tit.includes("bimtech") || tit.includes("galgotias") || tit.includes("sharda") || tit.includes("bennett")) {
    return {
      hasGeo: true,
      regionCode: "IN-UP",
      placename: "Noida, Greater Noida, Delhi NCR, India",
      position: "28.5355;77.3910",
      keywords: ["Noida Colleges", "Greater Noida Colleges", "Delhi NCR Admissions 2027", "Direct Admission Noida", "Top Colleges in Noida"]
    };
  }

  if (loc.includes("gurgaon") || loc.includes("gurugram") || tit.includes("gurgaon") || tit.includes("gurugram") || tit.includes("mdi gurgaon") || tit.includes("great lakes gurgaon") || tit.includes("bml munjal")) {
    return {
      hasGeo: true,
      regionCode: "IN-HR",
      placename: "Gurgaon, Gurugram, Delhi NCR, India",
      position: "28.4595;77.0266",
      keywords: ["Gurgaon Colleges", "Top B-Schools Gurgaon", "Delhi NCR Admissions 2027", "Gurugram Direct Admission"]
    };
  }

  if (loc.includes("ghaziabad") || loc.includes("faridabad") || tit.includes("ghaziabad") || tit.includes("faridabad") || tit.includes("imt ghaziabad")) {
    return {
      hasGeo: true,
      regionCode: "IN-UP",
      placename: "Ghaziabad, Faridabad, Delhi NCR, India",
      position: "28.6692;77.4538",
      keywords: ["Ghaziabad Colleges", "Faridabad Colleges", "Delhi NCR Admissions 2027"]
    };
  }

  if (loc.includes("mumbai") || tit.includes("mumbai") || tit.includes("jbims") || tit.includes("spjimr") || tit.includes("nmims") || tit.includes("welingkar") || tit.includes("kj somaiya") || tit.includes("simsree")) {
    return {
      hasGeo: true,
      regionCode: "IN-MH",
      placename: "Mumbai, Maharashtra, India",
      position: "19.0760;72.8777",
      keywords: ["Mumbai Colleges", "Top MBA Colleges Mumbai", "Mumbai Admissions 2027", "Direct Admission Mumbai", "JBIMS & NMIMS Admission"]
    };
  }

  if (loc.includes("pune") || tit.includes("pune") || tit.includes("sibm") || tit.includes("scmhrd") || tit.includes("pumba") || tit.includes("pibm") || tit.includes("iiebm")) {
    return {
      hasGeo: true,
      regionCode: "IN-MH",
      placename: "Pune, Maharashtra, India",
      position: "18.5204;73.8567",
      keywords: ["Pune Colleges", "Top MBA Colleges Pune", "Pune Admissions 2027", "Direct Admission Pune", "SIBM & SCMHRD Cutoff"]
    };
  }

  if (loc.includes("bangalore") || loc.includes("bengaluru") || tit.includes("bangalore") || tit.includes("bengaluru") || tit.includes("iim bangalore") || tit.includes("christ university") || tit.includes("jain university") || tit.includes("jagsom")) {
    return {
      hasGeo: true,
      regionCode: "IN-KA",
      placename: "Bangalore, Karnataka, India",
      position: "12.9716;77.5946",
      keywords: ["Bangalore Colleges", "Top MBA Colleges Bangalore", "Bangalore Admissions 2027", "Direct Admission Bangalore", "Christ University Admission"]
    };
  }

  if (loc.includes("hyderabad") || tit.includes("hyderabad") || tit.includes("isb") || tit.includes("woxsen") || tit.includes("ipe hyderabad")) {
    return {
      hasGeo: true,
      regionCode: "IN-TG",
      placename: "Hyderabad, Telangana, India",
      position: "17.3850;78.4867",
      keywords: ["Hyderabad Colleges", "Top MBA Colleges Hyderabad", "Hyderabad Admissions 2027", "Woxsen University Admission"]
    };
  }

  if (loc.includes("chennai") || tit.includes("chennai") || tit.includes("great lakes chennai") || tit.includes("loyola chennai")) {
    return {
      hasGeo: true,
      regionCode: "IN-TN",
      placename: "Chennai, Tamil Nadu, India",
      position: "13.0827;80.2707",
      keywords: ["Chennai Colleges", "Tamil Nadu Admissions 2027", "Great Lakes Chennai Admission", "Top B-Schools South India"]
    };
  }

  if (loc.includes("kolkata") || tit.includes("kolkata") || tit.includes("iim calcutta") || tit.includes("imi kolkata")) {
    return {
      hasGeo: true,
      regionCode: "IN-WB",
      placename: "Kolkata, West Bengal, India",
      position: "22.5726;88.3639",
      keywords: ["Kolkata Colleges", "Top MBA Colleges Kolkata", "Kolkata Admissions 2027", "West Bengal Management Colleges"]
    };
  }

  if (loc.includes("jaipur") || tit.includes("jaipur") || tit.includes("jaipuria jaipur")) {
    return {
      hasGeo: true,
      regionCode: "IN-RJ",
      placename: "Jaipur, Rajasthan, India",
      position: "26.9124;75.7873",
      keywords: ["Jaipur Colleges", "Top MBA Colleges Jaipur", "Rajasthan Admissions 2027", "Direct Admission Jaipur"]
    };
  }

  if (loc.includes("ahmedabad") || tit.includes("ahmedabad") || tit.includes("iim ahmedabad") || tit.includes("nirma") || tit.includes("irma")) {
    return {
      hasGeo: true,
      regionCode: "IN-GJ",
      placename: "Ahmedabad, Gujarat, India",
      position: "23.0225;72.5714",
      keywords: ["Ahmedabad Colleges", "Gujarat Admissions 2027", "IIM Ahmedabad & Nirma Admission"]
    };
  }

  // Priority 2: Full text search across title, content, and keywords
  const text = `${title} ${content} ${(keywords || []).join(" ")}`.toLowerCase();
  
  // 1. Delhi / IPU / FMS (checked first in body)
  if (
    text.includes("delhi") || 
    text.includes("ggsipu") || 
    text.includes("ipu") || 
    text.includes("janakpuri") || 
    text.includes("kalkaji") || 
    text.includes("rohini") || 
    text.includes("vips") ||
    text.includes("fms delhi") ||
    text.includes("dtu") ||
    text.includes("fore school")
  ) {
    return {
      hasGeo: true,
      regionCode: "IN-DL",
      placename: "New Delhi, Delhi, India",
      position: "28.6139;77.2090",
      keywords: ["Delhi Colleges", "Best Colleges in Delhi", "Delhi Admissions 2027", "New Delhi Direct Admission", "Delhi Career Counselling"]
    };
  }

  // 2. Noida / Greater Noida
  if (text.includes("greater noida") || text.includes("noida") || text.includes("galgotias") || text.includes("bimtech") || text.includes("sharda") || text.includes("bennett")) {
    return {
      hasGeo: true,
      regionCode: "IN-UP",
      placename: "Noida, Greater Noida, Delhi NCR, India",
      position: "28.5355;77.3910",
      keywords: ["Noida Colleges", "Greater Noida Colleges", "Delhi NCR Admissions 2027", "Direct Admission Noida", "Top Colleges in Noida"]
    };
  }

  // 3. Gurgaon / Gurugram
  if (text.includes("gurgaon") || text.includes("gurugram") || text.includes("mdi gurgaon") || text.includes("great lakes gurgaon") || text.includes("bml munjal")) {
    return {
      hasGeo: true,
      regionCode: "IN-HR",
      placename: "Gurgaon, Gurugram, Delhi NCR, India",
      position: "28.4595;77.0266",
      keywords: ["Gurgaon Colleges", "Top B-Schools Gurgaon", "Delhi NCR Admissions 2027", "Gurugram Direct Admission"]
    };
  }

  // 4. Ghaziabad / Faridabad
  if (text.includes("ghaziabad") || text.includes("faridabad") || text.includes("imt ghaziabad") || text.includes("kiet") || text.includes("akgec")) {
    return {
      hasGeo: true,
      regionCode: "IN-UP",
      placename: "Ghaziabad, Faridabad, Delhi NCR, India",
      position: "28.6692;77.4538",
      keywords: ["Ghaziabad Colleges", "Faridabad Colleges", "Delhi NCR Admissions 2027"]
    };
  }

  // 5. Mumbai / Navi Mumbai / Thane
  if (text.includes("mumbai") || text.includes("jbims") || text.includes("spjimr") || text.includes("nmims") || text.includes("welingkar") || text.includes("kj somaiya") || text.includes("sies mumbai") || text.includes("simsree")) {
    return {
      hasGeo: true,
      regionCode: "IN-MH",
      placename: "Mumbai, Maharashtra, India",
      position: "19.0760;72.8777",
      keywords: ["Mumbai Colleges", "Top MBA Colleges Mumbai", "Mumbai Admissions 2027", "Direct Admission Mumbai", "JBIMS & NMIMS Admission"]
    };
  }

  // 6. Pune
  if (text.includes("pune") || text.includes("sibm") || text.includes("scmhrd") || text.includes("pumba") || text.includes("pibm") || text.includes("iiebm") || text.includes("mit wpu") || text.includes("dy patil")) {
    return {
      hasGeo: true,
      regionCode: "IN-MH",
      placename: "Pune, Maharashtra, India",
      position: "18.5204;73.8567",
      keywords: ["Pune Colleges", "Top MBA Colleges Pune", "Pune Admissions 2027", "Direct Admission Pune", "SIBM & SCMHRD Cutoff"]
    };
  }

  // 7. Bangalore / Bengaluru
  if (text.includes("bangalore") || text.includes("bengaluru") || text.includes("iim bangalore") || text.includes("christ university") || text.includes("jain university") || text.includes("jagsom") || text.includes("xime") || text.includes("alliance university")) {
    return {
      hasGeo: true,
      regionCode: "IN-KA",
      placename: "Bangalore, Karnataka, India",
      position: "12.9716;77.5946",
      keywords: ["Bangalore Colleges", "Top MBA Colleges Bangalore", "Bangalore Admissions 2027", "Direct Admission Bangalore", "Christ University Admission"]
    };
  }

  // 8. Hyderabad
  if (text.includes("hyderabad") || text.includes("isb") || text.includes("woxsen") || text.includes("ipe hyderabad") || text.includes("imt hyderabad") || text.includes("vishwa vishwani")) {
    return {
      hasGeo: true,
      regionCode: "IN-TG",
      placename: "Hyderabad, Telangana, India",
      position: "17.3850;78.4867",
      keywords: ["Hyderabad Colleges", "Top MBA Colleges Hyderabad", "Hyderabad Admissions 2027", "Woxsen University Admission"]
    };
  }

  // 9. Chennai / Coimbatore / Tamil Nadu
  if (text.includes("chennai") || text.includes("great lakes chennai") || text.includes("loyola chennai") || text.includes("srm") || text.includes("vit chennai") || text.includes("coimbatore") || text.includes("amrita")) {
    return {
      hasGeo: true,
      regionCode: "IN-TN",
      placename: "Chennai, Tamil Nadu, India",
      position: "13.0827;80.2707",
      keywords: ["Chennai Colleges", "Tamil Nadu Admissions 2027", "Great Lakes Chennai Admission", "Top B-Schools South India"]
    };
  }

  // 10. Kolkata / West Bengal
  if (text.includes("kolkata") || text.includes("iim calcutta") || text.includes("imi kolkata") || text.includes("globsyn") || text.includes("biibs") || text.includes("heritage")) {
    return {
      hasGeo: true,
      regionCode: "IN-WB",
      placename: "Kolkata, West Bengal, India",
      position: "22.5726;88.3639",
      keywords: ["Kolkata Colleges", "Top MBA Colleges Kolkata", "Kolkata Admissions 2027", "West Bengal Management Colleges"]
    };
  }

  // 11. Jaipur / Rajasthan
  if (text.includes("jaipur") || text.includes("jaipuria jaipur") || text.includes("tapmi jaipur") || text.includes("manipal jaipur") || text.includes("fms irm")) {
    return {
      hasGeo: true,
      regionCode: "IN-RJ",
      placename: "Jaipur, Rajasthan, India",
      position: "26.9124;75.7873",
      keywords: ["Jaipur Colleges", "Top MBA Colleges Jaipur", "Rajasthan Admissions 2027", "Direct Admission Jaipur"]
    };
  }

  // 12. Ahmedabad / Gujarat
  if (text.includes("ahmedabad") || text.includes("iim ahmedabad") || text.includes("nirma") || text.includes("irma") || text.includes("muba")) {
    return {
      hasGeo: true,
      regionCode: "IN-GJ",
      placename: "Ahmedabad, Gujarat, India",
      position: "23.0225;72.5714",
      keywords: ["Ahmedabad Colleges", "Gujarat Admissions 2027", "IIM Ahmedabad & Nirma Admission"]
    };
  }

  // 13. Chandigarh / Punjab
  if (text.includes("chandigarh") || text.includes("chitkara") || text.includes("lpu") || text.includes("thapar") || text.includes("mohali")) {
    return {
      hasGeo: true,
      regionCode: "IN-PB",
      placename: "Chandigarh, Punjab, India",
      position: "30.7333;76.7794",
      keywords: ["Chandigarh Colleges", "Punjab Admissions 2027", "LPU & Chitkara Admission"]
    };
  }

  // 14. Lucknow / Kanpur / Dehradun
  if (text.includes("lucknow") || text.includes("iim lucknow") || text.includes("jaipuria lucknow") || text.includes("dehradun") || text.includes("upes")) {
    return {
      hasGeo: true,
      regionCode: "IN-UP",
      placename: "Lucknow, Uttar Pradesh, India",
      position: "26.8467;80.9462",
      keywords: ["Lucknow Colleges", "UP Admissions 2027", "UPES Dehradun Admission"]
    };
  }

  // Default Pan-India
  return {
    hasGeo: false,
    regionCode: "IN-DL",
    placename: "Pan India, Delhi NCR, India",
    position: "28.6139;77.2090",
    keywords: ["MBA Admissions 2027", "Direct MBA Admission", "Placement Report 2025", "Career Counselling India", "Mohit Jain"]
  };
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const postData = getPostData(slug);

  if (!postData) return {};

  const cleanedTitle = cleanMarkdown(postData.title);
  // Strip any trailing brand suffix to prevent duplicate "| CareerWithMohit | CareerWithMohit" from layout template
  let postTitle = cleanedTitle.replace(/\s*\|\s*CareerWithMohit\s*$/i, "").trim();
  
  // Fallback description from content if frontmatter description is missing
  let postDescription = postData.description ? cleanMarkdown(postData.description) : "";
  if (!postDescription && postData.content) {
    postDescription = cleanMarkdown(postData.content.substring(0, 160)) + "...";
  }
  postDescription = postDescription || `Expert analysis on ${cleanedTitle}. Detailed insights, placements 2025, and admission strategy for 2027 by Mohit Jain.`;
  
  // Enforce Google SERP optimal snippet length (max 160 chars) without mid-word cutoff
  if (postDescription.length > 160) {
    const truncated = postDescription.substring(0, 157);
    const lastSpace = truncated.lastIndexOf(" ");
    postDescription = (lastSpace > 120 ? truncated.substring(0, lastSpace) : truncated) + "...";
  }

  const postUrl = `https://www.careerwithmohit.online/blog/${slug}/`;
  const cleanedKeywords = (postData.keywords || []).map(kw => cleanMarkdown(kw));

  // Dynamic OG image: ensure absolute URL
  let ogImageUrl = postData.image || "https://www.careerwithmohit.online/og-image.webp";
  if (ogImageUrl.startsWith("/")) {
    ogImageUrl = `https://www.careerwithmohit.online${ogImageUrl}`;
  }

  const geoResult = detectGeoFocus(postData.title || "", postData.content || "", postData.keywords || [], (postData as any).location);

  const postKeywords = geoResult.hasGeo
    ? [...cleanedKeywords, ...geoResult.keywords, "Mohit Jain"]
    : [...cleanedKeywords, "Career Counselling India", "Mohit Jain"];

  const otherMeta: Record<string, string> = {
    "citation_title": cleanedTitle,
    "citation_author": "Mohit Jain",
    "citation_publication_date": postData.date,
    "citation_online_date": postData.date,
    "citation_publisher": "CareerWithMohit",
  };

  if (geoResult.hasGeo && geoResult.placename) {
    otherMeta["geo.region"] = geoResult.regionCode;
    otherMeta["geo.placename"] = geoResult.placename;
    otherMeta["geo.position"] = geoResult.position;
    otherMeta["ICBM"] = geoResult.position.replace(';', ', ');
    otherMeta["coverage"] = geoResult.placename;
  }

  return {
    title: postTitle,
    description: postDescription,
    keywords: postKeywords,
    openGraph: {
      title: postTitle,
      description: postDescription,
      type: "article",
      publishedTime: postData.date,
      modifiedTime: postData.date,
      authors: ["Mohit Jain"],
      url: postUrl,
      siteName: "CareerWithMohit",
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: cleanedTitle,
        }
      ]
    },
    twitter: {
      card: "summary_large_image",
      title: postTitle,
      description: postDescription,
      images: [ogImageUrl],
    },
    alternates: {
      canonical: `https://www.careerwithmohit.online/blog/${slug}/`,
    },
    ...(postData.noindex ? {
      robots: {
        index: false,
        follow: true,
      }
    } : {}),
    other: otherMeta
  };
}

export const dynamicParams = false;

export async function generateStaticParams() {
  const posts = getSortedPostsData();
  return posts.map((post) => ({
    slug: post.slug,
  }));
}

export default async function BlogPost({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const postData = getPostData(slug);

  if (!postData) {
    notFound();
  }

  const cleanedTitle = cleanMarkdown(postData.title);
  const articleImage = postData.image 
    ? (postData.image.startsWith('http') ? postData.image : `https://www.careerwithmohit.online${postData.image}`)
    : `https://www.careerwithmohit.online/og-image.webp`;

  const geoResult = detectGeoFocus(postData.title || "", postData.content || "", postData.keywords || [], (postData as any).location);

  const articleData: any = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "headline": cleanedTitle,
    "description": cleanMarkdown(postData.description || postData.content?.substring(0, 160)),
    "image": articleImage,
    "datePublished": postData.date,
    "dateModified": postData.lastUpdated || postData.date,
    // TODO: Verify every credential claim (IIM Bangalore, FMS Delhi, certifications) against official certificates and documents before promoting in schema.
    "author": {
      "@type": "Person",
      "@id": "https://www.careerwithmohit.online/#person-mohit-jain",
      "name": "Mohit Jain",
      "jobTitle": "Founder & Chief MBA Admissions Strategist",
      "url": "https://www.careerwithmohit.online/about/",
      "sameAs": [
        "https://www.linkedin.com/in/mohitjaincounselling/",
        "https://www.youtube.com/@careerwithmohit",
        "https://www.instagram.com/careerwithmohit"
      ]
    },
    "publisher": {
      "@type": "Organization",
      "name": "CareerWithMohit",
      "logo": {
        "@type": "ImageObject",
        "url": "https://www.careerwithmohit.online/logo.webp"
      }
    },
    "inLanguage": "en-IN",
    "speakable": {
      "@type": "SpeakableSpecification",
      "cssSelector": [
        "h1",
        "header p",
        ".ai-summary-card",
        ".prose p:first-of-type",
        ".prose h2 + p",
        ".prose h3 + p"
      ]
    },
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": `https://www.careerwithmohit.online/blog/${slug}/`
    }
  };

  if (geoResult.hasGeo || geoResult.placename) {
    const coords = (geoResult.position || "28.6139;77.2090").split(";");
    articleData.contentLocation = {
      "@type": "Place",
      "name": geoResult.placename,
      "geo": {
        "@type": "GeoCoordinates",
        "latitude": coords[0],
        "longitude": coords[1]
      }
    };
  }

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": "https://www.careerwithmohit.online/"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "Blog",
        "item": "https://www.careerwithmohit.online/blog/"
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": cleanedTitle,
        "item": `https://www.careerwithmohit.online/blog/${slug}/`
      }
    ]
  };

  const faqData = postData.faqs && postData.faqs.length > 0 ? {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": postData.faqs.map(faq => ({
      "@type": "Question",
      "name": faq.question,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": faq.answer
      }
    }))
  } : null;

  const howToSchema = (postData as any).how_to && (postData as any).how_to.steps?.length > 0 ? {
    "@context": "https://schema.org",
    "@type": "HowTo",
    "name": (postData as any).how_to.name || cleanedTitle,
    "description": (postData as any).how_to.description || cleanMarkdown(postData.description || postData.content?.substring(0, 160)),
    "step": (postData as any).how_to.steps.map((s: any, idx: number) => ({
      "@type": "HowToStep",
      "position": idx + 1,
      "name": s.name || `Step ${idx + 1}`,
      "text": s.text || s
    }))
  } : null;

  const isMockTest = slug.includes('mock-test') || slug.includes('mock') || (postData.title || '').toLowerCase().includes('mock test');
  const quizSchema = isMockTest ? {
    "@context": "https://schema.org",
    "@type": "Quiz",
    "name": cleanedTitle,
    "description": cleanMarkdown(postData.description || postData.content?.substring(0, 160)),
    "educationalAlignment": [
      {
        "@type": "AlignmentObject",
        "alignmentType": "educationalSubject",
        "targetName": postData.category || "Competitive Exam Preparation"
      }
    ],
    "about": {
      "@type": "Thing",
      "name": `${cleanedTitle} Online Test`
    },
    "hasPart": (postData.faqs || []).map(faq => ({
      "@type": "Question",
      "name": faq.question,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": faq.answer
      }
    }))
  } : null;

  const isCollegePost = /review|mba|pgdm|bba|btech|admission|cutoff|fees|placements/i.test(postData.title || "");
  const collegeSchema = isCollegePost ? {
    "@context": "https://schema.org",
    "@type": "EducationalOccupationalProgram",
    "name": cleanedTitle,
    "description": cleanMarkdown(postData.description || postData.content?.substring(0, 160)),
    "provider": {
      "@type": "EducationalOrganization",
      "name": (postData as any).location ? `${cleanedTitle.split("Review")[0].trim()}` : "CareerWithMohit Partner Institution",
      "address": {
        "@type": "PostalAddress",
        "addressLocality": geoResult.placename || "India"
      }
    },
    "educationalCredentialAwarded": postData.category || "Postgraduate Degree / Diploma",
    "occupationalCategory": "Management & Business Administration",
    "timeToComplete": "P2Y"
  } : null;

  const aiOverviewData = parseAiOverviewData(postData, geoResult);
  const tocHeadings = extractHeadingsFromMarkdown(postData.content || "");

  return (
    <article className="w-full bg-slate-50 pb-24 font-body">
      {postData.ab_test?.id && (
        <meta name="cwm-ab-experiment" content={postData.ab_test.id} />
      )}
      <JsonLd data={articleData} />
      <JsonLd data={breadcrumbSchema} />
      {collegeSchema && <JsonLd data={collegeSchema} />}
      {faqData && <JsonLd data={faqData} />}
      {howToSchema && <JsonLd data={howToSchema} />}
      {quizSchema && <JsonLd data={quizSchema} />}

      {/* HEADER SECTION - BALANCED & EDITORIAL */}
      <div className="bg-white border-b-4 border-foreground pt-6 pb-6 px-4 sm:px-8 relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-primary/5 rounded-full -mr-16 -mt-16 pointer-events-none" />

        <div className="mx-auto max-w-4xl relative z-10">
          <div className="mb-3">
            <Breadcrumbs customTitle={cleanedTitle} skipJsonLd={true} />
          </div>

          <Link href="/blog/" className="mb-4 inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-600 hover:text-primary transition-colors group">
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
            <span>Back to Articles</span>
          </Link>

          <header>
            <div className="mb-4 flex flex-wrap items-center gap-2 sm:gap-3 text-xs">
              <span className="bg-foreground text-white px-3 py-1 font-bold uppercase tracking-wider rounded">
                Published: {new Date(postData.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
              </span>
              {postData.lastUpdated && (
                <span className="bg-emerald-700 text-white px-3 py-1 font-bold uppercase tracking-wider rounded">
                  Updated: {new Date(postData.lastUpdated).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </span>
              )}
              <span className="bg-amber-100 text-slate-800 border border-amber-300 px-3 py-1 font-bold uppercase tracking-wider rounded flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block shrink-0" />
                By {postData.author || 'Mohit Jain'}
              </span>
              <Link
                href={`/blog/?category=${encodeURIComponent(postData.category || 'General & Career Guide')}`}
                className="bg-primary hover:bg-secondary text-white px-3 py-1 font-bold uppercase tracking-wider rounded transition-colors inline-block"
              >
                {postData.category || 'General & Career Guide'}
              </Link>
              <span className="bg-accent text-foreground px-3 py-1 font-bold uppercase tracking-wider rounded border border-foreground/20">
                Verified Review
              </span>
              <BlogViewCounter slug={slug} publishDate={postData.date} />
            </div>

            <BlogPostABHeader
              slug={slug}
              defaultTitle={cleanedTitle}
              defaultDescription={postData.description ? cleanMarkdown(postData.description) : undefined}
              abTest={postData.ab_test}
            />
          </header>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-4 sm:px-8 mt-8 pb-16">
        {postData.image && (
          <div className="mb-8 relative w-full h-[220px] sm:h-[300px] md:h-[360px] border-4 border-foreground rounded-xl overflow-hidden shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
            <Image
              src={postData.image}
              alt={cleanedTitle}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 800px"
              priority
            />
          </div>
        )}

        {/* AIO: DIRECT AI OVERVIEW & KEY FACTS MATRIX */}
        <AiOverviewBox
          title={cleanedTitle}
          summaryText={aiOverviewData.summaryText}
          bulletPoints={aiOverviewData.bullets}
          facts={aiOverviewData.facts}
          category={postData.category}
        />

        {/* SXO: INTERACTIVE TABLE OF CONTENTS (ZERO BOUNCE) */}
        {tocHeadings.length > 0 && (
          <SxoTableOfContents headings={tocHeadings} />
        )}

        <div className="prose prose-xl prose-slate max-w-none">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            rehypePlugins={[rehypeRaw]}
            components={{
              h1: ({ node, ...props }) => {
                const text = extractNodeText(props.children);
                const id = slugifyHeading(text);
                return (
                  <h2
                    id={id}
                    className="scroll-mt-28 font-display text-4xl sm:text-5xl font-black uppercase tracking-tight text-foreground mt-24 mb-10 border-b-8 border-foreground pb-6 group"
                    {...props}
                  >
                    <a href={`#${id}`} className="hover:text-primary transition-colors">
                      {props.children}
                    </a>
                  </h2>
                );
              },
              h2: ({ node, ...props }) => {
                const text = extractNodeText(props.children);
                const id = slugifyHeading(text);
                return (
                  <h2
                    id={id}
                    className="scroll-mt-28 font-display text-4xl sm:text-5xl font-black uppercase tracking-tight text-foreground mt-24 mb-10 border-b-8 border-foreground pb-6 group"
                    {...props}
                  >
                    <a href={`#${id}`} className="hover:text-primary transition-colors">
                      {props.children}
                    </a>
                  </h2>
                );
              },
              h3: ({ node, ...props }) => {
                const text = extractNodeText(props.children);
                const id = slugifyHeading(text);
                return (
                  <h3
                    id={id}
                    className="scroll-mt-28 font-display text-2xl sm:text-3xl font-black uppercase tracking-tight text-primary mt-16 mb-8 border-l-8 border-primary pl-6 group"
                    {...props}
                  >
                    <a href={`#${id}`} className="hover:underline">
                      {props.children}
                    </a>
                  </h3>
                );
              },
              p: ({ node, children, ...props }) => {
                const content = String(children);
                if (content.startsWith('[InquiryCard') && content.endsWith(']')) {
                  const titleMatch = content.match(/title="([^"]*)"/);
                  const descMatch = content.match(/description="([^"]*)"/);
                  const ctaMatch = content.match(/cta="([^"]*)"/);
                  const typeMatch = content.match(/type="([^"]*)"/);

                  return (
                    <InquiryCard
                      title={titleMatch?.[1]}
                      description={descMatch?.[1]}
                      cta={ctaMatch?.[1]}
                      type={(typeMatch?.[1] as any) || "admission"}
                    />
                  );
                }
                if (content.startsWith('[MockTestCard') && content.endsWith(']')) {
                  const titleMatch = content.match(/title="([^"]*)"/);
                  const linkMatch = content.match(/link="([^"]*)"/);
                  const qMatch = content.match(/questions="([^"]*)"/);
                  const timeMatch = content.match(/time="([^"]*)"/);

                  const cardTitle = titleMatch?.[1] || "Start Free Mock Test";
                  const cardLink = linkMatch?.[1] || "/mock-tests";
                  const cardQuestions = qMatch?.[1] || "Full Length";
                  const cardTime = timeMatch?.[1] || "Timed";

                  return (
                    <div className="my-12 p-8 border-4 border-foreground bg-gradient-to-br from-orange-500 to-amber-500 text-white rounded-2xl shadow-[10px_10px_0px_0px_rgba(0,0,0,1)] relative overflow-hidden">
                      <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
                        <div>
                          <div className="flex items-center gap-3 mb-2">
                            <span className="bg-white text-foreground px-3 py-0.5 text-xs font-black uppercase rounded border-2 border-foreground">100% Free</span>
                            <span className="bg-accent text-foreground px-3 py-0.5 text-xs font-black uppercase rounded border-2 border-foreground">CBT Simulation</span>
                          </div>
                          <h3 className="font-display text-2xl md:text-3xl font-black uppercase text-white leading-tight mb-2">
                            {cardTitle}
                          </h3>
                          <p className="text-amber-100 font-bold text-sm">
                            ⚡ {cardQuestions} Questions • ⏳ {cardTime} • 🎯 Instant Percentile & Detailed Step-by-Step Solutions
                          </p>
                        </div>
                        <Link
                          href={cardLink}
                          className="w-full md:w-auto inline-flex items-center justify-center bg-white text-foreground border-4 border-foreground px-8 py-4 text-lg font-black uppercase transition-transform hover:-translate-y-1 hover:bg-accent shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-y-0 active:shadow-none whitespace-nowrap"
                        >
                          Launch Free Test Now &rarr;
                        </Link>
                      </div>
                    </div>
                  );
                }
                return <p className="text-xl leading-relaxed text-gray-800 font-medium mb-10" {...props}>{children}</p>;
              },
              ul: ({ node, ...props }) => (
                <ul className="space-y-4 mb-12 list-disc pl-8" {...props} />
              ),
              li: ({ node, ...props }) => (
                <li className="text-xl font-bold text-foreground leading-relaxed pl-2" {...props} />
              ),
              blockquote: ({ node, children, ...props }) => {
                const contentStr = extractNodeText(children);
                const isKeyTakeaway = /key takeaways|ai answer summary|direct ai answer|quick takeaways|💡|🤖/i.test(contentStr);

                if (isKeyTakeaway) {
                  // Key Takeaways are rendered at the top in AiOverviewBox
                  return null;
                }

                return (
                  <blockquote className="blog-quote my-16 bg-blue-50 border-l-[12px] border-primary p-8 md:p-12 relative overflow-hidden not-italic rounded-r-xl" {...props}>
                    <div className="absolute top-0 right-0 p-4 opacity-10">
                      <Compass className="w-32 h-32 text-primary" />
                    </div>
                    <div className="relative z-10 text-xl md:text-2xl font-black text-primary leading-tight">
                      {children}
                    </div>
                  </blockquote>
                );
              },
              table: ({ node, ...props }) => (
                <div className="overflow-x-auto my-16 rounded-xl border border-gray-200 shadow-xl overflow-hidden">
                  <table className="w-full border-collapse bg-white text-left font-body" {...props} />
                </div>
              ),
              thead: ({ node, ...props }) => (
                <thead className="bg-gray-100 text-foreground border-b border-gray-200 uppercase font-black text-sm tracking-widest text-center" {...props} />
              ),
              th: ({ node, ...props }) => (
                <th className="px-8 py-6 border-r border-gray-200 last:border-r-0" {...props} />
              ),
              td: ({ node, ...props }) => (
                <td className="px-8 py-6 border-b border-gray-100 last:border-b-0 text-lg font-bold text-foreground border-r border-gray-100 last:border-r-0" {...props} />
              ),
              tr: ({ node, ...props }) => (
                <tr className="even:bg-gray-50/50 hover:bg-primary/5 transition-colors" {...props} />
              ),
              strong: ({ node, ...props }) => (
                <strong className="font-black text-foreground bg-accent/20 px-1" {...props} />
              ),
              a: ({ node, href, children, ...props }) => {
                let targetHref = href || '#';
                if (targetHref.startsWith('/posts/')) {
                  targetHref = targetHref.replace(/^\/posts\//, '/blog/');
                }
                if (targetHref.endsWith('.md')) {
                  targetHref = targetHref.slice(0, -3);
                }
                const isInternal = targetHref.startsWith('/') || targetHref.startsWith('https://www.careerwithmohit.online');
                if (isInternal && !targetHref.endsWith('/') && !targetHref.includes('?') && !targetHref.includes('#') && !targetHref.includes('.')) {
                  targetHref += '/';
                }
                if (isInternal) {
                  return (
                    <Link href={targetHref} className="text-primary font-bold underline hover:text-secondary transition-colors" {...props}>
                      {children}
                    </Link>
                  );
                }
                return (
                  <a href={targetHref} target="_blank" rel="noopener noreferrer" className="text-primary font-bold underline hover:text-secondary transition-colors" {...props}>
                    {children}
                  </a>
                );
              },
              img: ({ node, src, alt, ...props }) => {
                if (!src) return null;
                const srcString = src as string;

                // Detect if this is a logo/icon (usually from google, unavatar, logo.dev etc)
                const isIcon = srcString.includes('favicon') || 
                              srcString.includes('logo') || 
                              srcString.includes('unavatar') || 
                              srcString.includes('icon') ||
                              srcString.includes('gstatic');

                if (isIcon) {
                   return <img 
                    src={srcString} 
                    alt={alt || "Logo"} 
                    className="inline-block" 
                    loading="lazy"
                    decoding="async"
                    style={{ height: 'auto', maxWidth: '100%', borderRadius: '8px' }} 
                    onError={(e) => {
                      (e.target as HTMLElement).style.display = 'none';
                    }}
                    {...props} 
                  />;
                }

                return (
                  <div className="my-12 relative w-full border-4 border-foreground rounded-xl overflow-hidden shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] bg-slate-100">
                    <img
                      src={srcString}
                      alt={alt || "Blog visual illustration"}
                      className="w-full h-auto max-h-[550px] object-cover"
                      loading="lazy"
                      decoding="async"
                      onError={(e) => {
                        const parent = (e.target as HTMLElement).parentElement;
                        if (parent) parent.style.display = 'none';
                      }}
                      {...props}
                    />
                  </div>
                );
              },
            }}
          >
            {postData.content || ''}
          </ReactMarkdown>
        </div>

        {/* AUTHOR & VERIFIED EDITORIAL E-E-A-T CARD */}
        <AuthorBox
          author={postData.author}
          publishDate={postData.date}
          lastUpdated={postData.lastUpdated}
          sources={postData.sources}
          category={postData.category}
        />

        {/* SOCIAL SHARE & PINTEREST PIN WIDGET */}
        <SocialShareButtons
          url={`https://www.careerwithmohit.online/blog/${slug}/`}
          title={cleanedTitle}
          imageUrl={postData.image ? (postData.image.startsWith('http') ? postData.image : `https://www.careerwithmohit.online${postData.image}`) : "https://www.careerwithmohit.online/og-image.webp"}
          description={postData.description || `Expert MBA & Career Guidance by Mohit Jain for ${cleanedTitle}`}
        />

        {/* HIGH CONVERTING ONLINE DEGREE & ALL BLOGS LEAD GENERATION FORM */}
        <OnlineDegreeLeadBox courseName={cleanedTitle} />

        {/* Display Ad unit under the blog article */}
        <AdUnit slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_BLOG_POST || "9876543210"} />

        {/* RELATED CONTENT IN SAME CATEGORY */}
        <div className="mt-20 border-t-4 border-foreground pt-12">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <h4 className="text-2xl font-black uppercase">
              More in <span className="bg-accent px-2 py-0.5 rounded border-2 border-foreground">{postData.category || 'General & Career Guide'}</span>:
            </h4>
            <Link
              href={`/blog/?category=${encodeURIComponent(postData.category || 'General & Career Guide')}`}
              className="inline-flex items-center gap-1.5 text-sm font-black uppercase tracking-wider text-primary hover:underline"
            >
              <span>View All {postData.category} Posts</span>
              <span>&rarr;</span>
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {(() => {
              const allPosts = getSortedPostsData().filter(p => !p.noindex);
              const sameCat = allPosts.filter(p => (p.category || 'General & Career Guide') === (postData.category || 'General & Career Guide'));
              const postList = sameCat.length >= 4 ? sameCat : allPosts;
              const currentIndex = postList.findIndex(p => p.slug === slug);
              const total = postList.length;

              const displayPosts: typeof postList = [];
              if (total > 1) {
                const offsets = [1, 2, 3, 4];
                for (const offset of offsets) {
                  const candidate = postList[(currentIndex + offset + total) % total];
                  if (candidate && candidate.slug !== slug && !displayPosts.some(p => p.slug === candidate.slug)) {
                    displayPosts.push(candidate);
                  }
                }
              }

              return displayPosts.map(other => (
                <Link key={other.slug} href={`/blog/${other.slug}/`} className="group p-8 border-4 border-foreground bg-white hover:bg-accent transition-all shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] flex flex-col justify-between">
                  <div>
                    <span className="inline-block px-2.5 py-0.5 rounded bg-secondary text-white text-xs font-black uppercase mb-4 border border-foreground">
                      {other.category || 'General & Career Guide'}
                    </span>
                    <h5 className="text-xl font-black uppercase leading-tight group-hover:underline">{other.title}</h5>
                  </div>
                  <span className="mt-6 text-sm font-black uppercase text-primary group-hover:text-foreground">Read Article &rarr;</span>
                </Link>
              ));
            })()}
          </div>
        </div>

        {/* CTA SECTION - BOLD & ACTION-ORIENTED */}
        <div className="mt-32 border-[10px] border-foreground bg-primary p-12 sm:p-20 text-center relative overflow-hidden rounded-[3rem] shadow-[24px_24px_0px_0px_rgba(0,0,0,1)]">
          <div className="absolute top-0 left-0 w-full h-4 bg-accent" />
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-white/10 blur-3xl rounded-full"></div>

          <h3 className="font-display text-4xl sm:text-7xl font-black tracking-tighter text-white mb-8 uppercase leading-none italic">
            Dominate Your <br />
            <span className="text-accent underline decoration-[12px] underline-offset-8">2027 Goals</span>
          </h3>
          <p className="text-blue-50 text-2xl md:text-3xl font-bold mb-14 max-w-3xl mx-auto leading-tight">
            Stop guessing. Get uncompromised, expert admission strategies to secure your seat in India's top B-Schools.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-8">
            <Link
              href="/inquiry/"
              className="w-full sm:w-auto inline-flex h-24 items-center justify-center bg-white border-8 border-foreground px-12 text-2xl font-black text-foreground transition-all hover:bg-accent hover:translate-x-2 hover:-translate-y-2 shadow-[16px_16px_0px_0px_rgba(0,0,0,1)] uppercase active:shadow-none active:translate-x-0 active:translate-y-0"
            >
              Get Free Recommendations
            </Link>
            <a
              href="https://wa.me/919560020771"
              className="w-full sm:w-auto inline-flex h-24 items-center justify-center bg-transparent border-8 border-white px-12 text-2xl font-black text-white transition-all hover:bg-white hover:text-primary uppercase"
            >
              WhatsApp Expert
            </a>
          </div>
          <div className="mt-12 flex items-center justify-center gap-4">
            <div className="flex -space-x-3">
              {[1, 2, 3, 4, 5].map(i => <div key={i} className="w-10 h-10 rounded-full border-4 border-foreground bg-accent shadow-sm"></div>)}
            </div>
            <p className="text-white font-black uppercase tracking-widest text-xs">Join 15,000+ Students Guided in 2025</p>
          </div>
        </div>
      </div>

      {/* SXO: FLOATING READING PROGRESS & WHATSAPP ADMISSION CONVERSION BAR */}
      <SxoFloatingBar title={cleanedTitle} slug={slug} />
    </article>
  );
}
