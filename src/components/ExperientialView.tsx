import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Info,
  Layers,
  Plus,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  deduplicateById,
  evaluateExternalPublicHost,
  getOpportunityCategoryDatasetStatus,
  getOpportunityCategoryEntry,
  OPPORTUNITY_CATEGORY_REGISTRY,
} from '../data/categoryRegistry';
import { COMPETENCIES, SKILLS } from '../data/entities';
import {
  COURSE_LEARNING_ASSOCIATIONS,
  EXPERIENTIAL_ACHIEVEMENT_RECORDS,
  EXPERIENTIAL_ASSOCIATIONS,
  EXPERIENTIAL_HOSTS,
  EXPERIENTIAL_OPPORTUNITIES_EXTENDED,
  EXPERIENTIAL_TAXONOMY,
  getQualityProfileForOpportunity,
  getRemunerationProfileForOpportunity,
  HOST_ORGANISATION_TYPES,
  LEARNER_APPLICATIONS,
  LEARNER_PARTICIPATIONS,
  LEARNING_ASSESSMENTS,
  OPPORTUNITY_PUBLICATIONS,
  PAYMENT_PERFORMANCE_RECORDS,
  QUALITY_PROFILES,
  REMUNERATION_PROFILES,
} from '../data/experientialData';
import {
  EXPERIENTIAL_PROVISIONS,
  EXPERIENTIAL_REQUIREMENTS,
  PROGRAMME_MODULES,
} from '../data/programmeDetails';
import { DEMO_PROGRAMMES, DURATION_BUCKETS, PROGRAMME_CATEGORIES } from '../data/programmes';
import {
  ExperientialDeliveryMode,
  ExperientialLearningAssociation,
  ExperientialLearningOpportunity,
  ExperientialLearningQualityProfile,
  ExperientialLearningRemunerationProfile,
  ExperientialLearningRequirement,
  ExperientialTaxonomyGroup,
  ExperientialType,
  HostOrganisationType,
  LearningActivityType,
  LearningEnvironmentType,
  MarketplacePublicationStatus,
  PaymentFrequencyOrBasis,
  ProgrammeCategory,
  PublicOpportunityCategoryKey,
  QualityTier,
  RemunerationType,
  RequirementObligation,
} from '../types/programme';
import {
  doesOpportunityMatchPublicCategory,
  getEligiblePublicOpportunitiesForHost,
  isEligiblePublicOpportunity,
} from '../utils/discoveryFilters';
import { LearningModelTab } from '../utils/hashRouting';
import {
  computeOpportunityRelevanceScore,
  computeRequirementRelevanceScore,
  DEFAULT_SEARCH_PAGE_SIZE,
  fieldMatchesQuery,
  normalizeSearchQuery,
  paginateItems,
} from '../utils/searchHelpers';
import {
  ALL_REMUNERATION_TYPES,
  auditExperientialRegistryIntegrity,
  EXPERIENTIAL_DELIVERY_MODES,
  isQualifyingMonetaryCompensation,
  LEARNING_ACTIVITIES,
  LEARNING_ENVIRONMENTS,
  MARKETPLACE_PUBLICATION_STATUSES,
  PAYMENT_FREQUENCIES,
  PROGMAP_KNOWLEDGE_GRAPH_DOMAINS,
  QUALITY_TIERS,
  validateOpportunityRecord,
  validateQualityProfileSubmission,
} from '../utils/experientialValidation';
import { Breadcrumb } from './Breadcrumb';
import { ProgrammeCategoryLabel } from './discovery/ProgrammeCategoryLabel';
import { EditorialImage } from './EditorialImage';
import {
  doesOpportunityMatchCategoryCard,
  EXPERIENTIAL_CATEGORY_CARDS,
  ExperientialCategoryLanding,
} from './experiential/ExperientialCategoryLanding';
import { ExperientialOpportunityCard } from './experiential/ExperientialOpportunityCard';

function parseMinNumericAmount(amountOrRange?: string): number | null {
  if (!amountOrRange) return null;
  const match = amountOrRange.match(/(\d[\d,]*)/);
  if (!match) return null;
  const parsed = Number(match[1].replace(/,/g, ''));
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

function extractDeadlineMonth(deadline?: string): string {
  if (!deadline) return '';
  const match = deadline.match(/^(\d{4}-\d{2})/);
  return match ? match[1] : '';
}

function formatMonthLabel(ym: string): string {
  const [year, month] = ym.split('-');
  const monthNames = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];
  const idx = Number(month) - 1;
  return idx >= 0 && idx < 12 ? `${monthNames[idx]} ${year}` : ym;
}

interface ExperientialViewProps {
  viewSurface?: 'public' | 'internal-model';
  activeLearningModelTab?: LearningModelTab;
  onLearningModelTabChange?: (tab: LearningModelTab) => void;
  onOpenPublicMarketplace?: () => void;
  selectedPublicCategory?: PublicOpportunityCategoryKey;
  categorySelectionSeq?: number;
  initialSearchQuery?: string;
  onSearchQueryChange?: (query: string) => void;
  onSelectPublicCategory?: (category: PublicOpportunityCategoryKey) => void;
  customOpportunities?: ExperientialLearningOpportunity[];
  customRemunerations?: Record<string, ExperientialLearningRemunerationProfile>;
  customQualities?: Record<string, ExperientialLearningQualityProfile>;
  customAssociations?: ExperientialLearningAssociation[];
  customRequirements?: ExperientialLearningRequirement[];
  onAddSessionOpportunity?: (payload: {
    opportunity: ExperientialLearningOpportunity;
    remuneration: ExperientialLearningRemunerationProfile;
    quality: ExperientialLearningQualityProfile;
    associations: ExperientialLearningAssociation[];
  }) => void;
  onAddSessionRequirement?: (payload: {
    requirement: ExperientialLearningRequirement;
    association: ExperientialLearningAssociation;
  }) => void;
  onNavigateHome?: () => void;
  onSelectProgramme: (programmeId: string) => void;
  onSelectOpportunity: (opportunityId: string) => void;
  onSelectHost: (hostId: string) => void;
  onOpenOutcomesHub: () => void;
}

type WorkbenchHostSource = 'existing' | 'custom' | 'none';

type LifecycleDatasetTab =
  | 'publications'
  | 'applications'
  | 'participations'
  | 'assessments'
  | 'achievements'
  | 'payments';

const TAXONOMY_GROUPS: ExperientialTaxonomyGroup[] = [
  'Workplace-based learning',
  'Field-based and applied learning',
  'Project-based and enterprise learning',
];

type EligibilityFilterBucket =
  | ''
  | 'undergraduate'
  | 'tvet-polytechnic'
  | 'postgraduate'
  | 'professional-cert';

type OpportunitySortOption = 'relevance' | 'title-asc' | 'compensation-desc' | 'deadline-asc';

export const ExperientialView: React.FC<ExperientialViewProps> = ({
  viewSurface = 'public',
  activeLearningModelTab = 'categories',
  onLearningModelTabChange,
  onOpenPublicMarketplace,
  selectedPublicCategory = 'all',
  categorySelectionSeq = 0,
  initialSearchQuery = '',
  onSearchQueryChange,
  onSelectPublicCategory,
  customOpportunities = [],
  customRemunerations = {},
  customQualities = {},
  customAssociations = [],
  customRequirements = [],
  onAddSessionOpportunity,
  onAddSessionRequirement,
  onNavigateHome,
  onSelectProgramme,
  onSelectOpportunity,
  onSelectHost,
  onOpenOutcomesHub,
}) => {
  const isInternalSurface = viewSurface === 'internal-model';
  const [localInternalTab, setLocalInternalTab] =
    useState<LearningModelTab>(activeLearningModelTab);
  const internalTab = onLearningModelTabChange ? activeLearningModelTab : localInternalTab;
  const setInternalTab = (nextTab: LearningModelTab) => {
    setLocalInternalTab(nextTab);
    onLearningModelTabChange?.(nextTab);
  };

  useEffect(() => {
    setLocalInternalTab(activeLearningModelTab);
  }, [activeLearningModelTab]);

  // Internal Learning Model (Layer A) category browser state — completely separate from public marketplace
  const [internalCategoryCardId, setInternalCategoryCardId] = useState<string>('');
  const [internalBrowseAll, setInternalBrowseAll] = useState<boolean>(false);
  const [internalTypeFilter, setInternalTypeFilter] = useState<string>('');

  const [taxonomyOpen, setTaxonomyOpen] = useState(false);
  const [modelNotesOpen, setModelNotesOpen] = useState(false);
  const [categoryGuideOpen, setCategoryGuideOpen] = useState(false);
  const [advancedFiltersOpen, setAdvancedFiltersOpen] = useState(false);

  // Merge base data with session-created demo items and deduplicate by record ID
  const allOpportunities = useMemo(
    () => deduplicateById([...customOpportunities, ...EXPERIENTIAL_OPPORTUNITIES_EXTENDED]),
    [customOpportunities]
  );
  const allRemunerations = useMemo(
    () => ({ ...REMUNERATION_PROFILES, ...customRemunerations }),
    [customRemunerations]
  );
  const allQualities = useMemo(
    () => ({ ...QUALITY_PROFILES, ...customQualities }),
    [customQualities]
  );
  const allAssociations = useMemo(
    () => [...customAssociations, ...EXPERIENTIAL_ASSOCIATIONS],
    [customAssociations]
  );
  const allRequirements = useMemo(
    () => [...customRequirements, ...EXPERIENTIAL_REQUIREMENTS],
    [customRequirements]
  );

  // Public Opportunities Marketplace (Layer B) filters — strictly scoped to eligiblePublicOpportunities
  const [activePublicCategory, setActivePublicCategory] =
    useState<PublicOpportunityCategoryKey>(selectedPublicCategory);
  const [oppQuery, setOppQuery] = useState(initialSearchQuery);
  const [oppSortBy, setOppSortBy] = useState<OpportunitySortOption>('relevance');
  const [oppPage, setOppPage] = useState(1);
  const [oppType, setOppType] = useState('');
  const [oppDiscipline, setOppDiscipline] = useState('');
  const [oppSkill, setOppSkill] = useState('');
  const [oppMinAmount, setOppMinAmount] = useState('');
  const [oppPaymentFreq, setOppPaymentFreq] = useState('');
  const [oppDeadline, setOppDeadline] = useState('');
  const [oppEnvironment, setOppEnvironment] = useState<'' | LearningEnvironmentType>('');
  const [oppDeliveryMode, setOppDeliveryMode] = useState<'' | ExperientialDeliveryMode>('');
  const [oppQualityTier, setOppQualityTier] = useState<'' | QualityTier>('');
  const [oppIndustry, setOppIndustry] = useState('');
  const [oppState, setOppState] = useState('');
  const [oppProvider, setOppProvider] = useState('');
  const [oppProgrammeId, setOppProgrammeId] = useState('');
  const [oppHostType, setOppHostType] = useState('');
  const [oppDuration, setOppDuration] = useState('');
  const [oppEligibility, setOppEligibility] = useState<EligibilityFilterBucket>('');

  const updateOppQuery = (next: string) => {
    setOppQuery(next);
    onSearchQueryChange?.(next);
  };

  useEffect(() => {
    setOppQuery(initialSearchQuery);
  }, [initialSearchQuery]);

  const lastCatSeqRef = React.useRef(categorySelectionSeq);
  useEffect(() => {
    setActivePublicCategory(selectedPublicCategory);
    if (categorySelectionSeq !== lastCatSeqRef.current) {
      lastCatSeqRef.current = categorySelectionSeq;
      setCategoryGuideOpen(false);
      setOppQuery(initialSearchQuery);
      setOppSortBy('relevance');
      setOppPage(1);
      setOppType('');
      setOppDiscipline('');
      setOppSkill('');
      setOppMinAmount('');
      setOppPaymentFreq('');
      setOppDeadline('');
      setOppEnvironment('');
      setOppDeliveryMode('');
      setOppQualityTier('');
      setOppIndustry('');
      setOppState('');
      setOppProvider('');
      setOppProgrammeId('');
      setOppHostType('');
      setOppDuration('');
      setOppEligibility('');
    }
  }, [selectedPublicCategory, categorySelectionSeq, initialSearchQuery]);

  // Tab 2: Programme Requirements & Associations filters + Add Requirement demo state
  const [expQuery, setExpQuery] = useState('');
  const [expType, setExpType] = useState('');
  const [expObligation, setExpObligation] = useState('');
  const [expFacilitation, setExpFacilitation] = useState<
    'all' | 'provider' | 'independent' | 'missing'
  >('all');
  const [expCategory, setExpCategory] = useState<'' | ProgrammeCategory>('');
  const [expState, setExpState] = useState('');
  const [showAddReqForm, setShowAddReqForm] = useState(false);
  const [newReqProgId, setNewReqProgId] = useState(DEMO_PROGRAMMES[0].id);
  const [newReqType, setNewReqType] = useState<ExperientialType>('Laboratory-Based Practical Learning');
  const [newReqEnv, setNewReqEnv] = useState<LearningEnvironmentType>('Laboratory');
  const [newReqTitle, setNewReqTitle] = useState('');
  const [newReqObligation, setNewReqObligation] = useState<RequirementObligation>('Mandatory');
  const [newReqDuration, setNewReqDuration] = useState('8 weeks');
  const [newReqTiming, setNewReqTiming] = useState('Year 3 Semester 1');
  const [newReqNotice, setNewReqNotice] = useState<string | null>(null);

  // Tab 3: Register & Validate Opportunity Workbench state
  const [wbTitle, setWbTitle] = useState(
    'Embedded Systems & IoT Telemetry Laboratory Practicum (Session Test)'
  );
  const [wbType, setWbType] = useState<ExperientialType>('Laboratory-Based Practical Learning');
  const [wbEnv, setWbEnv] = useState<LearningEnvironmentType>('Laboratory');
  const [wbDelivery, setWbDelivery] = useState<ExperientialDeliveryMode>('Simulated / Lab');
  const [wbActivity, setWbActivity] = useState<LearningActivityType>(
    'Structured laboratory experimentation'
  );
  const [wbDuration, setWbDuration] = useState('8 weeks');
  const [wbProgrammeIds, setWbProgrammeIds] = useState<string[]>(['pc-edu-hnd-ee', 'pc-edu-bsc-cs']);
  const [wbPublisherName, setWbPublisherName] = useState(
    'Yaba Applied Polytechnic (Demo Institution)'
  );
  const [wbHostSource, setWbHostSource] = useState<WorkbenchHostSource>('existing');
  const [wbSelectedHostId, setWbSelectedHostId] = useState<string>('host-yap-labs');
  const [wbHostName, setWbHostName] = useState(
    EXPERIENTIAL_HOSTS['host-yap-labs']?.name ?? 'Yaba Polytechnic Embedded Lab (Demo)'
  );
  const [wbHostType, setWbHostType] = useState<HostOrganisationType>(
    EXPERIENTIAL_HOSTS['host-yap-labs']?.organisationType ?? 'Tertiary institution / Lab facility'
  );
  const [wbRemType, setWbRemType] = useState<RemunerationType>('Unpaid');
  const [wbAmount, setWbAmount] = useState('Unpaid curriculum lab');
  const [wbFrequency, setWbFrequency] = useState<PaymentFrequencyOrBasis>(
    'Not applicable (Unpaid / Non-monetary)'
  );
  const [wbPayerName, setWbPayerName] = useState('');
  const [wbProviderConfirmed, setWbProviderConfirmed] = useState(false);
  const [wbHasEntitlement, setWbHasEntitlement] = useState(false);
  const [wbSafeguarding, setWbSafeguarding] = useState(true);
  const [wbRequestedTier, setWbRequestedTier] = useState<QualityTier>(
    'Independently verified quality'
  );
  const [wbProviderSubmissionOnly, setWbProviderSubmissionOnly] = useState(true);
  const [wbTargetStatus, setWbTargetStatus] = useState<MarketplacePublicationStatus>('Published');
  const [wbCreatedNotice, setWbCreatedNotice] = useState<string | null>(null);

  // Tab 4: Governance & Lifecycle tab
  const [lifecycleTab, setLifecycleTab] = useState<LifecycleDatasetTab>('publications');

  const selectedInternalCategoryCard = useMemo(
    () => EXPERIENTIAL_CATEGORY_CARDS.find((c) => c.id === internalCategoryCardId),
    [internalCategoryCardId]
  );

  const internalDisplayedOpportunities = useMemo(() => {
    if (selectedInternalCategoryCard) {
      return allOpportunities.filter((opp) =>
        doesOpportunityMatchCategoryCard(opp, selectedInternalCategoryCard)
      );
    }
    if (internalTypeFilter) {
      return allOpportunities.filter((opp) => opp.experienceType === internalTypeFilter);
    }
    if (internalBrowseAll) {
      return allOpportunities;
    }
    return [];
  }, [allOpportunities, selectedInternalCategoryCard, internalTypeFilter, internalBrowseAll]);

  const activeCategoryEntry = useMemo(
    () => getOpportunityCategoryEntry(activePublicCategory),
    [activePublicCategory]
  );

  const categoryDatasetStatus = useMemo(
    () =>
      getOpportunityCategoryDatasetStatus(
        allOpportunities,
        allRemunerations,
        allQualities,
        activePublicCategory
      ),
    [allOpportunities, allRemunerations, allQualities, activePublicCategory]
  );

  // Authoritative Layer B pool: public marketplace ALWAYS operates strictly on this collection
  const eligiblePublicOpportunities = useMemo(
    () =>
      allOpportunities.filter((opp) =>
        isEligiblePublicOpportunity(
          opp,
          allRemunerations[opp.remunerationProfileId],
          allQualities[opp.qualityProfileId]
        )
      ),
    [allOpportunities, allRemunerations, allQualities]
  );

  // Category-scoped public marketplace pool — never includes internal/non-public records
  const categoryScopedOpportunities = useMemo(() => {
    if (activePublicCategory === 'all') return eligiblePublicOpportunities;
    return eligiblePublicOpportunities.filter((opp) =>
      doesOpportunityMatchPublicCategory(opp, activePublicCategory)
    );
  }, [eligiblePublicOpportunities, activePublicCategory]);

  const oppTypeOptions = useMemo(() => {
    const present = Array.from(
      new Set(categoryScopedOpportunities.map((o) => o.experienceType))
    ).sort();
    if (present.length > 0) return present;
    if (activeCategoryEntry.mappedTypes.length > 0) {
      return [...activeCategoryEntry.mappedTypes];
    }
    return [];
  }, [categoryScopedOpportunities, activeCategoryEntry]);

  const oppIndustries = useMemo(
    () => Array.from(new Set(categoryScopedOpportunities.map((o) => o.hostSector))).sort(),
    [categoryScopedOpportunities]
  );

  const oppStates = useMemo(
    () =>
      Array.from(
        new Set(
          categoryScopedOpportunities
            .map((o) => o.location?.state)
            .filter((s): s is string => Boolean(s))
        )
      ).sort(),
    [categoryScopedOpportunities]
  );

  const oppProviders = useMemo(() => {
    const names = new Set<string>();
    categoryScopedOpportunities.forEach((o) => {
      if (o.hostName) names.add(o.hostName);
      o.organisationalRoles.forEach((r) => {
        if (
          r.role === 'Learning provider' ||
          r.role === 'Opportunity publisher' ||
          r.role === 'Host organisation'
        ) {
          if (r.organisationName.trim()) names.add(r.organisationName.trim());
        }
      });
    });
    return Array.from(names).sort();
  }, [categoryScopedOpportunities]);

  const oppDisciplines = useMemo(() => {
    const set = new Set<string>();
    categoryScopedOpportunities.forEach((opp) => {
      const ids = [
        opp.programmeId,
        ...(opp.relatedProgrammeIds ?? []),
        ...allAssociations.filter((a) => a.opportunityId === opp.id).map((a) => a.programmeId),
      ];
      ids.forEach((pid) => {
        const prog = DEMO_PROGRAMMES.find((p) => p.id === pid);
        if (prog?.disciplineArea) set.add(prog.disciplineArea);
      });
    });
    return Array.from(set).sort();
  }, [categoryScopedOpportunities, allAssociations]);

  const oppSkillOptions = useMemo(() => {
    const map = new Map<string, string>();
    categoryScopedOpportunities.forEach((opp) => {
      (opp.skillIds ?? []).forEach((sid) => {
        const skill = SKILLS[sid];
        if (skill) map.set(sid, skill.name);
      });
    });
    return Array.from(map.entries()).sort((a, b) => a[1].localeCompare(b[1]));
  }, [categoryScopedOpportunities]);

  const oppDurationOptions = useMemo(() => {
    const present = new Set(
      categoryScopedOpportunities
        .map((o) => o.durationBucket)
        .filter((d): d is NonNullable<typeof d> => Boolean(d))
    );
    return DURATION_BUCKETS.filter((d) => present.has(d));
  }, [categoryScopedOpportunities]);

  const oppPaymentFreqOptions = useMemo(() => {
    const set = new Set<string>();
    categoryScopedOpportunities.forEach((opp) => {
      const rem = allRemunerations[opp.remunerationProfileId];
      if (rem?.isDirectMonetaryCompensation && rem.paymentFrequencyOrBasis) {
        set.add(rem.paymentFrequencyOrBasis);
      }
    });
    return Array.from(set).sort();
  }, [categoryScopedOpportunities, allRemunerations]);

  const oppDeadlineMonths = useMemo(() => {
    const set = new Set<string>();
    categoryScopedOpportunities.forEach((opp) => {
      const ym = extractDeadlineMonth(opp.applicationDeadline);
      if (ym) set.add(ym);
    });
    return Array.from(set).sort();
  }, [categoryScopedOpportunities]);

  const oppAmountThresholds = useMemo(() => {
    const nums = new Set<number>();
    categoryScopedOpportunities.forEach((opp) => {
      const rem = allRemunerations[opp.remunerationProfileId];
      if (rem?.isDirectMonetaryCompensation && rem.providerConfirmed) {
        const n = parseMinNumericAmount(rem.amountOrRange);
        if (n !== null) nums.add(n);
      }
    });
    return Array.from(nums).sort((a, b) => a - b);
  }, [categoryScopedOpportunities, allRemunerations]);

  const oppEnvironmentOptions = useMemo(() => {
    const present = new Set(categoryScopedOpportunities.map((o) => o.learningEnvironment));
    return LEARNING_ENVIRONMENTS.filter((env) => present.has(env));
  }, [categoryScopedOpportunities]);

  const oppDeliveryModeOptions = useMemo(() => {
    const present = new Set(categoryScopedOpportunities.map((o) => o.deliveryMode));
    return EXPERIENTIAL_DELIVERY_MODES.filter((dm) => present.has(dm));
  }, [categoryScopedOpportunities]);

  const oppHostTypeOptions = useMemo(() => {
    const present = new Set(
      categoryScopedOpportunities
        .map((o) => o.hostType)
        .filter((v): v is NonNullable<ExperientialLearningOpportunity['hostType']> => Boolean(v))
    );
    return HOST_ORGANISATION_TYPES.filter((ht) => present.has(ht));
  }, [categoryScopedOpportunities]);

  const oppQualityTierOptions = useMemo(() => {
    const present = new Set(
      categoryScopedOpportunities
        .map((o) => allQualities[o.qualityProfileId]?.qualityTier)
        .filter((v): v is QualityTier => Boolean(v))
    );
    return QUALITY_TIERS.filter((qt) => present.has(qt));
  }, [categoryScopedOpportunities, allQualities]);

  const oppLinkedProgrammes = useMemo(() => {
    const ids = new Set<string>();
    categoryScopedOpportunities.forEach((opp) => {
      ids.add(opp.programmeId);
      (opp.relatedProgrammeIds ?? []).forEach((pid) => ids.add(pid));
      allAssociations
        .filter((a) => a.opportunityId === opp.id)
        .forEach((a) => ids.add(a.programmeId));
    });
    return DEMO_PROGRAMMES.filter((p) => ids.has(p.id));
  }, [categoryScopedOpportunities, allAssociations]);

  const programmeStates = useMemo(
    () => Array.from(new Set(DEMO_PROGRAMMES.map((p) => p.location.state))).sort(),
    []
  );

  const normalizedOppQuery = normalizeSearchQuery(oppQuery);

  const filteredOpportunities = useMemo(() => {
    const matched = categoryScopedOpportunities
      .map((opp) => {
        const qa = allQualities[opp.qualityProfileId];
        const rem = allRemunerations[opp.remunerationProfileId];

        const linkedProgIds = Array.from(
          new Set([
            opp.programmeId,
            ...(opp.relatedProgrammeIds ?? []),
            ...allAssociations
              .filter((a) => a.opportunityId === opp.id)
              .map((a) => a.programmeId),
          ])
        );

        let relevanceScore = 0;
        if (normalizedOppQuery) {
          relevanceScore = computeOpportunityRelevanceScore(opp, normalizedOppQuery, rem);
          if (relevanceScore === 0) {
            const linkedProgMatch = linkedProgIds.some((id) =>
              fieldMatchesQuery(
                DEMO_PROGRAMMES.find((p) => p.id === id)?.title,
                normalizedOppQuery
              )
            );
            if (linkedProgMatch) relevanceScore = 20;
          }
        }
        const matchesQ = !normalizedOppQuery || relevanceScore > 0;

        const matchesType = !oppType || opp.experienceType === oppType;
        const matchesEnv = !oppEnvironment || opp.learningEnvironment === oppEnvironment;
        const matchesDelivery = !oppDeliveryMode || opp.deliveryMode === oppDeliveryMode;
        const matchesQual = !oppQualityTier || qa?.qualityTier === oppQualityTier;
        const matchesIndustry = !oppIndustry || opp.hostSector === oppIndustry;
        const matchesState = !oppState || opp.location?.state === oppState;
        const matchesProg = !oppProgrammeId || linkedProgIds.includes(oppProgrammeId);
        const matchesHostType = !oppHostType || opp.hostType === oppHostType;
        const matchesDuration = !oppDuration || opp.durationBucket === oppDuration;

        const matchesProvider =
          !oppProvider ||
          opp.hostName === oppProvider ||
          opp.organisationalRoles.some((r) => r.organisationName === oppProvider);

        const eligText = `${opp.eligibility?.minProgrammeStage ?? ''} ${
          opp.eligibility?.requiredBackground ?? ''
        }`.toLowerCase();
        const matchesEligibility =
          !oppEligibility ||
          (oppEligibility === 'undergraduate' &&
            (eligText.includes('year ') ||
              eligText.includes('level') ||
              eligText.includes('b.sc') ||
              eligText.includes('nce') ||
              eligText.includes('nursing'))) ||
          (oppEligibility === 'tvet-polytechnic' &&
            (eligText.includes('hnd') ||
              eligText.includes('nd ') ||
              eligText.includes('nsq') ||
              eligText.includes('solar') ||
              eligText.includes('irrigation'))) ||
          (oppEligibility === 'postgraduate' &&
            (eligText.includes('m.sc') ||
              eligText.includes('ph.d') ||
              eligText.includes('pgd') ||
              eligText.includes('postgraduate'))) ||
          (oppEligibility === 'professional-cert' &&
            (eligText.includes('cloud') ||
              eligText.includes('accountancy') ||
              eligText.includes('engineering mentee') ||
              eligText.includes('certification') ||
              eligText.includes('digital marketing')));

        const matchesDiscipline =
          !oppDiscipline ||
          linkedProgIds.some(
            (pid) => DEMO_PROGRAMMES.find((p) => p.id === pid)?.disciplineArea === oppDiscipline
          );

        const matchesSkill = !oppSkill || (opp.skillIds ?? []).includes(oppSkill);

        const minReq = oppMinAmount ? Number(oppMinAmount) : 0;
        const oppParsedAmount = parseMinNumericAmount(rem?.amountOrRange);
        const matchesMinAmount =
          !minReq ||
          (Boolean(rem?.isDirectMonetaryCompensation) &&
            oppParsedAmount !== null &&
            oppParsedAmount >= minReq);

        const matchesPaymentFreq =
          !oppPaymentFreq || rem?.paymentFrequencyOrBasis === oppPaymentFreq;

        const matchesDeadline =
          !oppDeadline ||
          (oppDeadline === 'has-deadline' && Boolean(opp.applicationDeadline?.trim())) ||
          extractDeadlineMonth(opp.applicationDeadline) === oppDeadline;

        const keep =
          matchesQ &&
          matchesType &&
          matchesDiscipline &&
          matchesSkill &&
          matchesMinAmount &&
          matchesPaymentFreq &&
          matchesDeadline &&
          matchesEnv &&
          matchesDelivery &&
          matchesQual &&
          matchesIndustry &&
          matchesState &&
          matchesProg &&
          matchesHostType &&
          matchesDuration &&
          matchesProvider &&
          matchesEligibility;

        return keep
          ? { opp, relevanceScore, minAmount: oppParsedAmount ?? -1 }
          : null;
      })
      .filter(
        (
          item
        ): item is {
          opp: ExperientialLearningOpportunity;
          relevanceScore: number;
          minAmount: number;
        } => item !== null
      );

    if (oppSortBy === 'title-asc') {
      matched.sort((a, b) => a.opp.title.localeCompare(b.opp.title));
    } else if (oppSortBy === 'compensation-desc') {
      matched.sort(
        (a, b) => b.minAmount - a.minAmount || a.opp.title.localeCompare(b.opp.title)
      );
    } else if (oppSortBy === 'deadline-asc') {
      matched.sort((a, b) => {
        const da = a.opp.applicationDeadline?.trim() || '9999-12-31';
        const db = b.opp.applicationDeadline?.trim() || '9999-12-31';
        return da.localeCompare(db) || a.opp.title.localeCompare(b.opp.title);
      });
    } else if (normalizedOppQuery) {
      matched.sort(
        (a, b) =>
          b.relevanceScore - a.relevanceScore || a.opp.title.localeCompare(b.opp.title)
      );
    }

    return matched.map((item) => item.opp);
  }, [
    categoryScopedOpportunities,
    allAssociations,
    allQualities,
    allRemunerations,
    normalizedOppQuery,
    oppSortBy,
    oppType,
    oppDiscipline,
    oppSkill,
    oppMinAmount,
    oppPaymentFreq,
    oppDeadline,
    oppEnvironment,
    oppDeliveryMode,
    oppQualityTier,
    oppIndustry,
    oppState,
    oppProvider,
    oppProgrammeId,
    oppHostType,
    oppDuration,
    oppEligibility,
  ]);

  // Reset pagination whenever category, query, sort, or filters change
  useEffect(() => {
    setOppPage(1);
  }, [
    activePublicCategory,
    normalizedOppQuery,
    oppSortBy,
    oppType,
    oppDiscipline,
    oppSkill,
    oppMinAmount,
    oppPaymentFreq,
    oppDeadline,
    oppEnvironment,
    oppDeliveryMode,
    oppQualityTier,
    oppIndustry,
    oppState,
    oppProvider,
    oppProgrammeId,
    oppHostType,
    oppDuration,
    oppEligibility,
  ]);

  const paginatedOpportunities = useMemo(
    () => paginateItems(filteredOpportunities, oppPage, DEFAULT_SEARCH_PAGE_SIZE),
    [filteredOpportunities, oppPage]
  );

  const activeSubFilterChips = useMemo(() => {
    const chips: { key: string; label: string; onClear: () => void }[] = [];
    if (normalizedOppQuery) {
      chips.push({
        key: 'q',
        label: `Search: "${normalizedOppQuery}"`,
        onClear: () => updateOppQuery(''),
      });
    }
    if (oppType) {
      chips.push({ key: 'type', label: `Type: ${oppType}`, onClear: () => setOppType('') });
    }
    if (oppState) {
      chips.push({ key: 'state', label: `State: ${oppState}`, onClear: () => setOppState('') });
    }
    if (oppProvider) {
      chips.push({
        key: 'provider',
        label: `Host: ${oppProvider}`,
        onClear: () => setOppProvider(''),
      });
    }
    if (oppDiscipline) {
      chips.push({
        key: 'discipline',
        label: `Discipline: ${oppDiscipline}`,
        onClear: () => setOppDiscipline(''),
      });
    }
    if (oppSkill) {
      chips.push({
        key: 'skill',
        label: `Skill: ${SKILLS[oppSkill]?.name ?? oppSkill}`,
        onClear: () => setOppSkill(''),
      });
    }
    if (oppDuration) {
      chips.push({
        key: 'duration',
        label: `Duration: ${oppDuration}`,
        onClear: () => setOppDuration(''),
      });
    }
    if (oppMinAmount) {
      chips.push({
        key: 'amount',
        label: `Min pay: NGN ${Number(oppMinAmount).toLocaleString()}+`,
        onClear: () => setOppMinAmount(''),
      });
    }
    if (oppPaymentFreq) {
      chips.push({
        key: 'freq',
        label: `Frequency: ${oppPaymentFreq}`,
        onClear: () => setOppPaymentFreq(''),
      });
    }
    if (oppEligibility) {
      const labels: Record<Exclude<EligibilityFilterBucket, ''>, string> = {
        undergraduate: 'Undergraduate',
        'tvet-polytechnic': 'Polytechnic / TVET',
        postgraduate: 'Postgraduate',
        'professional-cert': 'Professional / Cert',
      };
      chips.push({
        key: 'eligibility',
        label: `Eligibility: ${labels[oppEligibility]}`,
        onClear: () => setOppEligibility(''),
      });
    }
    if (oppDeadline) {
      chips.push({
        key: 'deadline',
        label:
          oppDeadline === 'has-deadline'
            ? 'Has listed deadline'
            : `Deadline: ${formatMonthLabel(oppDeadline)}`,
        onClear: () => setOppDeadline(''),
      });
    }
    if (oppEnvironment) {
      chips.push({
        key: 'env',
        label: `Environment: ${oppEnvironment}`,
        onClear: () => setOppEnvironment(''),
      });
    }
    if (oppDeliveryMode) {
      chips.push({
        key: 'delivery',
        label: `Delivery: ${oppDeliveryMode}`,
        onClear: () => setOppDeliveryMode(''),
      });
    }
    if (oppProgrammeId) {
      const pTitle = DEMO_PROGRAMMES.find((p) => p.id === oppProgrammeId)?.title ?? oppProgrammeId;
      chips.push({
        key: 'programme',
        label: `Programme: ${pTitle}`,
        onClear: () => setOppProgrammeId(''),
      });
    }
    if (oppIndustry) {
      chips.push({
        key: 'industry',
        label: `Sector: ${oppIndustry}`,
        onClear: () => setOppIndustry(''),
      });
    }
    if (oppHostType) {
      chips.push({
        key: 'hostType',
        label: `Host type: ${oppHostType}`,
        onClear: () => setOppHostType(''),
      });
    }
    if (oppQualityTier) {
      chips.push({
        key: 'quality',
        label: `Quality: ${oppQualityTier}`,
        onClear: () => setOppQualityTier(''),
      });
    }
    return chips;
  }, [
    normalizedOppQuery,
    oppType,
    oppState,
    oppProvider,
    oppDiscipline,
    oppSkill,
    oppDuration,
    oppMinAmount,
    oppPaymentFreq,
    oppEligibility,
    oppDeadline,
    oppEnvironment,
    oppDeliveryMode,
    oppProgrammeId,
    oppIndustry,
    oppHostType,
    oppQualityTier,
  ]);

  const programmeExperienceRecords = useMemo(() => {
    return allRequirements
      .map((req) => {
        const programme = DEMO_PROGRAMMES.find((p) => p.id === req.programmeId);
        const provision = EXPERIENTIAL_PROVISIONS.find((p) => p.requirementId === req.id);
        const associations = allAssociations.filter(
          (a) => a.programmeId === req.programmeId && (!a.requirementId || a.requirementId === req.id)
        );
        const courseAssocs = COURSE_LEARNING_ASSOCIATIONS.filter(
          (c) => c.programmeId === req.programmeId && (!c.requirementId || c.requirementId === req.id)
        );
        const oppIds = new Set(
          associations.map((a) => a.opportunityId).filter((id): id is string => Boolean(id))
        );
        const opportunities = allOpportunities.filter(
          (o) => oppIds.has(o.id) || o.programmeId === req.programmeId
        );
        return { req, programme, provision, associations, courseAssocs, opportunities };
      })
      .filter((entry) => Boolean(entry.programme));
  }, [allRequirements, allAssociations, allOpportunities]);

  const filteredExperiences = useMemo(() => {
    const q = normalizeSearchQuery(expQuery);
    const facetFiltered = programmeExperienceRecords.filter(({ req, programme, provision }) => {
      if (!programme) return false;
      const matchesType = !expType || req.experienceType === expType;
      const matchesObligation = !expObligation || req.obligation === expObligation;
      const matchesCategory = !expCategory || programme.category === expCategory;
      const matchesState = !expState || programme.location.state === expState;
      const matchesFacilitation =
        expFacilitation === 'all' ||
        (expFacilitation === 'provider' && Boolean(provision?.providerOrganisesOrFacilitates)) ||
        (expFacilitation === 'independent' && Boolean(provision?.learnerSourcesIndependently)) ||
        (expFacilitation === 'missing' && !provision);

      return (
        matchesType &&
        matchesObligation &&
        matchesCategory &&
        matchesState &&
        matchesFacilitation
      );
    });

    if (!q) return facetFiltered;

    return facetFiltered
      .map((entry) => ({
        entry,
        score: entry.programme
          ? computeRequirementRelevanceScore(
              { req: entry.req, programme: entry.programme, provision: entry.provision },
              q
            )
          : 0,
      }))
      .filter((item) => item.score > 0)
      .sort(
        (a, b) =>
          b.score - a.score || a.entry.req.title.localeCompare(b.entry.req.title)
      )
      .map((item) => item.entry);
  }, [
    programmeExperienceRecords,
    expQuery,
    expType,
    expObligation,
    expCategory,
    expState,
    expFacilitation,
  ]);

  // Live Workbench Preview Validation
  const workbenchDraft = useMemo(() => {
    const id = 'opp-session-preview';
    const remId = 'rem-session-preview';
    const qaId = 'qa-session-preview';
    const qualifying = isQualifyingMonetaryCompensation(wbRemType);
    const qualityCheck = validateQualityProfileSubmission(
      wbRequestedTier,
      wbProviderSubmissionOnly,
      !wbProviderSubmissionOnly && wbRequestedTier !== 'Provider-declared quality',
      !wbProviderSubmissionOnly && wbRequestedTier === 'Demonstrated quality'
    );

    const linkedExistingHost =
      wbHostSource === 'existing' &&
      Object.prototype.hasOwnProperty.call(EXPERIENTIAL_HOSTS, wbSelectedHostId)
        ? EXPERIENTIAL_HOSTS[wbSelectedHostId]
        : undefined;

    const resolvedHostId = linkedExistingHost?.id;
    const resolvedHostName =
      wbHostSource === 'existing'
        ? linkedExistingHost?.name
        : wbHostSource === 'custom'
        ? wbHostName.trim() || undefined
        : undefined;
    const resolvedHostType: HostOrganisationType | undefined =
      wbHostSource === 'existing'
        ? linkedExistingHost?.organisationType
        : wbHostSource === 'custom'
        ? wbHostType
        : undefined;

    const roles: ExperientialLearningOpportunity['organisationalRoles'] = [
      {
        id: 'role-wb-pub',
        role: 'Opportunity publisher',
        organisationName: wbPublisherName.trim(),
        organisationType: 'Programme Provider / Publisher (Session)',
        responsibilityNote: 'Submits opportunity metadata.',
        isVerifiedEntity: false,
      },
    ];
    if (resolvedHostName && resolvedHostType) {
      roles.push({
        id: 'role-wb-host',
        role: 'Host organisation',
        organisationId: resolvedHostId,
        organisationName: resolvedHostName,
        organisationType: resolvedHostType,
        responsibilityNote:
          resolvedHostType === 'Tertiary institution / Lab facility'
            ? 'Hosts institution-operated / on-campus learning activity.'
            : 'Hosts external experiential learning activity.',
        isVerifiedEntity: Boolean(linkedExistingHost),
      });
    }
    if (wbPayerName.trim()) {
      roles.push({
        id: 'role-wb-payer',
        role: 'Payer',
        organisationName: wbPayerName.trim(),
        organisationType: 'Payer Organisation',
        responsibilityNote: 'Declared payer for monetary remuneration.',
        isVerifiedEntity: false,
      });
    }

    const opp: ExperientialLearningOpportunity = {
      id,
      title: wbTitle,
      experienceType: wbType,
      description: 'Interactive workbench test record validating unified model & marketplace gate.',
      learningActivities: [wbActivity],
      learningObjectives: ['Demonstrate structured experiential learning execution.'],
      expectedLearningOutcomes: ['Submit verified assessment portfolio.'],
      skillIds: ['skill-plc-diag'],
      competencyIds: ['comp-power-safety'],
      eligibility: {
        minProgrammeStage: 'Programme cohort stage',
        requiredBackground: 'Foundational coursework completed',
        additionalConditions: 'Safeguarding & safety orientation completed',
      },
      duration: wbDuration,
      requiredDuration: wbDuration,
      durationBucket: 'Under 3 months',
      applicationInstructions: 'Session validation test record.',
      learningEnvironment: wbEnv,
      deliveryMode: wbDelivery,
      deliveryArrangement: `${wbDelivery} in ${wbEnv}`,
      locationLabel: linkedExistingHost
        ? `${linkedExistingHost.location.city}, ${linkedExistingHost.location.state}`
        : 'Lagos, Nigeria (Session Workbench)',
      location: linkedExistingHost
        ? { ...linkedExistingHost.location }
        : { city: 'Lagos', state: 'Lagos', country: 'Nigeria' },
      organisationalRoles: roles,
      hostId: resolvedHostId,
      hostName: resolvedHostName,
      hostType: resolvedHostType,
      hostSector: linkedExistingHost?.industry ?? 'Engineering & Renewable Energy',
      supervisionModel: 'Assigned lab technologist / workplace supervisor',
      learnerSupportArrangements: 'Structured orientation and workbook guidance',
      safetyAndSafeguarding: wbSafeguarding
        ? 'Safety briefing, PPE, and escalation contact confirmed'
        : '',
      assessmentMethod: 'Observed practical diagnostic & logbook review',
      completionCondition: 'Minimum 80% attendance and passing practical rubric',
      evidenceRequired: 'Signed logbook and assessment sheet',
      remunerationProfileId: remId,
      compensationOrSupport: `${wbRemType} (${wbAmount})`,
      qualityProfileId: qaId,
      publicationStatus: wbTargetStatus,
      opportunityStatus: 'Illustrative demo opportunity',
      availabilityNote: 'Session-created test opportunity.',
      programmeId: wbProgrammeIds[0] ?? 'pc-edu-bsc-cs',
      relatedProgrammeIds: wbProgrammeIds,
      knowledgeGraphDomains: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'],
      isDemonstrationData: true,
    };

    const rem: ExperientialLearningRemunerationProfile = {
      id: remId,
      opportunityId: id,
      remunerationType: wbRemType,
      isDirectMonetaryCompensation: qualifying,
      amountOrRange: wbAmount,
      currency: qualifying ? 'NGN' : 'N/A',
      paymentFrequencyOrBasis: wbFrequency,
      paymentConditions: 'Attendance & supervision milestones met.',
      hasDefinedLearnerEntitlement: wbHasEntitlement,
      payerOrganisationName: wbPayerName.trim(),
      providerConfirmed: wbProviderConfirmed,
      paymentTerms: qualifying ? `${wbFrequency} transfer by Payer` : 'Non-monetary / Unpaid',
      classificationNote: qualifying
        ? 'Direct monetary compensation selected.'
        : 'Non-qualifying compensation: valid in Knowledge Model, blocked from Public Remunerated Marketplace.',
    };

    const qa: ExperientialLearningQualityProfile = {
      id: qaId,
      opportunityId: id,
      qualityTier: qualityCheck.effectiveTier,
      providerDeclaredAt: '2026-10-20',
      independentlyVerified: qualityCheck.effectiveTier !== 'Provider-declared quality',
      demonstratedFromOutcomes: qualityCheck.effectiveTier === 'Demonstrated quality',
      safeguardingConfirmed: wbSafeguarding,
      supervisionRatioOrStandard: 'Assigned supervisor check-ins',
      qualityMonitoringMechanism: 'Session workbench submission',
      dimensionChecks: [],
      reviewerNote: qualityCheck.note,
    };

    const assocs: ExperientialLearningAssociation[] = wbProgrammeIds.map((pid, idx) => ({
      id: `assoc-wb-${idx}`,
      programmeId: pid,
      opportunityId: id,
      associationKind: 'Enrichment-Opportunity',
      programmeSpecificRelevance: 'Linked via Session Workbench.',
      programmeSpecificEligibility: 'Active enrolled learner in linked programme.',
      requiredDuration: wbDuration,
      participationConditions: 'Completed safety orientation.',
      registryPropertyRefs: ['PGM-PROP-B-005', 'PGM-PROP-B-006', 'PGM-PROP-B-007', 'PGM-PROP-A-061'],
      isDemonstrationData: true,
    }));

    const validation = validateOpportunityRecord(
      opp,
      rem,
      qa,
      assocs,
      EXPERIENTIAL_TAXONOMY.map((t) => t.name)
    );
    const externalHostCheck = evaluateExternalPublicHost(opp);
    const passesPublicGateIfPublished = isEligiblePublicOpportunity(
      { ...opp, publicationStatus: 'Published' },
      rem,
      qa
    );
    const isPubliclyEligibleNow = isEligiblePublicOpportunity(opp, rem, qa);

    return {
      opp,
      rem,
      qa,
      assocs,
      qualityCheck,
      validation,
      externalHostCheck,
      passesPublicGateIfPublished,
      isPubliclyEligibleNow,
    };
  }, [
    wbTitle,
    wbType,
    wbEnv,
    wbDelivery,
    wbActivity,
    wbDuration,
    wbProgrammeIds,
    wbPublisherName,
    wbHostSource,
    wbSelectedHostId,
    wbHostName,
    wbHostType,
    wbRemType,
    wbAmount,
    wbFrequency,
    wbPayerName,
    wbProviderConfirmed,
    wbHasEntitlement,
    wbSafeguarding,
    wbRequestedTier,
    wbProviderSubmissionOnly,
    wbTargetStatus,
  ]);

  const integrityAudit = useMemo(
    () =>
      auditExperientialRegistryIntegrity({
        programmes: DEMO_PROGRAMMES,
        opportunities: allOpportunities,
        associations: allAssociations,
        courseAssociations: COURSE_LEARNING_ASSOCIATIONS,
        remunerationProfiles: allRemunerations,
        qualityProfiles: allQualities,
        publications: OPPORTUNITY_PUBLICATIONS,
        applications: LEARNER_APPLICATIONS,
        participations: LEARNER_PARTICIPATIONS,
        assessments: LEARNING_ASSESSMENTS,
        achievements: EXPERIENTIAL_ACHIEVEMENT_RECORDS,
        paymentPerformances: PAYMENT_PERFORMANCE_RECORDS,
        validExperienceTypes: EXPERIENTIAL_TAXONOMY.map((t) => t.name),
      }),
    [allOpportunities, allAssociations, allRemunerations, allQualities]
  );

  const clearSubFiltersOnly = (preserveQuery = false) => {
    if (!preserveQuery) {
      updateOppQuery('');
    }
    setOppType('');
    setOppDiscipline('');
    setOppSkill('');
    setOppMinAmount('');
    setOppPaymentFreq('');
    setOppDeadline('');
    setOppEnvironment('');
    setOppDeliveryMode('');
    setOppQualityTier('');
    setOppIndustry('');
    setOppState('');
    setOppProvider('');
    setOppProgrammeId('');
    setOppHostType('');
    setOppDuration('');
    setOppEligibility('');
    setOppSortBy('relevance');
    setOppPage(1);
  };

  const handleSelectPublicCategoryLocal = (
    categoryKey: PublicOpportunityCategoryKey,
    preserveQuery = false
  ) => {
    setActivePublicCategory(categoryKey);
    onSelectPublicCategory?.(categoryKey);
    setCategoryGuideOpen(false);
    clearSubFiltersOnly(preserveQuery);
  };

  const clearFiltersInCategory = () => {
    clearSubFiltersOnly(false);
  };

  const resetOpportunityFilters = () => {
    setActivePublicCategory('all');
    onSelectPublicCategory?.('all');
    setCategoryGuideOpen(false);
    clearSubFiltersOnly(false);
  };

  const handleSelectInternalCategoryCard = (categoryId: string) => {
    setInternalCategoryCardId(categoryId);
    setInternalBrowseAll(false);
    setInternalTypeFilter('');
    setInternalTab('categories');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBrowseAllInternalModelRecords = () => {
    setInternalCategoryCardId('');
    setInternalTypeFilter('');
    setInternalBrowseAll(true);
    setInternalTab('categories');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const clearInternalCategorySelection = () => {
    setInternalCategoryCardId('');
    setInternalTypeFilter('');
    setInternalBrowseAll(false);
  };

  const resetExperienceFilters = () => {
    setExpQuery('');
    setExpType('');
    setExpObligation('');
    setExpFacilitation('all');
    setExpCategory('');
    setExpState('');
  };

  const handleCreateSessionRequirement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReqTitle.trim() || !onAddSessionRequirement) return;
    const reqId = `exp-req-session-${Date.now().toString(36)}`;
    const requirement: ExperientialLearningRequirement = {
      id: reqId,
      programmeId: newReqProgId,
      experienceType: newReqType,
      learningEnvironment: newReqEnv,
      title: newReqTitle.trim(),
      description:
        'Session-added programme experiential requirement demonstrating separation from external opportunity creation.',
      obligation: newReqObligation,
      expectedDuration: newReqDuration,
      requiredDuration: newReqDuration,
      timing: newReqTiming,
      skillIds: ['skill-plc-diag'],
      competencyIds: ['comp-power-safety'],
      assessmentRequirement: 'Supervisor sign-off & practical portfolio rubric',
      registryPropertyRefs: ['PGM-PROP-B-005', 'PGM-PROP-B-006', 'PGM-PROP-B-007', 'PGM-PROP-A-061'],
    };
    const association: ExperientialLearningAssociation = {
      id: `assoc-req-${Date.now().toString(36)}`,
      programmeId: newReqProgId,
      requirementId: reqId,
      associationKind: 'Requirement-only',
      programmeSpecificRelevance: 'Programme-level requirement recorded without auto-creating an opportunity.',
      programmeSpecificEligibility: 'Enrolled learners meeting prerequisite stage.',
      requiredDuration: newReqDuration,
      participationConditions: 'Does not imply an external placement or paid marketplace listing.',
      registryPropertyRefs: ['PGM-PROP-B-005', 'PGM-PROP-B-006', 'PGM-PROP-B-007', 'PGM-PROP-A-061'],
      isDemonstrationData: true,
    };
    onAddSessionRequirement({ requirement, association });
    setNewReqNotice(
      `Requirement "${requirement.title}" added to session registry with Requirement-only association (${association.id}). Zero opportunities or marketplace listings were auto-created.`
    );
    setNewReqTitle('');
    setShowAddReqForm(false);
  };

  const handleRegisterWorkbenchOpportunity = () => {
    if (!onAddSessionOpportunity) return;
    const suffix = Date.now().toString(36);
    const oppId = `opp-session-${suffix}`;
    const remId = `rem-session-${suffix}`;
    const qaId = `qa-session-${suffix}`;

    const canPublishPublicly =
      wbTargetStatus === 'Published' &&
      isEligiblePublicOpportunity(
        { ...workbenchDraft.opp, publicationStatus: 'Published' },
        workbenchDraft.rem,
        workbenchDraft.qa
      );

    let effectivePubStatus: MarketplacePublicationStatus;
    if (canPublishPublicly) {
      effectivePubStatus = 'Published';
    } else if (!workbenchDraft.externalHostCheck.isExternal) {
      effectivePubStatus =
        wbTargetStatus === 'Published' || wbTargetStatus === 'Pending verification'
          ? 'Draft'
          : wbTargetStatus;
    } else {
      const recommended = workbenchDraft.validation.marketplaceEvaluation.recommendedStatus;
      effectivePubStatus = recommended === 'Published' ? 'Draft' : recommended;
    }

    const opportunity: ExperientialLearningOpportunity = {
      ...workbenchDraft.opp,
      id: oppId,
      remunerationProfileId: remId,
      qualityProfileId: qaId,
      publicationStatus: effectivePubStatus,
    };
    const remuneration: ExperientialLearningRemunerationProfile = {
      ...workbenchDraft.rem,
      id: remId,
      opportunityId: oppId,
    };
    const quality: ExperientialLearningQualityProfile = {
      ...workbenchDraft.qa,
      id: qaId,
      opportunityId: oppId,
    };
    const associations: ExperientialLearningAssociation[] = workbenchDraft.assocs.map((a, i) => ({
      ...a,
      id: `assoc-session-${suffix}-${i}`,
      opportunityId: oppId,
    }));

    const isPublic = isEligiblePublicOpportunity(opportunity, remuneration, quality);

    onAddSessionOpportunity({ opportunity, remuneration, quality, associations });
    setWbCreatedNotice(
      isPublic
        ? `Registered "${opportunity.title}" (${oppId}) as Published in the public paid Opportunities marketplace (quality tier: "${quality.qualityTier}").`
        : `Preserved "${opportunity.title}" (${oppId}) as an internal learning-model record with status "${effectivePubStatus}" — not publicly listed. ${
            !workbenchDraft.externalHostCheck.isExternal
              ? workbenchDraft.externalHostCheck.reason
              : workbenchDraft.validation.marketplaceEvaluation.summaryNote
          }`
    );
  };

  const hostList = useMemo(() => Object.values(EXPERIENTIAL_HOSTS), []);

  return (
    <div className="min-h-[75vh] bg-slate-50 pb-16">
      {/* Header: strictly separated between Public Opportunities Marketplace and Internal Learning Model */}
      {!isInternalSurface ? (
        <section className="border-b border-slate-200 bg-white">
          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
            <Breadcrumb
              items={[
                ...(onNavigateHome
                  ? [{ label: 'Home', onClick: onNavigateHome }]
                  : [{ label: 'Home' }]),
                activePublicCategory !== 'all'
                  ? {
                      label: 'Opportunities',
                      onClick: () => handleSelectPublicCategoryLocal('all'),
                    }
                  : { label: 'Opportunities' },
                ...(activePublicCategory !== 'all'
                  ? [{ label: activeCategoryEntry.name }]
                  : []),
              ]}
              className="mb-5"
            />

            <div className="grid gap-8 lg:grid-cols-12 lg:items-stretch lg:gap-10">
              <div className="flex min-w-0 flex-col justify-between lg:col-span-7">
                <div>
                  <p className="text-xs font-medium text-teal-700">
                    {activeCategoryEntry.kicker}
                  </p>
                  <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0B1F3A] sm:text-4xl text-balance">
                    {activeCategoryEntry.headline}
                  </h1>
                  <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                    {activeCategoryEntry.description}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-600 tabular-nums">
                    <span className="font-semibold text-[#0B1F3A]">
                      {categoryScopedOpportunities.length} eligible paid{' '}
                      {categoryScopedOpportunities.length === 1 ? 'listing' : 'listings'}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span className="text-slate-500">
                      External hosts with confirmed direct monetary compensation only
                    </span>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={onOpenOutcomesHub}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-teal-800 transition-colors hover:border-teal-700 hover:bg-slate-50 whitespace-nowrap"
                  >
                    <span>Programme Outcomes</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="flex min-w-0 flex-col lg:col-span-5">
                <EditorialImage
                  src={activeCategoryEntry.imageSrc}
                  alt={activeCategoryEntry.imageAlt}
                  caption={activeCategoryEntry.imageCaption}
                  objectPositionClassName={activeCategoryEntry.imageRecord.objectPositionClassName}
                  isNeutralPlaceholder={
                    activeCategoryEntry.imageRecord.verificationStatus === 'neutral-placeholder'
                  }
                  placeholderLabel={activeCategoryEntry.name}
                  attribution={{
                    photographer: activeCategoryEntry.imageRecord.photographer,
                    licenceShortName: activeCategoryEntry.imageRecord.licenceShortName,
                    licenceUrl: activeCategoryEntry.imageRecord.licenceUrl,
                    sourceRepository: activeCategoryEntry.imageRecord.sourceRepository,
                    originalPageUrl: activeCategoryEntry.imageRecord.originalPageUrl,
                    nonAffiliationNote: activeCategoryEntry.imageRecord.nonAffiliationNote,
                  }}
                  aspectClassName="aspect-[16/10] lg:flex-1 lg:aspect-auto lg:min-h-[250px]"
                  className="h-full"
                  loading="eager"
                />
              </div>
            </div>
          </div>
        </section>
      ) : (
        <section className="border-b border-slate-200 bg-white">
          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
            <Breadcrumb
              items={[
                ...(onNavigateHome
                  ? [{ label: 'Home', onClick: onNavigateHome }]
                  : [{ label: 'Home' }]),
                { label: 'Internal Learning Model' },
              ]}
              className="mb-5"
            />

            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div className="max-w-3xl">
                <p className="font-mono text-xs font-semibold text-teal-700">
                  Layer A · Internal Experiential Learning Model &amp; Registry
                </p>
                <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0B1F3A] sm:text-4xl text-balance">
                  Experiential Learning Model
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                  Preserves all structured experiential learning records linked to programmes,
                  including paid and unpaid experiences, laboratories, simulations, service
                  learning, field placements, clinical postings, apprenticeships, capstones, SIWES,
                  and internships. Only externally hosted, verified, paid, Published records appear
                  in the public Opportunities marketplace.
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-600 tabular-nums">
                  <span className="font-semibold text-[#0B1F3A]">
                    {allOpportunities.length} internal model records
                  </span>
                  <span aria-hidden="true" className="text-slate-300">
                    ·
                  </span>
                  <span>{eligiblePublicOpportunities.length} eligible for public marketplace</span>
                  <span aria-hidden="true" className="text-slate-300">
                    ·
                  </span>
                  <span>
                    {allOpportunities.length - eligiblePublicOpportunities.length} internal-only
                  </span>
                  <span aria-hidden="true" className="text-slate-300">
                    ·
                  </span>
                  <span>{allRequirements.length} programme requirements</span>
                </div>
                <p className="mt-2 text-[11px] text-slate-500">
                  Demonstration note: This route is separated from the public marketplace to
                  preserve model clarity. No backend authentication or access control is active in
                  this static demo.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {onOpenPublicMarketplace && (
                  <button
                    type="button"
                    onClick={onOpenPublicMarketplace}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md bg-[#0B1F3A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#132E53] whitespace-nowrap"
                  >
                    <span>
                      Public Paid Marketplace ({eligiblePublicOpportunities.length})
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={onOpenOutcomesHub}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-teal-800 transition-colors hover:border-teal-700 hover:bg-slate-50 whitespace-nowrap"
                >
                  <span>Programme Outcomes</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Internal Model Mode Switcher (4 tabs — strictly separate from public marketplace) */}
            <div className="mt-6 flex flex-wrap items-center gap-2">
              <div
                role="tablist"
                aria-label="Internal experiential learning model views"
                className="inline-flex max-w-full flex-wrap gap-1 rounded-md border border-slate-200 bg-slate-50 p-1"
              >
                {(
                  [
                    ['categories', 'All Model Categories (14)'],
                    [
                      'requirements',
                      `Requirements & Associations (${allRequirements.length})`,
                    ],
                    ['workbench', 'Register & Validate Workbench'],
                    ['governance', 'Lifecycle & Knowledge Graph'],
                  ] as [LearningModelTab, string][]
                ).map(([tabKey, label]) => (
                  <button
                    key={tabKey}
                    type="button"
                    role="tab"
                    aria-selected={internalTab === tabKey}
                    onClick={() => setInternalTab(tabKey)}
                    className={`min-h-[36px] rounded px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                      internalTab === tabKey
                        ? 'bg-[#0B1F3A] text-white'
                        : 'text-slate-700 hover:text-[#0B1F3A]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Collapsible Reference Controls (Eligibility Rules & Controlled Taxonomy) */}
            <div className="mt-6 grid gap-3 border-t border-slate-200 pt-5 md:grid-cols-2">
              <div className="rounded-md border border-slate-200 bg-slate-50/60">
                <button
                  type="button"
                  onClick={() => setModelNotesOpen((prev) => !prev)}
                  aria-expanded={modelNotesOpen}
                  className="flex min-h-[44px] w-full items-center justify-between px-4 py-2.5 text-left text-xs font-semibold text-[#0B1F3A] hover:bg-slate-50"
                >
                  <span>Eligibility rules &amp; data model overview</span>
                  {modelNotesOpen ? (
                    <ChevronUp className="h-4 w-4 text-slate-500" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-slate-500" aria-hidden="true" />
                  )}
                </button>

                {modelNotesOpen && (
                  <div className="grid gap-3 border-t border-slate-200 bg-white p-4 text-xs sm:grid-cols-2">
                    <div>
                      <div className="font-semibold text-[#0B1F3A]">
                        01. Public marketplace gate
                      </div>
                      <p className="mt-1 leading-relaxed text-slate-600">
                        Public listings admit only externally hosted records with confirmed direct
                        monetary compensation and Published status (
                        {eligiblePublicOpportunities.length} eligible); unpaid, in-kind, draft,
                        pending, or on-campus records remain in the internal model only.
                      </p>
                    </div>
                    <div>
                      <div className="font-semibold text-[#0B1F3A]">
                        02. Unified opportunity class
                      </div>
                      <p className="mt-1 leading-relaxed text-slate-600">
                        Single <span className="font-mono">ExperientialLearningOpportunity</span>{' '}
                        schema models labs, simulations, service learning, research, SIWES, and
                        internships.
                      </p>
                    </div>
                    <div>
                      <div className="font-semibold text-[#0B1F3A]">
                        03. Associations ({allAssociations.length})
                      </div>
                      <p className="mt-1 leading-relaxed text-slate-600">
                        Many-to-many{' '}
                        <span className="font-mono">ExperientialLearningAssociation</span> links
                        preserve <span className="font-mono">PGM-PROP-B-005/006/007</span> &amp;{' '}
                        <span className="font-mono">A-061</span>.
                      </p>
                    </div>
                    <div>
                      <div className="font-semibold text-[#0B1F3A]">04. Outcomes separation</div>
                      <p className="mt-1 leading-relaxed text-slate-600">
                        Lifecycle records and aggregate cohort completion metrics live separately in
                        the Programme Outcomes domain.
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div className="rounded-md border border-slate-200 bg-slate-50/60">
                <button
                  type="button"
                  onClick={() => setTaxonomyOpen((prev) => !prev)}
                  aria-expanded={taxonomyOpen}
                  className="flex min-h-[44px] w-full items-center justify-between px-4 py-2.5 text-left text-xs font-semibold text-[#0B1F3A] hover:bg-slate-50"
                >
                  <span>
                    Controlled opportunity taxonomy ({EXPERIENTIAL_TAXONOMY.length} types across 3
                    groups)
                  </span>
                  {taxonomyOpen ? (
                    <ChevronUp className="h-4 w-4 text-slate-500" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-slate-500" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {taxonomyOpen && (
              <div className="mt-3 rounded-md border border-slate-200 bg-white">
                <div className="grid gap-5 p-4 md:grid-cols-3">
                  {TAXONOMY_GROUPS.map((group) => {
                    const items = EXPERIENTIAL_TAXONOMY.filter((t) => t.group === group);
                    return (
                      <div key={group} className="text-xs">
                        <h2 className="font-display text-sm font-semibold text-[#0B1F3A]">
                          {group}
                        </h2>
                        <ul className="mt-2.5 space-y-2">
                          {items.map((item) => (
                            <li
                              key={item.id}
                              className="rounded border border-slate-100 bg-slate-50/60 p-2.5"
                            >
                              <button
                                type="button"
                                onClick={() => {
                                  if (internalTab === 'requirements') {
                                    setExpType(item.name);
                                  } else {
                                    setInternalCategoryCardId('');
                                    setInternalBrowseAll(false);
                                    setInternalTypeFilter(item.name);
                                    setInternalTab('categories');
                                  }
                                }}
                                className="font-semibold text-teal-800 hover:underline text-left"
                              >
                                {item.name}
                              </button>
                              <p className="mt-0.5 text-[11px] text-slate-600">
                                {item.description}
                              </p>
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ====================================================================
          INTERNAL MODEL TAB 1: ALL MODEL CATEGORIES (14) & INTERNAL RECORD BROWSER
          ==================================================================== */}
      {isInternalSurface && internalTab === 'categories' && (
        <>
          {selectedInternalCategoryCard || internalTypeFilter || internalBrowseAll ? (
            <section className="mx-auto mt-8 max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-teal-200 bg-teal-50/70 px-5 py-4">
                <div>
                  <div className="font-mono text-xs font-semibold text-teal-800">
                    Internal Learning Model · Layer A Dataset ({internalDisplayedOpportunities.length}{' '}
                    {internalDisplayedOpportunities.length === 1 ? 'record' : 'records'})
                  </div>
                  <h2 className="mt-0.5 font-display text-lg font-semibold text-[#0B1F3A]">
                    {selectedInternalCategoryCard
                      ? selectedInternalCategoryCard.title
                      : internalTypeFilter
                      ? internalTypeFilter
                      : `All Internal Model Records (${allOpportunities.length})`}
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-600">
                    {selectedInternalCategoryCard
                      ? `Scope: ${selectedInternalCategoryCard.controlledScopeNote}. Only records passing isEligiblePublicOpportunity() link to public detail pages.`
                      : 'Displays all preserved internal experiential learning records. Non-public records show their metadata without clickable public marketplace links.'}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {!internalBrowseAll && (
                    <button
                      type="button"
                      onClick={handleBrowseAllInternalModelRecords}
                      className="inline-flex min-h-[38px] items-center rounded-md border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0B1F3A] hover:bg-slate-50"
                    >
                      Show All Internal Records ({allOpportunities.length})
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={clearInternalCategorySelection}
                    className="inline-flex min-h-[38px] items-center rounded-md bg-[#0B1F3A] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#132E53]"
                  >
                    ← All 14 Model Categories
                  </button>
                </div>
              </div>

              {internalDisplayedOpportunities.length === 0 ? (
                <div className="rounded-lg border border-slate-200 bg-white p-10 text-center">
                  <h3 className="font-display text-lg font-semibold text-[#0B1F3A]">
                    No internal model records currently recorded for this category
                  </h3>
                  <p className="mx-auto mt-2 max-w-xl text-sm text-slate-600">
                    No records in the current demonstration dataset match this taxonomy scope.
                  </p>
                  <button
                    type="button"
                    onClick={clearInternalCategorySelection}
                    className="mt-5 inline-flex min-h-[40px] items-center rounded-md bg-[#0B1F3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#132E53]"
                  >
                    Return to All 14 Model Categories
                  </button>
                </div>
              ) : (
                <div className="grid gap-6 md:grid-cols-2">
                  {internalDisplayedOpportunities.map((opp) => (
                    <ExperientialOpportunityCard
                      key={opp.id}
                      opportunity={opp}
                      remunerationOverride={allRemunerations[opp.remunerationProfileId]}
                      qualityOverride={allQualities[opp.qualityProfileId]}
                      extraLinkedProgrammeIds={allAssociations
                        .filter((a) => a.opportunityId === opp.id)
                        .map((a) => a.programmeId)}
                      onSelectOpportunity={onSelectOpportunity}
                      onSelectHost={onSelectHost}
                      onSelectProgramme={onSelectProgramme}
                    />
                  ))}
                </div>
              )}
            </section>
          ) : (
            <ExperientialCategoryLanding
              opportunities={allOpportunities}
              onSelectCategory={handleSelectInternalCategoryCard}
              onBrowseAllOpportunities={handleBrowseAllInternalModelRecords}
            />
          )}
        </>
      )}

      {/* ====================================================================
          PUBLIC MARKETPLACE VIEW: ELIGIBLE PAID EXTERNAL OPPORTUNITIES ONLY
          ==================================================================== */}
      {!isInternalSurface && (
        <section className="mx-auto mt-8 max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Public Opportunity Categories Bar (derived from central registry) */}
          <div className="mb-5 rounded-lg border border-slate-200 bg-white p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-sm font-semibold text-[#0B1F3A]">
                  Opportunity Categories
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Public listings require externally hosted experiential learning with confirmed
                  direct monetary compensation (monthly/weekly stipends, wages, salaries,
                  honoraria, or project-based monetary payments).
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setCategoryGuideOpen((prev) => !prev)}
                  aria-expanded={categoryGuideOpen}
                  aria-controls="opportunity-category-guide"
                  className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 hover:text-teal-800 whitespace-nowrap"
                >
                  <span>
                    {categoryGuideOpen
                      ? 'Hide category guide & rule'
                      : `${activeCategoryEntry.explanatoryTitle} & rule`}
                  </span>
                  {categoryGuideOpen ? (
                    <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </button>
                {activePublicCategory !== 'all' && (
                  <button
                    type="button"
                    onClick={() => handleSelectPublicCategoryLocal('all')}
                    className="text-xs font-semibold text-teal-700 hover:underline whitespace-nowrap"
                  >
                    Show All Paid Opportunities
                  </button>
                )}
              </div>
            </div>

            <div
              role="group"
              aria-label="Filter by opportunity category"
              className="mt-3 flex flex-wrap gap-2"
            >
              {OPPORTUNITY_CATEGORY_REGISTRY.map((cat) => {
                const count = eligiblePublicOpportunities.filter((opp) =>
                  doesOpportunityMatchPublicCategory(opp, cat.id)
                ).length;
                const active = activePublicCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleSelectPublicCategoryLocal(cat.id)}
                    className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'border-[#0B1F3A] bg-[#0B1F3A] text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-teal-600 hover:bg-white'
                    }`}
                  >
                    <span>{cat.name}</span>
                    <span
                      className={`font-mono text-[11px] tabular-nums ${
                        active ? 'text-teal-200' : 'text-slate-500'
                      }`}
                    >
                      ({count})
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Category-Specific Explanatory Strip (inline, compact, unboxed hairline dividers) */}
            <div
              className={`mt-4 grid gap-4 border-t border-slate-100 pt-4 text-xs ${
                activeCategoryEntry.explanatoryPoints.length >= 3
                  ? 'md:grid-cols-3'
                  : 'md:grid-cols-2'
              }`}
            >
              {activeCategoryEntry.explanatoryPoints.map((pt) => (
                <div key={pt.heading}>
                  <div className="font-semibold text-[#0B1F3A]">{pt.heading}</div>
                  <p className="mt-1 leading-relaxed text-slate-600">{pt.body}</p>
                </div>
              ))}
            </div>

            {/* Collapsible Classification Rule & Public Listing Status Details */}
            {categoryGuideOpen && (
              <div
                id="opportunity-category-guide"
                className="animate-dropdown mt-4 border-t border-slate-200 pt-4 text-xs text-slate-600"
              >
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <div className="font-semibold text-[#0B1F3A]">Classification rule</div>
                    <p className="mt-1 leading-relaxed text-slate-600">
                      {activeCategoryEntry.classificationRuleSummary}
                    </p>
                  </div>
                  <div>
                    <div className="font-semibold text-[#0B1F3A]">
                      Dataset status for {activeCategoryEntry.name}
                    </div>
                    <p className="mt-1 leading-relaxed text-slate-600 tabular-nums">
                      Eligible published: {categoryDatasetStatus.eligiblePublishedCount} · Total in
                      internal model: {categoryDatasetStatus.totalCategoryRecordsInModel} · Pending
                      verification: {categoryDatasetStatus.pendingVerificationCount} · Non-monetary
                      excluded: {categoryDatasetStatus.excludedNonMonetaryCount}
                      {activePublicCategory === 'all'
                        ? ` · On-campus excluded: ${categoryDatasetStatus.excludedOnCampusCount}`
                        : ''}
                    </p>
                  </div>
                </div>
                <div className="mt-3 flex flex-col justify-between gap-1.5 border-t border-slate-200/80 pt-3 text-[11px] text-slate-600 sm:flex-row sm:items-center">
                  <span>
                    <strong className="font-semibold text-slate-700">
                      Image source register:
                    </strong>{' '}
                    {activeCategoryEntry.imageRecord.imageTitle} ·{' '}
                    {activeCategoryEntry.imageRecord.locationInNigeria} ·{' '}
                    {activeCategoryEntry.imageRecord.photographer} ·{' '}
                    <a
                      href={activeCategoryEntry.imageRecord.licenceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-teal-800 underline underline-offset-2 hover:text-teal-900"
                    >
                      {activeCategoryEntry.imageRecord.licenceShortName}
                    </a>{' '}
                    ·{' '}
                    <a
                      href={activeCategoryEntry.imageRecord.originalPageUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-teal-800 underline underline-offset-2 hover:text-teal-900"
                    >
                      Original file ({activeCategoryEntry.imageRecord.sourceRepository})
                    </a>
                  </span>
                  <span className="shrink-0 font-mono text-slate-500 tabular-nums">
                    Checked {activeCategoryEntry.imageRecord.dateChecked}
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-[#0B1F3A]">
                  {activePublicCategory !== 'all'
                    ? `Search & Filter ${activeCategoryEntry.name}`
                    : 'Search & Filter Opportunities'}
                </h2>
                <p className="mt-0.5 text-xs text-slate-600">
                  {activeCategoryEntry.searchContextLabel}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAdvancedFiltersOpen((prev) => !prev)}
                  aria-expanded={advancedFiltersOpen}
                  aria-controls="opportunity-advanced-filters"
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                  <span>{advancedFiltersOpen ? 'Hide extra filters' : 'More filters'}</span>
                </button>
                {activeSubFilterChips.length > 0 && (
                  <button
                    type="button"
                    onClick={clearFiltersInCategory}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Clear filters</span>
                  </button>
                )}
              </div>
            </div>

            {/* Core Category-Scoped Learner Filter Grid */}
            <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
              <div className="sm:col-span-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label htmlFor="opp-search" className="block text-xs font-semibold text-slate-700">
                    Search opportunities
                  </label>
                  {activePublicCategory !== 'all' && normalizedOppQuery && (
                    <button
                      type="button"
                      onClick={() => handleSelectPublicCategoryLocal('all', true)}
                      className="text-[11px] font-semibold text-teal-700 hover:underline"
                    >
                      Search &ldquo;{normalizedOppQuery}&rdquo; across all categories
                    </button>
                  )}
                </div>
                <div className="relative mt-1">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="opp-search"
                    type="search"
                    value={oppQuery}
                    onChange={(e) => updateOppQuery(e.target.value)}
                    placeholder={activeCategoryEntry.searchPlaceholder}
                    className="h-10 w-full rounded-md border border-slate-300 bg-slate-50 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-500 focus:border-teal-700 focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="opp-type" className="block text-xs font-semibold text-slate-700">
                  Opportunity type
                </label>
                <select
                  id="opp-type"
                  value={oppType}
                  onChange={(e) => setOppType(e.target.value)}
                  className="mt-1 h-10 w-full rounded-md border border-slate-300 bg-white px-2.5 text-xs text-slate-800 focus:border-teal-700"
                >
                  <option value="">
                    {activePublicCategory === 'all'
                      ? 'All opportunity types'
                      : `All types in ${activeCategoryEntry.shortLabel}`}
                  </option>
                  {oppTypeOptions.map((typeName) => (
                    <option key={typeName} value={typeName}>
                      {typeName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="opp-state" className="block text-xs font-semibold text-slate-700">
                  Location (State)
                </label>
                <select
                  id="opp-state"
                  value={oppState}
                  onChange={(e) => setOppState(e.target.value)}
                  className="mt-1 h-10 w-full rounded-md border border-slate-300 bg-white px-2.5 text-xs text-slate-800 focus:border-teal-700"
                >
                  <option value="">All states</option>
                  {oppStates.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="opp-provider"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Host organisation
                </label>
                <select
                  id="opp-provider"
                  value={oppProvider}
                  onChange={(e) => setOppProvider(e.target.value)}
                  className="mt-1 h-10 w-full rounded-md border border-slate-300 bg-white px-2.5 text-xs text-slate-800 focus:border-teal-700"
                >
                  <option value="">All host organisations</option>
                  {oppProviders.map((prov) => (
                    <option key={prov} value={prov}>
                      {prov}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="opp-discipline"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Academic discipline
                </label>
                <select
                  id="opp-discipline"
                  value={oppDiscipline}
                  onChange={(e) => setOppDiscipline(e.target.value)}
                  className="mt-1 h-10 w-full rounded-md border border-slate-300 bg-white px-2.5 text-xs text-slate-800 focus:border-teal-700"
                >
                  <option value="">All disciplines</option>
                  {oppDisciplines.map((disc) => (
                    <option key={disc} value={disc}>
                      {disc}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="opp-skill" className="block text-xs font-semibold text-slate-700">
                  Skills
                </label>
                <select
                  id="opp-skill"
                  value={oppSkill}
                  onChange={(e) => setOppSkill(e.target.value)}
                  className="mt-1 h-10 w-full rounded-md border border-slate-300 bg-white px-2.5 text-xs text-slate-800 focus:border-teal-700"
                >
                  <option value="">All skills</option>
                  {oppSkillOptions.map(([id, name]) => (
                    <option key={id} value={id}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="opp-duration"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Duration
                </label>
                <select
                  id="opp-duration"
                  value={oppDuration}
                  onChange={(e) => setOppDuration(e.target.value)}
                  className="mt-1 h-10 w-full rounded-md border border-slate-300 bg-white px-2.5 text-xs text-slate-800 focus:border-teal-700"
                >
                  <option value="">All durations</option>
                  {oppDurationOptions.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="opp-min-amount"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Compensation amount
                </label>
                <select
                  id="opp-min-amount"
                  value={oppMinAmount}
                  onChange={(e) => setOppMinAmount(e.target.value)}
                  className="mt-1 h-10 w-full rounded-md border border-slate-300 bg-white px-2.5 text-xs text-slate-800 focus:border-teal-700"
                >
                  <option value="">Any compensation amount</option>
                  {oppAmountThresholds.map((amt) => (
                    <option key={amt} value={String(amt)}>
                      NGN {amt.toLocaleString()}+
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="opp-payment-freq"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Payment frequency
                </label>
                <select
                  id="opp-payment-freq"
                  value={oppPaymentFreq}
                  onChange={(e) => setOppPaymentFreq(e.target.value)}
                  className="mt-1 h-10 w-full rounded-md border border-slate-300 bg-white px-2.5 text-xs text-slate-800 focus:border-teal-700"
                >
                  <option value="">All payment frequencies</option>
                  {oppPaymentFreqOptions.map((freq) => (
                    <option key={freq} value={freq}>
                      {freq}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="opp-eligibility"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Eligibility
                </label>
                <select
                  id="opp-eligibility"
                  value={oppEligibility}
                  onChange={(e) => setOppEligibility(e.target.value as EligibilityFilterBucket)}
                  className="mt-1 h-10 w-full rounded-md border border-slate-300 bg-white px-2.5 text-xs text-slate-800 focus:border-teal-700"
                >
                  <option value="">All eligibility stages</option>
                  <option value="undergraduate">Undergraduate / Year 1–4</option>
                  <option value="tvet-polytechnic">Polytechnic / TVET (ND / HND / NSQ)</option>
                  <option value="postgraduate">Postgraduate (PGD / M.Sc. / Ph.D.)</option>
                  <option value="professional-cert">Professional / Certification Track</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="opp-deadline"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Application deadline
                </label>
                <select
                  id="opp-deadline"
                  value={oppDeadline}
                  onChange={(e) => setOppDeadline(e.target.value)}
                  className="mt-1 h-10 w-full rounded-md border border-slate-300 bg-white px-2.5 text-xs text-slate-800 focus:border-teal-700"
                >
                  <option value="">Any deadline</option>
                  <option value="has-deadline">Has listed deadline</option>
                  {oppDeadlineMonths.map((ym) => (
                    <option key={ym} value={ym}>
                      {formatMonthLabel(ym)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Progressive-Disclosure Secondary Filters */}
            {advancedFiltersOpen && (
              <div
                id="opportunity-advanced-filters"
                className="animate-dropdown mt-4 grid grid-cols-1 gap-3.5 border-t border-slate-100 pt-4 sm:grid-cols-2 lg:grid-cols-4"
              >
                <div>
                  <label htmlFor="opp-env" className="block text-xs font-semibold text-slate-700">
                    Learning environment
                  </label>
                  <select
                    id="opp-env"
                    value={oppEnvironment}
                    onChange={(e) =>
                      setOppEnvironment(e.target.value as '' | LearningEnvironmentType)
                    }
                    className="mt-1 h-10 w-full rounded-md border border-slate-300 bg-white px-2.5 text-xs text-slate-800 focus:border-teal-700"
                  >
                    <option value="">All environments</option>
                    {oppEnvironmentOptions.map((env) => (
                      <option key={env} value={env}>
                        {env}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="opp-delivery"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Delivery mode
                  </label>
                  <select
                    id="opp-delivery"
                    value={oppDeliveryMode}
                    onChange={(e) =>
                      setOppDeliveryMode(e.target.value as '' | ExperientialDeliveryMode)
                    }
                    className="mt-1 h-10 w-full rounded-md border border-slate-300 bg-white px-2.5 text-xs text-slate-800 focus:border-teal-700"
                  >
                    <option value="">All delivery modes</option>
                    {oppDeliveryModeOptions.map((dm) => (
                      <option key={dm} value={dm}>
                        {dm}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="opp-programme"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Connected programme
                  </label>
                  <select
                    id="opp-programme"
                    value={oppProgrammeId}
                    onChange={(e) => setOppProgrammeId(e.target.value)}
                    className="mt-1 h-10 w-full rounded-md border border-slate-300 bg-white px-2.5 text-xs text-slate-800 focus:border-teal-700"
                  >
                    <option value="">All programmes</option>
                    {oppLinkedProgrammes.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="opp-industry"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Sector
                  </label>
                  <select
                    id="opp-industry"
                    value={oppIndustry}
                    onChange={(e) => setOppIndustry(e.target.value)}
                    className="mt-1 h-10 w-full rounded-md border border-slate-300 bg-white px-2.5 text-xs text-slate-800 focus:border-teal-700"
                  >
                    <option value="">All sectors</option>
                    {oppIndustries.map((ind) => (
                      <option key={ind} value={ind}>
                        {ind}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="opp-host-type"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Host organisation type
                  </label>
                  <select
                    id="opp-host-type"
                    value={oppHostType}
                    onChange={(e) => setOppHostType(e.target.value)}
                    className="mt-1 h-10 w-full rounded-md border border-slate-300 bg-white px-2.5 text-xs text-slate-800 focus:border-teal-700"
                  >
                    <option value="">All host types</option>
                    {oppHostTypeOptions.map((ht) => (
                      <option key={ht} value={ht}>
                        {ht}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="opp-quality"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Quality verification tier
                  </label>
                  <select
                    id="opp-quality"
                    value={oppQualityTier}
                    onChange={(e) => setOppQualityTier(e.target.value as '' | QualityTier)}
                    className="mt-1 h-10 w-full rounded-md border border-slate-300 bg-white px-2.5 text-xs text-slate-800 focus:border-teal-700"
                  >
                    <option value="">All quality tiers</option>
                    {oppQualityTierOptions.map((qt) => (
                      <option key={qt} value={qt}>
                        {qt}
                      </option>
                    ))}
                  </select>
                </div>

              </div>
            )}
            {/* Active Sub-Filter Chips */}
            {activeSubFilterChips.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3.5">
                <span className="text-[11px] font-medium text-slate-500">Active filters:</span>
                {activeSubFilterChips.map((chip) => (
                  <button
                    key={chip.key}
                    type="button"
                    onClick={chip.onClear}
                    className="inline-flex min-h-[30px] items-center gap-1.5 rounded-md border border-teal-200 bg-teal-50/70 px-2.5 py-1 text-xs font-medium text-[#0B1F3A] transition-colors hover:border-teal-400 hover:bg-teal-50"
                  >
                    <span>{chip.label}</span>
                    <X className="h-3 w-3 text-teal-800" aria-hidden="true" />
                  </button>
                ))}
                <button
                  type="button"
                  onClick={clearFiltersInCategory}
                  className="ml-1 text-xs font-semibold text-teal-700 hover:underline"
                >
                  Clear filters in this category
                </button>
              </div>
            )}
          </div>

          {/* Results Count, Factual Scope & Sort Control */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-600">
            <div className="tabular-nums">
              <span>
                Showing{' '}
                <strong className="font-semibold text-[#0B1F3A]">
                  {filteredOpportunities.length}
                </strong>{' '}
                of{' '}
                <strong className="font-semibold text-[#0B1F3A]">
                  {categoryScopedOpportunities.length}
                </strong>{' '}
                eligible paid external{' '}
                {filteredOpportunities.length === 1 ? 'opportunity' : 'opportunities'}
                {activePublicCategory !== 'all' ? ` in ${activeCategoryEntry.name}` : ''}
              </span>
              {activePublicCategory !== 'all' && (
                <span className="ml-1.5 text-xs text-slate-500">
                  ({eligiblePublicOpportunities.length} total published across all categories)
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {filteredOpportunities.length > 1 && (
                <div className="flex items-center gap-2">
                  <label htmlFor="opp-sort" className="text-xs font-medium text-slate-600">
                    Sort by
                  </label>
                  <select
                    id="opp-sort"
                    value={oppSortBy}
                    onChange={(e) => setOppSortBy(e.target.value as OpportunitySortOption)}
                    className="h-9 rounded-md border border-slate-300 bg-white px-2.5 text-xs text-slate-800 focus:border-teal-700"
                  >
                    <option value="relevance">Relevance</option>
                    <option value="title-asc">Title (A–Z)</option>
                    <option value="compensation-desc">Compensation (High–Low)</option>
                    <option value="deadline-asc">Deadline (Earliest)</option>
                  </select>
                </div>
              )}

              {(activePublicCategory !== 'all' || activeSubFilterChips.length > 0) && (
                <button
                  type="button"
                  onClick={resetOpportunityFilters}
                  className="text-xs font-semibold text-teal-700 hover:underline whitespace-nowrap"
                >
                  Show all paid opportunities
                </button>
              )}
            </div>
          </div>

          {filteredOpportunities.length === 0 ? (
            <div className="mt-4 rounded-lg border border-slate-200 bg-white p-8 text-center sm:p-12">
              {categoryScopedOpportunities.length > 0 && activeSubFilterChips.length > 0 ? (
                <>
                  <h3 className="font-display text-lg font-semibold text-[#0B1F3A]">
                    No matching opportunities for your current search or filters
                  </h3>
                  <p className="mx-auto mt-2.5 max-w-xl text-sm leading-relaxed text-slate-600">
                    {categoryScopedOpportunities.length}{' '}
                    {categoryScopedOpportunities.length === 1 ? 'record is' : 'records are'}{' '}
                    available in{' '}
                    <strong className="font-semibold text-[#0B1F3A]">
                      {activeCategoryEntry.name}
                    </strong>
                    , but none match every active filter. Clear or adjust your search criteria to
                    view them.
                  </p>
                  <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={clearFiltersInCategory}
                      className="inline-flex min-h-[42px] items-center rounded-md bg-[#0B1F3A] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#132E53]"
                    >
                      Clear search &amp; filters ({categoryScopedOpportunities.length} available)
                    </button>
                    {activePublicCategory !== 'all' && normalizedOppQuery && (
                      <button
                        type="button"
                        onClick={() => handleSelectPublicCategoryLocal('all', true)}
                        className="inline-flex min-h-[42px] items-center rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-teal-800 transition-colors hover:bg-slate-50"
                      >
                        Search &ldquo;{normalizedOppQuery}&rdquo; across all categories
                      </button>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <h3 className="font-display text-lg font-semibold text-[#0B1F3A]">
                    No eligible paid listings currently published for {activeCategoryEntry.name}
                  </h3>
                  <p className="mx-auto mt-2.5 max-w-xl text-sm leading-relaxed text-slate-600">
                    Public listings admit only externally hosted opportunities with confirmed direct
                    monetary compensation and a Published status. Unpaid, reimbursement-only,
                    in-kind, draft, pending-verification, and on-campus experiences are not listed
                    in the public marketplace.
                  </p>

                  <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={resetOpportunityFilters}
                      className="inline-flex min-h-[42px] items-center rounded-md bg-[#0B1F3A] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#132E53]"
                    >
                      Show All Paid Opportunities ({eligiblePublicOpportunities.length})
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <>
              <div className="mt-4 grid gap-6 md:grid-cols-2">
                {paginatedOpportunities.items.map((opp) => (
                  <ExperientialOpportunityCard
                    key={opp.id}
                    opportunity={opp}
                    remunerationOverride={allRemunerations[opp.remunerationProfileId]}
                    qualityOverride={allQualities[opp.qualityProfileId]}
                    extraLinkedProgrammeIds={allAssociations
                      .filter((a) => a.opportunityId === opp.id)
                      .map((a) => a.programmeId)}
                    onSelectOpportunity={onSelectOpportunity}
                    onSelectHost={onSelectHost}
                    onSelectProgramme={onSelectProgramme}
                  />
                ))}
              </div>

              {/* Pagination Controls */}
              {paginatedOpportunities.totalPages > 1 && (
                <nav
                  aria-label="Opportunities pagination"
                  className="mt-6 flex items-center justify-between border-t border-slate-200 pt-4 text-xs text-slate-600 tabular-nums"
                >
                  <span>
                    Page {paginatedOpportunities.page} of {paginatedOpportunities.totalPages} (
                    {paginatedOpportunities.startIndex + 1}–{paginatedOpportunities.endIndex} of{' '}
                    {paginatedOpportunities.totalItems})
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={paginatedOpportunities.page <= 1}
                      onClick={() => setOppPage((p) => Math.max(1, p - 1))}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-md border border-slate-300 bg-white px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Previous</span>
                    </button>
                    <button
                      type="button"
                      disabled={paginatedOpportunities.page >= paginatedOpportunities.totalPages}
                      onClick={() =>
                        setOppPage((p) => Math.min(paginatedOpportunities.totalPages, p + 1))
                      }
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-md border border-slate-300 bg-white px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      <span>Next</span>
                      <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </nav>
              )}

            </>
          )}
        </section>
      )}

      {/* ====================================================================
          INTERNAL MODEL TAB 2: PROGRAMME REQUIREMENTS, ASSOCIATIONS & PROVISIONS
          ==================================================================== */}
      {isInternalSurface && internalTab === 'requirements' && (
        <section className="mx-auto mt-8 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-lg border border-slate-200 bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-[#0B1F3A]">
                  Programme Requirements, Associations (PGM-PROP-*) &amp; Provisions
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Every Educational Programme carries ≥1 ExperientialLearningAssociation. Adding a
                  programme requirement never auto-creates an external opportunity or marketplace
                  listing.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {onAddSessionRequirement && (
                  <button
                    type="button"
                    onClick={() => setShowAddReqForm((prev) => !prev)}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-800 whitespace-nowrap"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add Programme Requirement (Demo)</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={resetExperienceFilters}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reset Filters</span>
                </button>
              </div>
            </div>

            {newReqNotice && (
              <div
                role="status"
                className="mt-4 rounded-md border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-950"
              >
                {newReqNotice}
              </div>
            )}

            {showAddReqForm && (
              <form
                onSubmit={handleCreateSessionRequirement}
                className="mt-4 grid gap-3 rounded-md border border-teal-200 bg-teal-50/40 p-4 text-xs sm:grid-cols-2 lg:grid-cols-3"
              >
                <div className="sm:col-span-2 lg:col-span-3 font-semibold text-[#0B1F3A]">
                  Add Programme Experiential Requirement (Browser Session Demo — No Auto-Opportunity)
                </div>
                <div>
                  <label className="block font-semibold text-slate-700">Programme</label>
                  <select
                    value={newReqProgId}
                    onChange={(e) => setNewReqProgId(e.target.value)}
                    className="mt-1 h-9 w-full rounded border border-slate-300 bg-white px-2"
                  >
                    {DEMO_PROGRAMMES.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700">Opportunity Type</label>
                  <select
                    value={newReqType}
                    onChange={(e) => setNewReqType(e.target.value as ExperientialType)}
                    className="mt-1 h-9 w-full rounded border border-slate-300 bg-white px-2"
                  >
                    {EXPERIENTIAL_TAXONOMY.map((t) => (
                      <option key={t.id} value={t.name}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700">Learning Environment</label>
                  <select
                    value={newReqEnv}
                    onChange={(e) => setNewReqEnv(e.target.value as LearningEnvironmentType)}
                    className="mt-1 h-9 w-full rounded border border-slate-300 bg-white px-2"
                  >
                    {LEARNING_ENVIRONMENTS.map((env) => (
                      <option key={env} value={env}>
                        {env}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-semibold text-slate-700">Requirement Title</label>
                  <input
                    type="text"
                    required
                    value={newReqTitle}
                    onChange={(e) => setNewReqTitle(e.target.value)}
                    placeholder="e.g., Year 3 Microgrid Protection Laboratory Block"
                    className="mt-1 h-9 w-full rounded border border-slate-300 bg-white px-2.5"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700">
                    Required Duration (PGM-PROP-A-061)
                  </label>
                  <input
                    type="text"
                    required
                    value={newReqDuration}
                    onChange={(e) => setNewReqDuration(e.target.value)}
                    className="mt-1 h-9 w-full rounded border border-slate-300 bg-white px-2.5"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700">Obligation</label>
                  <select
                    value={newReqObligation}
                    onChange={(e) => setNewReqObligation(e.target.value as RequirementObligation)}
                    className="mt-1 h-9 w-full rounded border border-slate-300 bg-white px-2"
                  >
                    <option value="Mandatory">Mandatory</option>
                    <option value="Recommended">Recommended</option>
                    <option value="Optional">Optional</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700">Timing Stage</label>
                  <input
                    type="text"
                    required
                    value={newReqTiming}
                    onChange={(e) => setNewReqTiming(e.target.value)}
                    className="mt-1 h-9 w-full rounded border border-slate-300 bg-white px-2.5"
                  />
                </div>
                <div className="flex items-end gap-2">
                  <button
                    type="submit"
                    className="h-9 rounded bg-[#0B1F3A] px-4 font-semibold text-white hover:bg-[#132E53]"
                  >
                    Save Requirement-Only
                  </button>
                </div>
              </form>
            )}

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
              <div className="sm:col-span-2">
                <label htmlFor="exp-search" className="block text-xs font-semibold text-slate-700">
                  Search programme, requirement, or provider
                </label>
                <div className="relative mt-1">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="exp-search"
                    type="search"
                    value={expQuery}
                    onChange={(e) => setExpQuery(e.target.value)}
                    placeholder="e.g., SIWES, teaching practice, clinical..."
                    className="h-10 w-full rounded-md border border-slate-300 bg-slate-50 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="exp-type" className="block text-xs font-semibold text-slate-700">
                  Experience Type
                </label>
                <select
                  id="exp-type"
                  value={expType}
                  onChange={(e) => setExpType(e.target.value)}
                  className="mt-1 h-10 w-full rounded-md border border-slate-300 bg-white px-2.5 text-xs text-slate-800 focus:border-teal-600 focus:outline-none"
                >
                  <option value="">All experience types</option>
                  {EXPERIENTIAL_TAXONOMY.map((t) => (
                    <option key={t.id} value={t.name}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="exp-obligation"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Requirement Status
                </label>
                <select
                  id="exp-obligation"
                  value={expObligation}
                  onChange={(e) => setExpObligation(e.target.value)}
                  className="mt-1 h-10 w-full rounded-md border border-slate-300 bg-white px-2.5 text-xs text-slate-800 focus:border-teal-600 focus:outline-none"
                >
                  <option value="">All obligations</option>
                  <option value="Mandatory">Mandatory</option>
                  <option value="Recommended">Recommended</option>
                  <option value="Optional">Optional</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="exp-facilitation"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Provision Arrangement
                </label>
                <select
                  id="exp-facilitation"
                  value={expFacilitation}
                  onChange={(e) =>
                    setExpFacilitation(
                      e.target.value as 'all' | 'provider' | 'independent' | 'missing'
                    )
                  }
                  className="mt-1 h-10 w-full rounded-md border border-slate-300 bg-white px-2.5 text-xs text-slate-800 focus:border-teal-600 focus:outline-none"
                >
                  <option value="all">All arrangements</option>
                  <option value="provider">Provider organises / facilitates</option>
                  <option value="independent">Learner sources independently</option>
                  <option value="missing">Provision information not provided</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="exp-category"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Programme Category
                </label>
                <select
                  id="exp-category"
                  value={expCategory}
                  onChange={(e) => setExpCategory(e.target.value as '' | ProgrammeCategory)}
                  className="mt-1 h-10 w-full rounded-md border border-slate-300 bg-white px-2.5 text-xs text-slate-800 focus:border-teal-600 focus:outline-none"
                >
                  <option value="">All categories</option>
                  {PROGRAMME_CATEGORIES.map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="exp-state" className="block text-xs font-semibold text-slate-700">
                  Provider State
                </label>
                <select
                  id="exp-state"
                  value={expState}
                  onChange={(e) => setExpState(e.target.value)}
                  className="mt-1 h-10 w-full rounded-md border border-slate-300 bg-white px-2.5 text-xs text-slate-800 focus:border-teal-600 focus:outline-none"
                >
                  <option value="">All states</option>
                  {programmeStates.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between text-xs text-slate-600">
            <span className="tabular-nums">
              Showing <strong className="text-slate-900">{filteredExperiences.length}</strong>{' '}
              programme experience records
            </span>
          </div>

          {filteredExperiences.length === 0 ? (
            <div className="mt-4 rounded-lg border border-slate-200 bg-white p-12 text-center">
              <SlidersHorizontal className="mx-auto h-6 w-6 text-slate-400" aria-hidden="true" />
              <h3 className="mt-3 font-display text-lg font-semibold text-[#0B1F3A]">
                No programme experience records match these filters
              </h3>
              <button
                type="button"
                onClick={resetExperienceFilters}
                className="mt-4 rounded-md bg-[#0B1F3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#132E53]"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              {filteredExperiences.map(
                ({ req, programme, provision, associations, courseAssocs, opportunities }) => {
                  if (!programme) return null;
                  const targetedSkills = req.skillIds
                    .map((id) => SKILLS[id]?.name)
                    .filter(Boolean);
                  const targetedComps = req.competencyIds
                    .map((id) => COMPETENCIES[id]?.name)
                    .filter(Boolean);

                  return (
                    <article
                      key={req.id}
                      className="rounded-lg border border-slate-200 bg-white p-6"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <ProgrammeCategoryLabel category={programme.category} />
                            <span className="rounded border border-teal-200 bg-teal-50 px-2 py-0.5 text-xs font-medium text-teal-900">
                              {req.experienceType}
                            </span>
                            {req.learningEnvironment && (
                              <span className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] text-slate-700">
                                {req.learningEnvironment}
                              </span>
                            )}
                            <span className="font-mono text-xs text-slate-500">
                              {programme.code} · {programme.location.state}
                            </span>
                          </div>
                          <h3 className="mt-2 font-display text-lg font-semibold text-[#0B1F3A]">
                            <button
                              type="button"
                              onClick={() => onSelectProgramme(programme.id)}
                              className="text-left hover:text-teal-700"
                            >
                              {programme.title}
                            </button>
                          </h3>
                          <p className="text-xs text-slate-600">{programme.providerName}</p>
                        </div>

                        <button
                          type="button"
                          onClick={() => onSelectProgramme(programme.id)}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0B1F3A] hover:bg-slate-50 whitespace-nowrap shrink-0"
                        >
                          <span>View Programme Profile</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="mt-4 grid gap-4 lg:grid-cols-2">
                        {/* Layer 1: Requirement */}
                        <div className="rounded-md border border-slate-200 bg-slate-50/70 p-4 text-xs">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-[11px] font-bold text-[#0B1F3A]">
                              REQUIREMENT ({req.id})
                            </span>
                            <span className="font-semibold text-teal-800">{req.obligation}</span>
                          </div>
                          <div className="mt-1.5 font-semibold text-slate-900">{req.title}</div>
                          {req.description && (
                            <p className="mt-1 text-slate-600">{req.description}</p>
                          )}
                          <dl className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-200/70 pt-2.5">
                            <div>
                              <dt className="text-slate-500">requiredDuration (PGM-PROP-A-061)</dt>
                              <dd className="font-medium text-slate-900 tabular-nums">
                                {req.requiredDuration ?? req.expectedDuration}
                              </dd>
                            </div>
                            <div>
                              <dt className="text-slate-500">Timing Stage</dt>
                              <dd className="font-medium text-slate-900">{req.timing}</dd>
                            </div>
                            <div className="col-span-2">
                              <dt className="text-slate-500">Associations &amp; Properties</dt>
                              <dd className="font-mono text-[11px] text-slate-700">
                                {associations.length} association(s) ·{' '}
                                {req.registryPropertyRefs?.join(', ') ??
                                  'PGM-PROP-B-005/006/007, PGM-PROP-A-061'}
                                {courseAssocs.length > 0
                                  ? ` · Optional Course Link: ${courseAssocs
                                      .map(
                                        (ca) =>
                                          PROGRAMME_MODULES.find((m) => m.id === ca.courseOrModuleId)
                                            ?.code ?? ca.courseOrModuleId
                                      )
                                      .join(', ')}`
                                  : ''}
                              </dd>
                            </div>
                            {targetedSkills.length > 0 && (
                              <div className="col-span-2">
                                <dt className="text-slate-500">Skills &amp; Competencies</dt>
                                <dd className="text-slate-700">
                                  {targetedSkills.join(' · ')}
                                  {targetedComps.length > 0
                                    ? ` (${targetedComps.join(' · ')})`
                                    : ''}
                                </dd>
                              </div>
                            )}
                          </dl>
                        </div>

                        {/* Layer 2: Provision & Associated Opportunities */}
                        <div className="rounded-md border border-slate-200 bg-white p-4 text-xs">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-[11px] font-bold text-slate-700">
                              PROVIDER PROVISION &amp; ASSOCIATED OPPORTUNITIES
                            </span>
                            {provision && (
                              <span className="font-mono text-[11px] text-slate-500">
                                {provision.provisionStatus ?? 'Demo Model'}
                              </span>
                            )}
                          </div>

                          {provision ? (
                            <div className="mt-1.5 space-y-2">
                              {provision.title && (
                                <div className="font-semibold text-slate-900">{provision.title}</div>
                              )}
                              <p className="text-slate-600">{provision.facilitationSummary}</p>
                              <dl className="grid grid-cols-2 gap-2 border-t border-slate-100 pt-2.5">
                                <div>
                                  <dt className="text-slate-500">Provider Facilitates?</dt>
                                  <dd className="font-semibold text-[#0B1F3A]">
                                    {provision.providerOrganisesOrFacilitates ? 'Yes' : 'No'}
                                  </dd>
                                </div>
                                <div>
                                  <dt className="text-slate-500">Independent Sourcing?</dt>
                                  <dd className="font-semibold text-[#0B1F3A]">
                                    {provision.learnerSourcesIndependently
                                      ? 'Required / Allowed'
                                      : 'Not required'}
                                  </dd>
                                </div>
                              </dl>
                            </div>
                          ) : (
                            <div className="mt-2 rounded border border-slate-200 bg-slate-50 p-3 text-slate-600">
                              <span className="font-semibold text-slate-800">
                                Information not provided:{' '}
                              </span>
                              No provider facilitation record published for this requirement.
                            </div>
                          )}

                          <div className="mt-3 space-y-1.5 border-t border-slate-100 pt-2.5">
                            <span className="block text-[11px] text-slate-500 tabular-nums">
                              Associated records: {opportunities.length}
                            </span>
                            {opportunities.map((linkedOpp) => {
                              const linkedRem = allRemunerations[linkedOpp.remunerationProfileId];
                              const linkedQa = allQualities[linkedOpp.qualityProfileId];
                              const isPublicLinked = isEligiblePublicOpportunity(
                                linkedOpp,
                                linkedRem,
                                linkedQa
                              );
                              return isPublicLinked ? (
                                <div key={linkedOpp.id}>
                                  <button
                                    type="button"
                                    onClick={() => onSelectOpportunity(linkedOpp.id)}
                                    className="font-semibold text-teal-700 hover:underline text-left"
                                  >
                                    View Public Opportunity ({linkedOpp.id}) →
                                  </button>
                                </div>
                              ) : (
                                <div
                                  key={linkedOpp.id}
                                  className="text-[11px] text-slate-600"
                                >
                                  <span className="font-mono font-medium text-slate-700">
                                    {linkedOpp.id}
                                  </span>{' '}
                                  ({linkedOpp.publicationStatus}) — Internal learning-model record —
                                  not publicly listed
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                }
              )}
            </div>
          )}
        </section>
      )}

      {/* ====================================================================
          INTERNAL MODEL TAB 3: REGISTER & VALIDATE OPPORTUNITY WORKBENCH
          ==================================================================== */}
      {isInternalSurface && internalTab === 'workbench' && (
        <section className="mx-auto mt-8 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Form Column */}
            <div className="rounded-lg border border-slate-200 bg-white p-6 lg:col-span-7">
              <p className="font-mono text-xs font-semibold text-teal-700">
                INTERACTIVE MODEL VALIDATION WORKBENCH (SESSION DEMO)
              </p>
              <h2 className="mt-1 font-display text-xl font-semibold text-[#0B1F3A]">
                Test Unified Opportunity, Remuneration Gate &amp; Quality Rules
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Test unpaid, reimbursement-only, in-kind, or direct monetary compensation rules live,
                and confirm provider self-submission cannot self-mark Independent Quality Verification.
              </p>

              {wbCreatedNotice && (
                <div
                  role="status"
                  className="mt-4 rounded-md border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-950"
                >
                  {wbCreatedNotice}
                </div>
              )}

              <div className="mt-5 grid gap-4 text-xs sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block font-semibold text-slate-700">Opportunity Title</label>
                  <input
                    type="text"
                    value={wbTitle}
                    onChange={(e) => setWbTitle(e.target.value)}
                    className="mt-1 h-9 w-full rounded border border-slate-300 px-3"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700">Opportunity Type</label>
                  <select
                    value={wbType}
                    onChange={(e) => setWbType(e.target.value as ExperientialType)}
                    className="mt-1 h-9 w-full rounded border border-slate-300 bg-white px-2"
                  >
                    {EXPERIENTIAL_TAXONOMY.map((t) => (
                      <option key={t.id} value={t.name}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700">
                    Learning Environment
                  </label>
                  <select
                    value={wbEnv}
                    onChange={(e) => setWbEnv(e.target.value as LearningEnvironmentType)}
                    className="mt-1 h-9 w-full rounded border border-slate-300 bg-white px-2"
                  >
                    {LEARNING_ENVIRONMENTS.map((env) => (
                      <option key={env} value={env}>
                        {env}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700">Delivery Mode</label>
                  <select
                    value={wbDelivery}
                    onChange={(e) => setWbDelivery(e.target.value as ExperientialDeliveryMode)}
                    className="mt-1 h-9 w-full rounded border border-slate-300 bg-white px-2"
                  >
                    {EXPERIENTIAL_DELIVERY_MODES.map((dm) => (
                      <option key={dm} value={dm}>
                        {dm}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700">Learning Activity</label>
                  <select
                    value={wbActivity}
                    onChange={(e) => setWbActivity(e.target.value as LearningActivityType)}
                    className="mt-1 h-9 w-full rounded border border-slate-300 bg-white px-2"
                  >
                    {LEARNING_ACTIVITIES.map((act) => (
                      <option key={act} value={act}>
                        {act}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700">
                    Publisher / Learning Provider
                  </label>
                  <input
                    type="text"
                    value={wbPublisherName}
                    onChange={(e) => setWbPublisherName(e.target.value)}
                    className="mt-1 h-9 w-full rounded border border-slate-300 px-3"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700">
                    Required Duration (PGM-PROP-A-061)
                  </label>
                  <input
                    type="text"
                    value={wbDuration}
                    onChange={(e) => setWbDuration(e.target.value)}
                    className="mt-1 h-9 w-full rounded border border-slate-300 px-3"
                  />
                </div>

                {/* Host Organisation & External Classification Section */}
                <div className="sm:col-span-2 border-t border-slate-200 pt-3 font-semibold text-[#0B1F3A]">
                  Host Organisation &amp; Facility Classification
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="wb-host-source" className="block font-semibold text-slate-700">
                    Host Assignment Mode
                  </label>
                  <select
                    id="wb-host-source"
                    value={wbHostSource}
                    onChange={(e) => {
                      const next = e.target.value as WorkbenchHostSource;
                      setWbHostSource(next);
                      if (next === 'existing') {
                        const chosen = EXPERIENTIAL_HOSTS[wbSelectedHostId];
                        if (chosen) {
                          setWbHostName(chosen.name);
                          setWbHostType(chosen.organisationType);
                        }
                      }
                    }}
                    className="mt-1 h-9 w-full rounded border border-slate-300 bg-white px-2"
                  >
                    <option value="existing">
                      Existing host / facility record (derives authoritative type)
                    </option>
                    <option value="custom">
                      Custom host / facility (explicit organisation type required)
                    </option>
                    <option value="none">
                      No external host (institution-delivered on-campus / internal)
                    </option>
                  </select>
                </div>

                {wbHostSource === 'existing' && (
                  <div className="sm:col-span-2">
                    <label htmlFor="wb-host-record" className="block font-semibold text-slate-700">
                      Registered Host / Facility Record
                    </label>
                    <select
                      id="wb-host-record"
                      value={wbSelectedHostId}
                      onChange={(e) => {
                        const nextId = e.target.value;
                        setWbSelectedHostId(nextId);
                        const chosen = EXPERIENTIAL_HOSTS[nextId];
                        if (chosen) {
                          setWbHostName(chosen.name);
                          setWbHostType(chosen.organisationType);
                        }
                      }}
                      className="mt-1 h-9 w-full rounded border border-slate-300 bg-white px-2"
                    >
                      {hostList.map((h) => (
                        <option key={h.id} value={h.id}>
                          {h.name} — {h.organisationType}
                        </option>
                      ))}
                    </select>
                    <p className="mt-1 text-[11px] text-slate-500">
                      Derived host organisation type:{' '}
                      <span className="font-mono font-semibold text-[#0B1F3A]">
                        {EXPERIENTIAL_HOSTS[wbSelectedHostId]?.organisationType ?? 'Unknown'}
                      </span>
                    </p>
                  </div>
                )}

                {wbHostSource === 'custom' && (
                  <>
                    <div>
                      <label htmlFor="wb-host-name" className="block font-semibold text-slate-700">
                        Host Organisation Name
                      </label>
                      <input
                        id="wb-host-name"
                        type="text"
                        value={wbHostName}
                        onChange={(e) => setWbHostName(e.target.value)}
                        placeholder="e.g. Lagos Independent Diagnostics Lab Ltd"
                        className="mt-1 h-9 w-full rounded border border-slate-300 px-3"
                      />
                    </div>
                    <div>
                      <label htmlFor="wb-host-type" className="block font-semibold text-slate-700">
                        Host Organisation Type
                      </label>
                      <select
                        id="wb-host-type"
                        value={wbHostType}
                        onChange={(e) => setWbHostType(e.target.value as HostOrganisationType)}
                        className="mt-1 h-9 w-full rounded border border-slate-300 bg-white px-2"
                      >
                        {HOST_ORGANISATION_TYPES.map((ht) => (
                          <option key={ht} value={ht}>
                            {ht}{' '}
                            {ht === 'Tertiary institution / Lab facility'
                              ? '(On-campus / Internal only)'
                              : '(External host)'}
                          </option>
                        ))}
                      </select>
                    </div>
                  </>
                )}

                {wbHostSource === 'none' && (
                  <p className="sm:col-span-2 rounded border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] text-slate-600">
                    No external host assigned. Records delivered internally without an external
                    host remain valid in the internal learning model and are excluded from the
                    public paid marketplace.
                  </p>
                )}

                {/* Remuneration Section */}
                <div className="sm:col-span-2 border-t border-slate-200 pt-3 font-semibold text-[#0B1F3A]">
                  ExperientialLearningRemunerationProfile
                </div>

                <div>
                  <label className="block font-semibold text-slate-700">Remuneration Type</label>
                  <select
                    value={wbRemType}
                    onChange={(e) => {
                      const next = e.target.value as RemunerationType;
                      setWbRemType(next);
                      const qual = isQualifyingMonetaryCompensation(next);
                      if (qual) {
                        setWbAmount('NGN 60,000 / month');
                        setWbFrequency('Monthly');
                        setWbHasEntitlement(true);
                        if (!wbPayerName) setWbPayerName('Partner Host Organisation (Demo)');
                      } else {
                        setWbAmount(`${next} (Non-monetary)`);
                        setWbFrequency('Not applicable (Unpaid / Non-monetary)');
                        setWbHasEntitlement(false);
                      }
                    }}
                    className="mt-1 h-9 w-full rounded border border-slate-300 bg-white px-2"
                  >
                    {ALL_REMUNERATION_TYPES.map((rt) => (
                      <option key={rt} value={rt}>
                        {rt} {isQualifyingMonetaryCompensation(rt) ? '(Qualifying)' : '(Non-qualifying)'}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700">Amount / Range</label>
                  <input
                    type="text"
                    value={wbAmount}
                    onChange={(e) => setWbAmount(e.target.value)}
                    className="mt-1 h-9 w-full rounded border border-slate-300 px-3"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700">Payer Organisation</label>
                  <input
                    type="text"
                    value={wbPayerName}
                    onChange={(e) => setWbPayerName(e.target.value)}
                    placeholder="Required for Paid Marketplace"
                    className="mt-1 h-9 w-full rounded border border-slate-300 px-3"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700">
                    Target Publication Status
                  </label>
                  <select
                    value={wbTargetStatus}
                    onChange={(e) =>
                      setWbTargetStatus(e.target.value as MarketplacePublicationStatus)
                    }
                    className="mt-1 h-9 w-full rounded border border-slate-300 bg-white px-2"
                  >
                    {MARKETPLACE_PUBLICATION_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2 flex flex-wrap gap-4 pt-1">
                  <label className="inline-flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={wbHasEntitlement}
                      onChange={(e) => setWbHasEntitlement(e.target.checked)}
                    />
                    <span>Defined learner entitlement</span>
                  </label>
                  <label className="inline-flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={wbProviderConfirmed}
                      onChange={(e) => setWbProviderConfirmed(e.target.checked)}
                    />
                    <span>Provider confirmed terms</span>
                  </label>
                  <label className="inline-flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={wbSafeguarding}
                      onChange={(e) => setWbSafeguarding(e.target.checked)}
                    />
                    <span>Safety &amp; safeguarding confirmed</span>
                  </label>
                </div>

                {/* Quality Profile Guardrail */}
                <div className="sm:col-span-2 border-t border-slate-200 pt-3 font-semibold text-[#0B1F3A]">
                  ExperientialLearningQualityProfile Verification Check
                </div>

                <div>
                  <label className="block font-semibold text-slate-700">
                    Requested Quality Tier
                  </label>
                  <select
                    value={wbRequestedTier}
                    onChange={(e) => setWbRequestedTier(e.target.value as QualityTier)}
                    className="mt-1 h-9 w-full rounded border border-slate-300 bg-white px-2"
                  >
                    {QUALITY_TIERS.map((qt) => (
                      <option key={qt} value={qt}>
                        {qt}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-end pb-2">
                  <label className="inline-flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={wbProviderSubmissionOnly}
                      onChange={(e) => setWbProviderSubmissionOnly(e.target.checked)}
                    />
                    <span>Provider self-submission only (no 3rd-party audit)</span>
                  </label>
                </div>

                <div className="sm:col-span-2 border-t border-slate-200 pt-3">
                  <div className="font-semibold text-slate-700">
                    Multi-Programme Associations (Select ≥1 without duplicating opportunity)
                  </div>
                  <div className="mt-2 grid max-h-36 gap-1.5 overflow-y-auto rounded border border-slate-200 bg-slate-50 p-2.5 sm:grid-cols-2">
                    {DEMO_PROGRAMMES.map((p) => {
                      const checked = wbProgrammeIds.includes(p.id);
                      return (
                        <label key={p.id} className="inline-flex items-center gap-2 text-[11px]">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              setWbProgrammeIds((prev) =>
                                checked ? prev.filter((x) => x !== p.id) : [...prev, p.id]
                              )
                            }
                          />
                          <span className="truncate">{p.title}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Live Rule Evaluation Column */}
            <div className="space-y-5 lg:col-span-5">
              <div className="rounded-lg border border-slate-200 bg-white p-6">
                <h3 className="font-display text-base font-semibold text-[#0B1F3A]">
                  Live Model &amp; Marketplace Evaluation
                </h3>

                {/* Effective Quality Tier Notice */}
                <div className="mt-3 rounded-md border border-slate-200 bg-slate-50 p-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-700">Effective Quality Tier:</span>
                    <span className="font-mono font-semibold text-[#0B1F3A]">
                      {workbenchDraft.qualityCheck.effectiveTier}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-600">
                    {workbenchDraft.qualityCheck.note}
                  </p>
                </div>

                {/* Marketplace Verdict (Authoritative isEligiblePublicOpportunity gate) */}
                <div
                  className={`mt-4 rounded-md border p-3.5 text-xs ${
                    workbenchDraft.isPubliclyEligibleNow
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
                      : 'border-amber-200 bg-amber-50 text-amber-950'
                  }`}
                >
                  <div className="flex items-center gap-2 font-semibold">
                    {workbenchDraft.isPubliclyEligibleNow ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    ) : (
                      <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
                    )}
                    <span>
                      {workbenchDraft.isPubliclyEligibleNow
                        ? 'Public Paid Marketplace: ELIGIBLE (Published)'
                        : 'Public Paid Marketplace: BLOCKED (Internal Learning Model Only)'}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px]">
                    {!workbenchDraft.externalHostCheck.isExternal
                      ? workbenchDraft.externalHostCheck.reason
                      : wbTargetStatus !== 'Published' && workbenchDraft.passesPublicGateIfPublished
                      ? `Meets external host & remuneration rules, but target publication status is "${wbTargetStatus}" (must be exactly "Published" for public listing).`
                      : workbenchDraft.validation.marketplaceEvaluation.summaryNote}
                  </p>
                </div>

                {/* Rule Errors */}
                {workbenchDraft.validation.errors.length > 0 && (
                  <div className="mt-4 rounded-md border border-rose-200 bg-rose-50 p-3 text-xs text-rose-900">
                    <div className="flex items-center gap-1.5 font-semibold">
                      <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Validation Errors</span>
                    </div>
                    <ul className="mt-1.5 list-disc pl-4 space-y-1 text-[11px]">
                      {workbenchDraft.validation.errors.map((err) => (
                        <li key={err}>{err}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Authoritative External Host + 8 Checks List */}
                <ul className="mt-4 space-y-1.5 text-[11px]">
                  <li className="flex items-start justify-between gap-2 rounded border border-slate-200 bg-slate-50 px-2.5 py-2">
                    <div>
                      <span className="font-mono font-semibold text-[#0B1F3A]">EXT-HOST: </span>
                      <span className="text-slate-700">
                        {workbenchDraft.externalHostCheck.reason}
                      </span>
                    </div>
                    <span
                      className={`font-mono font-semibold shrink-0 ${
                        workbenchDraft.externalHostCheck.isExternal
                          ? 'text-emerald-700'
                          : 'text-amber-800'
                      }`}
                    >
                      {workbenchDraft.externalHostCheck.isExternal ? 'PASS' : 'FAIL'}
                    </span>
                  </li>
                  {workbenchDraft.validation.marketplaceEvaluation.checks.map((chk) => (
                    <li
                      key={chk.criterionId}
                      className="flex items-start justify-between gap-2 rounded border border-slate-100 bg-slate-50/80 px-2.5 py-2"
                    >
                      <div>
                        <span className="font-mono font-semibold text-[#0B1F3A]">
                          {chk.criterionId}:{' '}
                        </span>
                        <span className="text-slate-700">{chk.reason}</span>
                      </div>
                      <span
                        className={`font-mono font-semibold shrink-0 ${
                          chk.passed ? 'text-emerald-700' : 'text-amber-800'
                        }`}
                      >
                        {chk.passed ? 'PASS' : 'FAIL'}
                      </span>
                    </li>
                  ))}
                </ul>

                {onAddSessionOpportunity && (
                  <button
                    type="button"
                    onClick={handleRegisterWorkbenchOpportunity}
                    className="mt-5 inline-flex w-full min-h-[42px] items-center justify-center gap-2 rounded-md bg-[#0B1F3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#132E53]"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>Register Test Record in Session Demo Registry</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ====================================================================
          INTERNAL MODEL TAB 4: LIFECYCLE RECORDS, INTEGRITY AUDIT & KNOWLEDGE GRAPH A–H
          ==================================================================== */}
      {isInternalSurface && internalTab === 'governance' && (
        <section className="mx-auto mt-8 max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
          {/* Integrity Audit Scorecard */}
          <div className="rounded-lg border border-slate-200 bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
              <div>
                <p className="font-mono text-xs font-semibold text-teal-700">
                  LIVE PART 9 &amp; PART 11 REGISTRY INTEGRITY AUDIT
                </p>
                <h2 className="mt-1 font-display text-lg font-semibold text-[#0B1F3A]">
                  Model Validation &amp; Referential Integrity Summary
                </h2>
              </div>
              <span className="rounded border border-emerald-200 bg-emerald-50 px-2.5 py-1 font-mono text-xs font-semibold text-emerald-900">
                Lifecycle Separation:{' '}
                {integrityAudit.lifecycleSeparationChecksPassed ? 'VERIFIED' : 'CHECK'}
              </span>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6 text-xs">
              <div className="rounded border border-slate-200 bg-slate-50 p-3.5">
                <div className="text-slate-500">Educational Programmes Covered</div>
                <div className="mt-1 font-mono text-xl font-bold text-[#0B1F3A] tabular-nums">
                  {integrityAudit.educationalProgrammesWithAssociation}/
                  {integrityAudit.educationalProgrammesCount}
                </div>
              </div>
              <div className="rounded border border-slate-200 bg-slate-50 p-3.5">
                <div className="text-slate-500">Programme Associations</div>
                <div className="mt-1 font-mono text-xl font-bold text-[#0B1F3A] tabular-nums">
                  {integrityAudit.totalAssociations}
                </div>
              </div>
              <div className="rounded border border-slate-200 bg-slate-50 p-3.5">
                <div className="text-slate-500">Shared Multi-Programme Opps</div>
                <div className="mt-1 font-mono text-xl font-bold text-teal-700 tabular-nums">
                  {integrityAudit.multiProgrammeOpportunities.length}
                </div>
              </div>
              <div className="rounded border border-slate-200 bg-slate-50 p-3.5">
                <div className="text-slate-500">Valid Knowledge Model Opps</div>
                <div className="mt-1 font-mono text-xl font-bold text-[#0B1F3A] tabular-nums">
                  {integrityAudit.knowledgeModelValidCount}/{allOpportunities.length}
                </div>
              </div>
              <div className="rounded border border-slate-200 bg-slate-50 p-3.5">
                <div className="text-slate-500">Published Paid Marketplace</div>
                <div className="mt-1 font-mono text-xl font-bold text-emerald-700 tabular-nums">
                  {eligiblePublicOpportunities.length}
                </div>
              </div>
              <div className="rounded border border-slate-200 bg-slate-50 p-3.5">
                <div className="text-slate-500">Unpaid/In-Kind Valid Internal</div>
                <div className="mt-1 font-mono text-xl font-bold text-amber-800 tabular-nums">
                  {integrityAudit.unpaidOrNonQualifyingValidCount}
                </div>
              </div>
            </div>
          </div>

          {/* Separate Lifecycle Collections Browser */}
          <div className="rounded-lg border border-slate-200 bg-white p-6">
            <h2 className="font-display text-lg font-semibold text-[#0B1F3A]">
              Part 6 · Separate Lifecycle &amp; Transactional Collections
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              Opportunity, Publication, Application, Participation, Assessment, Learner Achievement,
              and Payment Performance are stored as distinct relational collections.
            </p>

            <div className="mt-4 flex flex-wrap gap-1.5 border-b border-slate-200 pb-3">
              {(
                [
                  ['publications', `Publications (${OPPORTUNITY_PUBLICATIONS.length})`],
                  ['applications', `Applications (${LEARNER_APPLICATIONS.length})`],
                  ['participations', `Participations (${LEARNER_PARTICIPATIONS.length})`],
                  ['assessments', `Assessments (${LEARNING_ASSESSMENTS.length})`],
                  ['achievements', `Achievements (${EXPERIENTIAL_ACHIEVEMENT_RECORDS.length})`],
                  ['payments', `Payment Performance (${PAYMENT_PERFORMANCE_RECORDS.length})`],
                ] as [LifecycleDatasetTab, string][]
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setLifecycleTab(key)}
                  className={`rounded border px-3 py-1.5 text-xs font-medium transition-colors ${
                    lifecycleTab === key
                      ? 'border-[#0B1F3A] bg-[#0B1F3A] text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="mt-4 space-y-2.5 text-xs">
              {lifecycleTab === 'publications' &&
                OPPORTUNITY_PUBLICATIONS.map((pub) => {
                  const matchedOpp = allOpportunities.find((o) => o.id === pub.opportunityId);
                  const matchedRem = matchedOpp
                    ? allRemunerations[matchedOpp.remunerationProfileId]
                    : undefined;
                  const matchedQa = matchedOpp
                    ? allQualities[matchedOpp.qualityProfileId]
                    : undefined;
                  const isPublicPub = matchedOpp
                    ? isEligiblePublicOpportunity(matchedOpp, matchedRem, matchedQa)
                    : false;
                  return (
                    <div
                      key={pub.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded border border-slate-200 bg-slate-50/70 p-3"
                    >
                      <div>
                        {isPublicPub ? (
                          <button
                            type="button"
                            onClick={() => onSelectOpportunity(pub.opportunityId)}
                            className="font-mono font-semibold text-teal-800 hover:underline"
                          >
                            {pub.opportunityId}
                          </button>
                        ) : (
                          <span className="font-mono font-semibold text-slate-800">
                            {pub.opportunityId}
                          </span>
                        )}
                        <span className="ml-2 text-slate-700">{pub.channel}</span>
                        <p className="mt-0.5 text-[11px] text-slate-600">
                          {pub.eligibilitySummary}
                          {!isPublicPub &&
                            ' · Internal learning-model record — not publicly listed'}
                        </p>
                      </div>
                      <span className="font-mono font-semibold text-[#0B1F3A]">{pub.status}</span>
                    </div>
                  );
                })}

              {lifecycleTab === 'applications' &&
                LEARNER_APPLICATIONS.map((app) => (
                  <div key={app.id} className="rounded border border-slate-200 bg-slate-50/70 p-3">
                    <div className="flex justify-between font-mono font-semibold text-[#0B1F3A]">
                      <span>{app.id} · {app.applicantCohortRef}</span>
                      <span className="text-teal-800">{app.applicationStatus}</span>
                    </div>
                    <p className="mt-0.5 text-slate-600">
                      Opportunity {app.opportunityId} · Programme {app.programmeId} · {app.notes}
                    </p>
                  </div>
                ))}

              {lifecycleTab === 'participations' &&
                LEARNER_PARTICIPATIONS.map((part) => (
                  <div key={part.id} className="rounded border border-slate-200 bg-slate-50/70 p-3">
                    <div className="flex justify-between font-mono font-semibold text-[#0B1F3A]">
                      <span>{part.id} · {part.cohortRef}</span>
                      <span className="text-teal-800">{part.participationStatus}</span>
                    </div>
                    <p className="mt-0.5 text-slate-600">
                      Opportunity {part.opportunityId} · {part.attendanceOrHoursLogged} · {part.note}
                    </p>
                  </div>
                ))}

              {lifecycleTab === 'assessments' &&
                LEARNING_ASSESSMENTS.map((asmt) => (
                  <div key={asmt.id} className="rounded border border-slate-200 bg-slate-50/70 p-3">
                    <div className="flex justify-between font-mono font-semibold text-[#0B1F3A]">
                      <span>{asmt.id} · {asmt.assessmentOrganisationName}</span>
                      <span className="text-teal-800">{asmt.outcome}</span>
                    </div>
                    <p className="mt-0.5 text-slate-600">
                      {asmt.assessmentMethod} · {asmt.evidenceSubmitted}
                    </p>
                  </div>
                ))}

              {lifecycleTab === 'achievements' &&
                EXPERIENTIAL_ACHIEVEMENT_RECORDS.map((ach) => (
                  <div key={ach.id} className="rounded border border-slate-200 bg-slate-50/70 p-3">
                    <div className="flex justify-between font-mono font-semibold text-[#0B1F3A]">
                      <span>{ach.id} · {ach.cohortRef}</span>
                      <span className="text-teal-800">{ach.achievementStatus}</span>
                    </div>
                    <p className="mt-0.5 text-slate-600">
                      Opportunity {ach.opportunityId} · Verified skills: {ach.verifiedSkillIds.length} ·{' '}
                      {ach.verificationStatus}
                    </p>
                  </div>
                ))}

              {lifecycleTab === 'payments' &&
                PAYMENT_PERFORMANCE_RECORDS.map((pay) => (
                  <div key={pay.id} className="rounded border border-slate-200 bg-slate-50/70 p-3">
                    <div className="flex justify-between font-mono font-semibold text-[#0B1F3A]">
                      <span>{pay.payerOrganisationName} ({pay.opportunityId})</span>
                      <span className="text-amber-900">{pay.disbursementStatus}</span>
                    </div>
                    <p className="mt-0.5 text-slate-700">
                      Declared: {pay.declaredRemunerationSummary} · Observed:{' '}
                      {pay.onTimePaymentRateNote}
                    </p>
                  </div>
                ))}
            </div>
          </div>

          {/* Part 10: CTDL & Schema.org Knowledge Graph Domains (A–H) */}
          <div className="rounded-lg border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-teal-700" aria-hidden="true" />
              <h2 className="font-display text-lg font-semibold text-[#0B1F3A]">
                Part 10 · CTDL &amp; Schema.org Knowledge Graph Domains (A–H)
              </h2>
            </div>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-3 py-2.5 font-semibold">Domain</th>
                    <th className="px-3 py-2.5 font-semibold">CTDL Classes</th>
                    <th className="px-3 py-2.5 font-semibold">Schema.org Types</th>
                    <th className="px-3 py-2.5 font-semibold">Preserved Registry IDs</th>
                    <th className="px-3 py-2.5 font-semibold">Modelling Scope</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {PROGMAP_KNOWLEDGE_GRAPH_DOMAINS.map((dom) => (
                    <tr key={dom.domain} className="align-top">
                      <td className="px-3 py-3 font-semibold text-[#0B1F3A]">
                        <span className="font-mono text-teal-700">{dom.domain}.</span> {dom.name}
                      </td>
                      <td className="px-3 py-3 font-mono text-[11px] text-slate-700">
                        {dom.ctdlClasses.join(', ')}
                      </td>
                      <td className="px-3 py-3 font-mono text-[11px] text-slate-700">
                        {dom.schemaOrgTypes.join(', ')}
                      </td>
                      <td className="px-3 py-3 font-mono text-[11px] text-teal-800">
                        {dom.preservedRegistryProperties.length > 0
                          ? dom.preservedRegistryProperties.join(', ')
                          : '—'}
                      </td>
                      <td className="px-3 py-3 text-slate-600">{dom.summary}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* ====================================================================
          HOST ORGANISATIONS & DELIVERY FACILITIES DIRECTORY (INTERNAL MODEL ONLY)
          ==================================================================== */}
      {isInternalSurface && (
        <section className="mx-auto mt-12 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-xs font-medium text-teal-700">
                Hosts, Labs &amp; Delivery Facilities Directory (Illustrative)
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#0B1F3A]">
                Host Organisations &amp; Learning Environments
              </h2>
              <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-600">
                Reusable workplace, laboratory, research, and clinical host profiles linked via
                organisational roles.
              </p>
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {hostList.map((host) => {
              const oppCount = getEligiblePublicOpportunitiesForHost(
                host.id,
                customOpportunities,
                customRemunerations,
                customQualities
              ).length;
              return (
                <article
                  key={host.id}
                  className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 font-medium text-slate-700">
                        {host.organisationType}
                      </span>
                      <span className="font-mono text-slate-500 tabular-nums">
                        {oppCount} {oppCount === 1 ? 'paid opportunity' : 'paid opportunities'}
                      </span>
                    </div>
                    <h3 className="mt-2.5 flex items-start gap-2 font-display text-base font-semibold text-[#0B1F3A]">
                      <Building2
                        className="mt-0.5 h-4 w-4 shrink-0 text-teal-700"
                        aria-hidden="true"
                      />
                      <span>{host.name}</span>
                    </h3>
                    <p className="mt-1 text-xs font-medium text-slate-600">
                      {host.industry} · {host.location.city}, {host.location.state}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600 line-clamp-2">
                      {host.description}
                    </p>
                  </div>

                  <div className="mt-4 border-t border-slate-100 pt-3">
                    <button
                      type="button"
                      onClick={() => onSelectHost(host.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 hover:underline"
                    >
                      <span>Open Host Profile</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* ====================================================================
          CROSS-DOMAIN OUTCOMES LINK (Aggregate Outcomes Live in Outcomes Domain)
          ==================================================================== */}
      <section className="mx-auto mt-10 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 rounded-lg border border-slate-200 bg-white p-6 sm:flex-row sm:items-center">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-teal-700" aria-hidden="true" />
              <span className="font-mono text-xs font-semibold text-teal-700">
                OUTCOMES DOMAIN SEPARATION
              </span>
            </div>
            <h2 className="mt-1 font-display text-lg font-semibold text-[#0B1F3A]">
              Aggregate Experiential Access, Participation &amp; Completion Metrics
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Aggregate cohort participation and completion outcomes are never stored as properties
              of ExperientialLearningOpportunity. Inspect cohort-level experiential outcomes with
              explicit denominators in Section E of the Outcomes Hub.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenOutcomesHub}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-md bg-[#0B1F3A] px-5 py-2 text-xs font-semibold text-white hover:bg-[#132E53] whitespace-nowrap shrink-0"
          >
            <span>Open Outcomes Hub (Section E)</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 flex items-start gap-3 rounded-lg border border-slate-200 bg-white p-4 text-xs text-slate-600">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
          <p>
            <span className="font-semibold text-[#0B1F3A]">Demonstration Integrity Note: </span>
            All requirements, associations, unified opportunities, remuneration profiles, quality
            profiles, lifecycle records, and session workbench entries are illustrative MVP
            demonstration records (browser-session state only for newly added test items).
          </p>
        </div>
      </section>
    </div>
  );
};
