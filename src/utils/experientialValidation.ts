import {
  CourseLearningAssociation,
  ExperientialDeliveryMode,
  ExperientialLearnerAchievementRecord,
  ExperientialLearningAssociation,
  ExperientialLearningOpportunity,
  ExperientialLearningQualityProfile,
  ExperientialLearningRemunerationProfile,
  ExperientialType,
  KnowledgeGraphDomainDescriptor,
  LearnerApplicationRecord,
  LearnerParticipationRecord,
  LearningActivityType,
  LearningAssessmentRecord,
  LearningEnvironmentType,
  MarketplaceEligibilityCheckItem,
  MarketplaceEligibilityEvaluation,
  MarketplacePublicationStatus,
  NonQualifyingCompensationType,
  OpportunityPublication,
  OrganisationalRoleType,
  PaymentFrequencyOrBasis,
  PaymentPerformanceRecord,
  Programme,
  QualifyingMonetaryCompensationType,
  QualityTier,
  RemunerationType,
} from '../types/programme';

/* ==========================================================================
   CONTROLLED VOCABULARIES (ORTHOGONAL AXES — NEVER SUBCLASSED)
   ========================================================================== */

export const LEARNING_ENVIRONMENTS: LearningEnvironmentType[] = [
  'Workplace',
  'Laboratory',
  'Clinical environment',
  'Research environment',
  'Simulation environment',
  'Community environment',
  'Field environment',
  'Studio / Workshop',
  'Virtual / Cloud sandbox',
];

export const EXPERIENTIAL_DELIVERY_MODES: ExperientialDeliveryMode[] = [
  'On-site',
  'Remote / Online',
  'Hybrid',
  'Simulated / Lab',
  'Field-based',
  'Block release',
];

export const LEARNING_ACTIVITIES: LearningActivityType[] = [
  'Supervised task execution',
  'Structured laboratory experimentation',
  'Simulated clinical or technical drill',
  'Field data collection & enumeration',
  'Industry brief prototyping & code review',
  'Observed classroom instruction',
  'Community service & civic reflection',
  'Equipment commissioning & safety audit',
  'Research trial monitoring & analysis',
  'Case clinic & working-paper review',
];

export const ORGANISATIONAL_ROLES: OrganisationalRoleType[] = [
  'Opportunity publisher',
  'Learning provider',
  'Host organisation',
  'Supervising organisation',
  'Assessment organisation',
  'Payer',
  'Partner organisation',
];

export const QUALIFYING_MONETARY_COMPENSATION_TYPES: QualifyingMonetaryCompensationType[] = [
  'Wages',
  'Salary',
  'Stipend',
  'Direct cash allowance',
  'Honorarium',
  'Project-based monetary payment',
];

export const NON_QUALIFYING_COMPENSATION_TYPES: NonQualifyingCompensationType[] = [
  'Unpaid',
  'Reimbursement-only',
  'Transport or accommodation in kind',
  'Meals in kind',
  'Equipment / non-cash benefits',
  'Certificate or training benefit',
  'Possible future employment prospect',
  'Discretionary / undefined payment',
];

export const ALL_REMUNERATION_TYPES: RemunerationType[] = [
  ...QUALIFYING_MONETARY_COMPENSATION_TYPES,
  ...NON_QUALIFYING_COMPENSATION_TYPES,
];

export const PAYMENT_FREQUENCIES: PaymentFrequencyOrBasis[] = [
  'Monthly',
  'Weekly',
  'Bi-weekly',
  'Milestone / Project completion',
  'Per session / Rotation',
  'Lump-sum',
  'Reimbursement on receipt',
  'Not applicable (Unpaid / Non-monetary)',
];

export const MARKETPLACE_PUBLICATION_STATUSES: MarketplacePublicationStatus[] = [
  'Draft',
  'Pending verification',
  'Eligible for publication',
  'Published',
  'Suspended',
  'Closed',
];

export const QUALITY_TIERS: QualityTier[] = [
  'Provider-declared quality',
  'Independently verified quality',
  'Demonstrated quality',
];

/* ==========================================================================
   PART 10: CTDL & SCHEMA.ORG KNOWLEDGE GRAPH DOMAINS (A–H)
   Preserves existing registry properties:
   PGM-PROP-B-005, PGM-PROP-B-006, PGM-PROP-B-007, PGM-PROP-A-061: requiredDuration
   ========================================================================== */

export const PROGMAP_KNOWLEDGE_GRAPH_DOMAINS: KnowledgeGraphDomainDescriptor[] = [
  {
    domain: 'A',
    name: 'Programme & Opportunity Identity',
    ctdlClasses: ['ceterms:LearningProgram', 'ceterms:LearningOpportunityProfile'],
    schemaOrgTypes: ['schema:EducationalOccupationalProgram', 'schema:Course'],
    preservedRegistryProperties: ['PGM-PROP-A-061: requiredDuration'],
    summary:
      'Unifies programme specifications and provider-offered ExperientialLearningOpportunity records under CTDL & Schema.org without conflating requirements with placements.',
  },
  {
    domain: 'B',
    name: 'Requirements, Associations & Course Linkages',
    ctdlClasses: ['ceterms:ConditionProfile', 'ceterms:ComponentCondition'],
    schemaOrgTypes: ['schema:EducationalOccupationalProgram', 'schema:CourseInstance'],
    preservedRegistryProperties: [
      'PGM-PROP-B-005',
      'PGM-PROP-B-006',
      'PGM-PROP-B-007',
      'PGM-PROP-A-061: requiredDuration',
    ],
    summary:
      'Models mandatory ExperientialLearningAssociation links for educational programmes and optional CourseLearningAssociation links without duplicating shared opportunities.',
  },
  {
    domain: 'C',
    name: 'Competencies, Skills & Learning Design',
    ctdlClasses: ['ceasn:Competency', 'ceterms:CredentialAssertion'],
    schemaOrgTypes: ['schema:DefinedTerm', 'schema:AlignmentObject'],
    preservedRegistryProperties: ['PGM-PROP-B-005', 'PGM-PROP-B-006'],
    summary:
      'Separates discrete technical skills, integrated competencies, learning activities, and learning objectives.',
  },
  {
    domain: 'D',
    name: 'Organisations & Functional Roles',
    ctdlClasses: ['ceterms:Organization', 'ceterms:CredentialOrganization'],
    schemaOrgTypes: ['schema:Organization', 'schema:EducationalOrganization'],
    preservedRegistryProperties: ['PGM-PROP-B-007'],
    summary:
      'Identifies Opportunity publisher, Learning provider, Host, Supervising, Assessment, Payer, and Partner organisations independently.',
  },
  {
    domain: 'E',
    name: 'Learning Environment, Delivery & Supervision',
    ctdlClasses: ['ceterms:LearningOpportunityProfile', 'ceterms:DeliveryMode'],
    schemaOrgTypes: ['schema:Place', 'schema:VirtualLocation'],
    preservedRegistryProperties: ['PGM-PROP-A-061: requiredDuration'],
    summary:
      'Separates environment (Workplace, Laboratory, Clinical, Simulation, Research, Community, Field) from opportunity type and delivery mode.',
  },
  {
    domain: 'F',
    name: 'Remuneration & Marketplace Eligibility',
    ctdlClasses: ['ceterms:FinancialAssistanceProfile', 'ceterms:Offer'],
    schemaOrgTypes: ['schema:MonetaryAmount', 'schema:Offer'],
    preservedRegistryProperties: [],
    summary:
      'Models ExperientialLearningRemunerationProfile and enforces strict direct monetary compensation eligibility before public marketplace publication.',
  },
  {
    domain: 'G',
    name: 'Lifecycle, Participation, Assessment & Payment Performance',
    ctdlClasses: ['ceterms:AssessmentProfile', 'ceterms:VerificationServiceProfile'],
    schemaOrgTypes: ['schema:Action', 'schema:AssessAction'],
    preservedRegistryProperties: [],
    summary:
      'Maintains separate records for Publication, Application, Participation, Assessment, Learner Achievement, and actual Payment Performance.',
  },
  {
    domain: 'H',
    name: 'Quality Assurance, Evidence & Aggregate Outcomes',
    ctdlClasses: ['ceterms:QualityAssuranceAction', 'ceterms:AggregateDataProfile'],
    schemaOrgTypes: ['schema:ClaimReview', 'schema:Dataset'],
    preservedRegistryProperties: [],
    summary:
      'Models ExperientialLearningQualityProfile tiers while keeping aggregate cohort experiential outcomes in the Outcomes domain.',
  },
];

/* ==========================================================================
   VALIDATION HELPERS & BUSINESS RULES (PARTS 4, 6, 7, 9)
   ========================================================================== */

export function isQualifyingMonetaryCompensation(type: RemunerationType): boolean {
  return (QUALIFYING_MONETARY_COMPENSATION_TYPES as readonly string[]).includes(type);
}

export function evaluateMarketplaceEligibility(
  opportunity: ExperientialLearningOpportunity,
  remuneration?: ExperientialLearningRemunerationProfile,
  quality?: ExperientialLearningQualityProfile
): MarketplaceEligibilityEvaluation {
  const checks: MarketplaceEligibilityCheckItem[] = [];

  // Criterion 1: Unified opportunity identity & learning design present
  const hasCoreDesign =
    Boolean(opportunity.title.trim()) &&
    Boolean(opportunity.experienceType) &&
    Boolean(opportunity.learningEnvironment) &&
    Boolean(opportunity.deliveryMode) &&
    opportunity.learningActivities.length > 0 &&
    opportunity.learningObjectives.length > 0;
  checks.push({
    criterionId: 'MKT-01',
    label: 'Complete unified ExperientialLearningOpportunity record (Sections A–D)',
    passed: hasCoreDesign,
    reason: hasCoreDesign
      ? 'Title, controlled type/environment/delivery mode, activities, and objectives are populated.'
      : 'Missing core identification, controlled vocabularies, activities, or learning objectives.',
  });

  // Criterion 2: Identifiable Publisher / Learning Provider
  const hasPublisherOrProvider = opportunity.organisationalRoles.some(
    (r) =>
      (r.role === 'Opportunity publisher' || r.role === 'Learning provider') &&
      Boolean(r.organisationName.trim())
  );
  checks.push({
    criterionId: 'MKT-02',
    label: 'Identifiable Opportunity publisher / Learning provider',
    passed: hasPublisherOrProvider,
    reason: hasPublisherOrProvider
      ? 'Publisher/learning provider role is explicitly assigned.'
      : 'An identifiable Opportunity publisher or Learning provider organisation is required.',
  });

  // Criterion 3: Qualifying direct monetary compensation (never unpaid/reimbursement/in-kind)
  const qualifyingRemunType = remuneration
    ? isQualifyingMonetaryCompensation(remuneration.remunerationType) &&
      remuneration.isDirectMonetaryCompensation
    : false;
  checks.push({
    criterionId: 'MKT-03',
    label: 'Qualifying direct monetary compensation (Wages, Salary, Stipend, Cash Allowance, Honorarium, Project payment)',
    passed: qualifyingRemunType,
    reason: remuneration
      ? qualifyingRemunType
        ? `Qualifies via direct monetary type "${remuneration.remunerationType}".`
        : `Non-qualifying remuneration "${remuneration.remunerationType}" cannot be published on the public remunerated marketplace (remains valid in internal ProgMap knowledge model).`
      : 'No ExperientialLearningRemunerationProfile attached.',
  });

  // Criterion 4: Defined learner entitlement (not speculative/discretionary)
  const hasEntitlement = Boolean(remuneration?.hasDefinedLearnerEntitlement);
  checks.push({
    criterionId: 'MKT-04',
    label: 'Defined learner entitlement (non-speculative, non-discretionary)',
    passed: hasEntitlement,
    reason: hasEntitlement
      ? 'Remuneration profile establishes a defined learner entitlement.'
      : 'Speculative, discretionary, or undefined payments do not establish learner entitlement.',
  });

  // Criterion 5: Identifiable Payer organisation (in remuneration profile & organisational roles)
  const hasPayerRole = opportunity.organisationalRoles.some(
    (r) => r.role === 'Payer' && Boolean(r.organisationName.trim())
  );
  const hasPayer = Boolean(remuneration?.payerOrganisationName?.trim()) && hasPayerRole;
  checks.push({
    criterionId: 'MKT-05',
    label: 'Identifiable Payer organisation',
    passed: hasPayer,
    reason: hasPayer
      ? `Payer identified as ${remuneration?.payerOrganisationName}.`
      : 'Remunerated public listings must identify a named Payer organisation in both the remuneration profile and organisational roles.',
  });

  // Criterion 6: Explicit amount/range, currency, frequency, and payment terms
  const hasTerms = Boolean(
    remuneration &&
      remuneration.amountOrRange.trim() &&
      remuneration.currency !== 'N/A' &&
      remuneration.paymentFrequencyOrBasis !== 'Not applicable (Unpaid / Non-monetary)' &&
      remuneration.paymentTerms.trim() &&
      remuneration.paymentConditions.trim()
  );
  checks.push({
    criterionId: 'MKT-06',
    label: 'Explicit amount/range, currency, payment frequency & clear payment terms',
    passed: hasTerms,
    reason: hasTerms
      ? `${remuneration?.currency} ${remuneration?.amountOrRange} (${remuneration?.paymentFrequencyOrBasis}).`
      : 'Amount/range, active currency, payment frequency, and payment terms must be specified.',
  });

  // Criterion 7: Provider confirmation & non-misleading classification
  const providerConfirmed = Boolean(remuneration?.providerConfirmed);
  checks.push({
    criterionId: 'MKT-07',
    label: 'Provider confirmation of remuneration & accurate classification',
    passed: providerConfirmed,
    reason: providerConfirmed
      ? 'Provider confirmed remuneration terms without conflating in-kind support as monetary pay.'
      : 'Provider confirmation of direct monetary compensation is pending or absent.',
  });

  // Criterion 8: Quality assurance & safeguarding baseline
  const qaCleared = Boolean(
    quality &&
      quality.safeguardingConfirmed &&
      opportunity.publicationStatus !== 'Draft' &&
      opportunity.publicationStatus !== 'Suspended' &&
      opportunity.publicationStatus !== 'Closed'
  );
  checks.push({
    criterionId: 'MKT-08',
    label: 'Quality assurance safeguarding & active publication lifecycle state',
    passed: qaCleared,
    reason: qaCleared
      ? `Safeguarding confirmed; quality tier: ${quality?.qualityTier}.`
      : quality && !quality.safeguardingConfirmed
      ? 'Safety & safeguarding baseline is not confirmed.'
      : `Current status (${opportunity.publicationStatus}) is Draft/Suspended/Closed and cannot appear in active marketplace listings.`,
  });

  const blockingReasons = checks.filter((c) => !c.passed).map((c) => `${c.criterionId}: ${c.reason}`);
  const isEligibleForPublicMarketplace = checks.every((c) => c.passed);

  let recommendedStatus: MarketplacePublicationStatus = opportunity.publicationStatus;
  if (!isEligibleForPublicMarketplace) {
    recommendedStatus =
      opportunity.publicationStatus === 'Draft' ||
      opportunity.publicationStatus === 'Suspended' ||
      opportunity.publicationStatus === 'Closed'
        ? opportunity.publicationStatus
        : 'Pending verification';
  } else if (
    opportunity.publicationStatus !== 'Published' &&
    opportunity.publicationStatus !== 'Eligible for publication'
  ) {
    recommendedStatus = 'Eligible for publication';
  }

  return {
    isEligibleForPublicMarketplace,
    recommendedStatus,
    checks,
    blockingReasons,
    summaryNote: isEligibleForPublicMarketplace
      ? 'Eligible for Public Remunerated Marketplace publication (all 8 criteria satisfied).'
      : 'Ineligible for Public Remunerated Marketplace; remains valid in ProgMap internal knowledge model & programme associations.',
  };
}

export interface OpportunityValidationReport {
  isValidKnowledgeModelRecord: boolean;
  errors: string[];
  warnings: string[];
  marketplaceEvaluation: MarketplaceEligibilityEvaluation;
}

export function validateOpportunityRecord(
  opportunity: ExperientialLearningOpportunity,
  remuneration?: ExperientialLearningRemunerationProfile,
  quality?: ExperientialLearningQualityProfile,
  associations: ExperientialLearningAssociation[] = [],
  validExperienceTypes: ExperientialType[] = []
): OpportunityValidationReport {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!opportunity.id.trim()) errors.push('Opportunity identifier is required.');
  if (!opportunity.title.trim()) errors.push('Opportunity title is required.');
  if (!opportunity.description.trim()) errors.push('Opportunity description is required.');
  if (validExperienceTypes.length > 0 && !validExperienceTypes.includes(opportunity.experienceType)) {
    errors.push(`Opportunity type "${opportunity.experienceType}" is outside the controlled vocabulary.`);
  }
  if (!LEARNING_ENVIRONMENTS.includes(opportunity.learningEnvironment)) {
    errors.push(`Learning environment "${opportunity.learningEnvironment}" is invalid.`);
  }
  if (!EXPERIENTIAL_DELIVERY_MODES.includes(opportunity.deliveryMode)) {
    errors.push(`Delivery mode "${opportunity.deliveryMode}" is invalid.`);
  }
  if (opportunity.learningActivities.length === 0) {
    errors.push('At least one controlled learning activity must be recorded.');
  }
  if (opportunity.learningObjectives.length === 0 || opportunity.expectedLearningOutcomes.length === 0) {
    errors.push('Learning design requires both learning objectives and expected learning outcomes.');
  }
  if (!opportunity.supervisionModel.trim() || !opportunity.safetyAndSafeguarding.trim()) {
    errors.push('Supervision model and safety/safeguarding arrangements are required.');
  }
  if (!opportunity.assessmentMethod.trim() || !opportunity.evidenceRequired.trim()) {
    errors.push('Assessment method and required evidence must be specified.');
  }

  // Organisational role rules (Part 3 & Part 9)
  const hasLearningOrPublisher = opportunity.organisationalRoles.some(
    (r) =>
      (r.role === 'Learning provider' || r.role === 'Opportunity publisher') &&
      Boolean(r.organisationName.trim())
  );
  if (!hasLearningOrPublisher) {
    errors.push('At least one Learning provider or Opportunity publisher role must be identified.');
  }

  // Remuneration classification consistency
  if (!remuneration) {
    errors.push('An ExperientialLearningRemunerationProfile must be linked to every opportunity.');
  } else {
    const qualifying = isQualifyingMonetaryCompensation(remuneration.remunerationType);
    if (remuneration.isDirectMonetaryCompensation !== qualifying) {
      errors.push(
        `Remuneration flag mismatch: "${remuneration.remunerationType}" cannot have isDirectMonetaryCompensation=${String(
          remuneration.isDirectMonetaryCompensation
        )}.`
      );
    }
    if (!qualifying && remuneration.hasDefinedLearnerEntitlement) {
      warnings.push(
        `Non-qualifying compensation "${remuneration.remunerationType}" is marked as having monetary entitlement; marketplace rules still reject non-monetary/reimbursement-only compensation.`
      );
    }
    if (qualifying && !opportunity.organisationalRoles.some((r) => r.role === 'Payer')) {
      errors.push('Directly remunerated opportunities must explicitly assign a Payer organisational role.');
    }
  }

  // Quality verification rule (Part 7 & Part 9): provider submission cannot self-promote
  if (!quality) {
    errors.push('An ExperientialLearningQualityProfile must be linked to every opportunity.');
  } else {
    if (quality.qualityTier === 'Independently verified quality' && !quality.independentlyVerified) {
      errors.push(
        'Quality tier cannot be "Independently verified quality" without independent verification sign-off.'
      );
    }
    if (quality.qualityTier === 'Demonstrated quality' && !quality.demonstratedFromOutcomes) {
      errors.push(
        'Quality tier cannot be "Demonstrated quality" without verified learner achievement/outcome evidence.'
      );
    }
  }

  // Many-to-many association check
  const linkedAssocs = associations.filter((a) => a.opportunityId === opportunity.id);
  if (linkedAssocs.length === 0) {
    warnings.push(
      'This opportunity has no ExperientialLearningAssociation linking it to a programme yet.'
    );
  }

  const marketplaceEvaluation = evaluateMarketplaceEligibility(opportunity, remuneration, quality);

  // Rule: Cannot be marked Published in public marketplace if eligibility fails
  if (
    opportunity.publicationStatus === 'Published' &&
    !marketplaceEvaluation.isEligibleForPublicMarketplace
  ) {
    errors.push(
      'Business rule violation: An opportunity that fails public marketplace eligibility cannot hold status "Published".'
    );
  }

  return {
    isValidKnowledgeModelRecord: errors.length === 0,
    errors,
    warnings,
    marketplaceEvaluation,
  };
}

export function validateQualityProfileSubmission(
  requestedTier: QualityTier,
  isProviderSubmissionOnly: boolean,
  independentlyVerified: boolean,
  demonstratedFromOutcomes: boolean
): { effectiveTier: QualityTier; adjusted: boolean; note: string } {
  if (isProviderSubmissionOnly) {
    return {
      effectiveTier: 'Provider-declared quality',
      adjusted: requestedTier !== 'Provider-declared quality',
      note: 'Provider submission alone always records "Provider-declared quality". Independent verification or outcomes demonstration requires external review.',
    };
  }
  if (requestedTier === 'Demonstrated quality' && !demonstratedFromOutcomes) {
    return {
      effectiveTier: independentlyVerified ? 'Independently verified quality' : 'Provider-declared quality',
      adjusted: true,
      note: 'Demonstrated quality requires verified outcome/achievement records.',
    };
  }
  if (requestedTier === 'Independently verified quality' && !independentlyVerified) {
    return {
      effectiveTier: 'Provider-declared quality',
      adjusted: true,
      note: 'Independently verified quality requires explicit third-party reviewer confirmation.',
    };
  }
  return {
    effectiveTier: requestedTier,
    adjusted: false,
    note: `Quality tier validated as ${requestedTier}.`,
  };
}

export interface RegistryIntegritySummary {
  totalProgrammes: number;
  educationalProgrammesCount: number;
  educationalProgrammesWithAssociation: number;
  missingEducationalProgrammeIds: string[];
  totalAssociations: number;
  optionalCourseAssociationsCount: number;
  multiProgrammeOpportunities: { opportunityId: string; programmeCount: number }[];
  knowledgeModelValidCount: number;
  marketplaceEligibleCount: number;
  marketplacePublishedCount: number;
  unpaidOrNonQualifyingValidCount: number;
  lifecycleSeparationChecksPassed: boolean;
}

export function auditExperientialRegistryIntegrity(params: {
  programmes: Programme[];
  opportunities: ExperientialLearningOpportunity[];
  associations: ExperientialLearningAssociation[];
  courseAssociations: CourseLearningAssociation[];
  remunerationProfiles: Record<string, ExperientialLearningRemunerationProfile>;
  qualityProfiles: Record<string, ExperientialLearningQualityProfile>;
  publications: OpportunityPublication[];
  applications: LearnerApplicationRecord[];
  participations: LearnerParticipationRecord[];
  assessments: LearningAssessmentRecord[];
  achievements: ExperientialLearnerAchievementRecord[];
  paymentPerformances: PaymentPerformanceRecord[];
  validExperienceTypes: ExperientialType[];
}): RegistryIntegritySummary {
  const {
    programmes,
    opportunities,
    associations,
    courseAssociations,
    remunerationProfiles,
    qualityProfiles,
    publications,
    applications,
    participations,
    assessments,
    achievements,
    paymentPerformances,
    validExperienceTypes,
  } = params;

  const educational = programmes.filter((p) => p.category === 'Educational Programmes');
  const missingEducationalProgrammeIds = educational
    .filter((p) => !associations.some((a) => a.programmeId === p.id))
    .map((p) => p.id);

  // Count opportunities shared across >= 2 programmes via separate ExperientialLearningAssociation records
  const oppAssocCounts = new Map<string, Set<string>>();
  for (const assoc of associations) {
    if (!assoc.opportunityId) continue;
    const set = oppAssocCounts.get(assoc.opportunityId) ?? new Set<string>();
    set.add(assoc.programmeId);
    oppAssocCounts.set(assoc.opportunityId, set);
  }
  const multiProgrammeOpportunities = Array.from(oppAssocCounts.entries())
    .filter(([, set]) => set.size > 1)
    .map(([opportunityId, set]) => ({ opportunityId, programmeCount: set.size }));

  let knowledgeModelValidCount = 0;
  let marketplaceEligibleCount = 0;
  let marketplacePublishedCount = 0;
  let unpaidOrNonQualifyingValidCount = 0;

  for (const opp of opportunities) {
    const rem = remunerationProfiles[opp.remunerationProfileId];
    const qual = qualityProfiles[opp.qualityProfileId];
    const report = validateOpportunityRecord(opp, rem, qual, associations, validExperienceTypes);
    if (report.isValidKnowledgeModelRecord) {
      knowledgeModelValidCount += 1;
      if (!report.marketplaceEvaluation.isEligibleForPublicMarketplace) {
        unpaidOrNonQualifyingValidCount += 1;
      }
    }
    if (report.marketplaceEvaluation.isEligibleForPublicMarketplace) {
      marketplaceEligibleCount += 1;
    }
    if (opp.publicationStatus === 'Published' && report.marketplaceEvaluation.isEligibleForPublicMarketplace) {
      marketplacePublishedCount += 1;
    }
  }

  // Verify separate lifecycle collections are populated & referentially sound
  const oppIds = new Set(opportunities.map((o) => o.id));
  const lifecycleSeparationChecksPassed =
    publications.every((p) => oppIds.has(p.opportunityId)) &&
    applications.every((a) => oppIds.has(a.opportunityId)) &&
    participations.every((p) => oppIds.has(p.opportunityId)) &&
    assessments.every((a) => oppIds.has(a.opportunityId)) &&
    achievements.every((a) => oppIds.has(a.opportunityId)) &&
    paymentPerformances.every((p) => oppIds.has(p.opportunityId));

  return {
    totalProgrammes: programmes.length,
    educationalProgrammesCount: educational.length,
    educationalProgrammesWithAssociation:
      educational.length - missingEducationalProgrammeIds.length,
    missingEducationalProgrammeIds,
    totalAssociations: associations.length,
    optionalCourseAssociationsCount: courseAssociations.length,
    multiProgrammeOpportunities,
    knowledgeModelValidCount,
    marketplaceEligibleCount,
    marketplacePublishedCount,
    unpaidOrNonQualifyingValidCount,
    lifecycleSeparationChecksPassed,
  };
}
