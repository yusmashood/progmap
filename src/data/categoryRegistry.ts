import {
  ExperientialLearningOpportunity,
  ExperientialLearningQualityProfile,
  ExperientialLearningRemunerationProfile,
  ExperientialType,
  HostOrganisationType,
  Programme,
  ProgrammeProviderSegment,
  PublicOpportunityCategoryKey,
} from '../types/programme';
import { evaluateMarketplaceEligibility } from '../utils/experientialValidation';
import { EXPERIENTIAL_HOSTS, HOST_ORGANISATION_TYPES } from './experientialData';
import {
  CategoryImageSourceRecord,
  getOpportunityImageRecord,
  getProgrammeImageRecord,
} from './imageSourceRegister';

/* ==========================================================================
   CENTRAL CATEGORY CONTENT REGISTRY (SINGLE SOURCE OF TRUTH)
   Defines all 7 Programme categories and all 9 Opportunity categories.
   All headlines, descriptions, explanatory notes, hero imagery (via
   imageSourceRegister.ts), alt text, search contexts, filter rules, and
   classification functions live here.
   ========================================================================== */

export type ProgrammeCategoryPageKey = 'all' | ProgrammeProviderSegment;

export type CategoryImageKind = 'photograph' | 'placeholder' | 'illustration';

function buildImageFields(imageRecord: CategoryImageSourceRecord) {
  return {
    imageRecord,
    imageSrc: imageRecord.localAssetPath,
    imageAlt: imageRecord.altText,
    imageCaption: imageRecord.caption,
    imageKind: (imageRecord.verificationStatus === 'verified-photograph'
      ? 'photograph'
      : 'placeholder') as CategoryImageKind,
  };
}

export interface CategoryExplanatoryPoint {
  heading: string;
  body: string;
}

export interface ProgrammeCategoryRegistryEntry {
  id: ProgrammeCategoryPageKey;
  slug: string;
  segmentKey: '' | ProgrammeProviderSegment;
  name: string;
  shortLabel: string;
  kicker: string;
  headline: string;
  description: string;
  cardSummary: string;
  explanatoryTitle: string;
  explanatoryPoints: CategoryExplanatoryPoint[];
  imageRecord: CategoryImageSourceRecord;
  imageSrc: string;
  imageAlt: string;
  imageCaption: string;
  imageKind: CategoryImageKind;
  searchPlaceholder: string;
  searchContextLabel: string;
  emphasizedFilters: string[];
  classificationRuleSummary: string;
  matchesProgramme: (programme: Programme) => boolean;
}

export interface OpportunityCategoryRegistryEntry {
  id: PublicOpportunityCategoryKey;
  slug: string;
  name: string;
  shortLabel: string;
  kicker: string;
  headline: string;
  description: string;
  cardSummary: string;
  explanatoryTitle: string;
  explanatoryPoints: CategoryExplanatoryPoint[];
  imageRecord: CategoryImageSourceRecord;
  imageSrc: string;
  imageAlt: string;
  imageCaption: string;
  imageKind: CategoryImageKind;
  searchPlaceholder: string;
  searchContextLabel: string;
  emphasizedFilters: string[];
  mappedTypes: ExperientialType[];
  classificationRuleSummary: string;
  matchesOpportunity: (opportunity: ExperientialLearningOpportunity) => boolean;
}

/* ==========================================================================
   SHARED CLASSIFICATION HELPERS (ATTRIBUTE-DRIVEN, DEDUPLICATED)
   Uses providerType, category, qualificationLevel, awardOrCredential, and
   qualificationFrameworkLevel rather than naive title-only heuristics.
   ========================================================================== */

const UNIVERSITY_QUAL_LEVELS = new Set([
  "Bachelor's Degree",
  'Postgraduate Diploma',
  "Master's Degree",
  'Doctoral Degree',
]);

const POLYTECHNIC_QUAL_LEVELS = new Set([
  'National Diploma',
  'Higher National Diploma',
]);

function isUniversityProgramme(programme: Programme): boolean {
  const pType = programme.providerType.toLowerCase();
  return (
    pType.includes('university') ||
    (programme.qualificationLevel !== undefined &&
      UNIVERSITY_QUAL_LEVELS.has(programme.qualificationLevel))
  );
}

function isPolytechnicProgramme(programme: Programme): boolean {
  const pType = programme.providerType.toLowerCase();
  return (
    pType.includes('polytechnic') ||
    (programme.qualificationLevel !== undefined &&
      POLYTECHNIC_QUAL_LEVELS.has(programme.qualificationLevel))
  );
}

function isCollegeOfEducationProgramme(programme: Programme): boolean {
  const pType = programme.providerType.toLowerCase();
  const award = programme.awardOrCredential.toLowerCase();
  return (
    pType.includes('college of education') ||
    award.includes('nigeria certificate in education') ||
    /\bnce\b/.test(award)
  );
}

function isTechnicalVocationalProgramme(programme: Programme): boolean {
  const pType = programme.providerType.toLowerCase();
  const fw = (programme.qualificationFrameworkLevel ?? '').toLowerCase();
  const award = programme.awardOrCredential.toLowerCase();
  return (
    pType.includes('tvet') ||
    pType.includes('technical') ||
    pType.includes('vocational') ||
    pType.includes('agri-tech') ||
    pType.includes('skills centre') ||
    fw.includes('nsq') ||
    /\bnsq\b/.test(award)
  );
}

function isProfessionalCertificationProgramme(programme: Programme): boolean {
  const pType = programme.providerType.toLowerCase();
  return (
    programme.category === 'Professional Programmes' ||
    programme.category === 'Certification Programmes' ||
    pType.includes('professional body') ||
    pType.includes('certification academy') ||
    pType.includes('mentorship centre')
  );
}

function isOtherPostSecondaryProgramme(programme: Programme): boolean {
  const pType = programme.providerType.toLowerCase();
  if (pType.includes('creative & digital training studio')) {
    return true;
  }
  return (
    !isUniversityProgramme(programme) &&
    !isPolytechnicProgramme(programme) &&
    !isCollegeOfEducationProgramme(programme) &&
    !isTechnicalVocationalProgramme(programme) &&
    !isProfessionalCertificationProgramme(programme)
  );
}

/* ==========================================================================
   PROGRAMMES CATEGORY REGISTRY (7 CATEGORIES)
   ========================================================================== */

export const PROGRAMME_CATEGORY_REGISTRY: ProgrammeCategoryRegistryEntry[] = [
  {
    id: 'all',
    slug: 'all',
    segmentKey: '',
    name: 'All Programmes',
    shortLabel: 'All Programmes',
    kicker: 'Programmes · Complete Catalogue',
    headline: 'Explore Educational Programmes',
    description:
      "Discover educational programmes across Nigeria's post-secondary education and training landscape. Explore available qualifications, institutions, admission requirements, programme structures, skills development and pathways into further education and employment.",
    cardSummary:
      'Browse the complete post-secondary education and training catalogue across all provider types.',
    explanatoryTitle: 'What this catalogue covers',
    explanatoryPoints: [
      {
        heading: 'Connected institutional pathways',
        body: 'Spans universities, polytechnics, colleges of education, TVET/technical centres, professional bodies, certification academies, and specialised training providers.',
      },
      {
        heading: 'Structured attribute profiles',
        body: 'Each record maps provider identity, qualification level, study mode, entry requirements, duration, discipline, skills, competencies, and related occupations.',
      },
      {
        heading: 'Side-by-side comparison',
        body: 'Select up to four programmes across any category to compare qualifications, duration, experiential learning requirements, and mapped outcomes.',
      },
    ],
    ...buildImageFields(getProgrammeImageRecord('all')),
    searchPlaceholder: 'Search all programmes, institutions, qualifications, skills or occupations...',
    searchContextLabel: 'Searching across all post-secondary programme categories',
    emphasizedFilters: [
      'Institution & Pathway Grouping',
      'Institution / Provider',
      'Discipline / Subject',
      'Qualification Level',
      'State & Location',
      'Duration',
    ],
    classificationRuleSummary:
      'Includes every unique programme record in the dataset without category exclusion (deduplicated by programme ID).',
    matchesProgramme: () => true,
  },
  {
    id: 'university',
    slug: 'university',
    segmentKey: 'university',
    name: 'University Programmes',
    shortLabel: 'University',
    kicker: 'Programmes · University Sector',
    headline: 'University Programmes',
    description:
      'Explore undergraduate and postgraduate academic programmes offered by universities. Discover degree qualifications, academic disciplines, admission requirements, programme duration, learning outcomes, research opportunities and possible career pathways.',
    cardSummary:
      'Undergraduate, postgraduate diploma, master’s, and doctoral university programmes.',
    explanatoryTitle: 'About University Programmes',
    explanatoryPoints: [
      {
        heading: 'Qualifications covered',
        body: "Includes Bachelor's Degrees (e.g., B.Sc.), Postgraduate Diplomas (PGD), Master's Degrees (e.g., M.Sc.), and Doctoral Degrees (Ph.D.).",
      },
      {
        heading: 'Academic & research scope',
        body: 'Combines disciplinary depth, research methodology, compulsory industrial or field attachments where specified, and structured academic progression.',
      },
      {
        heading: 'Admission & verification note',
        body: 'Review subject combinations, UTME/Direct Entry or prior degree requirements, and check cited institutional sources before applying.',
      },
    ],
    ...buildImageFields(getProgrammeImageRecord('university')),
    searchPlaceholder: 'Search university degrees, disciplines, faculties, skills or states...',
    searchContextLabel: 'Scoped to University Programmes',
    emphasizedFilters: [
      'Qualification Level',
      'Discipline / Subject',
      'Institution / Provider',
      'State & Location',
      'Study Mode',
      'Duration',
    ],
    classificationRuleSummary:
      "providerType includes 'university' OR qualificationLevel is Bachelor's Degree, Postgraduate Diploma, Master's Degree, or Doctoral Degree.",
    matchesProgramme: isUniversityProgramme,
  },
  {
    id: 'polytechnic',
    slug: 'polytechnic',
    segmentKey: 'polytechnic',
    name: 'Polytechnic Programmes',
    shortLabel: 'Polytechnic',
    kicker: 'Programmes · Polytechnic Sector',
    headline: 'Polytechnic Programmes',
    description:
      'Explore National Diploma (ND), Higher National Diploma (HND) and other relevant programmes offered by polytechnics. Discover applied technical education, engineering and technology disciplines, practical training, qualification requirements and pathways into employment or further education.',
    cardSummary: 'National Diploma (ND) and Higher National Diploma (HND) programmes.',
    explanatoryTitle: 'About Polytechnic Programmes',
    explanatoryPoints: [
      {
        heading: 'ND & HND progression',
        body: 'Maps two-tier National Diploma and Higher National Diploma tracks, typically separated by mandatory supervised industrial training (SIWES / IT).',
      },
      {
        heading: 'Applied engineering & management focus',
        body: 'Emphasises laboratory instrumentation, workshop fabrication, applied business operations, and hands-on technical troubleshooting.',
      },
      {
        heading: 'Further study & workplace pathways',
        body: 'Connects diploma outcomes to direct technical employment, professional body exams, and PGD or top-up progression routes.',
      },
    ],
    ...buildImageFields(getProgrammeImageRecord('polytechnic')),
    searchPlaceholder: 'Search ND and HND programmes, polytechnics, engineering or management skills...',
    searchContextLabel: 'Scoped to Polytechnic Programmes',
    emphasizedFilters: [
      'Qualification Level',
      'Discipline / Subject',
      'Institution / Provider',
      'State & Location',
      'Duration',
    ],
    classificationRuleSummary:
      "providerType includes 'polytechnic' OR qualificationLevel is National Diploma or Higher National Diploma.",
    matchesProgramme: isPolytechnicProgramme,
  },
  {
    id: 'college-of-education',
    slug: 'college-of-education',
    segmentKey: 'college-of-education',
    name: 'Colleges of Education Programmes',
    shortLabel: 'Colleges of Education',
    kicker: 'Programmes · Teacher Education',
    headline: 'Colleges of Education Programmes',
    description:
      'Explore teacher education and professional preparation programmes offered by colleges of education. Discover Nigeria Certificate in Education (NCE) programmes and other relevant teacher preparation qualifications, subject specialisations, teaching practice and pathways into the education profession.',
    cardSummary: 'Nigeria Certificate in Education (NCE) and teacher preparation pathways.',
    explanatoryTitle: 'About Colleges of Education Programmes',
    explanatoryPoints: [
      {
        heading: 'Pre-service teacher qualification',
        body: 'Highlights Nigeria Certificate in Education (NCE) subject combinations combining pedagogy, curriculum studies, and subject-matter mastery.',
      },
      {
        heading: 'Supervised teaching practice',
        body: 'Captures mandatory school-based micro-teaching and classroom teaching practice placements required prior to graduation.',
      },
      {
        heading: 'Education profession progression',
        body: 'Links NCE awards to basic and secondary teaching roles as well as Direct Entry progression into B.Ed. or B.Sc.(Ed.) degree programmes.',
      },
    ],
    ...buildImageFields(getProgrammeImageRecord('college-of-education')),
    searchPlaceholder: 'Search NCE subject combinations, colleges of education, pedagogy or states...',
    searchContextLabel: 'Scoped to Colleges of Education Programmes',
    emphasizedFilters: [
      'Discipline / Subject',
      'Institution / Provider',
      'State & Location',
      'Qualification Level',
      'Duration',
    ],
    classificationRuleSummary:
      "providerType includes 'college of education' OR awardOrCredential specifies Nigeria Certificate in Education (NCE).",
    matchesProgramme: isCollegeOfEducationProgramme,
  },
  {
    id: 'technical-vocational',
    slug: 'technical-vocational',
    segmentKey: 'technical-vocational',
    name: 'Technical and Vocational Programmes',
    shortLabel: 'Technical & Vocational',
    kicker: 'Programmes · TVET & Occupational Skills',
    headline: 'Technical and Vocational Programmes',
    description:
      'Discover technical, vocational and occupational training programmes designed to develop practical competencies and industry-relevant skills. Explore technical disciplines, occupational qualifications, practical learning, assessment and possible employment pathways.',
    cardSummary: 'Applied occupational, technical, agri-tech, and TVET/NSQ skill training.',
    explanatoryTitle: 'About Technical and Vocational Programmes',
    explanatoryPoints: [
      {
        heading: 'Competency-based practical training',
        body: 'Covers hands-on trade, industrial, renewable energy, manufacturing, and precision agriculture programmes built around observable task execution.',
      },
      {
        heading: 'NSQ & occupational credentials',
        body: 'Includes occupational certificates and National Skills Qualification (NSQ) portfolio/assessment preparation offered by technical centres.',
      },
      {
        heading: 'Dual-classified NSQ certification prep',
        body: 'Records that are both TVET/NSQ assessment tracks and certification preparations appear in both relevant categories without duplication inside either list.',
      },
    ],
    ...buildImageFields(getProgrammeImageRecord('technical-vocational')),
    searchPlaceholder: 'Search TVET trades, NSQ levels, solar PV, mechatronics, agri-tech or skills...',
    searchContextLabel: 'Scoped to Technical and Vocational Programmes',
    emphasizedFilters: [
      'Discipline / Subject',
      'Qualification Level',
      'Institution / Provider',
      'State & Location',
      'Duration',
    ],
    classificationRuleSummary:
      "providerType matches TVET, technical, vocational, agri-tech, or skills centre, OR qualificationFrameworkLevel / awardOrCredential aligns with NSQ/NSQF.",
    matchesProgramme: isTechnicalVocationalProgramme,
  },
  {
    id: 'professional-certification',
    slug: 'professional-certification',
    segmentKey: 'professional-certification',
    name: 'Professional and Certification Programmes',
    shortLabel: 'Professional & Certification',
    kicker: 'Programmes · Professional Bodies & Certifications',
    headline: 'Professional and Certification Programmes',
    description:
      'Explore professional qualifications, industry certifications, short-course certifications and academic micro-credentials offered by professional bodies, training providers and other recognised organisations. Discover certification requirements, competencies, assessment approaches and professional development pathways.',
    cardSummary: 'Professional body qualification tracks and industry certification preparation.',
    explanatoryTitle: 'About Professional and Certification Programmes',
    explanatoryPoints: [
      {
        heading: 'Professional body & regulated tracks',
        body: 'Includes structured examination preparation, mentored practice portfolios, and post-basic clinical pathways linked to recognised bodies.',
      },
      {
        heading: 'Industry & vendor certifications',
        body: 'Covers focused cloud, data analytics, compliance, and industrial automation certification readiness courses.',
      },
      {
        heading: 'Qualification level note',
        body: 'Where a professional pathway track leads to external body assessment rather than an academic degree, the academic qualification level field is intentionally left unspecified.',
      },
    ],
    ...buildImageFields(getProgrammeImageRecord('professional-certification')),
    searchPlaceholder: 'Search professional pathways, industry certifications, providers or skills...',
    searchContextLabel: 'Scoped to Professional and Certification Programmes',
    emphasizedFilters: [
      'Programme Category',
      'Discipline / Subject',
      'Institution / Provider',
      'Study Mode',
      'Duration',
      'State & Location',
    ],
    classificationRuleSummary:
      "programme.category is 'Professional Programmes' or 'Certification Programmes', OR providerType matches professional body, certification academy, or mentorship centre.",
    matchesProgramme: isProfessionalCertificationProgramme,
  },
  {
    id: 'other-post-secondary',
    slug: 'other-post-secondary',
    segmentKey: 'other-post-secondary',
    name: 'Other Post-secondary Education and Training Programmes',
    shortLabel: 'Other Post-secondary',
    kicker: 'Programmes · Specialised Providers',
    headline: 'Other Post-secondary Education and Training Programmes',
    description:
      'Discover additional post-secondary education and training programmes offered by specialised institutions, private training organisations and other recognised providers. Explore learning pathways, qualifications, specialised skills and professional development opportunities beyond conventional university and polytechnic programmes.',
    cardSummary:
      'Specialised digital, creative, and independent post-secondary training studios.',
    explanatoryTitle: 'About Other Post-secondary Programmes',
    explanatoryPoints: [
      {
        heading: 'Specialised independent providers',
        body: 'Covers private training studios, creative and digital media guilds, and specialised academies operating outside conventional university, polytechnic, or college of education frameworks.',
      },
      {
        heading: 'Applied portfolio outcomes',
        body: 'Focuses on project portfolios, studio critiques, and practical industry competencies suitable for employment or independent practice.',
      },
      {
        heading: 'Transparent scope',
        body: 'Always inspect the awarding organisation, credential type, and verification status shown on each programme profile.',
      },
    ],
    ...buildImageFields(getProgrammeImageRecord('other-post-secondary')),
    searchPlaceholder: 'Search specialised training studios, creative, digital or non-traditional programmes...',
    searchContextLabel: 'Scoped to Other Post-secondary Education and Training Programmes',
    emphasizedFilters: [
      'Discipline / Subject',
      'Institution / Provider',
      'Study Mode',
      'State & Location',
      'Duration',
    ],
    classificationRuleSummary:
      "providerType is a specialised independent studio (e.g., Creative & Digital Training Studio) or falls outside university, polytechnic, college of education, TVET, and professional/certification rules.",
    matchesProgramme: isOtherPostSecondaryProgramme,
  },
];

/* ==========================================================================
   OPPORTUNITIES CATEGORY REGISTRY (9 CATEGORIES)
   IMPORTANT: Public service lists ONLY eligible external/off-campus
   experiential learning opportunities with confirmed direct monetary
   compensation (published status).
   ========================================================================== */

export const OPPORTUNITY_CATEGORY_REGISTRY: OpportunityCategoryRegistryEntry[] = [
  {
    id: 'all',
    slug: 'all',
    name: 'All Opportunities',
    shortLabel: 'All Opportunities',
    kicker: 'Opportunities · Paid External Directory',
    headline: 'Paid Experiential Learning Opportunities',
    description:
      'Discover paid experiential learning opportunities that connect education with practical experience and the world of work. Explore internships, industrial training, apprenticeships, field placements and other eligible opportunities that provide direct monetary compensation while helping learners develop occupational competencies.',
    cardSummary:
      'View all eligible externally hosted paid experiential learning opportunities.',
    explanatoryTitle: 'Public listing eligibility rule',
    explanatoryPoints: [
      {
        heading: 'Direct monetary compensation required',
        body: 'Public listings include only externally hosted placements offering confirmed wages, salary, stipend, direct cash allowance, honorarium, or project-based monetary payment.',
      },
      {
        heading: 'Exclusions protected transparently',
        body: 'Unpaid placements, reimbursement-only arrangements, and in-kind support (meals, transit, accommodation, or certificates only) remain excluded from public paid listings.',
      },
      {
        heading: 'Named payer & safeguarding baseline',
        body: 'Every published listing identifies a host organisation, payer organisation, explicit payment terms, supervision model, and confirmed safeguarding baseline.',
      },
    ],
    ...buildImageFields(getOpportunityImageRecord('all')),
    searchPlaceholder:
      'Search all paid opportunities by title, host, skill, state, compensation or type...',
    searchContextLabel: 'Searching all eligible paid external opportunities',
    emphasizedFilters: [
      'Opportunity Category',
      'Host Organisation',
      'Location (State)',
      'Compensation Amount',
      'Payment Frequency',
      'Duration',
      'Eligibility',
      'Application Deadline',
    ],
    mappedTypes: [],
    classificationRuleSummary:
      'All unique records passing isEligiblePublicOpportunity (external host, confirmed direct monetary compensation, safeguarding cleared, publicationStatus === "Published").',
    matchesOpportunity: () => true,
  },
  {
    id: 'siwes-industrial',
    slug: 'siwes-industrial',
    name: 'SIWES / Industrial Training',
    shortLabel: 'SIWES / IT',
    kicker: 'Opportunities · Industrial Training',
    headline: 'SIWES and Industrial Training Opportunities',
    description:
      'Explore paid industrial training opportunities that allow eligible students to gain supervised practical experience in relevant industries. Discover opportunities to apply classroom knowledge, develop technical competencies and understand professional workplace practices.',
    cardSummary: 'Supervised SIWES attachments and work-integrated industrial placements.',
    explanatoryTitle: 'About SIWES & Industrial Training',
    explanatoryPoints: [
      {
        heading: 'Structured academic-industry linkage',
        body: 'Covers Student Industrial Work Experience Scheme (SIWES) attachments and block-release Work-Integrated Learning (WIL) rotations hosted by external employers.',
      },
      {
        heading: 'Verified direct monetary support',
        body: 'Displays only placements where monthly stipend, wage, or direct cash allowance and payer responsibility are confirmed by the publisher.',
      },
      {
        heading: 'Supervision & logbook assessment',
        body: 'Includes explicit workplace supervision models, safety orientation expectations, and institutional logbook verification details.',
      },
    ],
    ...buildImageFields(getOpportunityImageRecord('siwes-industrial')),
    searchPlaceholder: 'Search paid SIWES slots, industrial hosts, engineering skills or states...',
    searchContextLabel: 'Scoped to paid SIWES and Industrial Training opportunities',
    emphasizedFilters: [
      'Host Organisation',
      'Location (State)',
      'Compensation Amount',
      'Payment Frequency',
      'Duration',
      'Eligibility',
    ],
    mappedTypes: ['Industrial Attachment (SIWES)', 'Work-Integrated Learning'],
    classificationRuleSummary:
      "experienceType is 'Industrial Attachment (SIWES)' or 'Work-Integrated Learning', plus public direct monetary compensation eligibility.",
    matchesOpportunity: (opp) =>
      opp.experienceType === 'Industrial Attachment (SIWES)' ||
      opp.experienceType === 'Work-Integrated Learning',
  },
  {
    id: 'internships',
    slug: 'internships',
    name: 'Internships',
    shortLabel: 'Internships',
    kicker: 'Opportunities · Workplace Internships',
    headline: 'Internship Opportunities',
    description:
      'Discover paid internships that provide students and graduates with practical workplace experience. Explore opportunities to develop professional competencies, apply academic knowledge, build industry exposure and gain experience relevant to future careers.',
    cardSummary: 'Structured salaried or stipended workplace internships with external hosts.',
    explanatoryTitle: 'About Paid Internships',
    explanatoryPoints: [
      {
        heading: 'Salaried or stipended roles',
        body: 'Includes only external internships that disclose explicit monetary compensation amounts or ranges, currency, and payment frequency.',
      },
      {
        heading: 'Supervised workplace tasks',
        body: 'Each listing details learning objectives, expected outcomes, supervision arrangements, and mapped occupational skills.',
      },
      {
        heading: 'Delivery flexibility',
        body: 'Covers on-site, hybrid, and remote external internships where workplace mentorship and assessment are formally structured.',
      },
    ],
    ...buildImageFields(getOpportunityImageRecord('internships')),
    searchPlaceholder: 'Search paid internships, host employers, roles, skills or locations...',
    searchContextLabel: 'Scoped to paid Internship opportunities',
    emphasizedFilters: [
      'Host Organisation',
      'Location (State)',
      'Compensation Amount',
      'Payment Frequency',
      'Duration',
      'Eligibility',
      'Application Deadline',
    ],
    mappedTypes: ['Internship'],
    classificationRuleSummary:
      "experienceType is 'Internship', plus public direct monetary compensation eligibility.",
    matchesOpportunity: (opp) => opp.experienceType === 'Internship',
  },
  {
    id: 'service-learning',
    slug: 'service-learning',
    name: 'Service Learning',
    shortLabel: 'Service Learning',
    kicker: 'Opportunities · Community Engagement',
    headline: 'Paid Service Learning Opportunities',
    description:
      'Explore eligible paid service-learning opportunities that combine practical community engagement, structured learning and the development of professional and social competencies.',
    cardSummary:
      'Externally hosted service learning meeting direct monetary compensation rules.',
    explanatoryTitle: 'About Paid Service Learning',
    explanatoryPoints: [
      {
        heading: 'Community impact & structured reflection',
        body: 'Connects community-based public-interest projects (such as health literacy or civic outreach) with assessed learning outcomes.',
      },
      {
        heading: 'Strict monetary compensation gate',
        body: 'Many service-learning placements offer only meals, logistics, or academic credit. Those records are retained in the internal knowledge model but excluded here unless direct monetary pay is confirmed.',
      },
    ],
    ...buildImageFields(getOpportunityImageRecord('service-learning')),
    searchPlaceholder: 'Search paid service-learning projects, NGO hosts or locations...',
    searchContextLabel: 'Scoped to paid Service Learning opportunities',
    emphasizedFilters: [
      'Host Organisation',
      'Location (State)',
      'Compensation Amount',
      'Duration',
      'Eligibility',
    ],
    mappedTypes: ['Service Learning'],
    classificationRuleSummary:
      "experienceType is 'Service Learning', plus public direct monetary compensation eligibility.",
    matchesOpportunity: (opp) => opp.experienceType === 'Service Learning',
  },
  {
    id: 'field-placements',
    slug: 'field-placements',
    name: 'Field Placements',
    shortLabel: 'Field Placements',
    kicker: 'Opportunities · Field-Based Practice',
    headline: 'Field Placement Opportunities',
    description:
      'Discover paid field placement opportunities that provide supervised practical experience in real-world professional and field-based environments. Explore opportunities to apply technical knowledge, develop field competencies and gain occupational experience.',
    cardSummary: 'Compensated external field surveys, agricultural, and site placements.',
    explanatoryTitle: 'About Field Placements',
    explanatoryPoints: [
      {
        heading: 'Real-world field environments',
        body: 'Encompasses environmental enumeration, epidemiological surveys, land/site surveying, and agricultural field practice conducted off-campus.',
      },
      {
        heading: 'Monetary pay vs. logistics support',
        body: 'Placements providing only loaned equipment, transport, or hostel accommodation in kind do not qualify as paid public listings and remain excluded.',
      },
    ],
    ...buildImageFields(getOpportunityImageRecord('field-placements')),
    searchPlaceholder: 'Search paid field placements, survey hosts, agricultural sites or states...',
    searchContextLabel: 'Scoped to paid Field Placement opportunities',
    emphasizedFilters: [
      'Host Organisation',
      'Location (State)',
      'Compensation Amount',
      'Duration',
      'Eligibility',
    ],
    mappedTypes: ['Fieldwork', 'Agricultural Field Practice'],
    classificationRuleSummary:
      "experienceType is 'Fieldwork' or 'Agricultural Field Practice', plus public direct monetary compensation eligibility.",
    matchesOpportunity: (opp) =>
      opp.experienceType === 'Fieldwork' || opp.experienceType === 'Agricultural Field Practice',
  },
  {
    id: 'apprenticeships',
    slug: 'apprenticeships',
    name: 'Apprenticeships',
    shortLabel: 'Apprenticeships',
    kicker: 'Opportunities · Trade & Occupational Mastery',
    headline: 'Apprenticeship Opportunities',
    description:
      'Explore paid apprenticeship opportunities that combine practical occupational training, supervised learning and workplace experience. Discover opportunities to develop trade-specific competencies under experienced practitioners.',
    cardSummary: 'Directly remunerated technical and trade apprenticeships with external employers.',
    explanatoryTitle: 'About Paid Apprenticeships',
    explanatoryPoints: [
      {
        heading: 'Master-practitioner supervision',
        body: 'Pairs trainees with certified technicians, site crews, or trade practitioners across electrical, solar, mechanical, construction, and craft occupations.',
      },
      {
        heading: 'Direct wage or stipend requirement',
        body: 'Arrangements offering only receipted transport reimbursement or PPE kits do not satisfy the direct monetary compensation rule for public listings.',
      },
    ],
    ...buildImageFields(getOpportunityImageRecord('apprenticeships')),
    searchPlaceholder: 'Search paid apprenticeships, trade hosts, workshops or states...',
    searchContextLabel: 'Scoped to paid Apprenticeship opportunities',
    emphasizedFilters: [
      'Host Organisation',
      'Location (State)',
      'Compensation Amount',
      'Payment Frequency',
      'Duration',
      'Eligibility',
    ],
    mappedTypes: ['Apprenticeship'],
    classificationRuleSummary:
      "experienceType is 'Apprenticeship', plus public direct monetary compensation eligibility.",
    matchesOpportunity: (opp) => opp.experienceType === 'Apprenticeship',
  },
  {
    id: 'graduate-trainee',
    slug: 'graduate-trainee',
    name: 'Graduate Trainee Programmes',
    shortLabel: 'Graduate Trainee',
    kicker: 'Opportunities · Graduate Transition',
    headline: 'Graduate Trainee Opportunities',
    description:
      'Discover paid graduate trainee programmes designed to help graduates transition into professional employment through structured workplace training, mentorship, practical assignments and occupational development.',
    cardSummary: 'Structured cooperative and graduate trainee employer pathways.',
    explanatoryTitle: 'About Graduate Trainee Programmes',
    explanatoryPoints: [
      {
        heading: 'Structured post-graduation induction',
        body: 'Covers multi-month rotational graduate trainee and cooperative education pathways delivered by external employers with formal mentorship.',
      },
      {
        heading: 'Verified employer compensation',
        body: 'Requires a named employer payer, published salary/stipend terms, explicit eligibility criteria, and confirmed safeguarding standards.',
      },
    ],
    ...buildImageFields(getOpportunityImageRecord('graduate-trainee')),
    searchPlaceholder: 'Search paid graduate trainee cohorts, employers, sectors or locations...',
    searchContextLabel: 'Scoped to paid Graduate Trainee opportunities',
    emphasizedFilters: [
      'Host Organisation',
      'Location (State)',
      'Compensation Amount',
      'Payment Frequency',
      'Duration',
      'Application Deadline',
    ],
    mappedTypes: ['Cooperative Education'],
    classificationRuleSummary:
      "experienceType is 'Cooperative Education' (or explicit graduate trainee classification), plus public direct monetary compensation eligibility.",
    matchesOpportunity: (opp) =>
      opp.experienceType === 'Cooperative Education' ||
      opp.title.toLowerCase().includes('graduate trainee'),
  },
  {
    id: 'clinical-professional',
    slug: 'clinical-professional',
    name: 'Clinical and Professional Placements',
    shortLabel: 'Clinical & Professional',
    kicker: 'Opportunities · Regulated Practice',
    headline: 'Clinical and Professional Placement Opportunities',
    description:
      'Explore eligible paid clinical and professional placements that provide supervised practical experience in relevant professional environments. Discover opportunities to develop applied competencies and gain experience under appropriate professional supervision.',
    cardSummary:
      'Directly compensated external clinical, teaching, and professional placements.',
    explanatoryTitle: 'About Clinical & Professional Placements',
    explanatoryPoints: [
      {
        heading: 'Clinical, teaching & practice postings',
        body: 'Encompasses external hospital postings, pre-service teaching practice, and regulated professional practice placements under qualified supervisors.',
      },
      {
        heading: 'Unpaid statutory postings excluded here',
        body: 'Statutory unpaid clinical and teaching practice postings are documented inside linked Programme Profiles and the internal model, but excluded from this paid public list.',
      },
    ],
    ...buildImageFields(getOpportunityImageRecord('clinical-professional')),
    searchPlaceholder: 'Search paid clinical, teaching or professional placements by host or state...',
    searchContextLabel: 'Scoped to paid Clinical and Professional Placement opportunities',
    emphasizedFilters: [
      'Host Organisation',
      'Location (State)',
      'Compensation Amount',
      'Duration',
      'Eligibility',
    ],
    mappedTypes: [
      'Clinical Placement',
      'Professional Practice Placement',
      'Teaching Practice',
    ],
    classificationRuleSummary:
      "experienceType is 'Clinical Placement', 'Professional Practice Placement', or 'Teaching Practice', plus public direct monetary compensation eligibility.",
    matchesOpportunity: (opp) =>
      opp.experienceType === 'Clinical Placement' ||
      opp.experienceType === 'Professional Practice Placement' ||
      opp.experienceType === 'Teaching Practice',
  },
  {
    id: 'paid-project-based',
    slug: 'paid-project-based',
    name: 'Paid Project-Based Learning',
    shortLabel: 'Project-Based',
    kicker: 'Opportunities · Applied Projects & Research',
    headline: 'Paid Project-Based Learning Opportunities',
    description:
      'Discover paid project-based learning opportunities through which learners undertake practical assignments, develop solutions to real-world problems and demonstrate their competencies through supervised project work.',
    cardSummary:
      'Directly remunerated applied research, industry, and enterprise project roles.',
    explanatoryTitle: 'About Paid Project-Based Learning',
    explanatoryPoints: [
      {
        heading: 'Milestone, honorarium & project pay',
        body: 'Includes external applied research fellowships, industry-sponsored briefs, enterprise sprints, and product development projects offering confirmed monetary payments.',
      },
      {
        heading: 'Verification transparency',
        body: 'Projects whose monetary payment is declared by a host but awaiting confirmation (Pending verification) are held back from public listings until verified.',
      },
    ],
    ...buildImageFields(getOpportunityImageRecord('paid-project-based')),
    searchPlaceholder: 'Search paid research projects, enterprise sprints, hosts or skills...',
    searchContextLabel: 'Scoped to Paid Project-Based Learning opportunities',
    emphasizedFilters: [
      'Host Organisation',
      'Location (State)',
      'Compensation Amount',
      'Payment Frequency',
      'Duration',
      'Eligibility',
      'Application Deadline',
    ],
    mappedTypes: [
      'Applied Research Project',
      'Industry-Sponsored Project',
      'Enterprise Project',
      'Capstone / Industry Project',
      'Product Development Project',
      'Entrepreneurship Practice',
    ],
    classificationRuleSummary:
      "experienceType is in [Applied Research Project, Industry-Sponsored Project, Enterprise Project, Capstone / Industry Project, Product Development Project, Entrepreneurship Practice], plus public direct monetary compensation eligibility.",
    matchesOpportunity: (opp) =>
      opp.experienceType === 'Applied Research Project' ||
      opp.experienceType === 'Industry-Sponsored Project' ||
      opp.experienceType === 'Enterprise Project' ||
      opp.experienceType === 'Capstone / Industry Project' ||
      opp.experienceType === 'Product Development Project' ||
      opp.experienceType === 'Entrepreneurship Practice',
  },
];

/* ==========================================================================
   REGISTRY LOOKUP & ROUTE SLUG PARSERS
   ========================================================================== */

export function getProgrammeCategoryEntry(
  segment?: '' | ProgrammeProviderSegment | 'all'
): ProgrammeCategoryRegistryEntry {
  const key: ProgrammeCategoryPageKey = !segment || segment === 'all' ? 'all' : segment;
  return (
    PROGRAMME_CATEGORY_REGISTRY.find((entry) => entry.id === key) ??
    PROGRAMME_CATEGORY_REGISTRY[0]
  );
}

export function parseProgrammeSegmentSlug(raw?: string | null): '' | ProgrammeProviderSegment {
  if (!raw) return '';
  const cleaned = raw.trim().toLowerCase();
  if (!cleaned || cleaned === 'all') return '';
  const match = PROGRAMME_CATEGORY_REGISTRY.find(
    (entry) => entry.segmentKey !== '' && (entry.slug === cleaned || entry.id === cleaned)
  );
  return match ? match.segmentKey : '';
}

export function getOpportunityCategoryEntry(
  categoryKey?: PublicOpportunityCategoryKey | string
): OpportunityCategoryRegistryEntry {
  const cleaned = (categoryKey ?? 'all').trim().toLowerCase();
  return (
    OPPORTUNITY_CATEGORY_REGISTRY.find(
      (entry) => entry.id === cleaned || entry.slug === cleaned
    ) ?? OPPORTUNITY_CATEGORY_REGISTRY[0]
  );
}

export function parseOpportunityCategorySlug(
  raw?: string | null
): PublicOpportunityCategoryKey {
  if (!raw) return 'all';
  const cleaned = raw.trim().toLowerCase();
  const match = OPPORTUNITY_CATEGORY_REGISTRY.find(
    (entry) => entry.slug === cleaned || entry.id === cleaned
  );
  return match ? match.id : 'all';
}

/* ==========================================================================
   DEDUPLICATED RECORD RETRIEVAL & HONEST DATASET STATUS BREAKDOWNS
   Clearly distinguishes:
   - Matching / eligible records
   - Incomplete information records
   - Unverified / pending verification records
   - Records not currently available (Draft / Closed / Suspended / Upcoming)
   - Non-monetary internal records excluded by public paid rule
   ========================================================================== */

export function deduplicateById<T extends { id: string }>(records: T[]): T[] {
  const seen = new Set<string>();
  const unique: T[] = [];
  for (const record of records) {
    if (!seen.has(record.id)) {
      seen.add(record.id);
      unique.push(record);
    }
  }
  return unique;
}

export interface ProgrammeCategoryDatasetStatus {
  totalMatching: number;
  activeCount: number;
  upcomingCohortCount: number;
  missingQualificationLevelCount: number;
  demoUnverifiedCount: number;
  uniqueProviderCount: number;
}

export function getProgrammeRecordsForCategory(
  allProgrammes: Programme[],
  segment?: '' | ProgrammeProviderSegment
): Programme[] {
  const entry = getProgrammeCategoryEntry(segment);
  const unique = deduplicateById(allProgrammes);
  return unique.filter((p) => entry.matchesProgramme(p));
}

export function getProgrammeCategoryDatasetStatus(
  allProgrammes: Programme[],
  segment?: '' | ProgrammeProviderSegment
): ProgrammeCategoryDatasetStatus {
  const records = getProgrammeRecordsForCategory(allProgrammes, segment);
  const providerIds = new Set(records.map((p) => p.providerId));
  return {
    totalMatching: records.length,
    activeCount: records.filter((p) => p.status === 'Active (Demo Record)').length,
    upcomingCohortCount: records.filter((p) => p.status === 'Upcoming Cohort (Demo)').length,
    missingQualificationLevelCount: records.filter((p) => !p.qualificationLevel).length,
    demoUnverifiedCount: records.filter((p) => p.isDemonstrationData).length,
    uniqueProviderCount: providerIds.size,
  };
}

export interface OpportunityCategoryDatasetStatus {
  eligiblePublishedCount: number;
  totalCategoryRecordsInModel: number;
  pendingVerificationCount: number;
  incompleteInfoCount: number;
  notCurrentlyAvailableCount: number;
  excludedNonMonetaryCount: number;
  excludedOnCampusCount: number;
}

export const NON_EXTERNAL_HOST_ORGANISATION_TYPES: ReadonlySet<HostOrganisationType> = new Set([
  'Tertiary institution / Lab facility',
]);

export const EXTERNAL_HOST_ORGANISATION_TYPES: ReadonlySet<HostOrganisationType> = new Set(
  HOST_ORGANISATION_TYPES.filter((t) => !NON_EXTERNAL_HOST_ORGANISATION_TYPES.has(t))
);

function isKnownHostOrganisationType(value?: string): value is HostOrganisationType {
  if (!value) return false;
  return (HOST_ORGANISATION_TYPES as readonly string[]).includes(value);
}

export interface ExternalPublicHostEvaluation {
  isExternal: boolean;
  reason: string;
  effectiveHostType?: HostOrganisationType;
  hostName?: string;
  linkedHostId?: string;
}

/**
 * Evaluates whether an opportunity is hosted by a qualifying external public host.
 *
 * Rules:
 * - Resolves any linked `EXPERIENTIAL_HOSTS[opp.hostId]` record first so an on-campus
 *   or institution-run facility cannot bypass validation by omitting or overriding `hostType`.
 * - Rejects `Tertiary institution / Lab facility` explicitly wherever declared.
 * - Requires an explicit qualifying external `HostOrganisationType` AND a non-empty host name;
 *   a generic `Host organisation` role with an unrecognised/missing organisation type is NOT
 *   treated as proof that a host is external.
 * - Does NOT infer on-campus status solely from `learningEnvironment` (`Laboratory` or
 *   `Simulation environment`), so legitimate external laboratory or simulation providers pass.
 */
export function evaluateExternalPublicHost(
  opp: ExperientialLearningOpportunity
): ExternalPublicHostEvaluation {
  const linkedHost =
    opp.hostId && Object.prototype.hasOwnProperty.call(EXPERIENTIAL_HOSTS, opp.hostId)
      ? EXPERIENTIAL_HOSTS[opp.hostId]
      : undefined;

  const hostRole = opp.organisationalRoles.find(
    (r) => r.role === 'Host organisation' && Boolean(r.organisationName.trim())
  );

  const resolvedHostName = (
    linkedHost?.name ??
    opp.hostName ??
    hostRole?.organisationName ??
    ''
  ).trim();

  if (linkedHost && NON_EXTERNAL_HOST_ORGANISATION_TYPES.has(linkedHost.organisationType)) {
    return {
      isExternal: false,
      effectiveHostType: linkedHost.organisationType,
      hostName: linkedHost.name,
      linkedHostId: linkedHost.id,
      reason: `Linked host "${linkedHost.name}" is classified as "${linkedHost.organisationType}" (on-campus / institutional facility) and is retained in the internal learning model only.`,
    };
  }

  if (opp.hostType && NON_EXTERNAL_HOST_ORGANISATION_TYPES.has(opp.hostType)) {
    return {
      isExternal: false,
      effectiveHostType: opp.hostType,
      hostName: resolvedHostName || undefined,
      linkedHostId: linkedHost?.id,
      reason: `Host organisation type "${opp.hostType}" indicates an on-campus / institutional facility, which is not eligible for the public external marketplace.`,
    };
  }

  if (
    hostRole?.organisationType &&
    isKnownHostOrganisationType(hostRole.organisationType) &&
    NON_EXTERNAL_HOST_ORGANISATION_TYPES.has(hostRole.organisationType)
  ) {
    return {
      isExternal: false,
      effectiveHostType: hostRole.organisationType,
      hostName: resolvedHostName || undefined,
      linkedHostId: linkedHost?.id,
      reason: `Host organisation role type "${hostRole.organisationType}" indicates an on-campus / institutional facility, which is excluded from the public external marketplace.`,
    };
  }

  const roleHostType = isKnownHostOrganisationType(hostRole?.organisationType)
    ? hostRole.organisationType
    : undefined;

  const effectiveHostType = linkedHost?.organisationType ?? opp.hostType ?? roleHostType;

  if (!resolvedHostName) {
    return {
      isExternal: false,
      effectiveHostType,
      linkedHostId: linkedHost?.id,
      reason:
        'No identifiable external host organisation is assigned (institution-delivered / internal learning record).',
    };
  }

  if (!effectiveHostType || !EXTERNAL_HOST_ORGANISATION_TYPES.has(effectiveHostType)) {
    return {
      isExternal: false,
      effectiveHostType,
      hostName: resolvedHostName,
      linkedHostId: linkedHost?.id,
      reason:
        'An explicit external host organisation type is required; a generic host role or omitted host type does not qualify as an external public host.',
    };
  }

  return {
    isExternal: true,
    effectiveHostType,
    hostName: resolvedHostName,
    linkedHostId: linkedHost?.id,
    reason: `Verified external host classification: "${resolvedHostName}" (${effectiveHostType}).`,
  };
}

export function isExternalPublicHost(opp: ExperientialLearningOpportunity): boolean {
  return evaluateExternalPublicHost(opp).isExternal;
}

export function getOpportunityCategoryDatasetStatus(
  allOpportunities: ExperientialLearningOpportunity[],
  remunerations: Record<string, ExperientialLearningRemunerationProfile>,
  qualities: Record<string, ExperientialLearningQualityProfile>,
  categoryKey: PublicOpportunityCategoryKey
): OpportunityCategoryDatasetStatus {
  const entry = getOpportunityCategoryEntry(categoryKey);
  const unique = deduplicateById(allOpportunities);
  const inCategory =
    categoryKey === 'all' ? unique : unique.filter((opp) => entry.matchesOpportunity(opp));

  let eligiblePublishedCount = 0;
  let pendingVerificationCount = 0;
  let incompleteInfoCount = 0;
  let notCurrentlyAvailableCount = 0;
  let excludedNonMonetaryCount = 0;
  let excludedOnCampusCount = 0;

  for (const opp of inCategory) {
    const rem = remunerations[opp.remunerationProfileId];
    const qa = qualities[opp.qualityProfileId];
    const external = isExternalPublicHost(opp);
    const evalResult = evaluateMarketplaceEligibility(opp, rem, qa);
    const isPublishedEligible =
      external && evalResult.isEligibleForPublicMarketplace && opp.publicationStatus === 'Published';

    if (isPublishedEligible) {
      eligiblePublishedCount += 1;
      if (!opp.applicationDeadline?.trim() || !opp.availablePositions?.trim()) {
        incompleteInfoCount += 1;
      }
      continue;
    }

    if (!external) {
      excludedOnCampusCount += 1;
    } else if (!rem || !rem.isDirectMonetaryCompensation) {
      excludedNonMonetaryCount += 1;
    } else if (opp.publicationStatus === 'Pending verification' || !rem.providerConfirmed) {
      pendingVerificationCount += 1;
    } else if (
      opp.publicationStatus === 'Draft' ||
      opp.publicationStatus === 'Suspended' ||
      opp.publicationStatus === 'Closed'
    ) {
      notCurrentlyAvailableCount += 1;
    } else {
      incompleteInfoCount += 1;
    }
  }

  return {
    eligiblePublishedCount,
    totalCategoryRecordsInModel: inCategory.length,
    pendingVerificationCount,
    incompleteInfoCount,
    notCurrentlyAvailableCount,
    excludedNonMonetaryCount,
    excludedOnCampusCount,
  };
}
