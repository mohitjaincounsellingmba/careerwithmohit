export interface CollegeSourceInfo {
  sourceLabel: string;
  sourceUrl?: string;
  /** TODO: Supply direct official placement report / fee circular PDF URLs where missing */
  placementReportUrl?: string;
  asOfDate: string;
}

/**
 * Canonical source registry for featured institutions.
 * Missing or unverified URLs intentionally omit sourceUrl so UI renders "source pending"
 * instead of guessing unverified links.
 */
export const COLLEGE_SOURCES: Record<string, CollegeSourceInfo> = {
  'iim-ahmedabad': {
    sourceLabel: 'NIRF India Rankings 2024 & IIMA Official',
    sourceUrl: 'https://www.nirfindia.org',
    // TODO: Add direct IIMA audited IPRS placement report PDF URL
    asOfDate: '2026-12-09',
  },
  'iim-bangalore': {
    sourceLabel: 'NIRF India Rankings 2024 & IIMB Official',
    sourceUrl: 'https://www.nirfindia.org',
    // TODO: Add direct IIMB placement report PDF URL
    asOfDate: '2026-12-09',
  },
  'iim-calcutta': {
    sourceLabel: 'NIRF India Rankings 2024 & IIMC Official',
    sourceUrl: 'https://www.nirfindia.org',
    // TODO: Add direct IIMC placement report PDF URL
    asOfDate: '2026-12-09',
  },
  'iim-kozhikode': {
    sourceLabel: 'NIRF India Rankings 2024 & IIMK Official',
    sourceUrl: 'https://www.nirfindia.org',
    // TODO: Add direct IIMK placement report PDF URL
    asOfDate: '2026-12-09',
  },
  'iim-lucknow': {
    sourceLabel: 'NIRF India Rankings 2024 & IIML Official',
    sourceUrl: 'https://www.nirfindia.org',
    asOfDate: '2026-12-09',
  },
  'iim-mumbai': {
    sourceLabel: 'NIRF India Rankings 2024 & IIM Mumbai Official',
    sourceUrl: 'https://www.nirfindia.org',
    asOfDate: '2026-12-09',
  },
  'xlri-jamshedpur': {
    sourceLabel: 'NIRF India Rankings 2024 & XLRI Official',
    sourceUrl: 'https://www.nirfindia.org',
    asOfDate: '2026-12-09',
  },
  'spjimr-mumbai': {
    sourceLabel: 'NIRF India Rankings 2024 & SPJIMR Official',
    sourceUrl: 'https://www.nirfindia.org',
    asOfDate: '2026-12-09',
  },
  'mdi-gurgaon': {
    sourceLabel: 'NIRF India Rankings 2024 & MDI Official',
    sourceUrl: 'https://www.nirfindia.org',
    asOfDate: '2026-12-09',
  },
  'nmims-mumbai': {
    sourceLabel: 'NIRF India Rankings 2024 & NMIMS Official',
    sourceUrl: 'https://www.nirfindia.org',
    asOfDate: '2026-12-09',
  },
  'sibm-pune': {
    sourceLabel: 'NIRF India Rankings 2024 & SIBM Pune Official',
    sourceUrl: 'https://www.nirfindia.org',
    asOfDate: '2026-12-09',
  },
  'imt-ghaziabad': {
    sourceLabel: 'NIRF India Rankings 2024 & IMT Ghaziabad Official',
    sourceUrl: 'https://www.nirfindia.org',
    asOfDate: '2026-12-09',
  },
  'fore-school-delhi': {
    sourceLabel: 'FORE School Official Website',
    sourceUrl: 'https://www.fsm.ac.in',
    // TODO: Add direct FORE School placement report PDF URL
    asOfDate: '2026-12-09',
  },
  'fms-delhi': {
    sourceLabel: 'FMS Delhi Official Website',
    sourceUrl: 'http://fms.edu',
    // TODO: Add direct FMS Delhi placement report PDF URL
    asOfDate: '2026-12-09',
  },
  'iit-madras': {
    sourceLabel: 'NIRF India Rankings 2024 & IIT Madras Official',
    sourceUrl: 'https://www.nirfindia.org',
    asOfDate: '2026-12-09',
  },
  'iit-delhi': {
    sourceLabel: 'NIRF India Rankings 2024 & IIT Delhi Official',
    sourceUrl: 'https://www.nirfindia.org',
    asOfDate: '2026-12-09',
  },
  'amity-university-online': {
    sourceLabel: 'UGC-DEB Entitled Universities List',
    sourceUrl: 'https://deb.ugc.ac.in/',
    asOfDate: '2026-12-09',
  },
  'jain-university-online': {
    sourceLabel: 'UGC-DEB Entitled Universities List',
    sourceUrl: 'https://deb.ugc.ac.in/',
    asOfDate: '2026-12-09',
  },
  'lovely-professional-university-lpu-online': {
    sourceLabel: 'UGC-DEB Entitled Universities List',
    sourceUrl: 'https://deb.ugc.ac.in/',
    asOfDate: '2026-12-09',
  },
  'chandigarh-university-online': {
    sourceLabel: 'UGC-DEB Entitled Universities List',
    sourceUrl: 'https://deb.ugc.ac.in/',
    asOfDate: '2026-12-09',
  },
};

export function getCollegeSource(slugOrId: string): CollegeSourceInfo {
  const clean = slugOrId.replace(/^\/?colleges\//, '').replace(/^\/?online-degree-certification\//, '').replace(/\/$/, '');
  return (
    COLLEGE_SOURCES[clean] || {
      sourceLabel: 'source pending',
      asOfDate: '2026-12-09',
    }
  );
}
