export type ProgrammeCategory =
  | 'Educational Programmes'
  | 'Occupational Programmes'
  | 'Professional Programmes'
  | 'Certification Programmes';

export type StudyMode = 'Full-time' | 'Part-time' | 'Online' | 'Hybrid' | 'Flexible';

export type QualificationLevel =
  | 'Certificate'
  | 'Diploma'
  | 'National Diploma'
  | 'Higher National Diploma'
  | "Bachelor's Degree"
  | 'Postgraduate Diploma'
  | "Master's Degree"
  | 'Doctoral Degree';

export type DurationBucket =
  | 'Under 3 months'
  | '3–6 months'
  | '7–12 months'
  | '1–2 years'
  | '3+ years';

export type ProficiencyLevel = 'Foundation' | 'Intermediate' | 'Applied Mastery';

export type RequirementObligation = 'Mandatory' | 'Optional' | 'Recommended';

export type CredentialCategory =
  | 'Educational Qualification'
  | 'NSQ / NSQF-Aligned Award'
  | 'International Skills-Based Certification'
  | 'Industry Certification'
  | 'Professional Certification'
  | 'Professional Membership / Recognition';

export type CredentialMandateOrigin =
  | 'Official Programme Requirement'
  | 'ProgMap Illustrative Policy Design'
  | 'Optional Pathway'
  | 'Post-Completion Progression Route';

export type VerificationStatus =
  | 'Illustrative demonstration data'
  | 'Institution-reported, not independently verified'
  | 'Source provided, not independently verified'
  | 'Source provided, pending verification'
  | 'Verified against cited source'
  | 'Verified against cited evidence'
  | 'Incomplete reporting'
  | 'Outdated reporting'
  | 'Pending review'
  | 'Outdated information';

/* ==========================================================================
   REVIEWED PROGMAP EXPERIENTIAL LEARNING OPPORTUNITY MODEL
   Foundation: CTDL & Schema.org across Knowledge Graph Domains A–H
   Preserved Registry Properties:
   - PGM-PROP-B-005
   - PGM-PROP-B-006
   - PGM-PROP-B-007
   - PGM-PROP-A-061: requiredDuration
   ========================================================================== */

export type KnowledgeGraphDomainCode = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H';

export interface KnowledgeGraphDomainDescriptor {
  domain: KnowledgeGraphDomainCode;
  name: string;
  ctdlClasses: string[];
  schemaOrgTypes: string[];
  preservedRegistryProperties: string[];
  summary: string;
}

export type ExperientialTaxonomyGroup =
  | 'Workplace-based learning'
  | 'Field-based and applied learning'
  | 'Project-based and enterprise learning';

/** Controlled Vocabulary 1: Opportunity Type (unified axis — never subclassed) */
export type ExperientialType =
  | 'Internship'
  | 'Industrial Attachment (SIWES)'
  | 'Apprenticeship'
  | 'Cooperative Education'
  | 'Work-Integrated Learning'
  | 'Clinical Placement'
  | 'Teaching Practice'
  | 'Professional Practice Placement'
  | 'Fieldwork'
  | 'Community-Based Learning'
  | 'Service Learning'
  | 'Agricultural Field Practice'
  | 'Laboratory-Based Practical Learning'
  | 'Studio Practice'
  | 'Simulation-Based Practical Learning'
  | 'Capstone / Industry Project'
  | 'Industry-Sponsored Project'
  | 'Enterprise Project'
  | 'Entrepreneurship Practice'
  | 'Product Development Project'
  | 'Applied Research Project';

/** Controlled Vocabulary 2: Learning Environment (orthogonal to opportunity type) */
export type LearningEnvironmentType =
  | 'Workplace'
  | 'Laboratory'
  | 'Clinical environment'
  | 'Research environment'
  | 'Simulation environment'
  | 'Community environment'
  | 'Field environment'
  | 'Studio / Workshop'
  | 'Virtual / Cloud sandbox';

/** Controlled Vocabulary 3: Delivery Mode */
export type ExperientialDeliveryMode =
  | 'On-site'
  | 'Remote / Online'
  | 'Hybrid'
  | 'Simulated / Lab'
  | 'Field-based'
  | 'Block release';

/** Controlled Vocabulary 4: Learning Activities (multiple per opportunity) */
export type LearningActivityType =
  | 'Supervised task execution'
  | 'Structured laboratory experimentation'
  | 'Simulated clinical or technical drill'
  | 'Field data collection & enumeration'
  | 'Industry brief prototyping & code review'
  | 'Observed classroom instruction'
  | 'Community service & civic reflection'
  | 'Equipment commissioning & safety audit'
  | 'Research trial monitoring & analysis'
  | 'Case clinic & working-paper review';

/** Controlled Vocabulary 5: Organisational Roles (independently identifiable) */
export type OrganisationalRoleType =
  | 'Opportunity publisher'
  | 'Learning provider'
  | 'Host organisation'
  | 'Supervising organisation'
  | 'Assessment organisation'
  | 'Payer'
  | 'Partner organisation';

export interface OpportunityOrganisationRole {
  id: string;
  role: OrganisationalRoleType;
  organisationId?: string;
  organisationName: string;
  organisationType: string;
  locationLabel?: string;
  responsibilityNote: string;
  isVerifiedEntity: boolean;
}

export interface ExperientialLearningType {
  id: string;
  name: ExperientialType;
  group: ExperientialTaxonomyGroup;
  description: string;
  typicalSetting: string;
  defaultEnvironment: LearningEnvironmentType;
}

export type HostOrganisationType =
  | 'Private sector employer'
  | 'Public sector organisation'
  | 'Non-governmental organisation'
  | 'Hospital or healthcare facility'
  | 'Research institution'
  | 'Small and medium enterprise'
  | 'Social enterprise'
  | 'Community organisation'
  | 'Tertiary institution / Lab facility'
  | 'Other workplace host';

export interface ExperientialLearningEvidence {
  id: string;
  sourceOrganisation: string;
  sourceReference: string;
  dateOfSource: string;
  verificationStatus: VerificationStatus;
  reviewerNote: string;
}

export interface ExperientialLearningHost {
  id: string;
  name: string;
  organisationType: HostOrganisationType;
  industry: string;
  location: ProgrammeLocation;
  description: string;
  website?: string;
  contactInfo?: string;
  evidence: ExperientialLearningEvidence;
  isDemonstrationData: boolean;
}

export interface ExperientialLearningEligibility {
  minProgrammeStage: string;
  requiredBackground: string;
  additionalConditions: string;
}

export interface ExperientialLearningAssessment {
  assessmentMethod: string;
  completionCondition: string;
  evidenceRequired: string;
}

export interface ProgrammeLocation {
  city: string;
  state: string;
  country: string;
}

/* ==========================================================================
   PART 4: REMUNERATION & MARKETPLACE ELIGIBILITY MODEL
   Explicitly named ExperientialLearningRemunerationProfile (replaces StipendProfile)
   ========================================================================== */

export type QualifyingMonetaryCompensationType =
  | 'Wages'
  | 'Salary'
  | 'Stipend'
  | 'Direct cash allowance'
  | 'Honorarium'
  | 'Project-based monetary payment';

export type NonQualifyingCompensationType =
  | 'Unpaid'
  | 'Reimbursement-only'
  | 'Transport or accommodation in kind'
  | 'Meals in kind'
  | 'Equipment / non-cash benefits'
  | 'Certificate or training benefit'
  | 'Possible future employment prospect'
  | 'Discretionary / undefined payment';

export type RemunerationType =
  | QualifyingMonetaryCompensationType
  | NonQualifyingCompensationType;

export type PaymentFrequencyOrBasis =
  | 'Monthly'
  | 'Weekly'
  | 'Bi-weekly'
  | 'Milestone / Project completion'
  | 'Per session / Rotation'
  | 'Lump-sum'
  | 'Reimbursement on receipt'
  | 'Not applicable (Unpaid / Non-monetary)';

export interface ExperientialLearningRemunerationProfile {
  id: string;
  opportunityId: string;
  remunerationType: RemunerationType;
  isDirectMonetaryCompensation: boolean;
  amountOrRange: string;
  minAmountValue?: number;
  maxAmountValue?: number;
  currency: 'NGN' | 'USD' | 'N/A';
  paymentFrequencyOrBasis: PaymentFrequencyOrBasis;
  paymentConditions: string;
  hasDefinedLearnerEntitlement: boolean;
  payerOrganisationId?: string;
  payerOrganisationName: string;
  providerConfirmed: boolean;
  paymentTerms: string;
  classificationNote: string;
}

export type MarketplacePublicationStatus =
  | 'Draft'
  | 'Pending verification'
  | 'Eligible for publication'
  | 'Published'
  | 'Suspended'
  | 'Closed';

export interface MarketplaceEligibilityCheckItem {
  criterionId: string;
  label: string;
  passed: boolean;
  reason: string;
}

export interface MarketplaceEligibilityEvaluation {
  isEligibleForPublicMarketplace: boolean;
  recommendedStatus: MarketplacePublicationStatus;
  checks: MarketplaceEligibilityCheckItem[];
  blockingReasons: string[];
  summaryNote: string;
}

/* ==========================================================================
   PART 7: QUALITY ASSURANCE & VERIFICATION PROFILE
   ========================================================================== */

export type QualityTier =
  | 'Provider-declared quality'
  | 'Independently verified quality'
  | 'Demonstrated quality';

export type QualityDimensionKey =
  | 'providerIdentity'
  | 'learningDesign'
  | 'supervision'
  | 'assessment'
  | 'learnerSupport'
  | 'safetySafeguarding'
  | 'learningOutcomes'
  | 'qualityMonitoring';

export interface QualityEvidenceCheck {
  dimension: QualityDimensionKey;
  label: string;
  status: 'Verified' | 'Declared only' | 'Evidence missing' | 'Demonstrated via records';
  evidenceSummary: string;
  lastReviewedDate?: string;
}

export interface ExperientialLearningQualityProfile {
  id: string;
  opportunityId: string;
  qualityTier: QualityTier;
  providerDeclaredAt: string;
  independentlyVerified: boolean;
  verifiedBy?: string;
  verifiedDate?: string;
  demonstratedFromOutcomes: boolean;
  safeguardingConfirmed: boolean;
  supervisionRatioOrStandard: string;
  qualityMonitoringMechanism: string;
  dimensionChecks: QualityEvidenceCheck[];
  reviewerNote: string;
}

/* ==========================================================================
   PART 2: PROGRAMME-OPPORTUNITY & OPTIONAL COURSE ASSOCIATIONS
   Many-to-many without duplicating ExperientialLearningOpportunity
   ========================================================================== */

export interface ExperientialLearningAssociation {
  id: string;
  programmeId: string;
  requirementId?: string;
  opportunityId?: string;
  courseLearningAssociationId?: string;
  associationKind: 'Requirement-only' | 'Requirement-and-Opportunity' | 'Enrichment-Opportunity';
  programmeSpecificRelevance: string;
  programmeSpecificEligibility: string;
  availableLearnerPlacesAllocation?: string;
  requiredDuration: string; // Preserved registry property: PGM-PROP-A-061: requiredDuration
  participationConditions: string;
  registryPropertyRefs: string[]; // e.g., ['PGM-PROP-B-005', 'PGM-PROP-B-006', 'PGM-PROP-B-007', 'PGM-PROP-A-061']
  isDemonstrationData: boolean;
}

export interface CourseLearningAssociation {
  id: string;
  courseOrModuleId: string;
  programmeId: string;
  opportunityId?: string;
  requirementId?: string;
  integrationNote: string;
  creditAlignment: string;
}

/* --- Core Relational Entities (Prompts 3 & 5) --- */

export interface ProgrammeProvider {
  id: string;
  name: string;
  providerType: string;
  location: ProgrammeLocation;
  overview: string;
  isDemonstrationData: boolean;
}

export interface Skill {
  id: string;
  name: string;
  domain: string;
  description: string;
}

export interface Competency {
  id: string;
  name: string;
  domain: string;
  standardDescription: string;
}

export interface ProgrammeLearningOutcome {
  id: string;
  programmeId: string;
  knowledgeArea: string;
  statement: string;
  skillIds: string[];
  competencyIds: string[];
}

export interface CourseOrModule {
  id: string;
  programmeId: string;
  code: string;
  title: string;
  description: string;
  knowledgeArea: string;
  periodLabel: string;
  credits?: string;
  learningOutcomeIds: string[];
  skillIds: string[];
  competencyIds: string[];
}

export interface Credential {
  id: string;
  name: string;
  category: CredentialCategory;
  awardingOrganisation: string;
  level?: string;
  overview: string;
  isDemonstrationData: boolean;
}

export interface ProgrammeCredentialRelationship {
  id: string;
  programmeId: string;
  credentialId: string;
  obligation: RequirementObligation | 'Progression Route';
  mandateOrigin: CredentialMandateOrigin;
  awardedBy: 'Awarded directly by programme provider' | 'Awarded by external organisation';
  assessmentRequirement: string;
  relationshipSummary: string;
}

/**
 * Programme-level experiential requirement.
 * Distinct from provider-offered ExperientialLearningOpportunity records.
 * Preserves registry properties PGM-PROP-B-005, PGM-PROP-B-006, PGM-PROP-B-007, PGM-PROP-A-061: requiredDuration.
 */
export interface ExperientialLearningRequirement {
  id: string;
  programmeId: string;
  experienceType: ExperientialType;
  learningEnvironment?: LearningEnvironmentType;
  title: string;
  description?: string;
  obligation: RequirementObligation;
  expectedDuration: string; // Maps to PGM-PROP-A-061: requiredDuration
  requiredDuration: string; // Explicit preserved property alias
  timing: string;
  minParticipationExpectations?: string;
  requiredLearningOutcomes?: string[];
  skillIds: string[];
  competencyIds: string[];
  assessmentRequirement: string;
  completionConditions?: string;
  evidenceRequirements?: string;
  assessmentDetails?: ExperientialLearningAssessment;
  registryPropertyRefs?: string[];
}

export interface ExperientialLearningProvision {
  id: string;
  programmeId: string;
  requirementId: string;
  providerId?: string;
  providerName?: string;
  title?: string;
  description?: string;
  experienceType?: ExperientialType;
  deliveryArrangement?: string;
  providerOrganisesOrFacilitates: boolean;
  learnerSourcesIndependently: boolean;
  partnerHostId?: string;
  expectedCapacity?: string;
  facilitationSummary: string;
  supervisionModel: string;
  assessmentArrangements?: string;
  fundingOrSupport?: string;
  provisionStatus?: 'Active (Demo Model)' | 'Cohort-Scheduled (Demo)' | 'Information not provided';
  evidence?: ExperientialLearningEvidence;
}

/**
 * UNIFIED CLASS: ExperientialLearningOpportunity
 * Covers ALL structured, intentional, provider-offered experiential learning opportunities
 * (Simulation, Lab, SIWES, Internship, Apprenticeship, Clinical, Fieldwork, Service learning,
 * Capstone, Research, Teaching practice, etc.) — NOT limited to paid or workplace placements.
 *
 * Notice: Aggregate learner access/completion outcomes are NOT properties of this class;
 * they belong in the Learner Achievements & Outcomes domain (outcomesData.ts).
 */
export interface ExperientialLearningOpportunity {
  id: string;
  // Section A: Identification
  title: string;
  experienceType: ExperientialType;
  description: string;
  learningActivities: LearningActivityType[];
  // Section B: Learning Design
  learningObjectives: string[];
  expectedLearningOutcomes: string[];
  skillIds: string[];
  competencyIds: string[];
  // Section C: Participation
  availablePositions?: string;
  totalPlacesCapacity?: number;
  eligibility: ExperientialLearningEligibility;
  duration: string;
  requiredDuration: string; // Preserved registry alignment (PGM-PROP-A-061)
  durationBucket?: DurationBucket;
  startDateLabel?: string;
  endDateLabel?: string;
  applicationDeadline?: string;
  deadlineCategory?: 'Upcoming (Demo)' | 'Cohort-Scheduled (Demo)' | 'Not applicable (Demo)';
  applicationInstructions: string;
  applicationUrl?: string;
  // Section D: Learning Environment & Delivery
  learningEnvironment: LearningEnvironmentType;
  deliveryMode: ExperientialDeliveryMode;
  deliveryArrangement: string;
  locationLabel: string;
  location?: ProgrammeLocation;
  equipmentOrFacilityRequirements?: string;
  // Part 3: Organisational Roles (independently identifiable)
  organisationalRoles: OpportunityOrganisationRole[];
  hostId?: string;
  hostName?: string;
  hostType?: HostOrganisationType;
  hostSector: string;
  // Section E: Supervision & Support
  supervisionModel: string;
  learnerSupportArrangements: string;
  safetyAndSafeguarding: string;
  // Section F: Assessment & Credential Linkage (per-opportunity design, not aggregate results)
  assessmentMethod: string;
  completionCondition: string;
  evidenceRequired: string;
  linkedCredentialIds?: string[];
  // Section G: Compensation (linked to ExperientialLearningRemunerationProfile)
  remunerationProfileId: string;
  compensationOrSupport: string;
  // Section H: Quality Assurance & Publication Governance
  qualityProfileId: string;
  publicationStatus: MarketplacePublicationStatus;
  opportunityStatus?: 'Illustrative demo opportunity' | 'Upcoming cohort (Demo)' | 'Closed (Demo)';
  availabilityNote: string;
  evidence?: ExperientialLearningEvidence;
  // Backward-compatible programme reference arrays (authoritative many-to-many lives in ExperientialLearningAssociation)
  programmeId: string;
  relatedProgrammeIds?: string[];
  relatedRequirementIds?: string[];
  knowledgeGraphDomains: KnowledgeGraphDomainCode[];
  isDemonstrationData: boolean;
}

/* ==========================================================================
   PART 6: SEPARATE LIFECYCLE & TRANSACTIONAL RECORDS
   Strict conceptual boundaries:
   Opportunity != Publication != Application != Participation != Assessment != Achievement
   Declared Remuneration Profile != Actual Payment Performance
   ========================================================================== */

export interface OpportunityPublication {
  id: string;
  opportunityId: string;
  channel: 'Public Remunerated Marketplace' | 'Internal Programme Catalogue';
  status: MarketplacePublicationStatus;
  publishedAt?: string;
  reviewedBy?: string;
  eligibilityPassed: boolean;
  eligibilitySummary: string;
  visibleProgrammeAssociationIds: string[];
  isDemonstrationData: boolean;
}

export interface LearnerApplicationRecord {
  id: string;
  opportunityId: string;
  associationId: string;
  programmeId: string;
  applicantCohortRef: string; // Synthetic anonymised cohort reference (zero PII)
  submittedDate: string;
  applicationStatus: 'Submitted' | 'Shortlisted' | 'Accepted' | 'Waitlisted' | 'Withdrawn' | 'Declined';
  eligibilityVerified: boolean;
  notes: string;
  isDemonstrationData: boolean;
}

export interface LearnerParticipationRecord {
  id: string;
  opportunityId: string;
  applicationId: string;
  programmeId: string;
  cohortRef: string;
  commencedDate?: string;
  expectedEndDate?: string;
  actualEndDate?: string;
  participationStatus: 'Enrolled / Scheduled' | 'Active' | 'Completed participation' | 'Withdrew early' | 'Deferred';
  attendanceOrHoursLogged: string;
  supervisionCheckInsCompleted: number;
  note: string;
  isDemonstrationData: boolean;
}

export interface LearningAssessmentRecord {
  id: string;
  opportunityId: string;
  participationId: string;
  programmeId: string;
  assessmentOrganisationName: string;
  assessmentDate: string;
  assessmentMethod: string;
  evidenceSubmitted: string;
  outcome: 'Passed / Met Standard' | 'Pending Moderation' | 'Resubmission Required' | 'Not Met';
  assessorNote: string;
  isDemonstrationData: boolean;
}

export interface ExperientialLearnerAchievementRecord {
  id: string;
  opportunityId: string;
  assessmentId: string;
  programmeId: string;
  cohortRef: string;
  achievementStatus: 'Outcomes Achieved' | 'Credential / Credit Awarded' | 'In Verification' | 'Not Achieved';
  verifiedSkillIds: string[];
  verifiedCompetencyIds: string[];
  credentialAwardedId?: string;
  awardedDate?: string;
  verificationStatus: VerificationStatus;
  isDemonstrationData: boolean;
}

export interface PaymentPerformanceRecord {
  id: string;
  opportunityId: string;
  remunerationProfileId: string;
  payerOrganisationName: string;
  reportingWindow: string;
  declaredRemunerationSummary: string;
  disbursementStatus: 'Disbursed on schedule (Demo)' | 'Partially delayed (Demo)' | 'Pending verification' | 'Not applicable (Unpaid / Non-monetary)';
  onTimePaymentRateNote: string;
  verifiedDisbursementEvidence: string;
  discrepancyNote?: string;
  isDemonstrationData: boolean;
}

/* --- Legacy / Outcomes Domain Summary Types --- */

export interface LearnerExperientialLearningSummary {
  id: string;
  reportingPeriod: string;
  programmeId: string;
  experienceType: ExperientialType;
  eligibleLearners: number;
  expectedToParticipate: number;
  commencedCount: number;
  completedCount: number;
  didNotCompleteCount: number;
  commencementRatePct: number;
  completionAmongCommencedPct: number;
  assessmentSummary: string;
  evidence: ExperientialLearningEvidence;
  isDemonstrationData: boolean;
}

export interface ExperientialLearningOutcome {
  id: string;
  reportingPeriod: string;
  cohortLabel: string;
  experienceType?: ExperientialType;
  eligibleLearners: number;
  commencedCount: number;
  completedCount: number;
  commencementRatePct: number;
  completionRateAmongCommencedPct: number;
  verificationStatus: VerificationStatus;
}

export interface Occupation {
  id: string;
  title: string;
  roleDescription: string;
  typicalProgression: string;
}

export interface Industry {
  id: string;
  name: string;
  sectorContext: string;
}

export interface ProgrammeOccupationRelationship {
  programmeId: string;
  occupationId: string;
  pathwayRelevance: 'Primary Target Role' | 'Related Progression Role';
  notes: string;
}

export interface ProgrammeIndustryRelationship {
  programmeId: string;
  industryId: string;
  relevanceNote: string;
}

export interface LearnerAchievementSummary {
  id: string;
  programmeId: string;
  category:
    | 'Educational credential attainment'
    | 'Skills-based credential attainment'
    | 'Professional credential attainment'
    | 'Experiential learning participation'
    | 'Experiential learning completion'
    | 'Programme completion'
    | 'Graduate progression and employment outcomes';
  programmeExpectation: string;
  reportedIllustrativeResult: string;
  cohortContext: string;
  verificationStatus: VerificationStatus;
}

export interface ProgrammeOutcome {
  id: string;
  programmeId: string;
  reportingWindow: string;
  cohortSizeSample: number;
  completionRatePct: number;
  employmentOrTransitionRatePct: number;
  furtherStudyRatePct: number;
  medianTimeToPlacementMonths: number;
  primaryDestinations: string[];
  methodologyNote: string;
  verificationStatus: VerificationStatus;
}

export interface EvidenceRecord {
  id: string;
  programmeId: string;
  informationItem: string;
  sourceOrganisation: string;
  sourceReference: string;
  dateOfSource: string;
  responsibleContributor: string;
}

export interface VerificationRecord {
  id: string;
  evidenceRecordId: string;
  lastCheckedDate: string;
  status: VerificationStatus;
  reviewerNote: string;
}

/* --- Legacy / Compatibility Helper Types --- */

export interface SkillCompetency {
  name: string;
  domain: string;
  proficiencyLevel: ProficiencyLevel;
}

export interface ExperientialComponent {
  required: boolean;
  format: string;
  duration: string;
  creditsOrHours: string;
  description: string;
  hostTypes: string[];
  workplaceReadinessFocus: string[];
}

export interface IllustrativeOutcomes {
  cohortSizeSample: number;
  reportingWindow: string;
  completionRatePct: number;
  employmentOrTransitionRatePct: number;
  furtherStudyRatePct: number;
  medianTimeToPlacementMonths: number;
  primaryDestinations: string[];
  methodologyNote: string;
}

export interface Programme {
  id: string;
  code: string;
  title: string;
  category: ProgrammeCategory;
  description: string;
  providerId: string;
  providerName: string;
  providerType: string;
  location: ProgrammeLocation;
  qualificationLevel?: QualificationLevel;
  awardOrCredential: string;
  qualificationFrameworkLevel?: string;
  duration: string;
  durationMonths: number;
  durationBucket: DurationBucket;
  studyMode: StudyMode;
  entryRequirements: string;
  requiredSubjectsOrPriorQuals: string;
  requiredExperience?: string;
  relevantAssessments: string;
  additionalParticipationRequirements?: string;
  admissionOverview: string;
  educationalCompletionRequirements?: string;
  academicProgressionOptions?: string[];
  disciplineArea: string;
  whoItIsFor: string;
  educationalOutcomes: string[];
  skillsDeveloped: string[];
  competenciesDeveloped: string[];
  skillsAndCompetencies: SkillCompetency[];
  relatedOccupations: string[];
  relatedIndustries: string[];
  associatedCertifications: string[];
  relatedProgrammeIds: string[];
  experientialLearning?: ExperientialComponent;
  status: 'Active (Demo Record)' | 'Upcoming Cohort (Demo)';
  lastUpdated: string;
  dataSourceNote: string;
  isDemonstrationData: boolean;
  illustrativeFeeRangeNGN?: string;
  outcomesData?: IllustrativeOutcomes;
  featured?: boolean;
}

export interface SkillCareerCluster {
  id: string;
  industry: string;
  description: string;
  coreSkills: string[];
  occupations: {
    title: string;
    entryLevel: string;
    typicalSetting: string;
    demandContext: string;
  }[];
  programmeIds: string[];
}

export interface SearchSuggestion {
  label: string;
  kind:
    | 'Programme'
    | 'Opportunity'
    | 'Institution'
    | 'Skill'
    | 'Occupation'
    | 'Industry'
    | 'Credential';
  programmeId?: string;
  opportunityId?: string;
}

export type ProgrammeProviderSegment =
  | 'university'
  | 'polytechnic'
  | 'college-of-education'
  | 'technical-vocational'
  | 'professional-certification'
  | 'other-post-secondary';

export type PublicOpportunityCategoryKey =
  | 'all'
  | 'siwes-industrial'
  | 'internships'
  | 'service-learning'
  | 'field-placements'
  | 'apprenticeships'
  | 'graduate-trainee'
  | 'clinical-professional'
  | 'paid-project-based';

export interface ProgrammeFilterState {
  query: string;
  categories: ProgrammeCategory[];
  providerSegment?: '' | ProgrammeProviderSegment;
  discipline?: string;
  studyModes: StudyMode[];
  qualificationLevels: QualificationLevel[];
  state: string;
  city: string;
  durationBucket: '' | DurationBucket;
  providerId: string;
}

export type ProgrammeSortOption = 'relevance' | 'name-asc' | 'duration-asc';

export type AppRoute =
  | 'home'
  | 'explore'
  | 'institutions'
  | 'experiential'
  | 'learning-model'
  | 'outcomes'
  | 'skills'
  | 'credentials'
  | 'compare'
  | 'about'
  | 'investor-demo'
  | 'profile'
  | 'opportunity'
  | 'host'
  | 'not-found';

/* --- Prompt 6: Learner Achievements & Programme Outcomes Models --- */

export interface OutcomeReportingPeriod {
  id: string;
  label: string;
  startYear: number;
  endYear: number;
  methodologyVersion: string;
  methodologyNote: string;
  isConsistentWithPrior: boolean;
}

export interface OutcomeEvidence {
  id: string;
  reportingOrganisation: string;
  programmeId: string;
  reportingPeriodId: string;
  metricName: string;
  metricDefinition: string;
  numerator: number | null;
  denominator: number | null;
  denominatorLabel: string;
  calculatedValueLabel: string;
  measurementMethod: string;
  sourceDocument: string;
  sourceUrl?: string;
  sourcePublicationDate: string;
  dateSubmitted: string;
  dataQualityNotes: string;
}

export interface OutcomeVerification {
  id: string;
  evidenceId: string;
  status: VerificationStatus;
  lastCheckedDate: string;
  reviewerNote: string;
}

export interface LearnerCohort {
  id: string;
  programmeId: string;
  providerId: string;
  reportingPeriodId: string;
  cohortName: string;
  intakeSize: number;
  measurementBasisNote: string;
}

export interface ProgrammeProgressionSummary {
  id: string;
  cohortId: string;
  programmeId: string;
  providerId: string;
  reportingPeriodId: string;
  admittedOrEnrolled: number;
  activelyParticipating: number;
  completed: number;
  withdrew: number;
  stillInProgress: number;
  reportingNote: string;
  evidenceId: string;
}

export interface EducationalCredentialAchievement {
  id: string;
  programmeId: string;
  credentialId: string;
  awardingInstitution: string;
  reportingPeriodId: string;
  eligiblePopulation: number;
  completedRequirements: number;
  awardedCredential: number;
  awaitingAward: number;
  didNotObtain: number;
  note?: string;
  evidenceId: string;
}

export interface SkillsCredentialAchievement {
  id: string;
  programmeId: string;
  credentialId: string;
  issuer: string;
  frameworkOrScheme: string;
  qualificationLevel?: string;
  reportingPeriodId: string;
  eligibleLearners: number;
  assessedCount: number;
  passedCount: number;
  awardedCount: number;
  didNotAchieveCount: number;
  assessmentMethod: string;
  isPolicyDesignNote?: string;
  evidenceId: string;
}

export interface ProfessionalCredentialAchievement {
  id: string;
  programmeId: string;
  credentialId: string;
  professionalBody: string;
  reportingPeriodId: string;
  eligibleLearners: number;
  registeredCount: number;
  satAssessmentCount: number;
  passedCount: number;
  obtainedCredentialCount: number;
  obtainedMembershipOrRecognitionCount?: number;
  distinctionNote: string;
  evidenceId: string;
}

export interface ExperientialLearningAchievement {
  id: string;
  programmeId: string;
  requirementId: string;
  experienceType: ExperientialType;
  reportingPeriodId: string;
  eligibleLearners: number;
  commencedCount: number;
  completedCount: number;
  didNotCompleteCount: number;
  assessedCount: number;
  achievedOutcomesCount: number;
  assessmentSummary: string;
  evidenceId: string;
}

export interface SkillAchievement {
  id: string;
  programmeId: string;
  skillId: string;
  frameworkReference?: string;
  assessmentMethod: string;
  assessmentStandard: string;
  assessedCount: number;
  metStandardCount: number;
  didNotMeetCount: number;
  reportingPeriodId: string;
  evidenceId: string;
}

export interface CompetencyAchievement {
  id: string;
  programmeId: string;
  competencyId: string;
  frameworkReference?: string;
  assessmentMethod: string;
  assessmentStandard: string;
  assessedCount: number;
  metStandardCount: number;
  didNotMeetCount: number;
  reportingPeriodId: string;
  evidenceId: string;
}

export interface GraduateOutcome {
  id: string;
  programmeId: string;
  reportingPeriodId: string;
  graduatesInCohort: number | null;
  contactedOrSurveyed: number | null;
  employedCount: number | null;
  selfEmployedCount: number | null;
  furtherEducationCount: number | null;
  seekingEmploymentCount: number | null;
  unknownStatusCount: number | null;
  monthsAfterGraduation: number;
  primaryDestinations: string[];
  reportingCompletenessNote: string;
  evidenceId: string;
}

export interface OutcomeMetric {
  id: string;
  name: string;
  definition: string;
  numerator: number | null;
  denominator: number | null;
  denominatorLabel: string;
  ratePct: number | null;
  displayValue: string;
  reportingPeriodLabel: string;
  verificationStatus: VerificationStatus;
}
