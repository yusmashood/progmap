import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Briefcase,
  Building2,
  ChevronDown,
  ChevronUp,
  Compass,
  GraduationCap,
  MapPin,
  SlidersHorizontal,
} from 'lucide-react';
import {
  deduplicateById,
  getProgrammeCategoryDatasetStatus,
  getProgrammeCategoryEntry,
  getProgrammeRecordsForCategory,
  PROGRAMME_CATEGORY_REGISTRY,
} from '../data/categoryRegistry';
import { DEMO_PROGRAMMES } from '../data/programmes';
import {
  DurationBucket,
  ExperientialLearningOpportunity,
  ExperientialLearningQualityProfile,
  ExperientialLearningRemunerationProfile,
  ProgrammeCategory,
  ProgrammeFilterState,
  ProgrammeProviderSegment,
  ProgrammeSortOption,
  QualificationLevel,
  StudyMode,
} from '../types/programme';
import {
  DEFAULT_SEARCH_PAGE_SIZE,
  executeUnifiedSearch,
  normalizeSearchQuery,
  SearchResultTab,
} from '../utils/searchHelpers';
import { Breadcrumb } from './Breadcrumb';
import { EmptySearchState } from './discovery/EmptySearchState';
import { ProgrammeFilterPanel } from './discovery/ProgrammeFilterPanel';
import { ProgrammeResults } from './discovery/ProgrammeResults';
import { ProgrammeSearchBar } from './discovery/ProgrammeSearchBar';
import { EditorialImage } from './EditorialImage';
import { ExperientialOpportunityCard } from './experiential/ExperientialOpportunityCard';

export interface ExplorePersistedFilters {
  discipline: string;
  studyModes: StudyMode[];
  qualificationLevels: QualificationLevel[];
  stateFilter: string;
  cityFilter: string;
  durationBucket: '' | DurationBucket;
  sortBy: ProgrammeSortOption;
}

export const DEFAULT_EXPLORE_PERSISTED_FILTERS: ExplorePersistedFilters = {
  discipline: '',
  studyModes: [],
  qualificationLevels: [],
  stateFilter: '',
  cityFilter: '',
  durationBucket: '',
  sortBy: 'relevance',
};

interface ExploreViewProps {
  initialSearchQuery: string;
  selectedCategories: ProgrammeCategory[];
  selectedProviderSegment?: '' | ProgrammeProviderSegment;
  programmeSelectionSeq?: number;
  selectedProviderId: string;
  persistedFilters?: ExplorePersistedFilters;
  onPersistedFiltersChange?: (next: ExplorePersistedFilters) => void;
  customOpportunities?: ExperientialLearningOpportunity[];
  customRemunerations?: Record<string, ExperientialLearningRemunerationProfile>;
  customQualities?: Record<string, ExperientialLearningQualityProfile>;
  compareIds: string[];
  onNavigateHome?: () => void;
  onSearchChange: (q: string) => void;
  onSearchSubmit?: (q: string) => void;
  onGlobalSearchSubmit?: (q: string) => void;
  onProviderSegmentChange?: (segment: '' | ProgrammeProviderSegment) => void;
  onProviderChange: (providerId: string) => void;
  onExploreByProvider?: (providerId: string) => void;
  onToggleCategory: (category: ProgrammeCategory) => void;
  onSelectSingleCategory: (category: ProgrammeCategory) => void;
  onClearCategories: () => void;
  onSelectProgramme: (programmeId: string) => void;
  onSelectOpportunity?: (opportunityId: string) => void;
  onSelectHost?: (hostId: string) => void;
  onToggleCompare: (programmeId: string) => void;
  onOpenCompare: () => void;
}

export const ExploreView: React.FC<ExploreViewProps> = ({
  initialSearchQuery,
  selectedCategories,
  selectedProviderSegment = '',
  programmeSelectionSeq = 0,
  selectedProviderId,
  persistedFilters,
  onPersistedFiltersChange,
  customOpportunities = [],
  customRemunerations = {},
  customQualities = {},
  compareIds,
  onNavigateHome,
  onSearchChange,
  onSearchSubmit,
  onGlobalSearchSubmit,
  onProviderSegmentChange,
  onProviderChange,
  onExploreByProvider,
  onToggleCategory,
  onSelectSingleCategory,
  onClearCategories,
  onSelectProgramme,
  onSelectOpportunity,
  onSelectHost,
  onToggleCompare,
  onOpenCompare,
}) => {
  const [localFilters, setLocalFilters] = useState<ExplorePersistedFilters>(
    persistedFilters ?? DEFAULT_EXPLORE_PERSISTED_FILTERS
  );
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState<boolean>(false);
  const [guideExpanded, setGuideExpanded] = useState<boolean>(false);
  const [activeResultTab, setActiveResultTab] = useState<SearchResultTab>('all');
  const [currentPage, setCurrentPage] = useState<number>(1);

  const uniqueProgrammes = useMemo(() => deduplicateById(DEMO_PROGRAMMES), []);

  // Single source of truth for the active Programme category page
  const activeCategoryEntry = useMemo(
    () => getProgrammeCategoryEntry(selectedProviderSegment),
    [selectedProviderSegment]
  );

  // Deduplicated records genuinely belonging to the selected category
  const categoryScopedProgrammes = useMemo(
    () => getProgrammeRecordsForCategory(uniqueProgrammes, selectedProviderSegment),
    [uniqueProgrammes, selectedProviderSegment]
  );

  // Honest factual status summary computed strictly from existing records
  const categoryStatus = useMemo(
    () => getProgrammeCategoryDatasetStatus(uniqueProgrammes, selectedProviderSegment),
    [uniqueProgrammes, selectedProviderSegment]
  );

  const activePersisted = persistedFilters ?? localFilters;
  const updatePersisted = (
    updater: (prev: ExplorePersistedFilters) => ExplorePersistedFilters
  ) => {
    const next = updater(activePersisted);
    if (onPersistedFiltersChange) {
      onPersistedFiltersChange(next);
    } else {
      setLocalFilters(next);
    }
  };

  useEffect(() => {
    setMobileFiltersOpen(false);
    setActiveResultTab('all');
    setCurrentPage(1);
    setGuideExpanded(false);
  }, [programmeSelectionSeq, selectedProviderSegment]);

  const {
    discipline,
    studyModes,
    qualificationLevels,
    stateFilter,
    cityFilter,
    durationBucket,
    sortBy,
  } = activePersisted;

  const normalizedQuery = normalizeSearchQuery(initialSearchQuery);

  // Reset pagination whenever search term, active filters, or sort changes
  useEffect(() => {
    setCurrentPage(1);
  }, [
    normalizedQuery,
    selectedCategories,
    selectedProviderSegment,
    discipline,
    studyModes,
    qualificationLevels,
    stateFilter,
    cityFilter,
    durationBucket,
    selectedProviderId,
    sortBy,
  ]);

  // Reset category tab back to default when query is cleared
  useEffect(() => {
    if (!normalizedQuery) {
      setActiveResultTab('all');
    }
  }, [normalizedQuery]);

  const filterState: ProgrammeFilterState = {
    query: normalizedQuery,
    categories: selectedCategories,
    providerSegment: selectedProviderSegment,
    discipline,
    studyModes,
    qualificationLevels,
    state: stateFilter,
    city: cityFilter,
    durationBucket,
    providerId: selectedProviderId,
  };

  const activeFilterCount =
    (normalizedQuery ? 1 : 0) +
    selectedCategories.length +
    (selectedProviderSegment ? 1 : 0) +
    (discipline ? 1 : 0) +
    studyModes.length +
    qualificationLevels.length +
    (stateFilter ? 1 : 0) +
    (cityFilter ? 1 : 0) +
    (durationBucket ? 1 : 0) +
    (selectedProviderId ? 1 : 0);

  // Single central search execution shared with Header and Hero search
  const unifiedResults = useMemo(
    () =>
      executeUnifiedSearch(initialSearchQuery, {
        filters: {
          categories: selectedCategories,
          providerSegment: selectedProviderSegment,
          discipline,
          studyModes,
          qualificationLevels,
          state: stateFilter,
          city: cityFilter,
          durationBucket,
          providerId: selectedProviderId,
        },
        sortBy,
        customOpportunities,
        customRemunerations,
        customQualities,
      }),
    [
      initialSearchQuery,
      selectedCategories,
      selectedProviderSegment,
      discipline,
      studyModes,
      qualificationLevels,
      stateFilter,
      cityFilter,
      durationBucket,
      selectedProviderId,
      sortBy,
      customOpportunities,
      customRemunerations,
      customQualities,
    ]
  );

  const isGlobalCrossEntitySearch = unifiedResults.hasQuery && !selectedProviderSegment;

  const handleChangeDiscipline = (nextDiscipline: string) => {
    updatePersisted((prev) => ({ ...prev, discipline: nextDiscipline }));
  };

  const handleToggleStudyMode = (mode: StudyMode) => {
    updatePersisted((prev) => ({
      ...prev,
      studyModes: prev.studyModes.includes(mode)
        ? prev.studyModes.filter((m) => m !== mode)
        : [...prev.studyModes, mode],
    }));
  };

  const handleToggleQualification = (level: QualificationLevel) => {
    updatePersisted((prev) => ({
      ...prev,
      qualificationLevels: prev.qualificationLevels.includes(level)
        ? prev.qualificationLevels.filter((l) => l !== level)
        : [...prev.qualificationLevels, level],
    }));
  };

  const handleChangeState = (nextState: string) => {
    updatePersisted((prev) => {
      let nextCity = prev.cityFilter;
      if (nextState && nextCity) {
        const validCity = categoryScopedProgrammes.some(
          (p) => p.location.state === nextState && p.location.city === nextCity
        );
        if (!validCity) nextCity = '';
      }
      return { ...prev, stateFilter: nextState, cityFilter: nextCity };
    });
  };

  const handleChangeCity = (nextCity: string) => {
    updatePersisted((prev) => ({ ...prev, cityFilter: nextCity }));
  };

  const handleChangeDuration = (nextDuration: '' | DurationBucket) => {
    updatePersisted((prev) => ({ ...prev, durationBucket: nextDuration }));
  };

  const handleSortChange = (nextSort: ProgrammeSortOption) => {
    updatePersisted((prev) => ({ ...prev, sortBy: nextSort }));
  };

  const handleClearFiltersKeepCategory = () => {
    onSearchChange('');
    onClearCategories();
    onProviderChange('');
    updatePersisted(() => DEFAULT_EXPLORE_PERSISTED_FILTERS);
    setActiveResultTab('all');
    setCurrentPage(1);
  };

  const handleResetAll = () => {
    onSearchChange('');
    onClearCategories();
    onProviderSegmentChange?.('');
    onProviderChange('');
    updatePersisted(() => DEFAULT_EXPLORE_PERSISTED_FILTERS);
    setActiveResultTab('all');
    setCurrentPage(1);
  };

  const handleDiscoverySubmit = () => {
    const clean = normalizeSearchQuery(initialSearchQuery);
    if (onSearchSubmit) {
      onSearchSubmit(clean);
    } else {
      onSearchChange(clean);
    }
    setActiveResultTab('all');
    setCurrentPage(1);
  };

  const handleBroadenToGlobalSearch = () => {
    const clean = normalizeSearchQuery(initialSearchQuery);
    if (onGlobalSearchSubmit) {
      onGlobalSearchSubmit(clean);
    } else {
      onProviderSegmentChange?.('');
    }
    setActiveResultTab('all');
    setCurrentPage(1);
  };

  const handleViewInstitutionProgrammes = (providerId: string) => {
    if (onExploreByProvider) {
      onExploreByProvider(providerId);
    } else {
      onSearchChange('');
      onProviderChange(providerId);
    }
    setActiveResultTab('all');
    setCurrentPage(1);
  };

  const handleSearchTermClick = (term: string) => {
    if (onGlobalSearchSubmit) {
      onGlobalSearchSubmit(term);
    } else if (onSearchSubmit) {
      onSearchSubmit(term);
    } else {
      onSearchChange(term);
    }
    setActiveResultTab('all');
    setCurrentPage(1);
  };

  const breadcrumbItems = [
    ...(onNavigateHome ? [{ label: 'Home', onClick: onNavigateHome }] : [{ label: 'Home' }]),
    selectedProviderSegment
      ? {
          label: 'Programmes',
          onClick: () => onProviderSegmentChange?.(''),
        }
      : unifiedResults.hasQuery
      ? {
          label: 'Programmes',
          onClick: handleResetAll,
        }
      : { label: 'Programmes' },
    ...(selectedProviderSegment
      ? unifiedResults.hasQuery
        ? [
            {
              label: activeCategoryEntry.name,
              onClick: handleClearFiltersKeepCategory,
            },
            { label: `Search: "${unifiedResults.normalizedQuery}"` },
          ]
        : [{ label: activeCategoryEntry.name }]
      : unifiedResults.hasQuery
      ? [{ label: `Search: "${unifiedResults.normalizedQuery}"` }]
      : []),
  ];

  const showProgrammesSection =
    !isGlobalCrossEntitySearch ||
    activeResultTab === 'programmes' ||
    (activeResultTab === 'all' &&
      (unifiedResults.programmes.length > 0 || unifiedResults.totalMatches === 0));

  const showOpportunitiesSection =
    isGlobalCrossEntitySearch &&
    (activeResultTab === 'opportunities' ||
      (activeResultTab === 'all' && unifiedResults.paidOpportunities.length > 0));

  const showInstitutionsSection =
    isGlobalCrossEntitySearch &&
    (activeResultTab === 'institutions' ||
      (activeResultTab === 'all' && unifiedResults.institutions.length > 0));

  const showSkillsOccupationsSection =
    isGlobalCrossEntitySearch &&
    (activeResultTab === 'skills-occupations' ||
      (activeResultTab === 'all' && unifiedResults.skillsAndOccupations.length > 0));

  const resultTabs: { key: SearchResultTab; label: string; count: number }[] = [
    { key: 'all', label: 'All Results', count: unifiedResults.totalMatches },
    {
      key: 'programmes',
      label: 'Educational Programmes',
      count: unifiedResults.programmes.length,
    },
    {
      key: 'opportunities',
      label: 'Paid Opportunities',
      count: unifiedResults.paidOpportunities.length,
    },
    {
      key: 'institutions',
      label: 'Institutions',
      count: unifiedResults.institutions.length,
    },
    {
      key: 'skills-occupations',
      label: 'Skills & Occupations',
      count: unifiedResults.skillsAndOccupations.length,
    },
  ];

  return (
    <div className="min-h-[75vh] bg-slate-50 pb-16">
      {/* Category-Specific Hero Header & Search */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
          <Breadcrumb items={breadcrumbItems} className="mb-5" />

          <div className="grid gap-8 lg:grid-cols-12 lg:items-stretch lg:gap-10">
            {/* Left Zone: Category Identity, Description, Dataset Status & Search */}
            <div className="flex min-w-0 flex-col justify-between lg:col-span-7">
              <div>
                <p className="text-xs font-medium text-teal-700">
                  {isGlobalCrossEntitySearch
                    ? 'Unified Catalogue Search'
                    : activeCategoryEntry.kicker}
                </p>

                <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0B1F3A] sm:text-4xl text-balance">
                  {isGlobalCrossEntitySearch
                    ? 'Search Results'
                    : activeCategoryEntry.headline}
                </h1>

                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                  {isGlobalCrossEntitySearch ? (
                    <>
                      Showing{' '}
                      <strong className="font-semibold text-[#0B1F3A] tabular-nums">
                        {unifiedResults.totalMatches}
                      </strong>{' '}
                      matching {unifiedResults.totalMatches === 1 ? 'record' : 'records'} for{' '}
                      <strong className="font-semibold text-[#0B1F3A]">
                        &ldquo;{unifiedResults.normalizedQuery}&rdquo;
                      </strong>{' '}
                      across educational programmes, paid experiential learning opportunities,
                      institutions, and skills &amp; occupations.
                    </>
                  ) : (
                    activeCategoryEntry.description
                  )}
                </p>

                {/* Quiet unboxed factual status metadata (zero pills, zero fabricated metrics) */}
                {!isGlobalCrossEntitySearch && (
                  <div className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-600 tabular-nums">
                    <span className="font-semibold text-[#0B1F3A]">
                      {categoryStatus.totalMatching}{' '}
                      {categoryStatus.totalMatching === 1 ? 'programme record' : 'programme records'}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span>
                      {categoryStatus.uniqueProviderCount}{' '}
                      {categoryStatus.uniqueProviderCount === 1 ? 'provider' : 'providers'}
                    </span>
                    {categoryStatus.upcomingCohortCount > 0 && (
                      <>
                        <span aria-hidden="true" className="text-slate-300">
                          ·
                        </span>
                        <span>{categoryStatus.upcomingCohortCount} upcoming cohort</span>
                      </>
                    )}
                    {categoryStatus.missingQualificationLevelCount > 0 && (
                      <>
                        <span aria-hidden="true" className="text-slate-300">
                          ·
                        </span>
                        <span>
                          {categoryStatus.missingQualificationLevelCount} without academic level
                          field
                        </span>
                      </>
                    )}
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span className="text-slate-500">Illustrative unverified demo records</span>
                  </div>
                )}
              </div>

              <div className="mt-6">
                <ProgrammeSearchBar
                  value={initialSearchQuery}
                  onChange={onSearchChange}
                  onSubmit={handleDiscoverySubmit}
                  placeholder={activeCategoryEntry.searchPlaceholder}
                />

                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <span>{activeCategoryEntry.searchContextLabel}</span>
                  <div className="flex flex-wrap items-center gap-3">
                    {selectedProviderSegment && unifiedResults.hasQuery && (
                      <button
                        type="button"
                        onClick={handleBroadenToGlobalSearch}
                        className="font-semibold text-teal-700 hover:text-teal-800 hover:underline whitespace-nowrap"
                      >
                        Search &ldquo;{unifiedResults.normalizedQuery}&rdquo; across all categories
                      </button>
                    )}
                    {compareIds.length > 0 && (
                      <button
                        type="button"
                        onClick={onOpenCompare}
                        className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-md bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-teal-800 whitespace-nowrap shrink-0"
                      >
                        <span className="tabular-nums">
                          Compare Selected ({compareIds.length})
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Zone: Verified Nigerian Category Hero Photograph */}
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

          {/* Interactive 7-Category Programme Selector (derived from central registry) */}
          {onProviderSegmentChange && (
            <div className="mt-7 border-t border-slate-100 pt-5">
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-700">
                  Programme Categories
                </span>
                <button
                  type="button"
                  onClick={() => setGuideExpanded((prev) => !prev)}
                  aria-expanded={guideExpanded}
                  aria-controls="programme-category-guide"
                  className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 hover:text-teal-800"
                >
                  <span>
                    {guideExpanded
                      ? 'Hide category guide & classification rule'
                      : `${activeCategoryEntry.explanatoryTitle} & classification rule`}
                  </span>
                  {guideExpanded ? (
                    <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </button>
              </div>

              <div
                role="group"
                aria-label="Select programme category"
                className="flex flex-wrap gap-2"
              >
                {PROGRAMME_CATEGORY_REGISTRY.map((entry) => {
                  const count = getProgrammeRecordsForCategory(
                    uniqueProgrammes,
                    entry.segmentKey
                  ).length;
                  const active = selectedProviderSegment === entry.segmentKey;
                  return (
                    <button
                      key={entry.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onProviderSegmentChange(entry.segmentKey)}
                      className={`inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                        active
                          ? 'border-[#0B1F3A] bg-[#0B1F3A] text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-teal-700 hover:bg-white'
                      }`}
                    >
                      <span>{entry.name}</span>
                      <span
                        className={`font-mono text-xs tabular-nums ${
                          active ? 'text-teal-200' : 'text-slate-500'
                        }`}
                      >
                        ({count})
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Category-Specific Explanatory Information */}
              {guideExpanded && (
                <div
                  id="programme-category-guide"
                  className="animate-dropdown mt-4 rounded-lg border border-slate-200 bg-slate-50/70 p-5"
                >
                  <div className="grid gap-5 md:grid-cols-3">
                    {activeCategoryEntry.explanatoryPoints.map((pt) => (
                      <div key={pt.heading}>
                        <h2 className="font-display text-xs font-semibold text-[#0B1F3A]">
                          {pt.heading}
                        </h2>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600">{pt.body}</p>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 flex flex-col justify-between gap-2 border-t border-slate-200 pt-3 text-[11px] text-slate-600 sm:flex-row sm:items-center">
                    <span>
                      <strong className="font-semibold text-slate-700">
                        Record classification rule:
                      </strong>{' '}
                      {activeCategoryEntry.classificationRuleSummary}
                    </span>
                    <span className="shrink-0 font-mono text-slate-500 tabular-nums">
                      {categoryStatus.totalMatching} matched · 0 duplicates
                    </span>
                  </div>
                  <div className="mt-2.5 flex flex-col justify-between gap-1.5 border-t border-slate-200/80 pt-2.5 text-[11px] text-slate-600 sm:flex-row sm:items-center">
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
          )}

          {/* Unified Search Result Category Tabs (visible during sitewide cross-entity search) */}
          {isGlobalCrossEntitySearch && (
            <div
              role="tablist"
              aria-label="Filter search results by record category"
              className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4"
            >
              {resultTabs.map((tab) => {
                const isSelected = activeResultTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveResultTab(tab.key)}
                    className={`inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      isSelected
                        ? 'border-teal-700 bg-teal-700 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-teal-700 hover:bg-white'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`font-mono text-xs tabular-nums ${
                        isSelected ? 'text-teal-100' : 'text-slate-500'
                      }`}
                    >
                      ({tab.count})
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Mobile Collapsible Filter Toggle */}
          {(activeResultTab === 'all' || activeResultTab === 'programmes') && (
            <div className="mt-5 lg:hidden">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen((prev) => !prev)}
                aria-expanded={mobileFiltersOpen}
                aria-controls="mobile-filter-drawer"
                className="flex min-h-[44px] w-full cursor-pointer items-center justify-between rounded-md border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-[#0B1F3A] hover:bg-slate-100"
              >
                <span className="inline-flex items-center gap-2">
                  <SlidersHorizontal className="h-4 w-4 text-teal-700" aria-hidden="true" />
                  <span>
                    Filters{activeFilterCount > 0 ? ` (${activeFilterCount} active)` : ''}
                  </span>
                </span>
                {mobileFiltersOpen ? (
                  <ChevronUp className="h-4 w-4 text-slate-500" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-slate-500" aria-hidden="true" />
                )}
              </button>

              {mobileFiltersOpen && (
                <div id="mobile-filter-drawer" className="animate-dropdown mt-3">
                  <ProgrammeFilterPanel
                    filters={filterState}
                    allProgrammes={uniqueProgrammes}
                    scopedProgrammes={categoryScopedProgrammes}
                    onToggleCategory={onToggleCategory}
                    onClearCategories={onClearCategories}
                    onChangeProviderSegment={(seg) => onProviderSegmentChange?.(seg)}
                    onChangeDiscipline={handleChangeDiscipline}
                    onToggleStudyMode={handleToggleStudyMode}
                    onToggleQualification={handleToggleQualification}
                    onChangeState={handleChangeState}
                    onChangeCity={handleChangeCity}
                    onChangeDuration={handleChangeDuration}
                    onChangeProvider={onProviderChange}
                    onResetAll={
                      selectedProviderSegment ? handleClearFiltersKeepCategory : handleResetAll
                    }
                  />
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Main Responsive Layout: Desktop Sidebar + Results Workspace */}
      <section className="mx-auto mt-8 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
          {/* Desktop Sidebar */}
          {(activeResultTab === 'all' || activeResultTab === 'programmes') && (
            <div className="hidden lg:block lg:w-72 lg:shrink-0">
              <ProgrammeFilterPanel
                filters={filterState}
                allProgrammes={uniqueProgrammes}
                scopedProgrammes={categoryScopedProgrammes}
                onToggleCategory={onToggleCategory}
                onClearCategories={onClearCategories}
                onChangeProviderSegment={(seg) => onProviderSegmentChange?.(seg)}
                onChangeDiscipline={handleChangeDiscipline}
                onToggleStudyMode={handleToggleStudyMode}
                onToggleQualification={handleToggleQualification}
                onChangeState={handleChangeState}
                onChangeCity={handleChangeCity}
                onChangeDuration={handleChangeDuration}
                onChangeProvider={onProviderChange}
                onResetAll={
                  selectedProviderSegment ? handleClearFiltersKeepCategory : handleResetAll
                }
              />
            </div>
          )}

          {/* Results Workspace */}
          <div className="min-w-0 flex-1 space-y-10">
            {/* Compact inline category key points strip (always visible without clutter) */}
            {!isGlobalCrossEntitySearch && !guideExpanded && (
              <div className="grid gap-4 border-b border-slate-200 pb-6 sm:grid-cols-3">
                {activeCategoryEntry.explanatoryPoints.map((pt) => (
                  <div key={pt.heading} className="min-w-0">
                    <h2 className="font-display text-xs font-semibold text-[#0B1F3A]">
                      {pt.heading}
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">{pt.body}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Unified Zero-Results State when global query matches nothing across all entities */}
            {isGlobalCrossEntitySearch &&
            activeResultTab === 'all' &&
            unifiedResults.totalMatches === 0 ? (
              <EmptySearchState
                searchQuery={unifiedResults.normalizedQuery}
                onResetAll={handleResetAll}
                onSelectCategory={(cat) => {
                  onSearchChange('');
                  onSelectSingleCategory(cat);
                }}
              />
            ) : (
              <>
                {/* 1. Educational Programmes Section */}
                {showProgrammesSection && (
                  <section aria-labelledby="results-programmes-heading">
                    {isGlobalCrossEntitySearch && (
                      <div className="mb-4 flex items-center gap-2">
                        <GraduationCap
                          className="h-5 w-5 shrink-0 text-teal-700"
                          aria-hidden="true"
                        />
                        <h2
                          id="results-programmes-heading"
                          className="font-display text-lg font-bold text-[#0B1F3A]"
                        >
                          Educational Programmes
                        </h2>
                        <span className="font-mono text-xs font-medium text-slate-500 tabular-nums">
                          ({unifiedResults.programmes.length})
                        </span>
                      </div>
                    )}
                    <ProgrammeResults
                      programmes={unifiedResults.programmes}
                      totalCount={uniqueProgrammes.length}
                      categoryName={
                        selectedProviderSegment ? activeCategoryEntry.name : undefined
                      }
                      categoryTotalCount={
                        selectedProviderSegment ? categoryScopedProgrammes.length : undefined
                      }
                      allProgrammes={uniqueProgrammes}
                      filters={filterState}
                      sortBy={sortBy}
                      currentPage={currentPage}
                      pageSize={DEFAULT_SEARCH_PAGE_SIZE}
                      onPageChange={(nextPage) => {
                        setCurrentPage(nextPage);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      compareIds={compareIds}
                      onSortChange={handleSortChange}
                      onSelectProgramme={onSelectProgramme}
                      onToggleCompare={onToggleCompare}
                      onClearQuery={() => onSearchChange('')}
                      onRemoveCategory={onToggleCategory}
                      onSelectSingleCategory={(cat) => {
                        onSearchChange('');
                        onProviderSegmentChange?.('');
                        onSelectSingleCategory(cat);
                      }}
                      onClearProviderSegment={() => onProviderSegmentChange?.('')}
                      onClearDiscipline={() => handleChangeDiscipline('')}
                      onClearFiltersKeepCategory={handleClearFiltersKeepCategory}
                      onRemoveStudyMode={handleToggleStudyMode}
                      onRemoveQualification={handleToggleQualification}
                      onClearState={() =>
                        updatePersisted((prev) => ({ ...prev, stateFilter: '', cityFilter: '' }))
                      }
                      onClearCity={() => handleChangeCity('')}
                      onClearDuration={() => handleChangeDuration('')}
                      onClearProvider={() => onProviderChange('')}
                      onResetAll={handleResetAll}
                    />
                  </section>
                )}

                {/* 2. Paid Experiential Learning Opportunities Section (Global Search) */}
                {showOpportunitiesSection && (
                  <section
                    aria-labelledby="results-opportunities-heading"
                    className={
                      showProgrammesSection ? 'border-t border-slate-200 pt-8' : undefined
                    }
                  >
                    <div className="mb-4 flex flex-col justify-between gap-1 sm:flex-row sm:items-baseline">
                      <div className="flex items-center gap-2">
                        <Briefcase
                          className="h-5 w-5 shrink-0 text-teal-700"
                          aria-hidden="true"
                        />
                        <h2
                          id="results-opportunities-heading"
                          className="font-display text-lg font-bold text-[#0B1F3A]"
                        >
                          Paid Experiential Learning Opportunities
                        </h2>
                        <span className="font-mono text-xs font-medium text-slate-500 tabular-nums">
                          ({unifiedResults.paidOpportunities.length})
                        </span>
                      </div>
                      <span className="text-xs text-slate-600">
                        Externally hosted · Direct monetary compensation confirmed
                      </span>
                    </div>

                    {unifiedResults.paidOpportunities.length > 0 ? (
                      <div className="grid gap-6 md:grid-cols-2">
                        {unifiedResults.paidOpportunities.map((opp) => (
                          <ExperientialOpportunityCard
                            key={opp.id}
                            opportunity={opp}
                            remunerationOverride={customRemunerations[opp.remunerationProfileId]}
                            qualityOverride={customQualities[opp.qualityProfileId]}
                            onSelectOpportunity={(id) => onSelectOpportunity?.(id)}
                            onSelectHost={(hostId) => onSelectHost?.(hostId)}
                            onSelectProgramme={onSelectProgramme}
                          />
                        ))}
                      </div>
                    ) : (
                      <div className="rounded-lg border border-slate-200 bg-white p-8 text-center">
                        <p className="text-sm font-semibold text-[#0B1F3A]">
                          No matching paid experiential learning opportunities
                        </p>
                        <p className="mx-auto mt-1.5 max-w-lg text-xs leading-relaxed text-slate-600">
                          No eligible externally hosted paid opportunities matched &ldquo;
                          {unifiedResults.normalizedQuery}&rdquo;. Unpaid and non-monetary
                          arrangements are excluded from public listings.
                        </p>
                      </div>
                    )}
                  </section>
                )}

                {/* 3. Institutions & Providers Section (Global Search) */}
                {showInstitutionsSection && (
                  <section
                    aria-labelledby="results-institutions-heading"
                    className={
                      showProgrammesSection || showOpportunitiesSection
                        ? 'border-t border-slate-200 pt-8'
                        : undefined
                    }
                  >
                    <div className="mb-4 flex items-center gap-2">
                      <Building2 className="h-5 w-5 shrink-0 text-teal-700" aria-hidden="true" />
                      <h2
                        id="results-institutions-heading"
                        className="font-display text-lg font-bold text-[#0B1F3A]"
                      >
                        Institutions &amp; Providers
                      </h2>
                      <span className="font-mono text-xs font-medium text-slate-500 tabular-nums">
                        ({unifiedResults.institutions.length})
                      </span>
                    </div>

                    {unifiedResults.institutions.length > 0 ? (
                      <div className="grid gap-4 md:grid-cols-2">
                        {unifiedResults.institutions.map(({ provider, programmeCount }) => (
                          <article
                            key={provider.id}
                            className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-5"
                          >
                            <div>
                              <p className="text-xs font-medium text-teal-700">
                                Institution / Learning Provider
                              </p>
                              <h3 className="mt-1 font-display text-base font-semibold leading-snug text-[#0B1F3A]">
                                {provider.name}
                              </h3>
                              <p className="mt-1 text-xs text-slate-600">{provider.providerType}</p>
                              <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-slate-600">
                                <MapPin className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                                <span>
                                  {provider.location.city}, {provider.location.state}
                                </span>
                              </p>
                              <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                                {provider.overview}
                              </p>
                            </div>
                            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                              <span className="font-mono text-xs text-slate-600 tabular-nums">
                                {programmeCount}{' '}
                                {programmeCount === 1 ? 'programme' : 'programmes'}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleViewInstitutionProgrammes(provider.id)}
                                className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-800 hover:underline"
                              >
                                <span>View programmes</span>
                                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          </article>
                        ))}
                      </div>
                    ) : (
                      <div className="rounded-lg border border-slate-200 bg-white p-8 text-center">
                        <p className="text-sm font-semibold text-[#0B1F3A]">
                          No matching institutions or providers
                        </p>
                        <p className="mx-auto mt-1.5 max-w-lg text-xs leading-relaxed text-slate-600">
                          No demonstration institutions matched &ldquo;
                          {unifiedResults.normalizedQuery}&rdquo;.
                        </p>
                      </div>
                    )}
                  </section>
                )}

                {/* 4. Skills & Occupations Section (Global Search) */}
                {showSkillsOccupationsSection && (
                  <section
                    aria-labelledby="results-skills-heading"
                    className={
                      showProgrammesSection ||
                      showOpportunitiesSection ||
                      showInstitutionsSection
                        ? 'border-t border-slate-200 pt-8'
                        : undefined
                    }
                  >
                    <div className="mb-4 flex items-center gap-2">
                      <Compass className="h-5 w-5 shrink-0 text-teal-700" aria-hidden="true" />
                      <h2
                        id="results-skills-heading"
                        className="font-display text-lg font-bold text-[#0B1F3A]"
                      >
                        Skills &amp; Occupations
                      </h2>
                      <span className="font-mono text-xs font-medium text-slate-500 tabular-nums">
                        ({unifiedResults.skillsAndOccupations.length})
                      </span>
                    </div>

                    {unifiedResults.skillsAndOccupations.length > 0 ? (
                      <div className="grid gap-4 md:grid-cols-2">
                        {unifiedResults.skillsAndOccupations.map((item) => (
                          <article
                            key={`${item.kind}-${item.id}`}
                            className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-5"
                          >
                            <div>
                              <p className="text-xs font-medium text-teal-700">{item.kind}</p>
                              <h3 className="mt-1 font-display text-base font-semibold leading-snug text-[#0B1F3A]">
                                {item.title}
                              </h3>
                              <p className="mt-1 text-xs text-slate-500">{item.subtitle}</p>
                              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                                {item.description}
                              </p>
                            </div>
                            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                              <span className="font-mono text-xs text-slate-600 tabular-nums">
                                Linked to {item.programmeCount}{' '}
                                {item.programmeCount === 1 ? 'programme' : 'programmes'}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleSearchTermClick(item.title)}
                                className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-800 hover:underline"
                              >
                                <span>Search related records</span>
                                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          </article>
                        ))}
                      </div>
                    ) : (
                      <div className="rounded-lg border border-slate-200 bg-white p-8 text-center">
                        <p className="text-sm font-semibold text-[#0B1F3A]">
                          No matching skills or occupations
                        </p>
                        <p className="mx-auto mt-1.5 max-w-lg text-xs leading-relaxed text-slate-600">
                          No mapped skills or occupations matched &ldquo;
                          {unifiedResults.normalizedQuery}&rdquo;.
                        </p>
                      </div>
                    )}
                  </section>
                )}
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
