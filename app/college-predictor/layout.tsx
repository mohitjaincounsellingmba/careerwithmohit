import type { Metadata, Viewport } from "next";
import React from "react";

export const viewport: Viewport = {
  themeColor: "#4F46E5",
};

export const metadata: Metadata = {
  title: "MBA/PGDM College Predictor | Personalised B-School Match Finder",
  description:
    "Free mobile-first MBA/PGDM College Predictor for India. Enter your 10th, 12th, graduation marks, CAT/XAT/SNAP/NMAT/MAT/CMAT/ATMA/CUET PG/MAH-CET percentiles, work-ex & specialisations to get city-wise Safe, Moderate, and Ambitious B-school matches.",
  manifest: "/predictor-manifest.webmanifest",
  alternates: {
    canonical: "https://www.careerwithmohit.online/college-predictor/",
  },
  openGraph: {
    title: "MBA/PGDM College Predictor — Personalised B-School Shortlist",
    description:
      "Get a city-wise list of Safe, Moderate, and Ambitious MBA & PGDM colleges in India based on your academics, exam percentile, specialisations, and package expectations.",
    url: "https://www.careerwithmohit.online/college-predictor/",
    siteName: "CareerWithMohit",
    type: "website",
    images: [
      {
        url: "/og-image.webp",
        width: 1200,
        height: 630,
        alt: "MBA/PGDM College Predictor",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "MBA/PGDM College Predictor — CareerWithMohit",
    description:
      "Find your best-fit Indian MBA & PGDM colleges grouped city-wise with Safe, Moderate & Ambitious cut-off bands.",
    images: ["/og-image.webp"],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "MBA Predictor",
  },
};

export default function CollegePredictorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      style={{
        fontFamily:
          '"Poppins", "Inter", var(--font-body), -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      }}
    >
      {children}
    </div>
  );
}
