import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, DM_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { JsonLd } from "@/components/JsonLd";
import { ClientWidgets } from "@/components/ClientWidgets";
import { DeferredAnalytics } from "@/components/DeferredAnalytics";
import { AnalyticsTracker } from "@/components/AnalyticsTracker";
import { getOrganizationSchema, getWebsiteSchema } from "@/lib/schema";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#0f172a",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://www.careerwithmohit.online"),
  title: {
    default: "Mohit Jain | Career Counselling & MBA Admissions Expert 2027",
    template: "%s | CareerWithMohit",
  },
  description: "Expert career guidance, MBA/PGDM admissions consulting, and interview prep by Mohit Jain. Proven strategies for CAT, XAT, NMAT & top university admissions.",
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon.png", type: "image/png" }
    ],
    apple: "/favicon.png",
  },
  authors: [{ name: "Mohit Jain" }],
  // TODO: Set NEXT_PUBLIC_GOOGLE_VERIFICATION from Google Search Console (or verify domain via DNS TXT record — recommended).
  ...(process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION || process.env.NEXT_PUBLIC_BING_VERIFICATION
    ? {
        verification: {
          ...(process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION
            ? { google: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION }
            : {}),
          ...(process.env.NEXT_PUBLIC_BING_VERIFICATION
            ? { other: { "msvalidate.01": process.env.NEXT_PUBLIC_BING_VERIFICATION } }
            : {}),
        },
      }
    : {}),
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://www.careerwithmohit.online/",
    siteName: "CareerWithMohit",
    title: "Mohit Jain | Career Counselling & MBA Admissions Expert 2027",
    description: "Expert career guidance and MBA / PGDM admissions consulting for top-tier B-schools & 2027 admissions.",
    images: [
      {
        url: "/og-image.webp",
        width: 1200,
        height: 630,
        alt: "Mohit Jain Career Counselling",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@careerwithmohit",
    creator: "@careerwithmohit",
    title: "Mohit Jain | Career Counselling & MBA Admissions Expert 2027",
    description: "Expert career guidance and MBA / PGDM admissions consulting for top-tier B-schools & 2027 admissions.",
    images: ["/og-image.webp"],
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  other: {
    "google-adsense-account": "ca-pub-4699585931687069",
    "content-language": "en-IN",
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const organizationData = getOrganizationSchema();
  const websiteData = getWebsiteSchema();

  return (
    <html lang="en-IN" className={`${bricolage.variable} ${dmSans.variable} ${jetbrainsMono.variable}`}>
      <head>
        <link rel="dns-prefetch" href="https://www.googletagmanager.com" />
        <link rel="dns-prefetch" href="https://pagead2.googlesyndication.com" />
        <link rel="dns-prefetch" href="https://api.counterapi.dev" />
        <link rel="alternate" type="application/rss+xml" title="CareerWithMohit Blog" href="/feed.xml" />
        <link rel="author" href="https://www.careerwithmohit.online/about/" />
        <link rel="help" href="/llms.txt" />
        <JsonLd data={organizationData} />
        <JsonLd data={websiteData} />
      </head>
      <body
        className="font-body antialiased min-h-screen flex flex-col bg-background text-foreground"
      >
        {/* Google Tag Manager (noscript) */}
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-NFXN63W2"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>
        <AnalyticsTracker />
        <DeferredAnalytics />
        <Header />
        <ClientWidgets />
        <main className="flex-grow pb-24 md:pb-32">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
