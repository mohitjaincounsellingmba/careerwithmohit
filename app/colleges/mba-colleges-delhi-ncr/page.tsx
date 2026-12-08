import { Metadata } from 'next';
import { GEO_MBA_HUBS } from '@/data/geoMbaHubs';
import { getCollegesForGeoHub } from '@/lib/geoColleges';
import { GeoMbaHubClient } from '@/components/GeoMbaHubClient';

const hub = GEO_MBA_HUBS['delhi-ncr'];

export const metadata: Metadata = {
  title: hub.metaTitle,
  description: hub.metaDescription,
  alternates: {
    canonical: `https://www.careerwithmohit.online${hub.route}`,
    languages: {
      'en-IN': `https://www.careerwithmohit.online${hub.route}`,
      'x-default': `https://www.careerwithmohit.online${hub.route}`,
    },
  },
  openGraph: {
    title: hub.metaTitle,
    description: hub.metaDescription,
    url: `https://www.careerwithmohit.online${hub.route}`,
    siteName: 'CareerWithMohit',
    type: 'website',
    locale: 'en_IN',
    images: [
      {
        url: '/og-image.webp',
        width: 1200,
        height: 630,
        alt: 'Top MBA & PGDM Colleges in Delhi NCR Admissions 2027',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: hub.metaTitle,
    description: hub.metaDescription,
    images: ['/og-image.webp'],
  },
};

export default function MbaCollegesDelhiNcrPage() {
  const colleges = getCollegesForGeoHub(hub);

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: 'https://www.careerwithmohit.online/',
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Colleges',
        item: 'https://www.careerwithmohit.online/colleges/',
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: `MBA Colleges in ${hub.cityName}`,
        item: `https://www.careerwithmohit.online${hub.route}`,
      },
    ],
  };

  const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: hub.heroTitle,
    description: hub.heroSubtitle,
    url: `https://www.careerwithmohit.online${hub.route}`,
    speakable: {
      '@type': 'SpeakableSpecification',
      cssSelector: ['h1', 'p', '.ai-summary-card'],
    },
    author: {
      '@type': 'Person',
      name: 'Mohit Jain',
      jobTitle: 'Founder & Chief Career Counsellor',
      url: 'https://www.careerwithmohit.online/about/',
    },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: colleges.length,
      itemListElement: colleges.map((college, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: college.name,
        url: `https://www.careerwithmohit.online/colleges/${college.slug}/`,
      })),
    },
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: hub.faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <GeoMbaHubClient hub={hub} colleges={colleges} />
    </>
  );
}
