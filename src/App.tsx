import { useCallback, useEffect, useRef, useState } from 'react';
import { AboutView } from './components/AboutView';
import { CompareView } from './components/CompareView';
import { ComparisonTray } from './components/ComparisonTray';
import { CredentialsView } from './components/CredentialsView';
import { ExperientialView } from './components/ExperientialView';
import { HostDetailView } from './components/experiential/HostDetailView';
import { OpportunityDetailView } from './components/experiential/OpportunityDetailView';
import {
  DEFAULT_EXPLORE_PERSISTED_FILTERS,
  ExplorePersistedFilters,
  ExploreView,
} from './components/ExploreView';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HomeView } from './components/HomeView';
import { InstitutionsView } from './components/InstitutionsView';
import { InvestorDemoView } from './components/InvestorDemoView';
import { NotFoundView } from './components/NotFoundView';
import { OutcomesView } from './components/outcomes/OutcomesView';
import { ProgrammeProfileView } from './components/ProgrammeProfileView';
import { SkillsCareersView } from './components/SkillsCareersView';
import {
  getOpportunityCategoryEntry,
  getProgrammeCategoryEntry,
} from './data/categoryRegistry';
import {
  EXPERIENTIAL_HOSTS,
  EXPERIENTIAL_OPPORTUNITIES_EXTENDED,
} from './data/experientialData';
import { DEMO_PROGRAMMES } from './data/programmes';
import {
  AppRoute,
  ExperientialLearningAssociation,
  ExperientialLearningOpportunity,
  ExperientialLearningQualityProfile,
  ExperientialLearningRemunerationProfile,
  ExperientialLearningRequirement,
  ProgrammeCategory,
  ProgrammeProviderSegment,
  PublicOpportunityCategoryKey,
  SearchSuggestion,
} from './types/programme';
import {
  buildHash,
  BuildHashOptions,
  InvalidRouteEntityKind,
  InvalidRouteReason,
  LearningModelTab,
  normalizeHashForCompare,
  parseHashRoute,
  resolveLocationHashInput,
} from './utils/hashRouting';
import { normalizeSearchQuery } from './utils/searchHelpers';

const COMPARE_STORAGE_KEY = 'progmap_compare_ids_v1';
const SESSION_EXPERIENTIAL_STORAGE_KEY = 'progmap_session_experiential_v1';
const IFRAME_LAST_HASH_STORAGE_KEY = 'progmap_iframe_last_hash_v1';
const DEFAULT_COMPARE_IDS = ['pc-edu-bsc-cs', 'pc-occ-solar-pv'];
const MAX_COMPARE_PROGRAMMES = 4;
const LIMIT_NOTICE_TEXT =
  'You can compare up to 4 programmes simultaneously. Remove one programme from your selection before adding another.';

interface SessionExperientialBundle {
  opportunities: ExperientialLearningOpportunity[];
  remunerations: Record<string, ExperientialLearningRemunerationProfile>;
  qualities: Record<string, ExperientialLearningQualityProfile>;
  associations: ExperientialLearningAssociation[];
  requirements: ExperientialLearningRequirement[];
}

interface HistoryRouteState {
  __progmap: true;
  hash: string;
  selectedCategories?: ProgrammeCategory[];
  aboutFocusSection?: string;
}

function isEmbeddedInIframe(): boolean {
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

function saveIframeLastValidHash(hash: string): void {
  if (!isEmbeddedInIframe()) return;
  try {
    window.sessionStorage.setItem(
      IFRAME_LAST_HASH_STORAGE_KEY,
      normalizeHashForCompare(hash)
    );
  } catch {
    // Ignore sessionStorage restrictions in sandboxed frames
  }
}

function readIframeLastValidHash(): string | null {
  if (!isEmbeddedInIframe()) return null;
  try {
    const raw = window.sessionStorage.getItem(IFRAME_LAST_HASH_STORAGE_KEY);
    return typeof raw === 'string' && raw.startsWith('#/') ? raw : null;
  } catch {
    return null;
  }
}

function loadInitialSessionExperiential(): SessionExperientialBundle {
  const empty: SessionExperientialBundle = {
    opportunities: [],
    remunerations: {},
    qualities: {},
    associations: [],
    requirements: [],
  };
  try {
    const raw = window.sessionStorage.getItem(SESSION_EXPERIENTIAL_STORAGE_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return empty;
    return {
      opportunities: Array.isArray(parsed.opportunities)
        ? parsed.opportunities.filter(
            (o: unknown): o is ExperientialLearningOpportunity =>
              Boolean(o && typeof o === 'object' && typeof (o as { id?: unknown }).id === 'string')
          )
        : [],
      remunerations:
        parsed.remunerations &&
        typeof parsed.remunerations === 'object' &&
        !Array.isArray(parsed.remunerations)
          ? parsed.remunerations
          : {},
      qualities:
        parsed.qualities &&
        typeof parsed.qualities === 'object' &&
        !Array.isArray(parsed.qualities)
          ? parsed.qualities
          : {},
      associations: Array.isArray(parsed.associations) ? parsed.associations : [],
      requirements: Array.isArray(parsed.requirements) ? parsed.requirements : [],
    };
  } catch {
    return empty;
  }
}

function readHistoryRouteState(state: unknown): HistoryRouteState | null {
  if (!state || typeof state !== 'object') return null;
  const candidate = state as Partial<HistoryRouteState>;
  if (candidate.__progmap !== true || typeof candidate.hash !== 'string') return null;
  return {
    __progmap: true,
    hash: candidate.hash,
    selectedCategories: Array.isArray(candidate.selectedCategories)
      ? candidate.selectedCategories.filter((c): c is ProgrammeCategory => typeof c === 'string')
      : undefined,
    aboutFocusSection:
      typeof candidate.aboutFocusSection === 'string' ? candidate.aboutFocusSection : undefined,
  };
}

function loadInitialCompareIds(): string[] {
  try {
    const raw = window.sessionStorage.getItem(COMPARE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const validIds = parsed
          .filter((id): id is string => typeof id === 'string')
          .filter((id) => DEMO_PROGRAMMES.some((p) => p.id === id))
          .slice(0, MAX_COMPARE_PROGRAMMES);
        return validIds;
      }
    }
  } catch {
    // Fallback to default seed IDs if sessionStorage is unavailable
  }
  return DEFAULT_COMPARE_IDS;
}

export default function App() {
  const [initialSession] = useState<SessionExperientialBundle>(loadInitialSessionExperiential);
  const [initialBoot] = useState(() => {
    const loc = resolveLocationHashInput(
      window.location.pathname,
      window.location.search,
      window.location.hash
    );
    // When running inside an embedded preview iframe whose host reloads src="/"
    // without a hash, restore the last valid in-session route from sessionStorage.
    if (!loc.rawInput && !loc.fromPathname) {
      const savedIframeHash = readIframeLastValidHash();
      if (savedIframeHash && savedIframeHash !== '#/') {
        const restored = parseHashRoute(savedIframeHash, initialSession.opportunities);
        if (restored.route !== 'not-found') {
          return {
            parsed: restored,
            fromPathname: false,
            restoredHash: savedIframeHash,
            hadEmptyHash: true,
          };
        }
      }
    }
    return {
      parsed: parseHashRoute(loc.rawInput, initialSession.opportunities),
      fromPathname: loc.fromPathname,
      restoredHash: null as string | null,
      hadEmptyHash: !window.location.hash,
    };
  });
  const initial = initialBoot.parsed;
  const initialHistoryMeta = readHistoryRouteState(window.history.state);

  const [currentRoute, setCurrentRoute] = useState<AppRoute>(initial.route);
  const [invalidRouteInfo, setInvalidRouteInfo] = useState<{
    reason?: InvalidRouteReason;
    entityKind?: InvalidRouteEntityKind;
  }>(() =>
    initial.route === 'not-found'
      ? { reason: initial.invalidReason, entityKind: initial.invalidEntityKind }
      : {}
  );
  const [selectedProgrammeId, setSelectedProgrammeId] = useState<string>(
    initial.programmeId ?? DEMO_PROGRAMMES[0].id
  );
  const [selectedOpportunityId, setSelectedOpportunityId] = useState<string>(
    initial.opportunityId ?? EXPERIENTIAL_OPPORTUNITIES_EXTENDED[0].id
  );
  const [selectedHostId, setSelectedHostId] = useState<string>(
    initial.hostId ?? Object.keys(EXPERIENTIAL_HOSTS)[0]
  );
  const [searchQuery, setSearchQuery] = useState<string>(
    initial.route === 'explore' ? initial.query ?? '' : ''
  );
  const [opportunitySearchQuery, setOpportunitySearchQuery] = useState<string>(
    initial.route === 'experiential' ? initial.query ?? '' : ''
  );
  const [selectedCategories, setSelectedCategories] = useState<ProgrammeCategory[]>(
    initial.route === 'explore' ? initialHistoryMeta?.selectedCategories ?? [] : []
  );
  const [selectedProviderSegment, setSelectedProviderSegment] = useState<
    '' | ProgrammeProviderSegment
  >(initial.providerSegment ?? '');
  const [programmeSelectionSeq, setProgrammeSelectionSeq] = useState<number>(0);
  const [explorePersistedFilters, setExplorePersistedFilters] = useState<ExplorePersistedFilters>(
    DEFAULT_EXPLORE_PERSISTED_FILTERS
  );
  const [selectedProviderId, setSelectedProviderId] = useState<string>(
    initial.route === 'explore' ? initial.providerId ?? '' : ''
  );
  const [selectedOpportunityCategory, setSelectedOpportunityCategory] =
    useState<PublicOpportunityCategoryKey>(initial.opportunityCategory ?? 'all');
  const [learningModelTab, setLearningModelTab] = useState<LearningModelTab>(
    initial.learningModelTab ?? 'categories'
  );
  const [opportunitySelectionSeq, setOpportunitySelectionSeq] = useState<number>(0);
  const [compareIds, setCompareIds] = useState<string[]>(loadInitialCompareIds);
  const [hasInteractedCompare, setHasInteractedCompare] = useState<boolean>(false);
  const [compareLimitNotice, setCompareLimitNotice] = useState<string | null>(null);
  const [aboutFocusSection, setAboutFocusSection] = useState<string | undefined>(
    initial.route === 'about' ? initialHistoryMeta?.aboutFocusSection : undefined
  );
  const [customOpportunities, setCustomOpportunities] = useState<
    ExperientialLearningOpportunity[]
  >(initialSession.opportunities);
  const [customRemunerations, setCustomRemunerations] = useState<
    Record<string, ExperientialLearningRemunerationProfile>
  >(initialSession.remunerations);
  const [customQualities, setCustomQualities] = useState<
    Record<string, ExperientialLearningQualityProfile>
  >(initialSession.qualities);
  const [customAssociations, setCustomAssociations] = useState<
    ExperientialLearningAssociation[]
  >(initialSession.associations);
  const [customRequirements, setCustomRequirements] = useState<
    ExperientialLearningRequirement[]
  >(initialSession.requirements);

  useEffect(() => {
    try {
      window.sessionStorage.setItem(COMPARE_STORAGE_KEY, JSON.stringify(compareIds));
    } catch {
      // Ignore sessionStorage quota/security errors
    }
  }, [compareIds]);

  useEffect(() => {
    try {
      const payload: SessionExperientialBundle = {
        opportunities: customOpportunities,
        remunerations: customRemunerations,
        qualities: customQualities,
        associations: customAssociations,
        requirements: customRequirements,
      };
      window.sessionStorage.setItem(SESSION_EXPERIENTIAL_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore sessionStorage quota/security errors
    }
  }, [
    customOpportunities,
    customRemunerations,
    customQualities,
    customAssociations,
    customRequirements,
  ]);

  const customOpportunitiesRef = useRef<ExperientialLearningOpportunity[]>(customOpportunities);
  customOpportunitiesRef.current = customOpportunities;
  const currentRouteRef = useRef<AppRoute>(currentRoute);
  currentRouteRef.current = currentRoute;
  const lastAppliedSigRef = useRef<string>('');

  // Normalise initial empty hash or pathname-based valid entry without adding a history entry.
  // Never overwrite invalid/malformed hashes so browser Back works cleanly.
  useEffect(() => {
    if (initialBoot.parsed.route === 'not-found') {
      lastAppliedSigRef.current = `${window.location.pathname}${window.location.search}|${window.location.hash}|not-found`;
      return;
    }
    const entityId =
      initialBoot.parsed.programmeId ??
      initialBoot.parsed.opportunityId ??
      initialBoot.parsed.hostId;
    const canonicalHash =
      initialBoot.restoredHash ??
      buildHash(initialBoot.parsed.route, {
        entityId,
        providerId: initialBoot.parsed.providerId,
        query: initialBoot.parsed.query,
        providerSegment: initialBoot.parsed.providerSegment,
        opportunityCategory: initialBoot.parsed.opportunityCategory,
        learningModelTab: initialBoot.parsed.learningModelTab,
      });
    const nextState: HistoryRouteState = {
      __progmap: true,
      hash: canonicalHash,
      selectedCategories: initialHistoryMeta?.selectedCategories,
      aboutFocusSection: initialHistoryMeta?.aboutFocusSection,
    };
    const shouldReplace =
      Boolean(initialBoot.restoredHash) ||
      initialBoot.fromPathname ||
      initialBoot.hadEmptyHash;
    if (shouldReplace) {
      const targetUrl = initialBoot.fromPathname ? `/${canonicalHash}` : canonicalHash;
      try {
        window.history.replaceState(nextState, '', targetUrl);
      } catch {
        // Ignore history restriction in sandboxed frames
      }
    }
    saveIframeLastValidHash(canonicalHash);
    lastAppliedSigRef.current = `${window.location.pathname}${window.location.search}|${normalizeHashForCompare(window.location.hash)}|${JSON.stringify(nextState.selectedCategories ?? [])}|${nextState.aboutFocusSection ?? ''}`;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const syncFromLocation = (rawState?: unknown) => {
      const loc = resolveLocationHashInput(
        window.location.pathname,
        window.location.search,
        window.location.hash
      );
      const historyMeta = readHistoryRouteState(rawState ?? window.history.state);
      const sig = `${window.location.pathname}${window.location.search}|${normalizeHashForCompare(loc.rawInput)}|${JSON.stringify(historyMeta?.selectedCategories ?? [])}|${historyMeta?.aboutFocusSection ?? ''}`;
      if (sig === lastAppliedSigRef.current) {
        return;
      }
      lastAppliedSigRef.current = sig;

      const parsed = parseHashRoute(loc.rawInput, customOpportunitiesRef.current);
      setCurrentRoute(parsed.route);
      if (parsed.route === 'not-found') {
        setInvalidRouteInfo({
          reason: parsed.invalidReason,
          entityKind: parsed.invalidEntityKind,
        });
        return;
      }
      setInvalidRouteInfo({});
      saveIframeLastValidHash(loc.rawInput || '#/');

      if (parsed.programmeId) {
        setSelectedProgrammeId(parsed.programmeId);
      }
      if (parsed.opportunityId) {
        setSelectedOpportunityId(parsed.opportunityId);
      }
      if (parsed.hostId) {
        setSelectedHostId(parsed.hostId);
      }
      if (parsed.route === 'explore') {
        setSearchQuery(parsed.query ?? '');
        setSelectedProviderSegment(parsed.providerSegment ?? '');
        setSelectedProviderId(parsed.providerId ?? '');
        setSelectedCategories(historyMeta?.selectedCategories ?? []);
      } else if (parsed.route === 'experiential') {
        setSelectedOpportunityCategory(parsed.opportunityCategory ?? 'all');
        setOpportunitySearchQuery(parsed.query ?? '');
      } else if (parsed.route === 'learning-model') {
        setLearningModelTab(parsed.learningModelTab ?? 'categories');
      }
      setAboutFocusSection(
        parsed.route === 'about' ? historyMeta?.aboutFocusSection : undefined
      );
    };

    const onPopState = (event: PopStateEvent) => syncFromLocation(event.state);
    const onHashChange = () => syncFromLocation(window.history.state);

    window.addEventListener('popstate', onPopState);
    window.addEventListener('hashchange', onHashChange);
    return () => {
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('hashchange', onHashChange);
    };
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [
    currentRoute,
    selectedProgrammeId,
    selectedOpportunityId,
    selectedHostId,
    selectedProviderSegment,
    selectedOpportunityCategory,
  ]);

  useEffect(() => {
    const canonicalUrl = `${window.location.origin}${window.location.pathname}`;
    const canonicalLink = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonicalLink) {
      canonicalLink.href = canonicalUrl;
    }
    const ogUrlMeta = document.querySelector<HTMLMetaElement>('meta[property="og:url"]');
    if (ogUrlMeta) {
      ogUrlMeta.content = canonicalUrl;
    }

    const activeProgCat = getProgrammeCategoryEntry(selectedProviderSegment);
    const activeOppCat = getOpportunityCategoryEntry(selectedOpportunityCategory);

    const routeTitles: Record<AppRoute, string> = {
      home: 'ProgMap — Connected Education and Learning Opportunities',
      explore: selectedProviderSegment
        ? `${activeProgCat.headline} — ProgMap`
        : 'Explore Educational Programmes — ProgMap',
      institutions: 'Institutions & Learning Providers — ProgMap',
      profile: 'Programme Profile — ProgMap',
      compare: 'Compare Programmes — ProgMap',
      skills: 'Skills & Occupations — ProgMap',
      credentials: 'Qualifications & Credentials — ProgMap',
      experiential: `${activeOppCat.headline} — ProgMap`,
      'learning-model': 'Internal Experiential Learning Model — ProgMap',
      opportunity: 'Experiential Opportunity — ProgMap',
      host: 'Host Organisation — ProgMap',
      outcomes: 'Programme Outcomes — ProgMap',
      about: 'About ProgMap — Educational Programmes & Learning Opportunities',
      'investor-demo': 'Investor Demo — ProgMap',
      'not-found':
        invalidRouteInfo.reason === 'malformed-encoding'
          ? 'Invalid Link — ProgMap'
          : 'Page Not Found — ProgMap',
    };
    document.title = routeTitles[currentRoute] ?? routeTitles.home;
  }, [currentRoute, selectedProviderSegment, selectedOpportunityCategory, invalidRouteInfo.reason]);

  const navigateTo = useCallback(
    (
      route: AppRoute,
      entityId?: string,
      sectionId?: string,
      options: Omit<BuildHashOptions, 'entityId'> & {
        selectedCategories?: ProgrammeCategory[];
      } = {}
    ) => {
      const { selectedCategories: nextCategories, ...hashOptions } = options;
      setAboutFocusSection(sectionId);
      if (route === 'profile' && entityId) {
        setSelectedProgrammeId(entityId);
      } else if (route === 'opportunity' && entityId) {
        setSelectedOpportunityId(entityId);
      } else if (route === 'host' && entityId) {
        setSelectedHostId(entityId);
      }
      setInvalidRouteInfo({});
      setCurrentRoute(route);
      if (route === 'not-found') return;

      const nextHash = buildHash(route, { entityId, ...hashOptions });
      const normalizedCurrent = normalizeHashForCompare(window.location.hash);
      const normalizedNext = normalizeHashForCompare(nextHash);
      const nextState: HistoryRouteState = {
        __progmap: true,
        hash: normalizedNext,
        selectedCategories: route === 'explore' ? nextCategories : undefined,
        aboutFocusSection: route === 'about' ? sectionId : undefined,
      };
      const needsRootPathReset =
        window.location.pathname !== '/' && window.location.pathname !== '/index.html';
      const targetUrl = needsRootPathReset ? `/${nextHash}` : nextHash;

      lastAppliedSigRef.current = `${needsRootPathReset ? '/' : window.location.pathname}${needsRootPathReset ? '' : window.location.search}|${normalizedNext}|${JSON.stringify(nextState.selectedCategories ?? [])}|${nextState.aboutFocusSection ?? ''}`;
      saveIframeLastValidHash(normalizedNext);

      if (normalizedCurrent !== normalizedNext || needsRootPathReset) {
        try {
          window.history.pushState(nextState, '', targetUrl);
        } catch {
          window.location.hash = nextHash;
        }
      } else {
        try {
          window.history.replaceState(nextState, '', targetUrl);
        } catch {
          // Ignore history restriction in sandboxed frames
        }
      }
    },
    []
  );

  const handleNavigate = (route: AppRoute, sectionId?: string) => {
    if (route === 'explore' && !sectionId) {
      // Keep default discovery clean when launched from primary CTA or top nav
      setSelectedCategories([]);
      setSelectedProviderSegment('');
      setSelectedProviderId('');
      setSearchQuery('');
      setExplorePersistedFilters(DEFAULT_EXPLORE_PERSISTED_FILTERS);
      setProgrammeSelectionSeq((n) => n + 1);
      navigateTo(route, undefined, sectionId, { providerSegment: '', query: '' });
      return;
    }
    if (route === 'experiential' && !sectionId) {
      setSelectedOpportunityCategory('all');
      setOpportunitySearchQuery('');
      setOpportunitySelectionSeq((n) => n + 1);
      navigateTo(route, undefined, sectionId, { opportunityCategory: 'all', query: '' });
      return;
    }
    if (route === 'learning-model' && !sectionId) {
      setLearningModelTab('categories');
      navigateTo(route, undefined, sectionId, { learningModelTab: 'categories' });
      return;
    }
    navigateTo(route, undefined, sectionId);
  };

  const handleSelectProgrammeSegment = (segment?: ProgrammeProviderSegment) => {
    const nextSegment: '' | ProgrammeProviderSegment = segment ?? '';
    setSelectedCategories([]);
    setSelectedProviderSegment(nextSegment);
    setSelectedProviderId('');
    setSearchQuery('');
    setExplorePersistedFilters(DEFAULT_EXPLORE_PERSISTED_FILTERS);
    setProgrammeSelectionSeq((n) => n + 1);
    navigateTo('explore', undefined, undefined, { providerSegment: nextSegment, query: '' });
  };

  const handleProviderSegmentChangeInExplore = useCallback(
    (segment: '' | ProgrammeProviderSegment) => {
      setSelectedCategories([]);
      setSelectedProviderSegment(segment);
      setSelectedProviderId('');
      setExplorePersistedFilters(DEFAULT_EXPLORE_PERSISTED_FILTERS);
      setProgrammeSelectionSeq((n) => n + 1);
      navigateTo('explore', undefined, undefined, {
        providerSegment: segment,
        query: searchQuery,
      });
    },
    [navigateTo, searchQuery]
  );

  const handleSelectOpportunityCategory = (category: PublicOpportunityCategoryKey) => {
    setSelectedOpportunityCategory(category);
    setOpportunitySearchQuery('');
    setOpportunitySelectionSeq((n) => n + 1);
    navigateTo('experiential', undefined, undefined, {
      opportunityCategory: category,
      query: '',
    });
  };

  const handleOpportunityCategoryChangeInView = useCallback(
    (category: PublicOpportunityCategoryKey) => {
      setSelectedOpportunityCategory(category);
      setOpportunitySearchQuery('');
      setOpportunitySelectionSeq((n) => n + 1);
      navigateTo('experiential', undefined, undefined, {
        opportunityCategory: category,
        query: '',
      });
    },
    [navigateTo]
  );

  const handleLearningModelTabChange = useCallback(
    (tab: LearningModelTab) => {
      setLearningModelTab(tab);
      navigateTo('learning-model', undefined, undefined, {
        learningModelTab: tab,
      });
    },
    [navigateTo]
  );

  const handleOpportunitySearchChange = useCallback(
    (nextQuery: string) => {
      setOpportunitySearchQuery(nextQuery);
      if (currentRouteRef.current !== 'experiential') return;
      const nextHash = buildHash('experiential', {
        opportunityCategory: selectedOpportunityCategory,
        query: nextQuery,
      });
      const normalizedNext = normalizeHashForCompare(nextHash);
      if (normalizeHashForCompare(window.location.hash) !== normalizedNext) {
        const nextState: HistoryRouteState = { __progmap: true, hash: normalizedNext };
        lastAppliedSigRef.current = `${window.location.pathname}${window.location.search}|${normalizedNext}|[]|`;
        saveIframeLastValidHash(normalizedNext);
        try {
          window.history.replaceState(nextState, '', nextHash);
        } catch {
          // Ignore history restriction in sandboxed frames
        }
      }
    },
    [selectedOpportunityCategory]
  );

  const handleSearchSubmit = useCallback(
    (query: string) => {
      const normalized = normalizeSearchQuery(query);
      setSelectedCategories([]);
      setSelectedProviderSegment('');
      setSelectedProviderId('');
      setExplorePersistedFilters(DEFAULT_EXPLORE_PERSISTED_FILTERS);
      setProgrammeSelectionSeq((n) => n + 1);
      setSearchQuery(normalized);
      navigateTo('explore', undefined, undefined, { providerSegment: '', query: normalized });
    },
    [navigateTo]
  );

  const handleCategoryScopedSearchSubmit = useCallback(
    (query: string) => {
      const normalized = normalizeSearchQuery(query);
      setSearchQuery(normalized);
      navigateTo('explore', undefined, undefined, {
        providerSegment: selectedProviderSegment,
        providerId: selectedProviderId,
        query: normalized,
        selectedCategories,
      });
    },
    [navigateTo, selectedProviderSegment, selectedProviderId, selectedCategories]
  );

  const handleSearchChange = useCallback(
    (nextQuery: string) => {
      setSearchQuery(nextQuery);
      if (currentRouteRef.current !== 'explore') return;
      const nextHash = buildHash('explore', {
        providerSegment: selectedProviderSegment,
        providerId: selectedProviderId,
        query: nextQuery,
      });
      const normalizedNext = normalizeHashForCompare(nextHash);
      if (normalizeHashForCompare(window.location.hash) !== normalizedNext) {
        const nextState: HistoryRouteState = {
          __progmap: true,
          hash: normalizedNext,
          selectedCategories,
        };
        lastAppliedSigRef.current = `${window.location.pathname}${window.location.search}|${normalizedNext}|${JSON.stringify(selectedCategories)}|`;
        saveIframeLastValidHash(normalizedNext);
        try {
          window.history.replaceState(nextState, '', nextHash);
        } catch {
          // Ignore history restriction in sandboxed frames
        }
      }
    },
    [selectedProviderSegment, selectedProviderId, selectedCategories]
  );

  const handleProviderChangeInExplore = useCallback(
    (nextProviderId: string) => {
      setSelectedProviderId(nextProviderId);
      if (currentRouteRef.current !== 'explore') return;
      const nextHash = buildHash('explore', {
        providerSegment: selectedProviderSegment,
        providerId: nextProviderId,
        query: searchQuery,
      });
      const normalizedNext = normalizeHashForCompare(nextHash);
      if (normalizeHashForCompare(window.location.hash) !== normalizedNext) {
        const nextState: HistoryRouteState = {
          __progmap: true,
          hash: normalizedNext,
          selectedCategories,
        };
        lastAppliedSigRef.current = `${window.location.pathname}${window.location.search}|${normalizedNext}|${JSON.stringify(selectedCategories)}|`;
        saveIframeLastValidHash(normalizedNext);
        try {
          window.history.replaceState(nextState, '', nextHash);
        } catch {
          // Ignore history restriction in sandboxed frames
        }
      }
    },
    [selectedProviderSegment, searchQuery, selectedCategories]
  );

  const handleSelectSearchSuggestion = useCallback(
    (suggestion: SearchSuggestion) => {
      if (suggestion.programmeId) {
        navigateTo('profile', suggestion.programmeId);
        return;
      }
      if (suggestion.opportunityId) {
        navigateTo('opportunity', suggestion.opportunityId);
        return;
      }
      handleSearchSubmit(suggestion.label);
    },
    [handleSearchSubmit, navigateTo]
  );

  const handleFilterByCategory = (category: ProgrammeCategory) => {
    const nextCats: ProgrammeCategory[] = [category];
    setSelectedCategories(nextCats);
    setSelectedProviderSegment('');
    setSelectedProviderId('');
    setSearchQuery('');
    navigateTo('explore', undefined, undefined, {
      providerSegment: '',
      query: '',
      selectedCategories: nextCats,
    });
  };

  const handleExploreByProvider = (providerId: string) => {
    setSelectedProviderId(providerId);
    setSelectedProviderSegment('');
    setSelectedCategories([]);
    setSearchQuery('');
    setExplorePersistedFilters(DEFAULT_EXPLORE_PERSISTED_FILTERS);
    setProgrammeSelectionSeq((n) => n + 1);
    navigateTo('explore', undefined, undefined, {
      providerSegment: '',
      providerId,
      query: '',
    });
  };

  const handleToggleCategory = (category: ProgrammeCategory) => {
    setSelectedCategories((prev) =>
      prev.includes(category) ? prev.filter((c) => c !== category) : [...prev, category]
    );
  };

  const handleSelectSingleCategory = (category: ProgrammeCategory) => {
    setSelectedCategories([category]);
  };

  const handleSelectProgramme = (programmeId: string) => {
    navigateTo('profile', programmeId);
  };

  const handleSelectOpportunity = (opportunityId: string) => {
    navigateTo('opportunity', opportunityId);
  };

  const handleSelectHost = (hostId: string) => {
    navigateTo('host', hostId);
  };

  const handleToggleCompare = (programmeId: string) => {
    setHasInteractedCompare(true);
    if (compareIds.includes(programmeId)) {
      setCompareIds((prev) => prev.filter((id) => id !== programmeId));
      setCompareLimitNotice(null);
      return;
    }
    if (compareIds.length >= MAX_COMPARE_PROGRAMMES) {
      setCompareLimitNotice(LIMIT_NOTICE_TEXT);
      return;
    }
    setCompareLimitNotice(null);
    setCompareIds((prev) => [...prev, programmeId]);
  };

  const handleAddCompare = (programmeId: string) => {
    setHasInteractedCompare(true);
    if (compareIds.includes(programmeId)) return;
    if (compareIds.length >= MAX_COMPARE_PROGRAMMES) {
      setCompareLimitNotice(LIMIT_NOTICE_TEXT);
      return;
    }
    setCompareLimitNotice(null);
    setCompareIds((prev) => [...prev, programmeId]);
  };

  const handleRemoveCompare = (programmeId: string) => {
    setHasInteractedCompare(true);
    setCompareLimitNotice(null);
    setCompareIds((prev) => prev.filter((id) => id !== programmeId));
  };

  const handleClearCompare = () => {
    setHasInteractedCompare(true);
    setCompareLimitNotice(null);
    setCompareIds([]);
  };

  const allAvailableOpportunities = [
    ...customOpportunities,
    ...EXPERIENTIAL_OPPORTUNITIES_EXTENDED,
  ];
  const activeProgramme =
    DEMO_PROGRAMMES.find((p) => p.id === selectedProgrammeId) ?? DEMO_PROGRAMMES[0];
  const activeOpportunity =
    allAvailableOpportunities.find((o) => o.id === selectedOpportunityId) ??
    allAvailableOpportunities[0];
  const activeHost = Object.prototype.hasOwnProperty.call(EXPERIENTIAL_HOSTS, selectedHostId)
    ? EXPERIENTIAL_HOSTS[selectedHostId]
    : Object.values(EXPERIENTIAL_HOSTS)[0];

  const isPresentationMode = currentRoute === 'investor-demo';
  const showComparisonTrayOnRoute =
    !isPresentationMode &&
    currentRoute !== 'compare' &&
    currentRoute !== 'not-found' &&
    compareIds.length > 0 &&
    (currentRoute !== 'home' || hasInteractedCompare);

  return (
    <div
      className={
        isPresentationMode
          ? 'min-h-screen bg-white text-slate-900'
          : 'flex min-h-screen flex-col bg-white text-slate-900'
      }
    >
      {!isPresentationMode && (
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
      )}

      {!isPresentationMode && (
        <Header
          currentRoute={currentRoute}
          selectedProviderSegment={selectedProviderSegment}
          selectedOpportunityCategory={selectedOpportunityCategory}
          searchQuery={searchQuery}
          customOpportunities={customOpportunities}
          customRemunerations={customRemunerations}
          customQualities={customQualities}
          onNavigate={handleNavigate}
          onSelectProgrammeSegment={handleSelectProgrammeSegment}
          onSelectOpportunityCategory={handleSelectOpportunityCategory}
          onSearchSubmit={handleSearchSubmit}
          onSelectSuggestion={handleSelectSearchSuggestion}
        />
      )}

      <main
        id="main-content"
        tabIndex={-1}
        className="relative z-0 block w-full min-w-0 flex-1 overflow-x-clip focus:outline-none"
      >
        {currentRoute === 'home' && (
          <HomeView
            searchQuery={searchQuery}
            customOpportunities={customOpportunities}
            customRemunerations={customRemunerations}
            customQualities={customQualities}
            compareIds={compareIds}
            onNavigate={handleNavigate}
            onSearchSubmit={handleSearchSubmit}
            onSelectSuggestion={handleSelectSearchSuggestion}
            onFilterByCategory={handleFilterByCategory}
            onSelectProgrammeSegment={handleSelectProgrammeSegment}
            onSelectOpportunityCategory={handleSelectOpportunityCategory}
            onSelectProgramme={handleSelectProgramme}
            onSelectOpportunity={handleSelectOpportunity}
            onSelectHost={handleSelectHost}
            onToggleCompare={handleToggleCompare}
          />
        )}

        {currentRoute === 'explore' && (
          <ExploreView
            initialSearchQuery={searchQuery}
            selectedCategories={selectedCategories}
            selectedProviderSegment={selectedProviderSegment}
            programmeSelectionSeq={programmeSelectionSeq}
            selectedProviderId={selectedProviderId}
            persistedFilters={explorePersistedFilters}
            onPersistedFiltersChange={setExplorePersistedFilters}
            customOpportunities={customOpportunities}
            customRemunerations={customRemunerations}
            customQualities={customQualities}
            compareIds={compareIds}
            onNavigateHome={() => navigateTo('home')}
            onSearchChange={handleSearchChange}
            onSearchSubmit={handleCategoryScopedSearchSubmit}
            onGlobalSearchSubmit={handleSearchSubmit}
            onProviderSegmentChange={handleProviderSegmentChangeInExplore}
            onProviderChange={handleProviderChangeInExplore}
            onExploreByProvider={handleExploreByProvider}
            onToggleCategory={handleToggleCategory}
            onSelectSingleCategory={handleSelectSingleCategory}
            onClearCategories={() => setSelectedCategories([])}
            onSelectProgramme={handleSelectProgramme}
            onSelectOpportunity={handleSelectOpportunity}
            onSelectHost={handleSelectHost}
            onToggleCompare={handleToggleCompare}
            onOpenCompare={() => navigateTo('compare')}
          />
        )}

        {currentRoute === 'institutions' && (
          <InstitutionsView
            customOpportunities={customOpportunities}
            customRemunerations={customRemunerations}
            customQualities={customQualities}
            onSelectProgramme={handleSelectProgramme}
            onExploreByProvider={handleExploreByProvider}
            onSelectHost={handleSelectHost}
          />
        )}

        {currentRoute === 'experiential' && (
          <ExperientialView
            viewSurface="public"
            selectedPublicCategory={selectedOpportunityCategory}
            initialSearchQuery={opportunitySearchQuery}
            onSearchQueryChange={handleOpportunitySearchChange}
            categorySelectionSeq={opportunitySelectionSeq}
            onSelectPublicCategory={handleOpportunityCategoryChangeInView}
            customOpportunities={customOpportunities}
            customRemunerations={customRemunerations}
            customQualities={customQualities}
            customAssociations={customAssociations}
            customRequirements={customRequirements}
            onNavigateHome={() => navigateTo('home')}
            onSelectProgramme={handleSelectProgramme}
            onSelectOpportunity={handleSelectOpportunity}
            onSelectHost={handleSelectHost}
            onOpenOutcomesHub={() => navigateTo('outcomes')}
          />
        )}

        {currentRoute === 'learning-model' && (
          <ExperientialView
            viewSurface="internal-model"
            activeLearningModelTab={learningModelTab}
            onLearningModelTabChange={handleLearningModelTabChange}
            onOpenPublicMarketplace={() => handleNavigate('experiential')}
            customOpportunities={customOpportunities}
            customRemunerations={customRemunerations}
            customQualities={customQualities}
            customAssociations={customAssociations}
            customRequirements={customRequirements}
            onAddSessionOpportunity={({
              opportunity,
              remuneration,
              quality,
              associations,
            }) => {
              setCustomOpportunities((prev) => [opportunity, ...prev]);
              setCustomRemunerations((prev) => ({
                ...prev,
                [remuneration.id]: remuneration,
              }));
              setCustomQualities((prev) => ({ ...prev, [quality.id]: quality }));
              setCustomAssociations((prev) => [...associations, ...prev]);
            }}
            onAddSessionRequirement={({ requirement, association }) => {
              setCustomRequirements((prev) => [requirement, ...prev]);
              setCustomAssociations((prev) => [association, ...prev]);
            }}
            onNavigateHome={() => navigateTo('home')}
            onSelectProgramme={handleSelectProgramme}
            onSelectOpportunity={handleSelectOpportunity}
            onSelectHost={handleSelectHost}
            onOpenOutcomesHub={() => navigateTo('outcomes')}
          />
        )}

        {currentRoute === 'outcomes' && (
          <OutcomesView
            onSelectProgramme={handleSelectProgramme}
            onOpenExperientialHub={() => navigateTo('experiential')}
          />
        )}

        {currentRoute === 'opportunity' && (
          <OpportunityDetailView
            opportunity={activeOpportunity}
            remunerationOverride={customRemunerations[activeOpportunity.remunerationProfileId]}
            qualityOverride={customQualities[activeOpportunity.qualityProfileId]}
            associationsOverride={customAssociations.filter(
              (a) => a.opportunityId === activeOpportunity.id
            )}
            onNavigateHome={() => navigateTo('home')}
            onBackToExperiential={() =>
              navigateTo('experiential', undefined, undefined, {
                opportunityCategory: selectedOpportunityCategory,
                query: opportunitySearchQuery,
              })
            }
            onSelectProgramme={handleSelectProgramme}
            onSelectHost={handleSelectHost}
          />
        )}

        {currentRoute === 'host' && (
          <HostDetailView
            host={activeHost}
            customOpportunities={customOpportunities}
            customRemunerations={customRemunerations}
            customQualities={customQualities}
            onNavigateHome={() => navigateTo('home')}
            onBackToExperiential={() =>
              navigateTo('experiential', undefined, undefined, {
                opportunityCategory: selectedOpportunityCategory,
              })
            }
            onSelectOpportunity={handleSelectOpportunity}
            onSelectProgramme={handleSelectProgramme}
          />
        )}

        {currentRoute === 'skills' && (
          <SkillsCareersView
            onSelectProgramme={handleSelectProgramme}
            onExploreWithQuery={handleSearchSubmit}
          />
        )}

        {currentRoute === 'credentials' && (
          <CredentialsView
            onSelectProgramme={handleSelectProgramme}
            onExploreWithQuery={handleSearchSubmit}
          />
        )}

        {currentRoute === 'compare' && (
          <CompareView
            compareIds={compareIds}
            limitNotice={compareLimitNotice}
            onDismissLimitNotice={() => setCompareLimitNotice(null)}
            onAddCompare={handleAddCompare}
            onRemoveCompare={handleRemoveCompare}
            onClearCompare={handleClearCompare}
            onSelectProgramme={handleSelectProgramme}
            onExploreMore={() =>
              navigateTo('explore', undefined, undefined, {
                providerSegment: selectedProviderSegment,
              })
            }
          />
        )}

        {currentRoute === 'profile' && (
          <ProgrammeProfileView
            programme={activeProgramme}
            isCompared={compareIds.includes(activeProgramme.id)}
            onNavigateHome={() => navigateTo('home')}
            onBack={() =>
              navigateTo('explore', undefined, undefined, {
                providerSegment: selectedProviderSegment,
                providerId: selectedProviderId,
                query: searchQuery,
                selectedCategories,
              })
            }
            onToggleCompare={handleToggleCompare}
            onOpenCompare={() => navigateTo('compare')}
            onExploreTerm={handleSearchSubmit}
            onSelectProgramme={handleSelectProgramme}
            onOpenExperientialHub={() => navigateTo('experiential')}
            onOpenOutcomesHub={() => navigateTo('outcomes')}
            onSelectOpportunity={handleSelectOpportunity}
            onSelectHost={handleSelectHost}
          />
        )}

        {currentRoute === 'about' && (
          <AboutView focusSection={aboutFocusSection} onNavigate={handleNavigate} />
        )}

        {currentRoute === 'investor-demo' && (
          <InvestorDemoView
            onNavigate={handleNavigate}
            onSelectProgramme={handleSelectProgramme}
            onFilterByCategory={handleFilterByCategory}
          />
        )}

        {currentRoute === 'not-found' && (
          <NotFoundView
            reason={invalidRouteInfo.reason}
            entityKind={invalidRouteInfo.entityKind}
            onNavigate={handleNavigate}
          />
        )}
      </main>

      {!isPresentationMode && (
        <Footer
          onNavigate={handleNavigate}
          hasFloatingTray={showComparisonTrayOnRoute}
        />
      )}

      {!isPresentationMode && (showComparisonTrayOnRoute || (currentRoute !== 'compare' && Boolean(compareLimitNotice))) && (
        <ComparisonTray
          compareIds={showComparisonTrayOnRoute ? compareIds : []}
          currentRoute={currentRoute}
          limitNotice={compareLimitNotice}
          onDismissLimitNotice={() => setCompareLimitNotice(null)}
          onRemoveCompare={handleRemoveCompare}
          onClearCompare={handleClearCompare}
          onOpenCompare={() => handleNavigate('compare')}
        />
      )}
    </div>
  );
}
