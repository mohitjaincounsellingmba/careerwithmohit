import React, { Suspense } from 'react';
import { Metadata } from 'next';
import { SkillAssessmentApp } from '@/components/SkillAssessmentApp';

export const metadata: Metadata = {
  title: { absolute: 'MBA & PGDM Specialization Skill Assessment & Certification 2026-2027 | CareerWithMohit' },
  description: 'Attempt certified skill assessments for MBA & PGDM students across 10 specializations: Human Resource, Finance, Marketing, Digital Marketing, Operations & Logistics, FinTech, Agri Business, Healthcare, Pharma, and Business Analytics. Negative marking (+1.0 / -0.33), 25 minutes, instant verified certificate signed by Mohit Jain.',
  keywords: [
    'mba skill assessment certificate',
    'pgdm certification exam',
    'mba hr certification test',
    'mba finance valuation test',
    'mba marketing brand assessment',
    'digital marketing certification for mba',
    'operations logistics supply chain certificate',
    'fintech certification for mba pgdm',
    'agri business management test certificate',
    'healthcare hospital management certification',
    'pharma management certification exam',
    'business analytics certification for mba',
    'careerwithmohit mba certifications'
  ],
  alternates: {
    canonical: 'https://www.careerwithmohit.online/skill-assessment-certificate/',
  },
  openGraph: {
    title: 'MBA & PGDM Specialization Skill Assessment & Certificate 2026–2027 | CareerWithMohit',
    description: 'Verify your MBA competence across 10 high-growth specializations: HR, Finance, Marketing, Digital Marketing, Operations & Logistics, FinTech, Agri-Business, Healthcare, Pharma, and Business Analytics. Negative marking, 25 minutes, instant verifiable digital certificate.',
    url: 'https://www.careerwithmohit.online/skill-assessment-certificate',
    siteName: 'CareerWithMohit',
    type: 'website',
    locale: 'en_IN',
    images: [
      {
        url: '/og-image.webp',
        width: 1200,
        height: 630,
        alt: 'CareerWithMohit MBA & PGDM Specialization Skill Assessment Engine',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'MBA & PGDM Specialization Skill Assessment & Certificate 2026-2027 | CareerWithMohit',
    description: 'Attempt industry-standard timed MBA specializations skill tests (+1.0/-0.33 negative marking) and download your accredited certificate of excellence.',
    images: ['/og-image.webp'],
  },
};

export default function SkillAssessmentCertificatePage() {
  const assessmentSchema = {
    '@context': 'https://schema.org',
    '@type': 'Quiz',
    name: 'MBA & PGDM Specialization Skill Assessment & Accreditation Engine',
    description: 'Interactive competency assessments across 10 core, emerging tech, and sectoral MBA/PGDM specializations with negative marking and instant accredited digital certificate generation.',
    educationalCredentialAwarded: 'Executive Certificate of Excellence & Specialization Competency',
    provider: {
      '@type': 'Organization',
      name: 'CareerWithMohit',
      url: 'https://www.careerwithmohit.online',
    },
    hasPart: [
      { '@type': 'Question', name: 'Strategic Human Resource Management & HR Analytics' },
      { '@type': 'Question', name: 'Corporate Finance, DCF Valuation & Investment Banking' },
      { '@type': 'Question', name: 'Strategic Marketing & Brand Management' },
      { '@type': 'Question', name: 'Digital Marketing, Growth & MarTech Analytics' },
      { '@type': 'Question', name: 'Operations, Supply Chain & Logistics Excellence' },
      { '@type': 'Question', name: 'FinTech, Digital Banking & Algorithmic Finance' },
      { '@type': 'Question', name: 'Agri-Business Management & Commodity Markets' },
      { '@type': 'Question', name: 'Healthcare & Hospital Administration' },
      { '@type': 'Question', name: 'Pharmaceutical Management & Life Sciences Strategy' },
      { '@type': 'Question', name: 'Business Analytics & Enterprise Decision Sciences' },
    ],
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: 'https://www.careerwithmohit.online',
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Resources',
        item: 'https://www.careerwithmohit.online/resources',
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: 'MBA Skill Assessments & Certifications',
        item: 'https://www.careerwithmohit.online/skill-assessment-certificate',
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(assessmentSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <Suspense fallback={
        <main className="min-h-screen bg-[#050811] text-white px-4 py-20">
          <div className="max-w-4xl mx-auto text-center space-y-4">
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-tight">
              Validate Your MBA Specialization &amp; Get Certified
            </h1>
            <p className="text-slate-300 text-sm sm:text-base max-w-3xl mx-auto">
              Attempt 25-minute industry-standard case assessments across 10 MBA Specializations and earn a digital certificate signed by Mohit Jain.
            </p>
          </div>
        </main>
      }>
        <SkillAssessmentApp />
      </Suspense>
    </>
  );
}
