import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: { absolute: "MBA Predictor Admin | CareerWithMohit" },
  description: "Password-protected college dataset manager and CSV importer.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function PredictorAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
