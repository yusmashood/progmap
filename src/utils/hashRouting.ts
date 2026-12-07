import {
  OPPORTUNITY_CATEGORY_REGISTRY,
  PROGRAMME_CATEGORY_REGISTRY,
} from '../data/categoryRegistry';
import { PROVIDERS } from '../data/entities';
import {
  EXPERIENTIAL_HOSTS,
  EXPERIENTIAL_OPPORTUNITIES_EXTENDED,
} from '../data/experientialData';
import { DEMO_PROGRAMMES } from '../data/programmes';
import {
  AppRoute,
  ExperientialLearningOpportunity,
  ProgrammeProviderSegment,
  PublicOpportunityCategoryKey,
} from '../types/programme';
import { normalizeSearchQuery } from './searchHelpers';

export type InvalidRouteReason =
  | 'malformed-encoding'
  | 'empty-parameter'
  | 'invalid-category'
  | 'record-not-found'
  | 'unknown-route';

export type InvalidRouteEntityKind =
  | 'programme'
  | 'opportunity'
  | 'host'
  | 'provider'
  | 'category';

export type LearningModelTab =
  | 'categories'
  | 'requirements'
  | 'workbench'
  | 'governance';

export interface ParsedHashRoute {
  route: AppRoute;
  programmeId?: string;
  opportunityId?: string;
  hostId?: string;
  providerId?: string;
  query?: string;
  providerSegment?: '' | ProgrammeProviderSegment;
  opportunityCategory?: PublicOpportunityCategoryKey;
  learningModelTab?: LearningModelTab;
  invalidReason?: InvalidRouteReason;
  invalidEntityKind?: InvalidRouteEntityKind;
}

export interface BuildHashOptions {
  entityId?: string;
  providerId?: string;
  query?: string;
  providerSegment?: '' | ProgrammeProviderSegment;
  opportunityCategory?: PublicOpportunityCategoryKey;
  learningModelTab?: LearningModelTab;
}

export type SafeDecodeResult =
  | { ok: true; value: string }
  | { ok: false };

const CONTROL_CHAR_PATTERN = /[\u0000-\u001F\u007F]/;

/**
 * Safely decodes a percent-encoded URL segment without throwing URIError.
 * Rejects malformed percent sequences and ASCII control characters (e.g. %00).
 */
export function safeDecodeRouteSegment(raw: string): SafeDecodeResult {
  try {
    const decoded = decodeURIComponent(raw);
    if (CONTROL_CHAR_PATTERN.test(decoded)) {
      return { ok: false };
    }
    return { ok: true, value: decoded };
  } catch {
    return { ok: false };
  }
}

/**
 * Checks whether a raw query string contains any malformed percent-encoding
 * in keys or values (since WHATWG URLSearchParams silently substitutes U+FFFD).
 */
export function hasMalformedQueryEncoding(rawQuery: string): boolean {
  if (!rawQuery) return false;
  const pairs = rawQuery.split('&');
  for (const pair of pairs) {
    if (!pair) continue;
    const eqIdx = pair.indexOf('=');
    const rawKey = eqIdx >= 0 ? pair.slice(0, eqIdx) : pair;
    const rawVal = eqIdx >= 0 ? pair.slice(eqIdx + 1) : '';
    if (!safeDecodeRouteSegment(rawKey.replace(/\+/g, ' ')).ok) {
      return true;
    }
    if (!safeDecodeRouteSegment(rawVal.replace(/\+/g, ' ')).ok) {
      return true;
    }
  }
  return false;
}

/**
 * Normalises equivalent empty/root hashes so "", "#", and "#/" compare equal
 * and never push duplicate Home history entries.
 */
export function normalizeHashForCompare(rawHash: string): string {
  const trimmed = (rawHash ?? '').trim();
  if (trimmed === '' || trimmed === '#' || trimmed === '#/') {
    return '#/';
  }
  const qIdx = trimmed.indexOf('?');
  const base = qIdx >= 0 ? trimmed.slice(0, qIdx) : trimmed;
  const qs = qIdx >= 0 ? trimmed.slice(qIdx) : '';
  if (base.length > 2 && base.endsWith('/')) {
    return `${base.slice(0, -1)}${qs}`;
  }
  return trimmed;
}

/**
 * Builds the canonical hash URL for any valid ProgMap route.
 */
export function buildHash(route: AppRoute, options: BuildHashOptions = {}): string {
  const {
    entityId,
    providerId,
    query,
    providerSegment,
    opportunityCategory,
    learningModelTab,
  } = options;
  if (route === 'profile' && entityId) {
    return `#/programmes/${encodeURIComponent(entityId)}`;
  }
  if (route === 'opportunity' && entityId) {
    return `#/opportunities/${encodeURIComponent(entityId)}`;
  }
  if (route === 'host' && entityId) {
    return `#/hosts/${encodeURIComponent(entityId)}`;
  }
  if (route === 'explore') {
    const params = new URLSearchParams();
    if (providerSegment) {
      params.set('category', providerSegment);
    }
    if (providerId && hasOwnProvider(providerId)) {
      params.set('provider', providerId);
    }
    const cleanQuery = normalizeSearchQuery(query ?? '');
    if (cleanQuery) {
      params.set('q', cleanQuery);
    }
    const qs = params.toString();
    return qs ? `#/explore?${qs}` : '#/explore';
  }
  if (route === 'experiential') {
    const params = new URLSearchParams();
    if (opportunityCategory && opportunityCategory !== 'all') {
      params.set('category', opportunityCategory);
    }
    const cleanQuery = normalizeSearchQuery(query ?? '');
    if (cleanQuery) {
      params.set('q', cleanQuery);
    }
    const qs = params.toString();
    return qs ? `#/opportunities?${qs}` : '#/opportunities';
  }
  if (route === 'learning-model') {
    if (learningModelTab && learningModelTab !== 'categories') {
      return `#/learning-model?tab=${encodeURIComponent(learningModelTab)}`;
    }
    return '#/learning-model';
  }
  if (route === 'home') return '#/';
  return `#/${route}`;
}

/**
 * Resolves the route string to pass into parseHashRoute from browser location parts.
 * Prefers the URL hash when present; falls back to non-root pathname + search
 * so direct visits/refreshes to e.g. /programmes/pc-edu-bsc-cs are also handled.
 */
export function resolveLocationHashInput(
  pathname: string,
  search: string,
  hash: string
): { rawInput: string; fromPathname: boolean } {
  if (hash && hash.length > 0) {
    return { rawInput: hash, fromPathname: false };
  }
  const cleanPath = (pathname ?? '').trim();
  if (cleanPath && cleanPath !== '/' && cleanPath !== '/index.html') {
    const normalizedPath = cleanPath.startsWith('/') ? cleanPath : `/${cleanPath}`;
    return { rawInput: `#${normalizedPath}${search ?? ''}`, fromPathname: true };
  }
  return { rawInput: '', fromPathname: false };
}

function hasOwnHost(hostId: string): boolean {
  return Object.prototype.hasOwnProperty.call(EXPERIENTIAL_HOSTS, hostId);
}

function hasOwnProvider(providerId: string): boolean {
  return Object.prototype.hasOwnProperty.call(PROVIDERS, providerId);
}

function resolveStrictProviderId(
  rawProvider: string | null
): { ok: true; providerId: string } | { ok: false } {
  if (rawProvider === null) return { ok: true, providerId: '' };
  const cleaned = rawProvider.trim();
  if (!cleaned) return { ok: true, providerId: '' };
  return hasOwnProvider(cleaned) ? { ok: true, providerId: cleaned } : { ok: false };
}

function resolveStrictProgrammeSegment(
  rawSlug: string | null
): { ok: true; segment: '' | ProgrammeProviderSegment } | { ok: false } {
  if (rawSlug === null) return { ok: true, segment: '' };
  const cleaned = rawSlug.trim().toLowerCase();
  if (!cleaned || cleaned === 'all') return { ok: true, segment: '' };
  const match = PROGRAMME_CATEGORY_REGISTRY.find(
    (entry) => entry.segmentKey !== '' && (entry.slug === cleaned || entry.id === cleaned)
  );
  return match ? { ok: true, segment: match.segmentKey } : { ok: false };
}

function resolveStrictOpportunityCategory(
  rawSlug: string | null
): { ok: true; category: PublicOpportunityCategoryKey } | { ok: false } {
  if (rawSlug === null) return { ok: true, category: 'all' };
  const cleaned = rawSlug.trim().toLowerCase();
  if (!cleaned || cleaned === 'all') return { ok: true, category: 'all' };
  const match = OPPORTUNITY_CATEGORY_REGISTRY.find(
    (entry) => entry.slug === cleaned || entry.id === cleaned
  );
  return match ? { ok: true, category: match.id } : { ok: false };
}

const VALID_LEARNING_MODEL_TABS: ReadonlySet<LearningModelTab> = new Set([
  'categories',
  'requirements',
  'workbench',
  'governance',
]);

function resolveStrictLearningModelTab(
  rawTab: string | null
): { ok: true; tab: LearningModelTab } | { ok: false } {
  if (rawTab === null) return { ok: true, tab: 'categories' };
  const cleaned = rawTab.trim().toLowerCase();
  if (!cleaned) return { ok: true, tab: 'categories' };
  if (VALID_LEARNING_MODEL_TABS.has(cleaned as LearningModelTab)) {
    return { ok: true, tab: cleaned as LearningModelTab };
  }
  return { ok: false };
}

function notFound(
  invalidReason: InvalidRouteReason,
  invalidEntityKind?: InvalidRouteEntityKind
): ParsedHashRoute {
  return {
    route: 'not-found',
    invalidReason,
    invalidEntityKind,
  };
}

/**
 * Pure, exception-safe parser for ProgMap's hash-based SPA routes.
 * Never throws on malformed percent-encoding, empty segments, prototype keys,
 * or unknown paths, and returns route: 'not-found' for invalid links instead
 * of silently redirecting to the homepage.
 */
export function parseHashRoute(
  hashString: string,
  customOpportunities: ExperientialLearningOpportunity[] = []
): ParsedHashRoute {
  const rawHash = (hashString ?? '').replace(/^#/, '');
  const queryIdx = rawHash.indexOf('?');
  const path = queryIdx >= 0 ? rawHash.slice(0, queryIdx) : rawHash;
  const rawQueryString = queryIdx >= 0 ? rawHash.slice(queryIdx + 1) : '';

  if (hasMalformedQueryEncoding(rawQueryString)) {
    return notFound('malformed-encoding');
  }

  let parsedQuery = '';
  let categoryParam: string | null = null;
  let providerParam: string | null = null;
  let tabParam: string | null = null;
  try {
    const searchParams = new URLSearchParams(rawQueryString);
    parsedQuery = normalizeSearchQuery(searchParams.get('q') ?? '');
    categoryParam = searchParams.get('category');
    providerParam = searchParams.get('provider');
    tabParam = searchParams.get('tab');
  } catch {
    return notFound('malformed-encoding');
  }

  // Homepage
  if (path === '' || path === '/') {
    return { route: 'home' };
  }

  // Programme list aliases
  if (path === '/programmes' || path === '/programmes/') {
    const resolved = resolveStrictProgrammeSegment(categoryParam);
    if (!resolved.ok) return notFound('invalid-category', 'category');
    const resolvedProvider = resolveStrictProviderId(providerParam);
    if (!resolvedProvider.ok) return notFound('record-not-found', 'provider');
    return {
      route: 'explore',
      query: parsedQuery,
      providerSegment: resolved.segment,
      providerId: resolvedProvider.providerId,
    };
  }

  // Programme category route: #/programmes/category/:slug
  if (path === '/programmes/category' || path.startsWith('/programmes/category/')) {
    if (path === '/programmes/category') {
      return notFound('empty-parameter', 'category');
    }
    const rawSlug = path.slice('/programmes/category/'.length);
    if (!rawSlug) {
      return notFound('empty-parameter', 'category');
    }
    if (rawSlug.includes('/')) {
      return safeDecodeRouteSegment(rawSlug).ok
        ? notFound('unknown-route')
        : notFound('malformed-encoding', 'category');
    }
    const decoded = safeDecodeRouteSegment(rawSlug);
    if (!decoded.ok) {
      return notFound('malformed-encoding', 'category');
    }
    if (!decoded.value.trim()) {
      return notFound('empty-parameter', 'category');
    }
    const resolved = resolveStrictProgrammeSegment(decoded.value);
    if (!resolved.ok) {
      return notFound('invalid-category', 'category');
    }
    const resolvedProvider = resolveStrictProviderId(providerParam);
    if (!resolvedProvider.ok) return notFound('record-not-found', 'provider');
    return {
      route: 'explore',
      query: parsedQuery,
      providerSegment: resolved.segment,
      providerId: resolvedProvider.providerId,
    };
  }

  // Programme detail route: #/programmes/:id
  if (path.startsWith('/programmes/')) {
    const rawId = path.slice('/programmes/'.length);
    if (!rawId) {
      return notFound('empty-parameter', 'programme');
    }
    const decoded = safeDecodeRouteSegment(rawId);
    if (!decoded.ok) {
      return notFound('malformed-encoding', 'programme');
    }
    if (!decoded.value.trim()) {
      return notFound('empty-parameter', 'programme');
    }
    if (DEMO_PROGRAMMES.some((p) => p.id === decoded.value)) {
      return { route: 'profile', programmeId: decoded.value };
    }
    return notFound('record-not-found', 'programme');
  }

  // Opportunity list aliases
  if (path === '/opportunities' || path === '/opportunities/') {
    const resolved = resolveStrictOpportunityCategory(categoryParam);
    if (!resolved.ok) return notFound('invalid-category', 'category');
    return {
      route: 'experiential',
      query: parsedQuery,
      opportunityCategory: resolved.category,
    };
  }

  // Opportunity category route: #/opportunities/category/:slug
  if (path === '/opportunities/category' || path.startsWith('/opportunities/category/')) {
    if (path === '/opportunities/category') {
      return notFound('empty-parameter', 'category');
    }
    const rawSlug = path.slice('/opportunities/category/'.length);
    if (!rawSlug) {
      return notFound('empty-parameter', 'category');
    }
    if (rawSlug.includes('/')) {
      return safeDecodeRouteSegment(rawSlug).ok
        ? notFound('unknown-route')
        : notFound('malformed-encoding', 'category');
    }
    const decoded = safeDecodeRouteSegment(rawSlug);
    if (!decoded.ok) {
      return notFound('malformed-encoding', 'category');
    }
    if (!decoded.value.trim()) {
      return notFound('empty-parameter', 'category');
    }
    const resolved = resolveStrictOpportunityCategory(decoded.value);
    if (!resolved.ok) {
      return notFound('invalid-category', 'category');
    }
    return {
      route: 'experiential',
      query: parsedQuery,
      opportunityCategory: resolved.category,
    };
  }

  // Opportunity detail route: #/opportunities/:id
  // Exact ID lookup preserves OpportunityDetailView's existing public eligibility guard
  // for non-public / unpaid / draft / pending / on-campus records.
  if (path.startsWith('/opportunities/')) {
    const rawId = path.slice('/opportunities/'.length);
    if (!rawId) {
      return notFound('empty-parameter', 'opportunity');
    }
    const decoded = safeDecodeRouteSegment(rawId);
    if (!decoded.ok) {
      return notFound('malformed-encoding', 'opportunity');
    }
    if (!decoded.value.trim()) {
      return notFound('empty-parameter', 'opportunity');
    }
    const exists =
      customOpportunities.some((o) => o.id === decoded.value) ||
      EXPERIENTIAL_OPPORTUNITIES_EXTENDED.some((o) => o.id === decoded.value);
    if (exists) {
      return { route: 'opportunity', opportunityId: decoded.value };
    }
    return notFound('record-not-found', 'opportunity');
  }

  // Host detail route: #/hosts/:id
  if (path === '/hosts' || path === '/hosts/') {
    return notFound('empty-parameter', 'host');
  }
  if (path.startsWith('/hosts/')) {
    const rawId = path.slice('/hosts/'.length);
    if (!rawId) {
      return notFound('empty-parameter', 'host');
    }
    const decoded = safeDecodeRouteSegment(rawId);
    if (!decoded.ok) {
      return notFound('malformed-encoding', 'host');
    }
    if (!decoded.value.trim()) {
      return notFound('empty-parameter', 'host');
    }
    if (hasOwnHost(decoded.value)) {
      return { route: 'host', hostId: decoded.value };
    }
    return notFound('record-not-found', 'host');
  }

  // Guard explicit #/providers/... links cleanly as invalid/not-found without crashing
  if (path === '/providers' || path === '/providers/') {
    return notFound('empty-parameter', 'provider');
  }
  if (path.startsWith('/providers/')) {
    const rawId = path.slice('/providers/'.length);
    if (!safeDecodeRouteSegment(rawId).ok) {
      return notFound('malformed-encoding', 'provider');
    }
    return notFound('unknown-route', 'provider');
  }

  // Named static routes
  switch (path) {
    case '/explore': {
      const resolved = resolveStrictProgrammeSegment(categoryParam);
      if (!resolved.ok) return notFound('invalid-category', 'category');
      const resolvedProvider = resolveStrictProviderId(providerParam);
      if (!resolvedProvider.ok) return notFound('record-not-found', 'provider');
      return {
        route: 'explore',
        query: parsedQuery,
        providerSegment: resolved.segment,
        providerId: resolvedProvider.providerId,
      };
    }
    case '/institutions':
      return { route: 'institutions' };
    case '/experiential':
    case '/experiential/': {
      const resolved = resolveStrictOpportunityCategory(categoryParam);
      if (!resolved.ok) return notFound('invalid-category', 'category');
      return {
        route: 'experiential',
        query: parsedQuery,
        opportunityCategory: resolved.category,
      };
    }
    case '/learning-model':
    case '/learning-model/': {
      const resolvedTab = resolveStrictLearningModelTab(tabParam);
      if (!resolvedTab.ok) return notFound('unknown-route');
      return {
        route: 'learning-model',
        learningModelTab: resolvedTab.tab,
      };
    }
    case '/outcomes':
      return { route: 'outcomes' };
    case '/skills':
      return { route: 'skills' };
    case '/credentials':
      return { route: 'credentials' };
    case '/compare':
      return { route: 'compare' };
    case '/about':
      return { route: 'about' };
    case '/investor-demo':
      return { route: 'investor-demo' };
    default: {
      // Check if an unknown path contains malformed percent-encoding
      const segments = path.split('/');
      for (const seg of segments) {
        if (seg && !safeDecodeRouteSegment(seg).ok) {
          return notFound('malformed-encoding');
        }
      }
      return notFound('unknown-route');
    }
  }
}
