import {
  CompetencyAchievement,
  EducationalCredentialAchievement,
  ExperientialLearningAchievement,
  GraduateOutcome,
  OutcomeReportingPeriod,
  ProfessionalCredentialAchievement,
  ProgrammeProgressionSummary,
  SkillAchievement,
  SkillsCredentialAchievement,
} from '../types/programme';

export interface CalculatedRate {
  pct: number | null;
  numerator: number | null;
  denominator: number | null;
  valid: boolean;
  display: string;
  fractionLabel: string;
  reason?: string;
}

/**
 * Safely computes a percentage rate from numerator and denominator.
 * Enforces:
 * - Missing values are NEVER treated as 0.
 * - Denominator must be finite and > 0.
 * - Numerator must be >= 0 and <= denominator.
 */
export function safeRatePct(
  numerator: number | null | undefined,
  denominator: number | null | undefined,
  decimals = 1
): CalculatedRate {
  if (numerator === null || numerator === undefined || denominator === null || denominator === undefined) {
    return {
      pct: null,
      numerator: numerator ?? null,
      denominator: denominator ?? null,
      valid: false,
      display: 'Not reported',
      fractionLabel: '—',
      reason: 'Numerator or denominator not reported for this cohort.',
    };
  }

  if (!Number.isFinite(numerator) || !Number.isFinite(denominator)) {
    return {
      pct: null,
      numerator: null,
      denominator: null,
      valid: false,
      display: 'Unavailable',
      fractionLabel: '—',
      reason: 'Non-numeric input encountered.',
    };
  }

  if (denominator <= 0) {
    return {
      pct: null,
      numerator,
      denominator,
      valid: false,
      display: 'N/A (no denominator)',
      fractionLabel: `${numerator} / ${denominator}`,
      reason: 'Cannot calculate percentage when denominator is zero or missing.',
    };
  }

  if (numerator < 0 || numerator > denominator) {
    return {
      pct: null,
      numerator,
      denominator,
      valid: false,
      display: 'Invalid data bounds',
      fractionLabel: `${numerator} / ${denominator}`,
      reason: 'Numerator cannot be negative or exceed the cohort denominator.',
    };
  }

  const raw = (numerator / denominator) * 100;
  const factor = Math.pow(10, decimals);
  const rounded = Math.round(raw * factor) / factor;

  return {
    pct: rounded,
    numerator,
    denominator,
    valid: true,
    display: `${rounded.toFixed(decimals === 0 ? 0 : decimals)}%`,
    fractionLabel: `${numerator.toLocaleString()} / ${denominator.toLocaleString()}`,
  };
}

export function calculateProgressionRates(item: ProgrammeProgressionSummary) {
  return {
    completionRate: safeRatePct(item.completed, item.admittedOrEnrolled),
    withdrawalRate: safeRatePct(item.withdrew, item.admittedOrEnrolled),
    inProgressRate: safeRatePct(item.stillInProgress, item.admittedOrEnrolled),
    activeParticipationRate: safeRatePct(item.activelyParticipating, item.admittedOrEnrolled),
  };
}

export function calculateEducationalCredentialRates(item: EducationalCredentialAchievement) {
  return {
    requirementCompletionRate: safeRatePct(item.completedRequirements, item.eligiblePopulation),
    attainmentRate: safeRatePct(item.awardedCredential, item.eligiblePopulation),
    awardIssuanceAmongCompleters: safeRatePct(item.awardedCredential, item.completedRequirements),
  };
}

export function calculateSkillsCredentialRates(item: SkillsCredentialAchievement) {
  return {
    assessmentParticipationRate: safeRatePct(item.assessedCount, item.eligibleLearners),
    assessmentPassRate: safeRatePct(item.passedCount, item.assessedCount),
    attainmentRate: safeRatePct(item.awardedCount, item.eligibleLearners),
  };
}

export function calculateProfessionalCredentialRates(item: ProfessionalCredentialAchievement) {
  return {
    registrationRate: safeRatePct(item.registeredCount, item.eligibleLearners),
    assessmentSitRate: safeRatePct(item.satAssessmentCount, item.registeredCount),
    assessmentPassRate: safeRatePct(item.passedCount, item.satAssessmentCount),
    credentialAttainmentRate: safeRatePct(item.obtainedCredentialCount, item.eligibleLearners),
    membershipRate:
      item.obtainedMembershipOrRecognitionCount !== undefined
        ? safeRatePct(item.obtainedMembershipOrRecognitionCount, item.eligibleLearners)
        : null,
  };
}

export function calculateExperientialRates(item: ExperientialLearningAchievement) {
  return {
    participationRate: safeRatePct(item.commencedCount, item.eligibleLearners),
    completionAmongParticipants: safeRatePct(item.completedCount, item.commencedCount),
    achievementAmongParticipants: safeRatePct(item.achievedOutcomesCount, item.commencedCount),
    achievementAmongCompleters: safeRatePct(item.achievedOutcomesCount, item.completedCount),
  };
}

export function calculateSkillOrCompetencyRate(item: SkillAchievement | CompetencyAchievement) {
  return safeRatePct(item.metStandardCount, item.assessedCount);
}

export function calculateGraduateOutcomeRates(item: GraduateOutcome) {
  const totalEmployedOrSelfEmployed =
    item.employedCount !== null && item.selfEmployedCount !== null
      ? item.employedCount + item.selfEmployedCount
      : item.employedCount ?? item.selfEmployedCount ?? null;

  const knownStatusCount =
    item.graduatesInCohort !== null && item.unknownStatusCount !== null
      ? item.graduatesInCohort - item.unknownStatusCount
      : null;

  return {
    surveyResponseRate: safeRatePct(item.contactedOrSurveyed, item.graduatesInCohort),
    employmentAllGraduates: safeRatePct(totalEmployedOrSelfEmployed, item.graduatesInCohort),
    employmentKnownStatus: safeRatePct(totalEmployedOrSelfEmployed, knownStatusCount),
    employmentSurveyRespondents: safeRatePct(totalEmployedOrSelfEmployed, item.contactedOrSurveyed),
    furtherStudyAllGraduates: safeRatePct(item.furtherEducationCount, item.graduatesInCohort),
    seekingAmongAllGraduates: safeRatePct(item.seekingEmploymentCount, item.graduatesInCohort),
    knownStatusCount,
    totalEmployedOrSelfEmployed,
  };
}

export interface ComparabilityCheckResult {
  isComparable: boolean;
  differingPeriodLabels: string[];
  warningMessage?: string;
}

export function checkPeriodComparability(periods: OutcomeReportingPeriod[]): ComparabilityCheckResult {
  if (periods.length <= 1) {
    return { isComparable: true, differingPeriodLabels: [] };
  }

  const versions = new Set(periods.map((p) => p.methodologyVersion));
  const flagged = periods.filter((p) => !p.isConsistentWithPrior);

  if (versions.size > 1 || flagged.length > 0) {
    const differingLabels = Array.from(new Set(flagged.map((p) => p.label)));
    return {
      isComparable: false,
      differingPeriodLabels: differingLabels,
      warningMessage: `Methodology or reporting-window definitions differ across periods (${differingLabels.join(', ')}). Compare trends with caution and inspect each period's measurement definition before drawing conclusions.`,
    };
  }

  return { isComparable: true, differingPeriodLabels: [] };
}
