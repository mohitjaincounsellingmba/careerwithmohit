export const FOOTER_SOCIAL_PROFILES = [
  'https://x.com/careerwithmohit',
  'https://www.instagram.com/careerwithmohit.online/',
  'https://t.me/+fpyLTXTgQQZkMDhl',
  'https://www.linkedin.com/company/career-with-mohit',
  'https://www.facebook.com/profile.php?id=61575525271998',
  'https://www.pinterest.com/careerwithmohit/',
];

export function getOrganizationSchema() {
  // TODO: Add LocalBusiness / ProfessionalService schema with PostalAddress only after owner confirms a single physical office address (footer currently lists ambiguous "Connaught Place / South Extension").
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': 'https://www.careerwithmohit.online/#organization',
    name: 'CareerWithMohit',
    alternateName: 'Career with Mohit Admissions Consulting',
    url: 'https://www.careerwithmohit.online/',
    logo: 'https://www.careerwithmohit.online/logo.webp',
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: '+91-9560020771',
      email: 'info@careerwithmohit.online',
      contactType: 'Admissions & Career Advisory',
      availableLanguage: ['English', 'Hindi'],
      areaServed: 'IN',
    },
    sameAs: FOOTER_SOCIAL_PROFILES,
  };
}

export function getWebsiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': 'https://www.careerwithmohit.online/#website',
    name: 'CareerWithMohit',
    url: 'https://www.careerwithmohit.online/',
    publisher: {
      '@id': 'https://www.careerwithmohit.online/#organization',
    },
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: 'https://www.careerwithmohit.online/search/?q={search_term_string}',
      },
      'query-input': 'required name=search_term_string',
    },
    inLanguage: ['en-IN', 'hi-IN'],
  };
}

export function getPersonSchema() {
  // TODO: Confirm Mohit Jain's official photo URL, canonical LinkedIn URL, and verified credential/alumni status before adding alumniOf/hasCredential to Person schema.
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': 'https://www.careerwithmohit.online/#person-mohit-jain',
    name: 'Mohit Jain',
    url: 'https://www.careerwithmohit.online/about/',
    jobTitle: 'Founder & Chief Career Counsellor',
    worksFor: {
      '@type': 'Organization',
      '@id': 'https://www.careerwithmohit.online/#organization',
      name: 'CareerWithMohit',
      url: 'https://www.careerwithmohit.online/',
    },
    sameAs: [
      'https://www.linkedin.com/in/mohit-jain-career-counsellor',
      'https://www.youtube.com/@careerwithmohit',
      'https://www.instagram.com/careerwithmohit.online/',
      'https://x.com/careerwithmohit',
    ],
  };
}
