import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Briefcase,
  Check,
  GraduationCap,
  Search,
} from 'lucide-react';
import { deduplicateById } from '../data/categoryRegistry';
import {
  EXPERIENTIAL_OPPORTUNITIES_EXTENDED,
  getQualityProfileForOpportunity,
  getRemunerationProfileForOpportunity,
} from '../data/experientialData';
import { DEMO_PROGRAMMES } from '../data/programmes';
import {
  AppRoute,
  ExperientialLearningOpportunity,
  ExperientialLearningQualityProfile,
  ExperientialLearningRemunerationProfile,
  ProgrammeCategory,
  ProgrammeProviderSegment,
  PublicOpportunityCategoryKey,
  SearchSuggestion,
} from '../types/programme';
import {
  doesOpportunityMatchPublicCategory,
  doesProgrammeMatchProviderSegment,
  isEligiblePublicOpportunity,
  PROGRAMME_PROVIDER_SEGMENTS,
  PUBLIC_OPPORTUNITY_CATEGORIES,
} from '../utils/discoveryFilters';
import {
  getProgrammeSearchSuggestions,
  normalizeSearchQuery,
  POPULAR_SEARCH_SUGGESTIONS,
} from '../utils/searchHelpers';
import { EditorialImage } from './EditorialImage';
import { ExperientialOpportunityCard } from './experiential/ExperientialOpportunityCard';
import { ProgrammeCard } from './ProgrammeCard';

interface HomeViewProps {
  searchQuery?: string;
  customOpportunities?: ExperientialLearningOpportunity[];
  customRemunerations?: Record<string, ExperientialLearningRemunerationProfile>;
  customQualities?: Record<string, ExperientialLearningQualityProfile>;
  compareIds: string[];
  onNavigate: (route: AppRoute, sectionId?: string) => void;
  onSearchSubmit: (query: string) => void;
  onSelectSuggestion: (suggestion: SearchSuggestion) => void;
  onFilterByCategory?: (category: ProgrammeCategory) => void;
  onSelectProgrammeSegment?: (segment?: ProgrammeProviderSegment) => void;
  onSelectOpportunityCategory?: (category: PublicOpportunityCategoryKey) => void;
  onSelectProgramme: (programmeId: string) => void;
  onSelectOpportunity?: (opportunityId: string) => void;
  onSelectHost?: (hostId: string) => void;
  onToggleCompare: (programmeId: string) => void;
}

const LEARNER_JOURNEY_STEPS = [
  {
    step: '01',
    title: 'Discover programmes',
    description:
      'Search universities, polytechnics, colleges of education, technical centres, and professional training providers in one place.',
  },
  {
    step: '02',
    title: 'Understand programme requirements and pathways',
    description:
      'Review entry criteria, qualifications awarded, duration, study modes, curriculum structure, and target occupations.',
  },
  {
    step: '03',
    title: 'Compare educational options',
    description:
      'Place up to four programmes side by side to evaluate credentials, practical learning requirements, and mapped skills clearly.',
  },
  {
    step: '04',
    title: 'Discover relevant paid experiential learning opportunities',
    description:
      'Browse externally hosted SIWES attachments, internships, and project placements with confirmed direct monetary compensation.',
  },
  {
    step: '05',
    title: 'Explore practical experience and skills development pathways',
    description:
      'See how workplace placements, host organisations, and credentials connect education directly to real industry expectations.',
  },
];

export const HomeView: React.FC<HomeViewProps> = ({
  searchQuery = '',
  customOpportunities = [],
  customRemunerations = {},
  customQualities = {},
  compareIds,
  onNavigate,
  onSearchSubmit,
  onSelectSuggestion,
  onSelectProgrammeSegment,
  onSelectOpportunityCategory,
  onSelectProgramme,
  onSelectOpportunity,
  onSelectHost,
  onToggleCompare,
}) => {
  const [heroQuery, setHeroQuery] = useState(searchQuery);
  const [heroDropdownOpen, setHeroDropdownOpen] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setHeroQuery(searchQuery);
  }, [searchQuery]);

  const featuredProgrammes = useMemo(
    () => DEMO_PROGRAMMES.filter((p) => p.featured).slice(0, 4),
    []
  );

  const eligiblePaidOpportunities = useMemo(
    () =>
      deduplicateById([...customOpportunities, ...EXPERIENTIAL_OPPORTUNITIES_EXTENDED]).filter(
        (opp) =>
          isEligiblePublicOpportunity(
            opp,
            customRemunerations[opp.remunerationProfileId] ??
              getRemunerationProfileForOpportunity(opp),
            customQualities[opp.qualityProfileId] ?? getQualityProfileForOpportunity(opp)
          )
      ),
    [customOpportunities, customRemunerations, customQualities]
  );

  const matchingSuggestions = useMemo(
    () =>
      getProgrammeSearchSuggestions(
        heroQuery,
        7,
        customOpportunities,
        customRemunerations,
        customQualities
      ),
    [heroQuery, customOpportunities, customRemunerations, customQualities]
  );

  // Close hero suggestions on outside interaction or Escape
  useEffect(() => {
    if (!heroDropdownOpen) return;
    const handlePointer = (event: Event) => {
      const target = event.target as Node | null;
      if (searchBoxRef.current && target && !searchBoxRef.current.contains(target)) {
        setHeroDropdownOpen(false);
      }
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setHeroDropdownOpen(false);
      }
    };
    const usePointer = typeof window !== 'undefined' && 'PointerEvent' in window;
    if (usePointer) {
      document.addEventListener('pointerdown', handlePointer, true);
    } else {
      document.addEventListener('mousedown', handlePointer, true);
      document.addEventListener('touchstart', handlePointer, true);
    }
    document.addEventListener('keydown', handleKey);
    return () => {
      if (usePointer) {
        document.removeEventListener('pointerdown', handlePointer, true);
      } else {
        document.removeEventListener('mousedown', handlePointer, true);
        document.removeEventListener('touchstart', handlePointer, true);
      }
      document.removeEventListener('keydown', handleKey);
    };
  }, [heroDropdownOpen]);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = normalizeSearchQuery(heroQuery);
    setHeroQuery(clean);
    setHeroDropdownOpen(false);
    onSearchSubmit(clean);
  };

  const handleSuggestionSelect = (suggestion: SearchSuggestion) => {
    setHeroDropdownOpen(false);
    if (!suggestion.programmeId && !suggestion.opportunityId) {
      setHeroQuery(suggestion.label);
    }
    onSelectSuggestion(suggestion);
  };

  const handlePopularSearchClick = (term: string) => {
    const clean = normalizeSearchQuery(term);
    setHeroDropdownOpen(false);
    setHeroQuery(clean);
    onSearchSubmit(clean);
  };

  const openProgrammeSegment = (segment?: ProgrammeProviderSegment) => {
    if (onSelectProgrammeSegment) {
      onSelectProgrammeSegment(segment);
    } else {
      onNavigate('explore');
    }
  };

  const openOpportunityCategory = (category: PublicOpportunityCategoryKey) => {
    if (onSelectOpportunityCategory) {
      onSelectOpportunityCategory(category);
    } else {
      onNavigate('experiential');
    }
  };

  return (
    <div>
      {/* ================================================================
          SECTION 1: HERO SECTION
          ================================================================ */}
      <section aria-labelledby="hero-heading" className="relative border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 md:py-9 lg:px-8 lg:py-10 xl:py-11">
          <div className="grid gap-6 md:grid-cols-[minmax(0,1.22fr)_minmax(0,1fr)] md:items-center md:gap-7 lg:grid-cols-[minmax(0,1.18fr)_minmax(0,1fr)] lg:gap-10 xl:gap-12">
            <div className="flex min-w-0 flex-col justify-center">
              <p className="text-sm font-medium text-teal-700">
                Education and paid experiential learning discovery
              </p>

              <h1
                id="hero-heading"
                className="mt-3 font-display text-[clamp(1.85rem,3.35vw,3.25rem)] font-bold leading-[1.09] tracking-tight text-[#0B1F3A] text-balance"
              >
                Explore Programmes. Discover Opportunities.
              </h1>

              <p className="mt-4 max-w-[54ch] text-[15px] leading-relaxed text-slate-600 sm:text-base lg:text-[17px]">
                Find educational programmes, compare learning pathways and connect with paid
                experiential learning opportunities that bridge education and the world of work.
              </p>

              {/* Prominent Primary & Secondary CTAs */}
              <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('explore')}
                  className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#0B1F3A] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#132E53] whitespace-nowrap sm:w-auto sm:min-w-[208px] md:min-w-[186px] md:px-4 lg:min-w-[224px] lg:min-h-[46px] lg:px-6"
                >
                  <span>Explore Programmes</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('experiential')}
                  className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-[#0B1F3A] transition-colors hover:border-teal-700 hover:bg-slate-50 whitespace-nowrap sm:w-auto sm:min-w-[208px] md:min-w-[186px] md:px-4 lg:min-w-[224px] lg:min-h-[46px] lg:px-6"
                >
                  <span>Discover Opportunities</span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
                </button>
              </div>

              {/* Prominent Search Interface */}
              <div ref={searchBoxRef} className="relative z-20 mt-6 w-full max-w-xl">
                <form
                  onSubmit={handleHeroSearch}
                  role="search"
                  aria-label="Search programmes, institutions, skills or occupations"
                  className="flex flex-col gap-2 sm:flex-row sm:items-stretch sm:gap-2.5"
                >
                  <label htmlFor="hero-search-input" className="sr-only">
                    Search programmes, institutions, skills or occupations
                  </label>
                  <div className="relative min-w-0 flex-1">
                    <Search
                      className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
                      aria-hidden="true"
                    />
                    <input
                      id="hero-search-input"
                      type="search"
                      value={heroQuery}
                      onFocus={() => setHeroDropdownOpen(true)}
                      onChange={(e) => {
                        setHeroQuery(e.target.value);
                        setHeroDropdownOpen(true);
                      }}
                      placeholder="Search programmes, institutions, skills or occupations..."
                      className="h-11 sm:h-12 w-full min-w-0 rounded-md border border-slate-300 bg-slate-50 pl-10 pr-3 sm:pr-4 text-sm text-slate-900 placeholder:text-[12.5px] sm:placeholder:text-sm placeholder:text-slate-500 transition-colors focus:border-teal-700 focus:bg-white"
                    />
                  </div>
                  <button
                    type="submit"
                    className="inline-flex h-11 sm:h-12 cursor-pointer items-center justify-center rounded-md bg-teal-700 px-5 lg:px-6 text-sm font-semibold text-white transition-colors hover:bg-teal-800 whitespace-nowrap shrink-0"
                  >
                    Search
                  </button>
                </form>

                {heroDropdownOpen &&
                  (matchingSuggestions.length > 0 ||
                    normalizeSearchQuery(heroQuery).length > 0) && (
                    <div
                      role="listbox"
                      aria-label="Search suggestions"
                      className="animate-dropdown absolute left-0 right-0 top-full z-20 mt-1.5 rounded-lg border border-slate-200 bg-white py-1.5 shadow-xl"
                    >
                      <div className="border-b border-slate-100 px-4 py-1.5 text-xs font-medium text-slate-500">
                        Suggested searches
                      </div>
                      {matchingSuggestions.length > 0 ? (
                        matchingSuggestions.map((item, idx) => (
                          <button
                            key={`${item.kind}-${item.label}-${idx}`}
                            type="button"
                            role="option"
                            aria-selected={false}
                            onClick={() => handleSuggestionSelect(item)}
                            className="flex min-h-[40px] w-full cursor-pointer items-center justify-between gap-4 px-4 py-2 text-left text-sm text-slate-800 transition-colors hover:bg-slate-50"
                          >
                            <span className="truncate font-medium">{item.label}</span>
                            <span className="shrink-0 text-xs text-slate-500">
                              {item.kind === 'Opportunity' ? 'Paid Opportunity' : item.kind}
                            </span>
                          </button>
                        ))
                      ) : (
                        <p className="px-4 py-2.5 text-xs leading-relaxed text-slate-600">
                          No matching suggestions for &ldquo;{normalizeSearchQuery(heroQuery)}
                          &rdquo;. Press Enter or click Search to view results.
                        </p>
                      )}
                    </div>
                  )}

                <div className="mt-3" aria-label="Popular searches">
                  <p className="text-xs font-medium text-slate-700">Popular searches:</p>
                  <div className="mt-1.5 flex max-w-[515px] flex-wrap items-center gap-1.5 sm:gap-2">
                    {POPULAR_SEARCH_SUGGESTIONS.map((item) => (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => handlePopularSearchClick(item.label)}
                        className="inline-flex cursor-pointer items-center rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-left text-[11.5px] sm:text-xs font-medium leading-tight text-slate-700 transition-colors hover:border-teal-700 hover:bg-teal-50/50 hover:text-[#0B1F3A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="min-w-0">
              <EditorialImage
                src="/src/assets/images/hero_campus_engineering_1794847620427.jpg"
                alt="Nigerian engineering students collaborating with an instructor in a modern laboratory workshop"
                caption="Connecting education, practical skills development and industry."
                aspectClassName="aspect-[16/10] md:aspect-[4/3]"
                loading="eager"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          SECTION 2: WHAT CAN YOU EXPLORE?
          ================================================================ */}
      <section className="border-b border-slate-200 bg-slate-50 py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#0B1F3A] sm:text-3xl text-balance">
              What can you explore?
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-600">
              ProgMap brings together two connected discovery services so learners can plan their
              studies and identify paid workplace experience with clear, comparable information.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {/* A. Educational Programmes */}
            <div className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-7 sm:p-8">
              <div>
                <div className="flex items-center gap-3 text-[#0B1F3A]">
                  <GraduationCap className="h-5 w-5 text-teal-700" aria-hidden="true" />
                  <span className="text-xs font-semibold text-teal-700">Service 01</span>
                </div>
                <h3 className="mt-3 font-display text-xl font-bold text-[#0B1F3A] sm:text-2xl">
                  Educational Programmes
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                  Review structured programme records across universities, polytechnics, colleges of
                  education, technical institutes, and professional bodies.
                </p>
                <ul className="mt-6 space-y-2.5 border-t border-slate-100 pt-5 text-sm text-slate-700">
                  {[
                    'Discover educational programmes',
                    'Explore institutions',
                    'Compare programme information',
                    'Understand qualifications and pathways',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-teal-700"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-slate-100 pt-5">
                <button
                  type="button"
                  onClick={() => onNavigate('explore')}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-md bg-[#0B1F3A] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#132E53] whitespace-nowrap"
                >
                  <span>Explore Programmes</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('compare')}
                  className="inline-flex min-h-[42px] items-center text-sm font-medium text-teal-700 transition-colors hover:text-teal-800 hover:underline whitespace-nowrap"
                >
                  Compare Programmes
                </button>
              </div>
            </div>

            {/* B. Experiential Learning Opportunities */}
            <div className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-7 sm:p-8">
              <div>
                <div className="flex items-center gap-3 text-[#0B1F3A]">
                  <Briefcase className="h-5 w-5 text-teal-700" aria-hidden="true" />
                  <span className="text-xs font-semibold text-teal-700">Service 02</span>
                </div>
                <h3 className="mt-3 font-display text-xl font-bold text-[#0B1F3A] sm:text-2xl">
                  Experiential Learning Opportunities
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                  Find externally hosted workplace, field, and project-based opportunities offering
                  confirmed direct monetary compensation.
                </p>
                <ul className="mt-6 space-y-2.5 border-t border-slate-100 pt-5 text-sm text-slate-700">
                  {[
                    'Discover paid external learning opportunities',
                    'Explore available opportunity categories',
                    'Identify employers and host organisations',
                    'Understand compensation and eligibility',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-teal-700"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-slate-100 pt-5">
                <button
                  type="button"
                  onClick={() => onNavigate('experiential')}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-md bg-teal-700 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-800 whitespace-nowrap"
                >
                  <span>Discover Opportunities</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <span className="text-xs text-slate-500">
                  Direct monetary compensation required
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          SECTION 3: PROGRAMME DISCOVERY
          ================================================================ */}
      <section className="border-b border-slate-200 bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#0B1F3A] sm:text-3xl text-balance">
                Explore Educational Programmes
              </h2>
              <p className="mt-2.5 text-base leading-relaxed text-slate-600">
                Browse by institution and pathway category, or inspect selected programme records
                from the current demonstration catalogue.
              </p>
            </div>
            <button
              type="button"
              onClick={() => openProgrammeSegment(undefined)}
              className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-teal-700 transition-colors hover:text-teal-800 hover:underline whitespace-nowrap shrink-0"
            >
              <span>View all programmes ({DEMO_PROGRAMMES.length})</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Programme Categories Grid */}
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {PROGRAMME_PROVIDER_SEGMENTS.map((seg) => {
              const count = DEMO_PROGRAMMES.filter((p) =>
                doesProgrammeMatchProviderSegment(p, seg.key)
              ).length;
              return (
                <button
                  key={seg.key}
                  type="button"
                  onClick={() => openProgrammeSegment(seg.key)}
                  className="group flex flex-col justify-between rounded-lg border border-slate-200 bg-slate-50/70 p-5 text-left transition-colors hover:border-teal-700 hover:bg-white"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-display text-base font-semibold leading-snug text-[#0B1F3A] transition-colors group-hover:text-teal-800">
                        {seg.label}
                      </h3>
                      <span className="font-mono text-xs font-medium text-teal-700 tabular-nums whitespace-nowrap shrink-0">
                        {count} {count === 1 ? 'record' : 'records'}
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {seg.description}
                    </p>
                  </div>
                  <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B1F3A] transition-colors group-hover:text-teal-700">
                    <span>Browse category</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Programme Listings */}
          <div className="mt-12">
            <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-200 pb-3">
              <h3 className="font-display text-lg font-semibold text-[#0B1F3A]">
                Selected Programmes
              </h3>
              <span className="text-xs text-slate-600">
                Illustrative records from the current catalogue
              </span>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {featuredProgrammes.map((programme) => (
                <ProgrammeCard
                  key={programme.id}
                  programme={programme}
                  isCompared={compareIds.includes(programme.id)}
                  onSelect={onSelectProgramme}
                  onToggleCompare={onToggleCompare}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          SECTION 4: OPPORTUNITY DISCOVERY (PAID EXTERNAL ONLY)
          ================================================================ */}
      <section className="border-b border-slate-200 bg-slate-50 py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#0B1F3A] sm:text-3xl text-balance">
                Paid Experiential Learning Opportunities
              </h2>
              <p className="mt-2.5 text-base leading-relaxed text-slate-600">
                Public opportunity listings include only externally hosted placements with confirmed
                direct monetary compensation. Unpaid and non-monetary arrangements are excluded.
              </p>
            </div>
            <button
              type="button"
              onClick={() => openOpportunityCategory('all')}
              className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-teal-700 transition-colors hover:text-teal-800 hover:underline whitespace-nowrap shrink-0"
            >
              <span>View all opportunities ({eligiblePaidOpportunities.length})</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Interactive Opportunity Category Quick Filters */}
          <div
            role="group"
            aria-label="Browse paid opportunity categories"
            className="mt-7 flex flex-wrap gap-2"
          >
            {PUBLIC_OPPORTUNITY_CATEGORIES.filter((c) => c.key !== 'all').map((cat) => {
              const count = eligiblePaidOpportunities.filter((opp) =>
                doesOpportunityMatchPublicCategory(opp, cat.key)
              ).length;
              return (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => openOpportunityCategory(cat.key)}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-md border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 transition-colors hover:border-teal-700 hover:text-[#0B1F3A] whitespace-nowrap"
                >
                  <span>{cat.label}</span>
                  <span className="font-mono text-xs text-slate-500 tabular-nums">({count})</span>
                </button>
              );
            })}
          </div>

          {/* Eligible Paid Opportunity Listings */}
          {eligiblePaidOpportunities.length > 0 ? (
            <div className="mt-8 grid gap-6 md:grid-cols-2">
              {eligiblePaidOpportunities.slice(0, 4).map((opp) => (
                <ExperientialOpportunityCard
                  key={opp.id}
                  opportunity={opp}
                  remunerationOverride={customRemunerations[opp.remunerationProfileId]}
                  qualityOverride={customQualities[opp.qualityProfileId]}
                  onSelectOpportunity={(id) =>
                    onSelectOpportunity ? onSelectOpportunity(id) : onNavigate('experiential')
                  }
                  onSelectHost={(hostId) =>
                    onSelectHost ? onSelectHost(hostId) : onNavigate('experiential')
                  }
                  onSelectProgramme={onSelectProgramme}
                />
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-lg border border-slate-200 bg-white p-10 text-center">
              <h3 className="font-display text-lg font-semibold text-[#0B1F3A]">
                No verified paid opportunities currently listed
              </h3>
              <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-slate-600">
                ProgMap lists only externally hosted opportunities with confirmed direct monetary
                compensation. Check back as new employer placements are verified.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* ================================================================
          SECTION 5: HOW PROGMAP WORKS
          ================================================================ */}
      <section className="border-b border-slate-200 bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#0B1F3A] sm:text-3xl text-balance">
              How ProgMap works
            </h2>
            <p className="mt-2.5 text-base leading-relaxed text-slate-600">
              Move from initial programme exploration to informed comparison and paid practical
              experience in five clear steps.
            </p>
          </div>

          <ol className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
            {LEARNER_JOURNEY_STEPS.map((item) => (
              <li
                key={item.step}
                className="flex flex-col border-t-2 border-slate-200 pt-5 transition-colors hover:border-teal-700"
              >
                <span className="font-mono text-xs font-medium text-teal-700 tabular-nums">
                  Step {item.step}
                </span>
                <h3 className="mt-2 font-display text-base font-semibold leading-snug text-[#0B1F3A]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ================================================================
          SECTION 6: ABOUT PROGMAP
          ================================================================ */}
      <section className="bg-slate-50 py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <EditorialImage
                src="/src/assets/images/institutional_lecture_hall_1794847621189.jpg"
                alt="Modern university library and collaborative learning atrium"
                aspectClassName="aspect-[16/10]"
                loading="lazy"
              />
            </div>

            <div className="lg:col-span-6">
              <p className="text-sm font-medium text-teal-700">About ProgMap</p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#0B1F3A] sm:text-3xl text-balance">
                Clear, connected education information you can rely on
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-600">
                Education and training choices are often made with fragmented information spread
                across separate institutional pages. ProgMap connects educational programmes,
                institutions, qualifications, skills, occupations, and paid external experiential
                learning opportunities into one transparent, easy-to-compare platform.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Built initially for Nigeria&apos;s post-secondary education and training landscape,
                records in this preview are clearly marked demonstration data pending live
                institutional verification.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('about', 'mission')}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#0B1F3A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#132E53] whitespace-nowrap"
                >
                  <span>Read About ProgMap</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('about', 'institutional-participation')}
                  className="inline-flex min-h-[44px] items-center rounded-md border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-[#0B1F3A] transition-colors hover:border-teal-700 hover:bg-slate-50 whitespace-nowrap"
                >
                  For Institutions &amp; Employers
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
