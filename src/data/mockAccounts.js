/**
 * FRONTEND PROTOTYPE DEMONSTRATION ACCOUNTS ONLY
 * Clearly separated from production authentication/security.
 * Replace with a backend identity provider before production launch.
 */

export const DEMO_PASSWORD = 'ambassador-demo';

export const ROLES = {
  SUPER_ADMIN: 'super_admin', // President & Adviser
  ADMIN: 'admin',             // CORE Officers & Additional Officers
  AMBASSADOR: 'ambassador',   // Committee Heads & Student Ambassadors
};

export const ROLE_LABELS = {
  [ROLES.SUPER_ADMIN]: 'Super Admin',
  [ROLES.ADMIN]: 'Administrator (Officer)',
  [ROLES.AMBASSADOR]: 'Student Ambassador',
};

export const AMBASSADOR_RANKS = {
  PROBATIONARY: 'Probationary Student Ambassador',
  JUNIOR: 'Junior Student Ambassador',
  FULL: 'Student Ambassador',
  SENIOR: 'Senior Ambassador',
};

export const AMBASSADOR_HIERARCHY = [
  {
    rank: AMBASSADOR_RANKS.PROBATIONARY,
    shortLabel: 'Probationary',
    tier: '01',
    criteria: 'Newly accepted into the organization.',
  },
  {
    rank: AMBASSADOR_RANKS.JUNIOR,
    shortLabel: 'Junior',
    tier: '02',
    criteria: 'Completed official ambassador training.',
  },
  {
    rank: AMBASSADOR_RANKS.FULL,
    shortLabel: 'Qualified',
    tier: '03',
    criteria: 'Fully qualified SWU PHINMA representative.',
  },
  {
    rank: AMBASSADOR_RANKS.SENIOR,
    shortLabel: 'Senior',
    tier: '04',
    criteria: 'Recognized for impactful community service.',
  },
];

export const INITIAL_ACCOUNTS = [
  // ---------- CORE OFFICERS ----------
  {
    id: 'usr-pres',
    username: 'president',
    email: 'president@swu.edu.ph',
    fullName: 'Rubert Escober',
    initials: 'RE',
    studentId: '05-2324-00101',
    role: ROLES.SUPER_ADMIN,
    officerGroup: 'core',
    position: 'President',
    ambassadorRank: AMBASSADOR_RANKS.SENIOR,
    committeeId: null,
    college: 'SWU PHINMA Student Ambassadors',
    yearLevel: 'Executive Board',
    phone: '0917 820 1101',
    status: 'Active',
    joinedDate: '2024-06-15',
    quote: 'Leading with purpose and upholding the Cobra spirit.',
  },
  {
    id: 'usr-adv',
    username: 'adviser',
    email: 'adviser@swu.edu.ph',
    fullName: 'Chen Llanto',
    initials: 'CL',
    studentId: 'MKT-SWU-00100',
    role: ROLES.SUPER_ADMIN,
    officerGroup: 'core',
    isAdviser: true,
    isDutyExempt: true,
    position: 'Student Ambassador Adviser',
    ambassadorRank: null, // Marketing Department Staff — not a student ambassador, exempt from duty hours
    committeeId: null,
    college: 'Marketing Department — SWU PHINMA',
    yearLevel: 'Marketing Staff',
    phone: '0917 820 1100',
    status: 'Active',
    joinedDate: '2023-06-01',
    quote: 'Overseeing the SWU PHINMA Student Ambassadors under the Marketing Department.',
  },
  {
    id: 'usr-vp',
    username: 'vice-president',
    email: 'vp@swu.edu.ph',
    fullName: 'Noel Condor',
    initials: 'NC',
    studentId: '05-2324-00102',
    role: ROLES.ADMIN,
    officerGroup: 'core',
    position: 'Vice-President',
    ambassadorRank: AMBASSADOR_RANKS.SENIOR,
    committeeId: 'events',
    college: 'SWU PHINMA Student Ambassadors',
    yearLevel: 'Executive Board',
    phone: '0917 820 1102',
    status: 'Active',
    joinedDate: '2024-06-15',
    quote: 'Empowering every ambassador to lead with confidence and camaraderie.',
  },
  {
    id: 'usr-sec',
    username: 'secretary',
    email: 'secretary@swu.edu.ph',
    fullName: 'Kieth Gilbuena',
    initials: 'KG',
    studentId: '05-2425-00103',
    role: ROLES.ADMIN,
    officerGroup: 'core',
    position: 'Secretary',
    ambassadorRank: AMBASSADOR_RANKS.SENIOR,
    committeeId: 'documentation',
    college: 'SWU PHINMA Student Ambassadors',
    yearLevel: 'Executive Board',
    phone: '0917 820 1103',
    status: 'Active',
    joinedDate: '2024-07-02',
    quote: 'Precision, clarity, and coordination behind every campus milestone.',
  },
  {
    id: 'usr-tres',
    username: 'treasurer',
    email: 'treasurer@swu.edu.ph',
    fullName: 'Beatriz So',
    initials: 'BS',
    studentId: '05-2425-00104',
    role: ROLES.ADMIN,
    officerGroup: 'core',
    position: 'Treasurer',
    ambassadorRank: AMBASSADOR_RANKS.SENIOR,
    committeeId: 'logistics',
    college: 'SWU PHINMA Student Ambassadors',
    yearLevel: 'Executive Board',
    phone: '0917 820 1104',
    status: 'Active',
    joinedDate: '2024-07-02',
    quote: 'Stewardship and transparency supporting every ambassador initiative.',
  },
  {
    id: 'usr-aud',
    username: 'auditor',
    email: 'auditor@swu.edu.ph',
    fullName: 'Joyce Montiman',
    initials: 'JM',
    studentId: '05-2324-00105',
    role: ROLES.ADMIN,
    officerGroup: 'core',
    position: 'Auditor',
    ambassadorRank: AMBASSADOR_RANKS.SENIOR,
    committeeId: 'branding-content',
    college: 'SWU PHINMA Student Ambassadors',
    yearLevel: 'Executive Board',
    phone: '0917 820 1105',
    status: 'Active',
    joinedDate: '2024-07-10',
    quote: 'Accountability, poise, and integrity in every organizational record.',
  },

  // ---------- ADDITIONAL OFFICERS ----------
  {
    id: 'usr-asst-sec',
    username: 'asst.secretary',
    email: 'asst.secretary@swu.edu.ph',
    fullName: 'Jessa Mae',
    initials: 'JM',
    studentId: '05-2425-00201',
    role: ROLES.ADMIN,
    officerGroup: 'additional',
    position: 'Assistant Secretary',
    ambassadorRank: AMBASSADOR_RANKS.JUNIOR,
    committeeId: 'documentation',
    college: 'SWU PHINMA Student Ambassadors',
    yearLevel: 'Additional Officer',
    phone: '0917 820 1201',
    status: 'Active',
    joinedDate: '2025-08-10',
    quote: 'Keeping communications and records organized for the entire corps.',
  },
  {
    id: 'usr-asst-aud',
    username: 'asst.auditor',
    email: 'asst.auditor@swu.edu.ph',
    fullName: 'Trinity Bless',
    initials: 'TB',
    studentId: '05-2425-00202',
    role: ROLES.ADMIN,
    officerGroup: 'additional',
    position: 'Assistant Auditor',
    ambassadorRank: AMBASSADOR_RANKS.JUNIOR,
    committeeId: 'branding-content',
    college: 'SWU PHINMA Student Ambassadors',
    yearLevel: 'Additional Officer',
    phone: '0917 820 1202',
    status: 'Active',
    joinedDate: '2025-08-10',
    quote: 'Ensuring accuracy and smooth compliance across committee reports.',
  },
  {
    id: 'usr-asst-tres',
    username: 'asst.treasurer',
    email: 'asst.treasurer@swu.edu.ph',
    fullName: 'Zyra Mae',
    initials: 'ZM',
    studentId: '05-2425-00203',
    role: ROLES.ADMIN,
    officerGroup: 'additional',
    position: 'Assistant Treasurer',
    ambassadorRank: AMBASSADOR_RANKS.JUNIOR,
    committeeId: 'logistics',
    college: 'SWU PHINMA Student Ambassadors',
    yearLevel: 'Additional Officer',
    phone: '0917 820 1203',
    status: 'Active',
    joinedDate: '2025-08-10',
    quote: 'Supporting resource readiness for every campus event and caravan.',
  },

  // ---------- COMMITTEE HEADS ----------
  {
    id: 'usr-amb-log1',
    username: 'logistics.amba',
    email: 'logistics.amba@swu.edu.ph',
    fullName: 'John Michael',
    initials: 'JM',
    studentId: '05-2425-01014',
    role: ROLES.AMBASSADOR,
    isCommitteeHead: true,
    position: 'Head of Logistics',
    ambassadorRank: AMBASSADOR_RANKS.SENIOR,
    committeeId: 'logistics',
    college: 'Logistics Committee',
    yearLevel: 'Committee Head',
    phone: '0918 551 2201',
    status: 'Active',
    joinedDate: '2025-08-18',
    quote: 'Prepared spaces and timely operations make every milestone effortless.',
  },
  {
    id: 'usr-amb-evt1',
    username: 'events.amba',
    email: 'events.amba@swu.edu.ph',
    fullName: 'Mikiesha De',
    initials: 'MD',
    studentId: '05-2425-01188',
    role: ROLES.AMBASSADOR,
    isCommitteeHead: true,
    position: 'Head of Events',
    ambassadorRank: AMBASSADOR_RANKS.SENIOR,
    committeeId: 'events',
    college: 'Events Committee',
    yearLevel: 'Committee Head',
    phone: '0918 551 2203',
    status: 'Active',
    joinedDate: '2025-08-18',
    quote: 'Curating seamless protocol and memorable SWU PHINMA experiences.',
  },
  {
    id: 'usr-amb-doc1',
    username: 'docs.amba',
    email: 'docs.amba@swu.edu.ph',
    fullName: 'Jude Mamalias',
    initials: 'JM',
    studentId: '05-2425-01330',
    role: ROLES.AMBASSADOR,
    isCommitteeHead: true,
    position: 'Head of Documentation',
    ambassadorRank: AMBASSADOR_RANKS.SENIOR,
    committeeId: 'documentation',
    college: 'Documentation Committee',
    yearLevel: 'Committee Head',
    phone: '0918 551 2207',
    status: 'Active',
    joinedDate: '2025-08-19',
    quote: 'Capturing every milestone with accurate archives and visual storytelling.',
  },
  {
    id: 'usr-amb-brd1',
    username: 'branding.amba',
    email: 'branding.amba@swu.edu.ph',
    fullName: 'Divinangelo Abarquez',
    initials: 'DA',
    studentId: '05-2425-01245',
    role: ROLES.AMBASSADOR,
    isCommitteeHead: true,
    position: 'Head of Branding & Content',
    ambassadorRank: AMBASSADOR_RANKS.SENIOR,
    committeeId: 'branding-content',
    college: 'Branding & Content Committee',
    yearLevel: 'Committee Head',
    phone: '0918 551 2205',
    status: 'Active',
    joinedDate: '2025-08-19',
    quote: 'Crafting bold digital stories that showcase the Cobra Spirit.',
  },
  {
    id: 'usr-amb-brd2',
    username: 'jm.madrigal',
    email: 'jm.madrigal@swu.edu.ph',
    fullName: 'JM Madrigal',
    initials: 'JM',
    studentId: '05-2425-01246',
    role: ROLES.AMBASSADOR,
    isCommitteeHead: true,
    position: 'Head of Branding & Content',
    ambassadorRank: AMBASSADOR_RANKS.JUNIOR,
    committeeId: 'branding-content',
    college: 'Branding & Content Committee',
    yearLevel: 'Committee Head',
    phone: '0918 551 2206',
    status: 'Active',
    joinedDate: '2025-08-19',
    quote: 'Elevating brand identity and creative campaigns across every platform.',
  },
];

export function getRankBadgeClass(rank) {
  if (rank === AMBASSADOR_RANKS.SENIOR) return 'badge-maroon';
  if (rank === AMBASSADOR_RANKS.FULL) return 'badge-black';
  if (rank === AMBASSADOR_RANKS.JUNIOR) return 'badge-maroon-soft';
  if (rank === AMBASSADOR_RANKS.PROBATIONARY) return 'badge-neutral';
  return 'badge-outline';
}

export function authenticateDemoUser(users, identifier, password) {
  const normalized = String(identifier || '').trim().toLowerCase();
  if (!normalized || password !== DEMO_PASSWORD) {
    return {
      ok: false,
      error: 'Invalid credentials. Enter a demo email or username with password "ambassador-demo".',
    };
  }
  const match = users.find(
    (u) => u.email.toLowerCase() === normalized || u.username.toLowerCase() === normalized
  );
  if (!match) {
    return { ok: false, error: 'Account not found in the demo directory.' };
  }
  if (match.status !== 'Active') {
    return { ok: false, error: 'This account is deactivated. Contact a CORE Officer.' };
  }
  return { ok: true, user: match };
}
