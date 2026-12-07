import {
  deduplicateById,
  getOpportunityCategoryEntry,
  getProgrammeCategoryEntry,
  isExternalPublicHost,
  OPPORTUNITY_CATEGORY_REGISTRY,
  PROGRAMME_CATEGORY_REGISTRY,
} from '../data/categoryRegistry';
import {
  getOpportunitiesForHost,
  getQualityProfileForOpportunity,
  getRemunerationProfileForOpportunity,
} from '../data/experientialData';
import {
  ExperientialLearningOpportunity,
  ExperientialLearningQualityProfile,
  ExperientialLearningRemunerationProfile,
  ExperientialType,
  Programme,
  ProgrammeProviderSegment,
  PublicOpportunityCategoryKey,
} from '../types/programme';
import { evaluateMarketplaceEligibility } from './experientialValidation';

export interface ProgrammeSegmentDefinition {
  key: ProgrammeProviderSegment;
  label: string;
  description: string;
}

/**
 * Derived directly from the central PROGRAMME_CATEGORY_REGISTRY so dropdowns,
 * homepage cards, filter panels, and category pages stay in strict sync.
 */
export const PROGRAMME_PROVIDER_SEGMENTS: ProgrammeSegmentDefinition[] =
  PROGRAMME_CATEGORY_REGISTRY.filter(
    (entry): entry is typeof entry & { segmentKey: ProgrammeProviderSegment } =>
      entry.segmentKey !== ''
  ).map((entry) => ({
    key: entry.segmentKey,
    label: entry.name,
    description: entry.cardSummary,
  }));

export function doesProgrammeMatchProviderSegment(
  programme: Programme,
  segment: '' | ProgrammeProviderSegment
): boolean {
  if (!segment) return true;
  return getProgrammeCategoryEntry(segment).matchesProgramme(programme);
}

export function getProgrammeSegmentLabel(segment: ProgrammeProviderSegment): string {
  return getProgrammeCategoryEntry(segment).name;
}

export interface PublicOpportunityCategoryDefinition {
  key: PublicOpportunityCategoryKey;
  label: string;
  shortDescription: string;
  mappedTypes: ExperientialType[];
}

/**
 * Derived directly from the central OPPORTUNITY_CATEGORY_REGISTRY so dropdowns,
 * homepage links, search helpers, and category pages share one source of truth.
 */
export const PUBLIC_OPPORTUNITY_CATEGORIES: PublicOpportunityCategoryDefinition[] =
  OPPORTUNITY_CATEGORY_REGISTRY.map((entry) => ({
    key: entry.id,
    label: entry.name,
    shortDescription: entry.cardSummary,
    mappedTypes: entry.mappedTypes,
  }));

export function isEligiblePublicOpportunity(
  opp: ExperientialLearningOpportunity,
  remuneration?: ExperientialLearningRemunerationProfile,
  quality?: ExperientialLearningQualityProfile
): boolean {
  if (!isExternalPublicHost(opp)) {
    return false;
  }
  const evalResult = evaluateMarketplaceEligibility(opp, remuneration, quality);
  return (
    evalResult.isEligibleForPublicMarketplace &&
    opp.publicationStatus === 'Published'
  );
}

export function getEligiblePublicOpportunitiesForHost(
  hostId: string,
  customOpportunities: ExperientialLearningOpportunity[] = [],
  customRemunerations: Record<string, ExperientialLearningRemunerationProfile> = {},
  customQualities: Record<string, ExperientialLearningQualityProfile> = {}
): ExperientialLearningOpportunity[] {
  const customForHost = customOpportunities.filter(
    (opp) =>
      opp.hostId === hostId ||
      opp.organisationalRoles.some((r) => r.organisationId === hostId)
  );
  const combined = deduplicateById([
    ...customForHost,
    ...getOpportunitiesForHost(hostId),
  ]);
  return combined.filter((opp) => {
    const remuneration =
      customRemunerations[opp.remunerationProfileId] ??
      getRemunerationProfileForOpportunity(opp);
    const quality =
      customQualities[opp.qualityProfileId] ?? getQualityProfileForOpportunity(opp);
    return isEligiblePublicOpportunity(opp, remuneration, quality);
  });
}

export function doesOpportunityMatchPublicCategory(
  opp: ExperientialLearningOpportunity,
  categoryKey: PublicOpportunityCategoryKey
): boolean {
  if (categoryKey === 'all') return true;
  return getOpportunityCategoryEntry(categoryKey).matchesOpportunity(opp);
}
