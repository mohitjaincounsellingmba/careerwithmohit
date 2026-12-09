import React from "react";
import { PredictorApp } from "@/components/predictor/PredictorApp";
import { JsonLd } from "@/components/JsonLd";

export default function CollegePredictorPage() {
  const appSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "MBA/PGDM College Predictor",
    applicationCategory: "EducationalApplication",
    operatingSystem: "Web, Android, iOS",
    url: "https://www.careerwithmohit.online/college-predictor/",
    description:
      "Interactive step-by-step MBA and PGDM college predictor for Indian B-school aspirants supporting CAT, XAT, SNAP, NMAT, MAT, ATMA, CMAT, CUET PG, and MAH-CET.",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "INR",
    },
  };

  return (
    <>
      <JsonLd data={appSchema} />
      <PredictorApp />
    </>
  );
}
