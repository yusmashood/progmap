import {
  COMPETENCIES,
  CREDENTIALS,
  INDUSTRIES,
  OCCUPATIONS,
  PROVIDERS,
  SKILLS,
} from '../data/entities';
import {
  EXPERIENTIAL_OPPORTUNITIES_EXTENDED,
  getQualityProfileForOpportunity,
  getRemunerationProfileForOpportunity,
} from '../data/experientialData';
import {
  PROGRAMME_CREDENTIAL_RELATIONSHIPS,
  PROGRAMME_INDUSTRY_RELATIONSHIPS,
  PROGRAMME_LEARNING_OUTCOMES,
  PROGRAMME_MODULES,
  PROGRAMME_OCCUPATION_RELATIONSHIPS,
} from '../data/programmeDetails';
import { DEMO_PROGRAMMES, SEARCH_SUGGESTIONS } from '../data/programmes';
import {
  Credential,
  DurationBucket,
  ExperientialLearningHost,
  ExperientialLearningOpportunity,
  ExperientialLearningProvision,
  ExperientialLearningQualityProfile,
  ExperientialLearningRemunerationProfile,
  ExperientialLearningRequirement,
  Programme,
  ProgrammeCategory,
  ProgrammeProvider,
  ProgrammeProviderSegment,
  ProgrammeSortOption,
  QualificationLevel,
  SearchSuggestion,
  Skill,
  StudyMode,
} from '../types/programme';
import { deduplicateById } from '../data/categoryRegistry';
import {
  doesOpportunityMatchPublicCategory,
  doesProgrammeMatchProviderSegment,
  isEligiblePublicOpportunity,
  PUBLIC_OPPORTUNITY_CATEGORIES,
} from './discoveryFilters';

export const DEFAULT_SEARCH_PAGE_SIZE = 12;

/** Tokens with length <= 3 require whole-word / recognised-acronym matching (never substring). */
export const SHORT_TOKEN_MAX_LENGTH = 3;
/** Minimum token length permitted for word-prefix matching (e.g. "comp" -> "computer"). */
export const MIN_PREFIX_TOKEN_LENGTH = 4;
/** Minimum token length permitted for mid-word substring matching (e.g. "fintech", "devops"). */
export const MIN_SUBSTRING_TOKEN_LENGTH = 5;

export const POPULAR_SEARCH_SUGGESTIONS: SearchSuggestion[] = [
  { label: 'B.Sc. Computer Science', kind: 'Programme' },
  { label: 'Solar PV Sizing & Load Auditing', kind: 'Skill' },
  { label: 'Software Engineer', kind: 'Occupation' },
  { label: 'Nursing', kind: 'Programme' },
  { label: 'Higher National Diploma (HND)', kind: 'Credential' },
];

export type SearchResultTab =
  | 'all'
  | 'programmes'
  | 'opportunities'
  | 'institutions'
  | 'skills-occupations';

export type FieldMatchKind =
  | 'none'
  | 'exact-full'
  | 'exact-acronym'
  | 'exact-phrase-prefix'
  | 'exact-word'
  | 'exact-phrase'
  | 'exact-alias'
  | 'phrase-partial-end'
  | 'word-prefix'
  | 'substring';

export interface RecognisedAcronymDefinition {
  /** Loose-normalised acronym key (e.g. "nd", "hnd", "nce", "bsc", "it", "ui"). */
  key: string;
  /** Canonical display label used in helpful no-results messaging. */
  displayLabel: string;
  /** Human-readable meaning in Nigerian education / experiential learning. */
  meaning: string;
  /** Equivalent loose-normalised phrases mapped strictly to factual records. */
  aliases: string[];
  /** Preceding tokens that disqualify a specific alias (e.g. "higher" before "national diploma"). */
  excludePrecedingWords?: Record<string, string[]>;
  /** Require uppercase acronym form in raw text to prevent English stop-word collisions (e.g. "IT" vs "it"). */
  requireUppercaseToken?: boolean;
  /** Whether this acronym represents a qualification or credential shorthand. */
  isQualification?: boolean;
}

export type QualificationMatchRole =
  | 'awarded-qualification'
  | 'associated-certification'
  | 'admission-requirement'
  | 'progression-option'
  | 'description-mention';

export interface ProgrammeQualificationMatchContext {
  acronym: RecognisedAcronymDefinition;
  role: QualificationMatchRole;
  isPrimaryQualification: boolean;
  label: string;
}

/**
 * Authoritative registry of recognised Nigerian education, qualification, regulatory,
 * institution, and experiential-learning acronyms.
 * Used strictly for accurate whole-word matching, canonical expansion, and helpful
 * zero-results explanations—never to fabricate or force unrelated results.
 */
export const RECOGNISED_SEARCH_ACRONYMS: Record<string, RecognisedAcronymDefinition> = {
  nd: {
    key: 'nd',
    displayLabel: 'ND',
    meaning: 'National Diploma',
    aliases: ['national diploma'],
    excludePrecedingWords: { 'national diploma': ['higher'] },
    isQualification: true,
  },
  hnd: {
    key: 'hnd',
    displayLabel: 'HND',
    meaning: 'Higher National Diploma',
    aliases: ['higher national diploma'],
    isQualification: true,
  },
  nce: {
    key: 'nce',
    displayLabel: 'NCE',
    meaning: 'Nigeria Certificate in Education',
    aliases: ['nigeria certificate in education'],
    isQualification: true,
  },
  bsc: {
    key: 'bsc',
    displayLabel: 'B.Sc.',
    meaning: 'Bachelor of Science',
    aliases: ['bachelor of science'],
    isQualification: true,
  },
  msc: {
    key: 'msc',
    displayLabel: 'M.Sc.',
    meaning: 'Master of Science',
    aliases: ['master of science'],
    isQualification: true,
  },
  phd: {
    key: 'phd',
    displayLabel: 'Ph.D.',
    meaning: 'Doctor of Philosophy',
    aliases: ['doctor of philosophy'],
    isQualification: true,
  },
  pgd: {
    key: 'pgd',
    displayLabel: 'PGD',
    meaning: 'Postgraduate Diploma',
    aliases: ['postgraduate diploma'],
    isQualification: true,
  },
  nsq: {
    key: 'nsq',
    displayLabel: 'NSQ',
    meaning: 'National Skills Qualification',
    aliases: ['national skills qualification'],
    isQualification: true,
  },
  beng: {
    key: 'beng',
    displayLabel: 'B.Eng.',
    meaning: 'Bachelor of Engineering',
    aliases: ['bachelor of engineering'],
    isQualification: true,
  },
  bed: {
    key: 'bed',
    displayLabel: 'B.Ed.',
    meaning: 'Bachelor of Education',
    aliases: ['bachelor of education'],
    isQualification: true,
  },
  btech: {
    key: 'btech',
    displayLabel: 'B.Tech.',
    meaning: 'Bachelor of Technology',
    aliases: ['bachelor of technology'],
    isQualification: true,
  },
  ba: {
    key: 'ba',
    displayLabel: 'B.A.',
    meaning: 'Bachelor of Arts',
    aliases: ['bachelor of arts'],
    isQualification: true,
  },
  mbbs: {
    key: 'mbbs',
    displayLabel: 'MBBS',
    meaning: 'Bachelor of Medicine, Bachelor of Surgery',
    aliases: ['bachelor of medicine'],
    isQualification: true,
  },
  llb: {
    key: 'llb',
    displayLabel: 'LL.B.',
    meaning: 'Bachelor of Laws',
    aliases: ['bachelor of laws'],
    isQualification: true,
  },
  mba: {
    key: 'mba',
    displayLabel: 'MBA',
    meaning: 'Master of Business Administration',
    aliases: ['master of business administration'],
    isQualification: true,
  },
  siwes: {
    key: 'siwes',
    displayLabel: 'SIWES',
    meaning: 'Student Industrial Work Experience Scheme',
    aliases: ['student industrial work experience scheme', 'industrial attachment'],
  },
  it: {
    key: 'it',
    displayLabel: 'IT',
    meaning: 'Information Technology / Industrial Training',
    aliases: ['information technology'],
    requireUppercaseToken: true,
  },
  ict: {
    key: 'ict',
    displayLabel: 'ICT',
    meaning: 'Information and Communications Technology',
    aliases: [
      'information and communications technology',
      'information communication technology',
    ],
  },
  ui: {
    key: 'ui',
    displayLabel: 'UI',
    meaning: 'University of Ibadan / User Interface',
    aliases: ['university of ibadan', 'user interface'],
  },
  ux: {
    key: 'ux',
    displayLabel: 'UX',
    meaning: 'User Experience',
    aliases: ['user experience'],
  },
  unilag: {
    key: 'unilag',
    displayLabel: 'UNILAG',
    meaning: 'University of Lagos',
    aliases: ['university of lagos'],
  },
  oau: {
    key: 'oau',
    displayLabel: 'OAU',
    meaning: 'Obafemi Awolowo University',
    aliases: ['obafemi awolowo university'],
  },
  abu: {
    key: 'abu',
    displayLabel: 'ABU',
    meaning: 'Ahmadu Bello University',
    aliases: ['ahmadu bello university'],
  },
  unn: {
    key: 'unn',
    displayLabel: 'UNN',
    meaning: 'University of Nigeria, Nsukka',
    aliases: ['university of nigeria'],
  },
  futa: {
    key: 'futa',
    displayLabel: 'FUTA',
    meaning: 'Federal University of Technology, Akure',
    aliases: ['federal university of technology akure'],
  },
  lasu: {
    key: 'lasu',
    displayLabel: 'LASU',
    meaning: 'Lagos State University',
    aliases: ['lagos state university'],
  },
  uniben: {
    key: 'uniben',
    displayLabel: 'UNIBEN',
    meaning: 'University of Benin',
    aliases: ['university of benin'],
  },
  nysc: {
    key: 'nysc',
    displayLabel: 'NYSC',
    meaning: 'National Youth Service Corps',
    aliases: ['national youth service corps'],
  },
  trcn: {
    key: 'trcn',
    displayLabel: 'TRCN',
    meaning: 'Teachers Registration Council of Nigeria',
    aliases: ['teachers registration council'],
  },
  coren: {
    key: 'coren',
    displayLabel: 'COREN',
    meaning: 'Council for the Regulation of Engineering in Nigeria',
    aliases: ['council for the regulation of engineering'],
  },
  ican: {
    key: 'ican',
    displayLabel: 'ICAN',
    meaning: 'Institute of Chartered Accountants of Nigeria',
    aliases: ['institute of chartered accountants'],
  },
  bim: {
    key: 'bim',
    displayLabel: 'BIM',
    meaning: 'Building Information Modelling',
    aliases: ['building information modelling', 'building information modeling'],
  },
  plc: {
    key: 'plc',
    displayLabel: 'PLC',
    meaning: 'Programmable Logic Controller',
    aliases: ['programmable logic controller'],
  },
  hse: {
    key: 'hse',
    displayLabel: 'HSE',
    meaning: 'Health, Safety and Environment',
    aliases: ['health safety and environment'],
  },
  pv: {
    key: 'pv',
    displayLabel: 'PV',
    meaning: 'Photovoltaic',
    aliases: ['photovoltaic'],
  },
  aws: {
    key: 'aws',
    displayLabel: 'AWS',
    meaning: 'Amazon Web Services',
    aliases: ['amazon web services'],
  },
  api: {
    key: 'api',
    displayLabel: 'API',
    meaning: 'Application Programming Interface',
    aliases: ['application programming interface'],
  },
  sql: {
    key: 'sql',
    displayLabel: 'SQL',
    meaning: 'Structured Query Language',
    aliases: ['structured query language'],
  },
  aml: {
    key: 'aml',
    displayLabel: 'AML',
    meaning: 'Anti-Money Laundering',
    aliases: ['anti money laundering'],
  },
};

/** Reverse index from full alias phrase -> acronym key (e.g. "bachelor of science" -> "bsc"). */
const ALIAS_TO_ACRONYM_KEY: Record<string, string> = (() => {
  const map: Record<string, string> = {};
  for (const def of Object.values(RECOGNISED_SEARCH_ACRONYMS)) {
    for (const alias of def.aliases) {
      map[alias] = def.key;
    }
  }
  return map;
})();

const MATCH_KIND_BASE_SCORE: Record<FieldMatchKind, number> = {
  none: 0,
  'exact-full': 1000,
  'exact-acronym': 640,
  'exact-phrase-prefix': 520,
  'exact-word': 460,
  'exact-phrase': 440,
  'exact-alias': 400,
  'phrase-partial-end': 220,
  'word-prefix': 180,
  substring: 90,
};

export interface InstitutionSearchResult {
  provider: ProgrammeProvider;
  programmeCount: number;
  score: number;
}

export interface SkillOrOccupationSearchResult {
  id: string;
  kind: 'Skill' | 'Occupation';
  title: string;
  subtitle: string;
  description: string;
  programmeCount: number;
  score: number;
}

export interface UnifiedSearchProgrammeFilters {
  categories?: ProgrammeCategory[];
  providerSegment?: '' | ProgrammeProviderSegment;
  discipline?: string;
  studyModes?: StudyMode[];
  qualificationLevels?: QualificationLevel[];
  state?: string;
  city?: string;
  durationBucket?: '' | DurationBucket;
  providerId?: string;
}

export interface UnifiedSearchOptions {
  filters?: UnifiedSearchProgrammeFilters;
  sortBy?: ProgrammeSortOption;
  customOpportunities?: ExperientialLearningOpportunity[];
  customRemunerations?: Record<string, ExperientialLearningRemunerationProfile>;
  customQualities?: Record<string, ExperientialLearningQualityProfile>;
}

export interface UnifiedSearchResults {
  rawQuery: string;
  normalizedQuery: string;
  hasQuery: boolean;
  programmes: Programme[];
  paidOpportunities: ExperientialLearningOpportunity[];
  institutions: InstitutionSearchResult[];
  skillsAndOccupations: SkillOrOccupationSearchResult[];
  totalMatches: number;
}

export interface PaginatedSlice<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  startIndex: number;
  endIndex: number;
}

/**
 * Canonical display query normalisation: trims outer spaces and collapses internal whitespace.
 */
export function normalizeSearchQuery(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ');
}

/**
 * Case-insensitive, whitespace-normalised text used for canonical comparisons.
 */
export function normalizeForMatch(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, '-')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Abbreviation- and punctuation-normalised form so common Nigerian qualification
 * and acronym formats align consistently:
 * - "B.Sc.", "B. Sc.", "BSc." -> "bsc"
 * - "M.Sc.", "M. Sc.", "MSc"  -> "msc"
 * - "Ph.D.", "Ph. D.", "PhD"  -> "phd"
 * - "H.N.D.", "H. N. D."      -> "hnd"
 * - "N.C.E.", "N.D.", "I.T."  -> "nce", "nd", "it"
 * - "Higher National Diploma (HND)" -> "higher national diploma hnd"
 */
export function normalizeLoose(raw: string): string {
  return (
    normalizeForMatch(raw)
      // Collapse spaced dotted degree abbreviations (e.g. "b. sc." -> "b.sc.", "ph. d." -> "ph.d.")
      .replace(
        /\b(b|m|ph|ll)\.\s+(sc|eng|tech|ed|a|d|b|m)\.?(?=\b|[^a-z])/g,
        '$1$2'
      )
      // Collapse dotted sequences of single letters with optional spaces (e.g. "h.n.d.", "n. c. e.")
      .replace(/\b(?:[a-z]\.\s*){2,}(?=[a-z]\b|\b|$)/g, (match) =>
        match.replace(/[.\s]+/g, '') + (/\s$/.test(match) ? ' ' : '')
      )
      // Collapse multi-letter dotted degree abbreviations (e.g. "b.sc.", "b.eng.", "ph.d.", "b.tech.")
      .replace(/\b([a-z]{1,3})\.(?=[a-z]{1,4}\b)/g, '$1')
      .replace(/\b([a-z]{1,5})\./g, '$1')
      // Strip apostrophes inside words ("bachelor's" -> "bachelors", "nigeria's" -> "nigerias")
      .replace(/([a-z0-9])'([a-z])/g, '$1$2')
      // Convert remaining punctuation and separators into clean token spaces
      .replace(/[^a-z0-9]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
  );
}

/**
 * Splits text into canonical loose-normalised alphanumeric tokens.
 */
export function tokenizeText(raw: string): string[] {
  const loose = normalizeLoose(raw);
  if (!loose) return [];
  return loose.split(' ').filter((tok) => tok.length > 0);
}

/**
 * Returns recognised acronym metadata when a single-token query matches the registry
 * (used both for exact acronym matching and helpful zero-results messaging).
 */
export function getRecognisedAcronymInfo(
  rawQuery: string
): RecognisedAcronymDefinition | undefined {
  const tokens = tokenizeText(rawQuery);
  if (tokens.length !== 1) return undefined;
  const key = tokens[0];
  return Object.prototype.hasOwnProperty.call(RECOGNISED_SEARCH_ACRONYMS, key)
    ? RECOGNISED_SEARCH_ACRONYMS[key]
    : undefined;
}

/**
 * Returns recognised qualification metadata when a query is either a single qualification
 * acronym (e.g. "ND", "HND", "NCE", "B.Sc.", "NSQ", "PGD", "M.Sc.") or its exact canonical
 * phrase alias (e.g. "National Diploma", "Higher National Diploma", "Bachelor of Science").
 */
export function getRecognisedQualificationQuery(
  rawQuery: string
): RecognisedAcronymDefinition | undefined {
  const direct = getRecognisedAcronymInfo(rawQuery);
  if (direct?.isQualification) return direct;
  const queryLoose = normalizeLoose(rawQuery);
  if (!queryLoose) return undefined;
  if (Object.prototype.hasOwnProperty.call(ALIAS_TO_ACRONYM_KEY, queryLoose)) {
    const def = getOwnAcronym(ALIAS_TO_ACRONYM_KEY[queryLoose]);
    if (def?.isQualification) return def;
  }
  return undefined;
}

function getOwnAcronym(token: string): RecognisedAcronymDefinition | undefined {
  return Object.prototype.hasOwnProperty.call(RECOGNISED_SEARCH_ACRONYMS, token)
    ? RECOGNISED_SEARCH_ACRONYMS[token]
    : undefined;
}

/**
 * Checks in linear time (no dynamic RegExp) whether `rawField` contains `targetLower`
 * as a standalone uppercase acronym token (e.g. "IT", "(IT)", "software/IT", "I.T.").
 * Prevents lowercase English stop-words such as "it" from causing false positives.
 */
function containsUppercaseAcronymToken(rawField: string, targetLower: string): boolean {
  const targetUpper = targetLower.toUpperCase();
  // Normalise dotted uppercase forms like "I.T." -> "IT" before splitting
  const compactDotted = rawField.replace(/\b(?:[A-Z]\.){2,}/g, (m) => m.replace(/\./g, ''));
  const rawTokens = compactDotted.split(/[^A-Za-z0-9]+/);
  for (const tok of rawTokens) {
    if (tok === targetUpper) return true;
  }
  return false;
}

/**
 * Checks whether `needle` appears as a contiguous sequence of whole tokens inside `haystack`.
 * Supports optional `excludePreceding` words (e.g. skip "national diploma" when preceded by "higher").
 */
function findContiguousTokenSequence(
  haystack: string[],
  needle: string[],
  excludePreceding?: string[]
): { matched: boolean; atStart: boolean } {
  if (needle.length === 0 || needle.length > haystack.length) {
    return { matched: false, atStart: false };
  }
  const limit = haystack.length - needle.length;
  for (let i = 0; i <= limit; i++) {
    let allEqual = true;
    for (let j = 0; j < needle.length; j++) {
      if (haystack[i + j] !== needle[j]) {
        allEqual = false;
        break;
      }
    }
    if (!allEqual) continue;
    if (excludePreceding && i > 0 && excludePreceding.includes(haystack[i - 1])) {
      continue;
    }
    return { matched: true, atStart: i === 0 };
  }
  return { matched: false, atStart: false };
}

function aliasMatchesTokens(
  fieldTokens: string[],
  acronymDef: RecognisedAcronymDefinition
): boolean {
  for (const alias of acronymDef.aliases) {
    const aliasTokens = alias.split(' ').filter(Boolean);
    const excluded = acronymDef.excludePrecedingWords?.[alias];
    if (findContiguousTokenSequence(fieldTokens, aliasTokens, excluded).matched) {
      return true;
    }
  }
  return false;
}

function singleTokenMatchKind(
  rawField: string,
  fieldTokens: string[],
  qTok: string
): FieldMatchKind {
  const acronymDef = getOwnAcronym(qTok);
  if (acronymDef) {
    if (fieldTokens.includes(qTok)) {
      if (!acronymDef.requireUppercaseToken || containsUppercaseAcronymToken(rawField, qTok)) {
        return 'exact-acronym';
      }
    }
    if (aliasMatchesTokens(fieldTokens, acronymDef)) {
      return 'exact-alias';
    }
    // Recognised acronyms never fall back to partial/substring matching inside unrelated words
    // (e.g. "ND" must not match "and"/"HND", "NCE" must not match "science", "ICAN" must not match "significant").
    return 'none';
  }

  if (fieldTokens.includes(qTok)) {
    return 'exact-word';
  }

  // Short tokens (<= 3 chars) require exact whole-word matching only.
  if (qTok.length <= SHORT_TOKEN_MAX_LENGTH) {
    return 'none';
  }

  if (
    qTok.length >= MIN_PREFIX_TOKEN_LENGTH &&
    fieldTokens.some((ft) => ft.startsWith(qTok))
  ) {
    return 'word-prefix';
  }

  if (
    qTok.length >= MIN_SUBSTRING_TOKEN_LENGTH &&
    fieldTokens.some((ft) => ft.includes(qTok))
  ) {
    return 'substring';
  }

  return 'none';
}

/**
 * Evaluates how strongly a single text field matches a raw user search query,
 * enforcing whole-word matching for short tokens and recognised acronyms.
 */
export function evaluateFieldMatch(
  fieldValue: string | undefined,
  rawQuery: string
): FieldMatchKind {
  if (!fieldValue) return 'none';
  const queryLoose = normalizeLoose(rawQuery);
  if (!queryLoose) return 'none';

  const fieldLoose = normalizeLoose(fieldValue);
  if (!fieldLoose) return 'none';

  const queryTokens = queryLoose.split(' ').filter(Boolean);
  const fieldTokens = fieldLoose.split(' ').filter(Boolean);
  if (queryTokens.length === 0 || fieldTokens.length === 0) return 'none';

  // Tier 1: Exact full normalised name / value match
  if (fieldLoose === queryLoose) {
    if (queryTokens.length === 1) {
      const def = getOwnAcronym(queryTokens[0]);
      if (def?.requireUppercaseToken && !containsUppercaseAcronymToken(fieldValue, queryTokens[0])) {
        return 'none';
      }
    }
    return 'exact-full';
  }

  // Single-token queries
  if (queryTokens.length === 1) {
    return singleTokenMatchKind(fieldValue, fieldTokens, queryTokens[0]);
  }

  // Multi-token queries: check contiguous exact whole-token phrase
  // Respect excludePrecedingWords when the query is a registered alias phrase
  // (e.g. "National Diploma" must not treat "Higher National Diploma" as an exact match).
  const matchedAliasDef = Object.prototype.hasOwnProperty.call(ALIAS_TO_ACRONYM_KEY, queryLoose)
    ? getOwnAcronym(ALIAS_TO_ACRONYM_KEY[queryLoose])
    : undefined;
  const aliasExcludedPreceding = matchedAliasDef?.excludePrecedingWords?.[queryLoose];
  const exactSeq = findContiguousTokenSequence(fieldTokens, queryTokens, aliasExcludedPreceding);
  if (exactSeq.matched) {
    const uppercaseOk = queryTokens.every((qt) => {
      const def = getOwnAcronym(qt);
      return !def?.requireUppercaseToken || containsUppercaseAcronymToken(fieldValue, qt);
    });
    if (uppercaseOk) {
      return exactSeq.atStart ? 'exact-phrase-prefix' : 'exact-phrase';
    }
  }

  // Reverse alias lookup: e.g. user searches "Bachelor of Science", record contains "B.Sc."
  if (Object.prototype.hasOwnProperty.call(ALIAS_TO_ACRONYM_KEY, queryLoose)) {
    const acronymKey = ALIAS_TO_ACRONYM_KEY[queryLoose];
    const def = getOwnAcronym(acronymKey);
    if (def && fieldTokens.includes(acronymKey)) {
      if (!def.requireUppercaseToken || containsUppercaseAcronymToken(fieldValue, acronymKey)) {
        return 'exact-alias';
      }
    }
  }

  // Contiguous phrase with word-prefix on the final longer token (supports autocomplete
  // like "computer scie" -> "Computer Science" or "software engineer" -> "Software Engineering").
  const lastTok = queryTokens[queryTokens.length - 1];
  if (lastTok.length >= MIN_PREFIX_TOKEN_LENGTH && !getOwnAcronym(lastTok)) {
    const leadTokens = queryTokens.slice(0, -1);
    const limit = fieldTokens.length - queryTokens.length;
    for (let i = 0; i <= limit; i++) {
      let leadMatches = true;
      for (let j = 0; j < leadTokens.length; j++) {
        if (fieldTokens[i + j] !== leadTokens[j]) {
          leadMatches = false;
          break;
        }
      }
      if (!leadMatches) continue;
      if (!fieldTokens[i + leadTokens.length].startsWith(lastTok)) continue;
      const uppercaseOk = leadTokens.every((qt) => {
        const def = getOwnAcronym(qt);
        return !def?.requireUppercaseToken || containsUppercaseAcronymToken(fieldValue, qt);
      });
      if (uppercaseOk) {
        return 'phrase-partial-end';
      }
    }
  }

  return 'none';
}

/**
 * Returns true if a single field string matches the query using strict short-token,
 * whole-word, recognised-acronym, contiguous phrase, and longer-partial rules.
 */
export function fieldMatchesQuery(
  fieldValue: string | undefined,
  rawQuery: string
): boolean {
  if (!normalizeSearchQuery(rawQuery)) return true;
  return evaluateFieldMatch(fieldValue, rawQuery) !== 'none';
}

/**
 * Evaluates whether every token of a multi-word query matches across combined text
 * using strict per-token rules (short tokens <= 3 chars and recognised acronyms
 * never match substrings inside unrelated words).
 */
export function evaluateAllTokensMatch(
  rawCombinedText: string,
  rawQuery: string
): { matched: boolean; allExact: boolean } {
  const queryTokens = tokenizeText(rawQuery);
  if (queryTokens.length === 0) return { matched: false, allExact: false };
  const fieldTokens = tokenizeText(rawCombinedText);
  if (fieldTokens.length === 0) return { matched: false, allExact: false };

  let allExact = true;
  for (const qt of queryTokens) {
    const kind = singleTokenMatchKind(rawCombinedText, fieldTokens, qt);
    if (kind === 'none') {
      return { matched: false, allExact: false };
    }
    if (kind === 'word-prefix' || kind === 'substring') {
      allExact = false;
    }
  }
  return { matched: true, allExact };
}

/**
 * Helper for combining weighted field scores without letting many weak prose hits
 * outrank a direct exact-name or acronym match.
 */
function createScoreAccumulator(rawQuery: string) {
  let bestScore = 0;
  let secondarySum = 0;

  const scoreValue = (value: string | undefined, weight: number) => {
    if (!value) return;
    const kind = evaluateFieldMatch(value, rawQuery);
    if (kind === 'none') return;
    const weighted = MATCH_KIND_BASE_SCORE[kind] * weight;
    if (weighted > bestScore) {
      secondarySum += bestScore;
      bestScore = weighted;
    } else {
      secondarySum += weighted;
    }
  };

  const scoreList = (values: (string | undefined)[], weight: number) => {
    let bestInList = 0;
    for (const value of values) {
      if (!value) continue;
      const kind = evaluateFieldMatch(value, rawQuery);
      if (kind === 'none') continue;
      const weighted = MATCH_KIND_BASE_SCORE[kind] * weight;
      if (weighted > bestInList) {
        bestInList = weighted;
      }
    }
    if (bestInList > 0) {
      if (bestInList > bestScore) {
        secondarySum += bestScore;
        bestScore = bestInList;
      } else {
        secondarySum += bestInList;
      }
    }
  };

  const addDirectScore = (pts: number) => {
    if (pts <= 0) return;
    if (pts > bestScore) {
      secondarySum += bestScore;
      bestScore = pts;
    } else {
      secondarySum += pts;
    }
  };

  const finalize = (): number => {
    if (bestScore === 0) return 0;
    return Math.round(bestScore + Math.min(secondarySum * 0.08, 45));
  };

  return { scoreValue, scoreList, addDirectScore, finalize };
}

function getEligiblePublicOpportunities(
  customOpportunities: ExperientialLearningOpportunity[] = [],
  customRemunerations: Record<string, ExperientialLearningRemunerationProfile> = {},
  customQualities: Record<string, ExperientialLearningQualityProfile> = {}
): ExperientialLearningOpportunity[] {
  const combined = deduplicateById([
    ...customOpportunities,
    ...EXPERIENTIAL_OPPORTUNITIES_EXTENDED,
  ]);
  return combined.filter((opp) => {
    const rem =
      customRemunerations[opp.remunerationProfileId] ??
      getRemunerationProfileForOpportunity(opp);
    const qual =
      customQualities[opp.qualityProfileId] ?? getQualityProfileForOpportunity(opp);
    return isEligiblePublicOpportunity(opp, rem, qual);
  });
}

function getProgrammeRelatedEntityTexts(programmeId: string) {
  const credentials = PROGRAMME_CREDENTIAL_RELATIONSHIPS.filter(
    (r) => r.programmeId === programmeId
  )
    .map((r) => CREDENTIALS[r.credentialId]?.name)
    .filter((v): v is string => Boolean(v));

  const skillIds = new Set<string>();
  const compIds = new Set<string>();
  for (const lo of PROGRAMME_LEARNING_OUTCOMES) {
    if (lo.programmeId !== programmeId) continue;
    lo.skillIds.forEach((id) => skillIds.add(id));
    lo.competencyIds.forEach((id) => compIds.add(id));
  }
  const courses = PROGRAMME_MODULES.filter((c) => c.programmeId === programmeId);
  for (const c of courses) {
    c.skillIds.forEach((id) => skillIds.add(id));
    c.competencyIds.forEach((id) => compIds.add(id));
  }

  const skillNames: string[] = [];
  const skillDomains: string[] = [];
  skillIds.forEach((sid) => {
    const s = SKILLS[sid];
    if (s) {
      skillNames.push(s.name);
      skillDomains.push(s.domain);
    }
  });

  const compNames: string[] = [];
  const compDomains: string[] = [];
  compIds.forEach((cid) => {
    const c = COMPETENCIES[cid];
    if (c) {
      compNames.push(c.name);
      compDomains.push(c.domain);
    }
  });

  const occupationTitles = PROGRAMME_OCCUPATION_RELATIONSHIPS.filter(
    (r) => r.programmeId === programmeId
  )
    .map((r) => OCCUPATIONS[r.occupationId]?.title)
    .filter((v): v is string => Boolean(v));

  const industryNames = PROGRAMME_INDUSTRY_RELATIONSHIPS.filter(
    (r) => r.programmeId === programmeId
  )
    .map((r) => INDUSTRIES[r.industryId]?.name)
    .filter((v): v is string => Boolean(v));

  const courseTexts = courses.flatMap((c) => [c.code, c.title, c.knowledgeArea]);

  return {
    credentials,
    skillNames,
    skillDomains,
    compNames,
    compDomains,
    occupationTitles,
    industryNames,
    courseTexts,
  };
}

/**
 * Classifies how a programme relates to a recognised qualification query (e.g. ND, HND, NCE,
 * B.Sc., M.Sc., Ph.D., PGD, NSQ), separating programmes whose actual awarded qualification
 * matches from programmes that only reference it in certifications, entry requirements,
 * progression pathways, or descriptive prose.
 */
export function classifyProgrammeQualificationMatch(
  programme: Programme,
  rawQuery: string
): ProgrammeQualificationMatchContext | undefined {
  const qualDef = getRecognisedQualificationQuery(rawQuery);
  if (!qualDef) return undefined;

  const key = qualDef.key;
  const matchesKey = (value: string | undefined): boolean =>
    Boolean(value) && evaluateFieldMatch(value, key) !== 'none';
  const listMatchesKey = (values: (string | undefined)[] | undefined): boolean =>
    Boolean(values && values.some((v) => matchesKey(v)));

  // 1. Primary: actual qualification awarded by this programme
  if (
    matchesKey(programme.awardOrCredential) ||
    matchesKey(programme.qualificationLevel) ||
    matchesKey(programme.title)
  ) {
    return {
      acronym: qualDef,
      role: 'awarded-qualification',
      isPrimaryQualification: true,
      label: `Awards ${qualDef.displayLabel} qualification`,
    };
  }

  // 2. Secondary: optional / aligned associated certification pathway
  const linkedCredNames = PROGRAMME_CREDENTIAL_RELATIONSHIPS.filter(
    (r) => r.programmeId === programme.id
  )
    .map((r) => CREDENTIALS[r.credentialId]?.name)
    .filter((v): v is string => Boolean(v));

  if (
    listMatchesKey(programme.associatedCertifications) ||
    listMatchesKey(linkedCredNames)
  ) {
    return {
      acronym: qualDef,
      role: 'associated-certification',
      isPrimaryQualification: false,
      label: `Includes ${qualDef.displayLabel}-aligned certification pathway`,
    };
  }

  // 3. Secondary: admission requirements and/or progression options
  const inEntry =
    matchesKey(programme.entryRequirements) ||
    matchesKey(programme.requiredSubjectsOrPriorQuals);
  const inProgression = listMatchesKey(programme.academicProgressionOptions);

  if (inEntry && inProgression) {
    return {
      acronym: qualDef,
      role: 'admission-requirement',
      isPrimaryQualification: false,
      label: `Mentions ${qualDef.displayLabel} in entry requirements & progression`,
    };
  }
  if (inEntry) {
    return {
      acronym: qualDef,
      role: 'admission-requirement',
      isPrimaryQualification: false,
      label: `Mentions ${qualDef.displayLabel} in entry requirements`,
    };
  }
  if (inProgression) {
    return {
      acronym: qualDef,
      role: 'progression-option',
      isPrimaryQualification: false,
      label: `Mentions ${qualDef.displayLabel} in progression pathways`,
    };
  }

  // 4. Secondary: descriptive prose / framework / learning outcomes / module text
  const courseTexts = PROGRAMME_MODULES.filter((c) => c.programmeId === programme.id).flatMap(
    (c) => [c.code, c.title, c.knowledgeArea]
  );
  if (
    matchesKey(programme.description) ||
    matchesKey(programme.whoItIsFor) ||
    matchesKey(programme.qualificationFrameworkLevel) ||
    listMatchesKey(programme.educationalOutcomes) ||
    listMatchesKey(courseTexts)
  ) {
    return {
      acronym: qualDef,
      role: 'description-mention',
      isPrimaryQualification: false,
      label: `Mentions ${qualDef.displayLabel} in programme overview`,
    };
  }

  return undefined;
}

/**
 * Shared relevance scoring for ordering educational programme search results consistently.
 * Hierarchy: exact full name > exact recognised acronym/alias > whole-word > multi-word phrase > longer partial.
 * For recognised qualification queries (e.g. ND, HND, NCE, B.Sc., NSQ, PGD, M.Sc.), actual awarded
 * qualifications are strictly prioritised above secondary mentions in entry requirements,
 * progression pathways, associated certifications, or descriptive text.
 * Deterministic alphabetical tie-breaking is applied by callers.
 */
export function computeProgrammeRelevanceScore(
  programme: Programme,
  rawQuery: string
): number {
  const tokens = tokenizeText(rawQuery);
  if (tokens.length === 0) return 0;

  const rel = getProgrammeRelatedEntityTexts(programme.id);
  const acc = createScoreAccumulator(rawQuery);

  // Primary identity fields
  acc.scoreValue(programme.title, 1.0);
  acc.scoreValue(programme.code, 0.8);
  acc.scoreValue(programme.awardOrCredential, 0.78);
  acc.scoreValue(programme.qualificationLevel, 0.68);
  acc.scoreValue(programme.providerName, 0.65);

  // Direct skills, occupations, discipline, category & credentials
  acc.scoreList(
    [
      ...programme.skillsDeveloped,
      ...rel.skillNames,
      ...programme.skillsAndCompetencies.map((sc) => sc.name),
    ],
    0.55
  );
  acc.scoreList([...programme.relatedOccupations, ...rel.occupationTitles], 0.55);
  acc.scoreValue(programme.disciplineArea, 0.52);
  acc.scoreValue(programme.category, 0.48);
  acc.scoreList([...programme.associatedCertifications, ...rel.credentials], 0.52);

  // Secondary metadata (competencies, domains, industries, location)
  acc.scoreList(
    [
      ...programme.competenciesDeveloped,
      ...programme.skillsAndCompetencies.map((sc) => sc.domain),
      ...rel.skillDomains,
      ...rel.compNames,
      ...rel.compDomains,
    ],
    0.36
  );
  acc.scoreList(
    [
      ...programme.relatedIndustries,
      ...rel.industryNames,
      programme.location.city,
      programme.location.state,
      programme.location.country,
    ],
    0.34
  );

  // Prose descriptive fields
  acc.scoreList(
    [programme.description, programme.whoItIsFor, programme.providerType],
    0.2
  );

  // Entry prerequisites, progression options, framework notes, learning outcomes & modules
  acc.scoreList(
    [
      programme.qualificationFrameworkLevel,
      programme.entryRequirements,
      programme.requiredSubjectsOrPriorQuals,
      ...(programme.academicProgressionOptions ?? []),
      ...programme.educationalOutcomes,
      ...rel.courseTexts,
    ],
    0.1
  );

  let score = acc.finalize();

  // Multi-token non-contiguous AND match (e.g. "Lagos computer", "solar technician", "BSc software")
  if (score === 0 && tokens.length > 1) {
    const titleCheck = evaluateAllTokensMatch(
      `${programme.title} ${programme.awardOrCredential}`,
      rawQuery
    );
    if (titleCheck.matched) {
      score = titleCheck.allExact ? 260 : 140;
    } else {
      const combined = [
        programme.title,
        programme.code,
        programme.description,
        programme.providerName,
        programme.providerType,
        programme.awardOrCredential,
        programme.qualificationLevel ?? '',
        programme.qualificationFrameworkLevel ?? '',
        programme.disciplineArea,
        programme.category,
        programme.location.city,
        programme.location.state,
        programme.location.country,
        programme.whoItIsFor,
        ...programme.skillsDeveloped,
        ...programme.competenciesDeveloped,
        ...programme.skillsAndCompetencies.flatMap((sc) => [sc.name, sc.domain]),
        ...programme.relatedOccupations,
        ...programme.relatedIndustries,
        ...programme.associatedCertifications,
        ...rel.credentials,
        ...rel.skillNames,
        ...rel.skillDomains,
        ...rel.compNames,
        ...rel.compDomains,
        ...rel.occupationTitles,
        ...rel.industryNames,
      ].join(' ');
      const allCheck = evaluateAllTokensMatch(combined, rawQuery);
      if (allCheck.matched) {
        score = allCheck.allExact ? 42 : 20;
      }
    }
  }

  // Enforce strict separation between actual qualification awards and secondary mentions
  // for recognised qualification queries (single acronym or exact alias phrase).
  if (score > 0) {
    const qualContext = classifyProgrammeQualificationMatch(programme, rawQuery);
    if (qualContext) {
      const tieBonus = Math.min(Math.round(score * 0.05), 25);
      switch (qualContext.role) {
        case 'awarded-qualification':
          score = Math.max(score, 640) + 400;
          break;
        case 'associated-certification':
          score = 220 + tieBonus;
          break;
        case 'admission-requirement':
          score = 110 + tieBonus;
          break;
        case 'progression-option':
          score = 95 + tieBonus;
          break;
        case 'description-mention':
          score = 60 + tieBonus;
          break;
      }
    }
  }

  return score;
}

/**
 * Single source of truth for matching a programme record against a free-text query.
 */
export function doesProgrammeMatchSearchQuery(
  programme: Programme,
  rawQuery: string
): boolean {
  if (!normalizeSearchQuery(rawQuery)) return true;
  return computeProgrammeRelevanceScore(programme, rawQuery) > 0;
}

/**
 * Relevance scoring for eligible externally hosted paid experiential learning opportunities.
 */
export function computeOpportunityRelevanceScore(
  opp: ExperientialLearningOpportunity,
  rawQuery: string,
  remuneration?: ExperientialLearningRemunerationProfile
): number {
  const tokens = tokenizeText(rawQuery);
  if (tokens.length === 0) return 0;

  const categoryLabels = PUBLIC_OPPORTUNITY_CATEGORIES.filter(
    (c) => c.key !== 'all' && doesOpportunityMatchPublicCategory(opp, c.key)
  ).map((c) => c.label);

  const skillNames = opp.skillIds
    .map((sid) => SKILLS[sid]?.name)
    .filter((v): v is string => Boolean(v));
  const skillDomains = opp.skillIds
    .map((sid) => SKILLS[sid]?.domain)
    .filter((v): v is string => Boolean(v));
  const compNames = opp.competencyIds
    .map((cid) => COMPETENCIES[cid]?.name)
    .filter((v): v is string => Boolean(v));
  const compDomains = opp.competencyIds
    .map((cid) => COMPETENCIES[cid]?.domain)
    .filter((v): v is string => Boolean(v));

  const linkedProgIds = Array.from(
    new Set([opp.programmeId, ...(opp.relatedProgrammeIds ?? [])])
  );
  const linkedOccupations: string[] = [];
  const linkedIndustries: string[] = [];
  for (const pid of linkedProgIds) {
    const p = DEMO_PROGRAMMES.find((x) => x.id === pid);
    if (p) {
      linkedOccupations.push(...p.relatedOccupations);
      linkedIndustries.push(...p.relatedIndustries);
    }
    for (const rel of PROGRAMME_OCCUPATION_RELATIONSHIPS) {
      if (rel.programmeId === pid) {
        const title = OCCUPATIONS[rel.occupationId]?.title;
        if (title) linkedOccupations.push(title);
      }
    }
    for (const rel of PROGRAMME_INDUSTRY_RELATIONSHIPS) {
      if (rel.programmeId === pid) {
        const name = INDUSTRIES[rel.industryId]?.name;
        if (name) linkedIndustries.push(name);
      }
    }
  }

  const hostRoleNames = opp.organisationalRoles.map((r) => r.organisationName);
  const compensationTexts = [
    opp.compensationOrSupport,
    remuneration?.remunerationType ?? '',
    remuneration?.amountOrRange ?? '',
    remuneration?.currency ?? '',
    remuneration?.paymentFrequencyOrBasis ?? '',
    remuneration?.payerOrganisationName ?? '',
  ];

  const acc = createScoreAccumulator(rawQuery);

  acc.scoreValue(opp.title, 1.0);
  acc.scoreValue(opp.experienceType, 0.78);
  acc.scoreValue(opp.hostName, 0.65);
  acc.scoreList(hostRoleNames, 0.58);
  acc.scoreList([...skillNames, ...compNames], 0.54);
  acc.scoreList(categoryLabels, 0.52);
  acc.scoreValue(opp.hostSector, 0.5);
  acc.scoreList(linkedOccupations, 0.46);
  acc.scoreList([...linkedIndustries, ...skillDomains, ...compDomains], 0.34);
  acc.scoreList(
    [opp.locationLabel, opp.location?.city, opp.location?.state, opp.deliveryMode],
    0.32
  );
  acc.scoreList(compensationTexts, 0.24);
  acc.scoreList(
    [
      opp.description,
      opp.hostType,
      opp.learningEnvironment,
      opp.eligibility.minProgrammeStage,
      opp.eligibility.requiredBackground,
    ],
    0.18
  );

  let score = acc.finalize();

  if (score === 0 && tokens.length > 1) {
    const titleCheck = evaluateAllTokensMatch(
      `${opp.title} ${opp.experienceType}`,
      rawQuery
    );
    if (titleCheck.matched) {
      score = titleCheck.allExact ? 260 : 140;
    } else {
      const combined = [
        opp.title,
        opp.experienceType,
        ...categoryLabels,
        opp.description,
        opp.hostName ?? '',
        opp.hostType ?? '',
        opp.hostSector,
        ...hostRoleNames,
        opp.locationLabel,
        opp.location?.city ?? '',
        opp.location?.state ?? '',
        opp.deliveryMode,
        ...skillNames,
        ...skillDomains,
        ...compNames,
        ...compDomains,
        ...linkedOccupations,
        ...linkedIndustries,
        ...compensationTexts,
      ].join(' ');
      const allCheck = evaluateAllTokensMatch(combined, rawQuery);
      if (allCheck.matched) {
        score = allCheck.allExact ? 42 : 20;
      }
    }
  }

  return score;
}

/**
 * Shared relevance scoring for Programme Providers (used by both sitewide search
 * and the Institutions directory so exact/name matches consistently outrank type,
 * location, or overview mentions).
 */
export function computeProviderRelevanceScore(
  provider: ProgrammeProvider,
  rawQuery: string
): number {
  const tokens = tokenizeText(rawQuery);
  if (tokens.length === 0) return 0;

  const acc = createScoreAccumulator(rawQuery);
  acc.scoreValue(provider.name, 1.0);
  acc.scoreValue(provider.providerType, 0.42);
  acc.scoreList([provider.location.city, provider.location.state], 0.38);
  acc.scoreValue(provider.overview, 0.2);

  let score = acc.finalize();

  if (score === 0 && tokens.length > 1) {
    const nameCheck = evaluateAllTokensMatch(provider.name, rawQuery);
    if (nameCheck.matched) {
      score = nameCheck.allExact ? 260 : 140;
    } else {
      const combined = [
        provider.name,
        provider.providerType,
        provider.location.city,
        provider.location.state,
        provider.overview,
      ].join(' ');
      const allCheck = evaluateAllTokensMatch(combined, rawQuery);
      if (allCheck.matched) {
        score = allCheck.allExact ? 42 : 20;
      }
    }
  }

  return score;
}

/**
 * Shared relevance scoring for Experiential Learning Host Organisations.
 * Exact and whole-word host name matches outrank type, industry, location, or description hits.
 */
export function computeHostRelevanceScore(
  host: ExperientialLearningHost,
  rawQuery: string
): number {
  const tokens = tokenizeText(rawQuery);
  if (tokens.length === 0) return 0;

  const acc = createScoreAccumulator(rawQuery);
  acc.scoreValue(host.name, 1.0);
  acc.scoreValue(host.organisationType, 0.42);
  acc.scoreValue(host.industry, 0.4);
  acc.scoreList([host.location.city, host.location.state], 0.38);
  acc.scoreValue(host.description, 0.2);

  let score = acc.finalize();

  if (score === 0 && tokens.length > 1) {
    const nameCheck = evaluateAllTokensMatch(host.name, rawQuery);
    if (nameCheck.matched) {
      score = nameCheck.allExact ? 260 : 140;
    } else {
      const combined = [
        host.name,
        host.organisationType,
        host.industry,
        host.location.city,
        host.location.state,
        host.description,
      ].join(' ');
      const allCheck = evaluateAllTokensMatch(combined, rawQuery);
      if (allCheck.matched) {
        score = allCheck.allExact ? 42 : 20;
      }
    }
  }

  return score;
}

/**
 * Shared relevance scoring for Qualifications & Credentials directory entries.
 */
export function computeCredentialRelevanceScore(
  cred: Credential,
  rawQuery: string
): number {
  const tokens = tokenizeText(rawQuery);
  if (tokens.length === 0) return 0;

  const acc = createScoreAccumulator(rawQuery);
  acc.scoreValue(cred.name, 1.0);
  acc.scoreValue(cred.level, 0.68);
  acc.scoreValue(cred.category, 0.48);
  acc.scoreValue(cred.awardingOrganisation, 0.46);
  acc.scoreValue(cred.overview, 0.2);

  let score = acc.finalize();

  if (score === 0 && tokens.length > 1) {
    const nameCheck = evaluateAllTokensMatch(`${cred.name} ${cred.level ?? ''}`, rawQuery);
    if (nameCheck.matched) {
      score = nameCheck.allExact ? 260 : 140;
    } else {
      const combined = [
        cred.name,
        cred.category,
        cred.awardingOrganisation,
        cred.level ?? '',
        cred.overview,
      ].join(' ');
      const allCheck = evaluateAllTokensMatch(combined, rawQuery);
      if (allCheck.matched) {
        score = allCheck.allExact ? 42 : 20;
      }
    }
  }

  return score;
}

/**
 * Shared relevance scoring for Skills (used by both sitewide search and the Skills directory).
 */
export function computeSkillRelevanceScore(
  skill: Pick<Skill, 'name' | 'domain' | 'description'>,
  rawQuery: string
): number {
  const tokens = tokenizeText(rawQuery);
  if (tokens.length === 0) return 0;

  const acc = createScoreAccumulator(rawQuery);
  acc.scoreValue(skill.name, 1.0);
  acc.scoreValue(skill.domain, 0.45);
  acc.scoreValue(skill.description, 0.2);

  let score = acc.finalize();

  if (score === 0 && tokens.length > 1) {
    const titleCheck = evaluateAllTokensMatch(skill.name, rawQuery);
    if (titleCheck.matched) {
      score = titleCheck.allExact ? 260 : 140;
    } else {
      const combined = [skill.name, skill.domain, skill.description].join(' ');
      const allCheck = evaluateAllTokensMatch(combined, rawQuery);
      if (allCheck.matched) {
        score = allCheck.allExact ? 42 : 20;
      }
    }
  }

  return score;
}

/**
 * Shared relevance scoring for Experiential Learning Requirements & Associations rows.
 */
export function computeRequirementRelevanceScore(
  entry: {
    req: ExperientialLearningRequirement;
    programme: Programme;
    provision?: ExperientialLearningProvision;
  },
  rawQuery: string
): number {
  const tokens = tokenizeText(rawQuery);
  if (tokens.length === 0) return 0;

  const { req, programme, provision } = entry;
  const acc = createScoreAccumulator(rawQuery);
  acc.scoreValue(req.title, 1.0);
  acc.scoreValue(req.experienceType, 0.72);
  acc.scoreValue(programme.title, 0.62);
  acc.scoreValue(programme.providerName, 0.44);
  acc.scoreValue(req.description, 0.22);
  acc.scoreValue(provision?.facilitationSummary, 0.2);

  let score = acc.finalize();

  if (score === 0 && tokens.length > 1) {
    const titleCheck = evaluateAllTokensMatch(
      `${req.title} ${req.experienceType} ${programme.title}`,
      rawQuery
    );
    if (titleCheck.matched) {
      score = titleCheck.allExact ? 260 : 140;
    } else {
      const combined = [
        req.title,
        req.description ?? '',
        req.experienceType,
        programme.title,
        programme.providerName,
        provision?.facilitationSummary ?? '',
      ].join(' ');
      const allCheck = evaluateAllTokensMatch(combined, rawQuery);
      if (allCheck.matched) {
        score = allCheck.allExact ? 42 : 20;
      }
    }
  }

  return score;
}

export function searchInstitutions(rawQuery: string): InstitutionSearchResult[] {
  const tokens = tokenizeText(rawQuery);
  if (tokens.length === 0) return [];

  const hits: InstitutionSearchResult[] = [];

  for (const provider of Object.values(PROVIDERS)) {
    const score = computeProviderRelevanceScore(provider, rawQuery);

    if (score > 0) {
      const programmeCount = DEMO_PROGRAMMES.filter(
        (p) => p.providerId === provider.id
      ).length;
      hits.push({ provider, programmeCount, score });
    }
  }

  return hits.sort(
    (a, b) => b.score - a.score || a.provider.name.localeCompare(b.provider.name)
  );
}

export function searchSkillsAndOccupations(
  rawQuery: string
): SkillOrOccupationSearchResult[] {
  const tokens = tokenizeText(rawQuery);
  if (tokens.length === 0) return [];

  const hits: SkillOrOccupationSearchResult[] = [];

  for (const skill of Object.values(SKILLS)) {
    const score = computeSkillRelevanceScore(skill, rawQuery);

    if (score > 0) {
      const matchedIds = new Set<string>();
      for (const p of DEMO_PROGRAMMES) {
        if (
          p.skillsDeveloped.some((s) => fieldMatchesQuery(s, skill.name)) ||
          p.skillsAndCompetencies.some((sc) => fieldMatchesQuery(sc.name, skill.name))
        ) {
          matchedIds.add(p.id);
        }
      }
      for (const lo of PROGRAMME_LEARNING_OUTCOMES) {
        if (lo.skillIds.includes(skill.id)) matchedIds.add(lo.programmeId);
      }
      hits.push({
        id: skill.id,
        kind: 'Skill',
        title: skill.name,
        subtitle: skill.domain,
        description: skill.description,
        programmeCount: matchedIds.size,
        score,
      });
    }
  }

  for (const occ of Object.values(OCCUPATIONS)) {
    const acc = createScoreAccumulator(rawQuery);
    acc.scoreValue(occ.title, 1.0);
    acc.scoreValue(occ.roleDescription, 0.24);
    acc.scoreValue(occ.typicalProgression, 0.18);

    let score = acc.finalize();

    if (score === 0 && tokens.length > 1) {
      const titleCheck = evaluateAllTokensMatch(occ.title, rawQuery);
      if (titleCheck.matched) {
        score = titleCheck.allExact ? 260 : 140;
      } else {
        const combined = [occ.title, occ.roleDescription, occ.typicalProgression].join(' ');
        const allCheck = evaluateAllTokensMatch(combined, rawQuery);
        if (allCheck.matched) {
          score = allCheck.allExact ? 42 : 20;
        }
      }
    }

    if (score > 0) {
      const matchedIds = new Set<string>();
      for (const rel of PROGRAMME_OCCUPATION_RELATIONSHIPS) {
        if (rel.occupationId === occ.id) matchedIds.add(rel.programmeId);
      }
      for (const p of DEMO_PROGRAMMES) {
        if (p.relatedOccupations.some((o) => fieldMatchesQuery(o, occ.title))) {
          matchedIds.add(p.id);
        }
      }
      hits.push({
        id: occ.id,
        kind: 'Occupation',
        title: occ.title,
        subtitle: occ.typicalProgression,
        description: occ.roleDescription,
        programmeCount: matchedIds.size,
        score,
      });
    }
  }

  return hits.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title));
}

/**
 * Central unified search function called for all search executions across ProgMap.
 * Guarantees identical matching, normalisation, filtering, and deterministic ranking
 * regardless of whether the user searches from the Header, Hero, Mobile drawer, or Results page.
 */
export function executeUnifiedSearch(
  rawQuery: string,
  options: UnifiedSearchOptions = {}
): UnifiedSearchResults {
  const normalizedQuery = normalizeSearchQuery(rawQuery);
  const hasQuery = normalizedQuery.length > 0;
  const {
    filters = {},
    sortBy = 'relevance',
    customOpportunities = [],
    customRemunerations = {},
    customQualities = {},
  } = options;

  const {
    categories = [],
    providerSegment = '',
    discipline = '',
    studyModes = [],
    qualificationLevels = [],
    state = '',
    city = '',
    durationBucket = '',
    providerId = '',
  } = filters;

  const uniqueProgrammes = deduplicateById(DEMO_PROGRAMMES);
  const matchedProgrammes = uniqueProgrammes.filter((prog) => {
    const matchesQuery = !hasQuery || doesProgrammeMatchSearchQuery(prog, normalizedQuery);
    const matchesCategory = categories.length === 0 || categories.includes(prog.category);
    const matchesSegment = doesProgrammeMatchProviderSegment(prog, providerSegment);
    const matchesDiscipline = !discipline || prog.disciplineArea === discipline;
    const matchesStudyMode = studyModes.length === 0 || studyModes.includes(prog.studyMode);
    const matchesQual =
      qualificationLevels.length === 0 ||
      (prog.qualificationLevel !== undefined &&
        qualificationLevels.includes(prog.qualificationLevel));
    const matchesState = !state || prog.location.state === state;
    const matchesCity = !city || prog.location.city === city;
    const matchesDuration = !durationBucket || prog.durationBucket === durationBucket;
    const matchesProvider = !providerId || prog.providerId === providerId;

    return (
      matchesQuery &&
      matchesCategory &&
      matchesSegment &&
      matchesDiscipline &&
      matchesStudyMode &&
      matchesQual &&
      matchesState &&
      matchesCity &&
      matchesDuration &&
      matchesProvider
    );
  });

  let sortedProgrammes: Programme[];
  if (sortBy === 'name-asc') {
    sortedProgrammes = [...matchedProgrammes].sort((a, b) =>
      a.title.localeCompare(b.title)
    );
  } else if (sortBy === 'duration-asc') {
    sortedProgrammes = [...matchedProgrammes].sort(
      (a, b) => a.durationMonths - b.durationMonths || a.title.localeCompare(b.title)
    );
  } else if (hasQuery) {
    sortedProgrammes = [...matchedProgrammes].sort(
      (a, b) =>
        computeProgrammeRelevanceScore(b, normalizedQuery) -
          computeProgrammeRelevanceScore(a, normalizedQuery) ||
        a.title.localeCompare(b.title)
    );
  } else {
    sortedProgrammes = matchedProgrammes;
  }

  let paidOpportunities: ExperientialLearningOpportunity[] = [];
  let institutions: InstitutionSearchResult[] = [];
  let skillsAndOccupations: SkillOrOccupationSearchResult[] = [];

  if (hasQuery) {
    const eligibleOpps = getEligiblePublicOpportunities(
      customOpportunities,
      customRemunerations,
      customQualities
    );
    paidOpportunities = eligibleOpps
      .map((opp) => {
        const rem =
          customRemunerations[opp.remunerationProfileId] ??
          getRemunerationProfileForOpportunity(opp);
        return {
          opp,
          score: computeOpportunityRelevanceScore(opp, normalizedQuery, rem),
        };
      })
      .filter((entry) => entry.score > 0)
      .sort(
        (a, b) =>
          b.score - a.score || a.opp.title.localeCompare(b.opp.title)
      )
      .map((entry) => entry.opp);

    institutions = searchInstitutions(normalizedQuery);
    skillsAndOccupations = searchSkillsAndOccupations(normalizedQuery);
  }

  const totalMatches =
    sortedProgrammes.length +
    paidOpportunities.length +
    institutions.length +
    skillsAndOccupations.length;

  return {
    rawQuery,
    normalizedQuery,
    hasQuery,
    programmes: sortedProgrammes,
    paidOpportunities,
    institutions,
    skillsAndOccupations,
    totalMatches,
  };
}

/**
 * Shared deterministic pagination helper.
 */
export function paginateItems<T>(
  items: T[],
  requestedPage: number,
  pageSize = DEFAULT_SEARCH_PAGE_SIZE
): PaginatedSlice<T> {
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const page = Math.min(Math.max(1, requestedPage), totalPages);
  const startIndex = totalItems === 0 ? 0 : (page - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, totalItems);
  return {
    items: items.slice(startIndex, endIndex),
    page,
    pageSize,
    totalItems,
    totalPages,
    startIndex,
    endIndex,
  };
}

/**
 * Shared autocomplete suggestion builder used identically by both the Header search
 * and Hero search. Powered by executeUnifiedSearch so suggestions always align with
 * actual search results and never fabricate records.
 */
export function getProgrammeSearchSuggestions(
  rawQuery: string,
  limit = 7,
  customOpportunities: ExperientialLearningOpportunity[] = [],
  customRemunerations: Record<string, ExperientialLearningRemunerationProfile> = {},
  customQualities: Record<string, ExperientialLearningQualityProfile> = {}
): SearchSuggestion[] {
  const normalized = normalizeSearchQuery(rawQuery);
  if (!normalized) {
    return SEARCH_SUGGESTIONS.slice(0, Math.min(limit, 6));
  }
  if (tokenizeText(normalized).length === 0) {
    return [];
  }

  const unified = executeUnifiedSearch(normalized, {
    customOpportunities,
    customRemunerations,
    customQualities,
  });

  const results: SearchSuggestion[] = [];
  const seenKeys = new Set<string>();

  const pushUnique = (item: SearchSuggestion) => {
    const key = `${item.kind}:${normalizeLoose(item.label)}`;
    if (!item.label.trim() || seenKeys.has(key) || results.length >= limit) return;
    seenKeys.add(key);
    results.push(item);
  };

  // 1. Top matching Educational Programmes (up to 3).
  // For recognised qualification queries, prefer programmes that actually award
  // the qualification so secondary entry/progression mentions do not crowd dropdown suggestions.
  const isQualificationQuery = Boolean(getRecognisedQualificationQuery(normalized));
  const primaryQualificationProgs = isQualificationQuery
    ? unified.programmes.filter(
        (prog) => classifyProgrammeQualificationMatch(prog, normalized)?.isPrimaryQualification
      )
    : [];
  const suggestedProgrammes =
    primaryQualificationProgs.length > 0 ? primaryQualificationProgs : unified.programmes;

  for (const prog of suggestedProgrammes.slice(0, 3)) {
    pushUnique({
      label: prog.title,
      kind: 'Programme',
      programmeId: prog.id,
    });
  }

  // 2. Top matching Paid Experiential Learning Opportunities (up to 2)
  for (const opp of unified.paidOpportunities.slice(0, 2)) {
    pushUnique({
      label: opp.title,
      kind: 'Opportunity',
      opportunityId: opp.id,
    });
  }

  // 3. Matching Institutions / Providers (up to 2)
  for (const inst of unified.institutions.slice(0, 2)) {
    pushUnique({
      label: inst.provider.name,
      kind: 'Institution',
    });
  }

  // 4. Matching Skills & Occupations (up to 2)
  for (const so of unified.skillsAndOccupations.slice(0, 2)) {
    pushUnique({
      label: so.title,
      kind: so.kind,
    });
  }

  // 5. Curated catalogue suggestions (strictly filtered so only real matches surface)
  for (const s of SEARCH_SUGGESTIONS) {
    if (results.length >= limit) break;
    if (fieldMatchesQuery(s.label, normalized)) {
      pushUnique(s);
    }
  }

  // 6. Additional matching awards / credentials from matched programmes
  for (const prog of unified.programmes) {
    if (results.length >= limit) break;
    if (fieldMatchesQuery(prog.awardOrCredential, normalized)) {
      pushUnique({ label: prog.awardOrCredential, kind: 'Credential' });
    }
  }

  return results;
}
