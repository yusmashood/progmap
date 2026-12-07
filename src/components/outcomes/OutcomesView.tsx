import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Filter,
  Info,
  RotateCcw,
} from 'lucide-react';
import { COMPETENCIES, CREDENTIALS, PROVIDERS, SKILLS } from '../../data/entities';
import { EXPERIENTIAL_TAXONOMY } from '../../data/experientialData';
import {
  COMPETENCY_ACHIEVEMENTS,
  EDUCATIONAL_CREDENTIAL_ACHIEVEMENTS,
  EXPERIENTIAL_LEARNING_ACHIEVEMENTS,
  GRADUATE_OUTCOMES,
  OUTCOME_EVIDENCE_RECORDS,
  OUTCOME_REPORTING_PERIODS,
  PROFESSIONAL_CREDENTIAL_ACHIEVEMENTS,
  PROGRAMME_PROGRESSION_SUMMARIES,
  SKILL_ACHIEVEMENTS,
  SKILLS_CREDENTIAL_ACHIEVEMENTS,
  getReportingPeriodLabel,
  getVerificationForEvidence,
} from '../../data/outcomesData';
import { DEMO_PROGRAMMES, PROGRAMME_CATEGORIES } from '../../data/programmes';
import { CredentialCategory, ProgrammeCategory } from '../../types/programme';
import {
  calculateEducationalCredentialRates,
  calculateExperientialRates,
  calculateGraduateOutcomeRates,
  calculateProfessionalCredentialRates,
  calculateProgressionRates,
  calculateSkillOrCompetencyRate,
  calculateSkillsCredentialRates,
  checkPeriodComparability,
  safeRatePct,
} from '../../utils/outcomesCalculations';
import { ExperientialOutcomesDashboard } from '../experiential/ExperientialOutcomesDashboard';
import { MetricDefinitionNote, VerificationLabel } from './MetricDefinitionTooltip';

interface OutcomesViewProps {
  onSelectProgramme: (programmeId: string) => void;
  onOpenExperientialHub: () => void;
}

const CREDENTIAL_FILTER_OPTIONS: CredentialCategory[] = [
  'Educational Qualification',
  'NSQ / NSQF-Aligned Award',
  'International Skills-Based Certification',
  'Industry Certification',
  'Professional Certification',
];

export const OutcomesView: React.FC<OutcomesViewProps> = ({
  onSelectProgramme,
  onOpenExperientialHub,
}) => {
  const [programmeFilter, setProgrammeFilter] = useState<string>('');
  const [providerFilter, setProviderFilter] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<'' | ProgrammeCategory>('');
  const [credentialCategoryFilter, setCredentialCategoryFilter] = useState<
    '' | CredentialCategory
  >('');
  const [periodFilter, setPeriodFilter] = useState<string>('period-2025-26');
  const [experientialTypeFilter, setExperientialTypeFilter] = useState<string>('');

  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    A: true,
    B: true,
    C: true,
    D: true,
    E: true,
    F: true,
    G: true,
    H: true,
  });

  const programmeById = useMemo(
    () => Object.fromEntries(DEMO_PROGRAMMES.map((p) => [p.id, p])),
    []
  );

  const toggleSection = (key: string) => {
    setExpandedSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const resetFilters = () => {
    setProgrammeFilter('');
    setProviderFilter('');
    setCategoryFilter('');
    setCredentialCategoryFilter('');
    setPeriodFilter('');
    setExperientialTypeFilter('');
  };

  const hasActiveFilters = Boolean(
    programmeFilter ||
      providerFilter ||
      categoryFilter ||
      credentialCategoryFilter ||
      periodFilter ||
      experientialTypeFilter
  );

  const matchingProgrammeIds = useMemo(() => {
    const experientialMatchedProgrammes = experientialTypeFilter
      ? new Set(
          EXPERIENTIAL_LEARNING_ACHIEVEMENTS.filter(
            (e) => e.experienceType === experientialTypeFilter
          ).map((e) => e.programmeId)
        )
      : null;

    const credentialMatchedProgrammes = credentialCategoryFilter
      ? new Set<string>([
          ...(credentialCategoryFilter === 'Educational Qualification'
            ? EDUCATIONAL_CREDENTIAL_ACHIEVEMENTS.map((x) => x.programmeId)
            : []),
          ...SKILLS_CREDENTIAL_ACHIEVEMENTS.filter(
            (x) => CREDENTIALS[x.credentialId]?.category === credentialCategoryFilter
          ).map((x) => x.programmeId),
          ...PROFESSIONAL_CREDENTIAL_ACHIEVEMENTS.filter(
            (x) => CREDENTIALS[x.credentialId]?.category === credentialCategoryFilter
          ).map((x) => x.programmeId),
        ])
      : null;

    return new Set(
      DEMO_PROGRAMMES.filter((p) => {
        if (programmeFilter && p.id !== programmeFilter) return false;
        if (providerFilter && p.providerId !== providerFilter) return false;
        if (categoryFilter && p.category !== categoryFilter) return false;
        if (experientialMatchedProgrammes && !experientialMatchedProgrammes.has(p.id)) {
          return false;
        }
        if (credentialMatchedProgrammes && !credentialMatchedProgrammes.has(p.id)) {
          return false;
        }
        return true;
      }).map((p) => p.id)
    );
  }, [
    programmeFilter,
    providerFilter,
    categoryFilter,
    credentialCategoryFilter,
    experientialTypeFilter,
  ]);

  const filterRecord = <T extends { programmeId: string; reportingPeriodId: string }>(
    rows: T[]
  ): T[] =>
    rows.filter(
      (r) =>
        matchingProgrammeIds.has(r.programmeId) &&
        (!periodFilter || r.reportingPeriodId === periodFilter)
    );

  const filteredProgression = useMemo(
    () => filterRecord(PROGRAMME_PROGRESSION_SUMMARIES),
    [matchingProgrammeIds, periodFilter]
  );

  const filteredEduCreds = useMemo(() => {
    const rows = filterRecord(EDUCATIONAL_CREDENTIAL_ACHIEVEMENTS);
    if (!credentialCategoryFilter) return rows;
    return credentialCategoryFilter === 'Educational Qualification' ? rows : [];
  }, [matchingProgrammeIds, periodFilter, credentialCategoryFilter]);

  const filteredSkillsCreds = useMemo(() => {
    const rows = filterRecord(SKILLS_CREDENTIAL_ACHIEVEMENTS);
    if (!credentialCategoryFilter) return rows;
    return rows.filter((r) => CREDENTIALS[r.credentialId]?.category === credentialCategoryFilter);
  }, [matchingProgrammeIds, periodFilter, credentialCategoryFilter]);

  const filteredProCreds = useMemo(() => {
    const rows = filterRecord(PROFESSIONAL_CREDENTIAL_ACHIEVEMENTS);
    if (!credentialCategoryFilter) return rows;
    return rows.filter((r) => CREDENTIALS[r.credentialId]?.category === credentialCategoryFilter);
  }, [matchingProgrammeIds, periodFilter, credentialCategoryFilter]);

  const filteredExperiential = useMemo(() => {
    const rows = filterRecord(EXPERIENTIAL_LEARNING_ACHIEVEMENTS);
    if (!experientialTypeFilter) return rows;
    return rows.filter((r) => r.experienceType === experientialTypeFilter);
  }, [matchingProgrammeIds, periodFilter, experientialTypeFilter]);

  const filteredSkills = useMemo(
    () => filterRecord(SKILL_ACHIEVEMENTS),
    [matchingProgrammeIds, periodFilter]
  );

  const filteredCompetencies = useMemo(
    () => filterRecord(COMPETENCY_ACHIEVEMENTS),
    [matchingProgrammeIds, periodFilter]
  );

  const filteredGradOutcomes = useMemo(
    () => filterRecord(GRADUATE_OUTCOMES),
    [matchingProgrammeIds, periodFilter]
  );

  const filteredEvidence = useMemo(() => {
    const ids = new Set<string>([
      ...filteredProgression.map((x) => x.evidenceId),
      ...filteredEduCreds.map((x) => x.evidenceId),
      ...filteredSkillsCreds.map((x) => x.evidenceId),
      ...filteredProCreds.map((x) => x.evidenceId),
      ...filteredExperiential.map((x) => x.evidenceId),
      ...filteredSkills.map((x) => x.evidenceId),
      ...filteredCompetencies.map((x) => x.evidenceId),
      ...filteredGradOutcomes.map((x) => x.evidenceId),
    ]);
    return OUTCOME_EVIDENCE_RECORDS.filter((ev) => ids.has(ev.id));
  }, [
    filteredProgression,
    filteredEduCreds,
    filteredSkillsCreds,
    filteredProCreds,
    filteredExperiential,
    filteredSkills,
    filteredCompetencies,
    filteredGradOutcomes,
  ]);

  /* --- Platform-Level Summary Indicators (Strictly Recomputed) --- */
  const summaryIndicators = useMemo(() => {
    const programmesReported = new Set([
      ...filteredProgression.map((x) => x.programmeId),
      ...filteredEduCreds.map((x) => x.programmeId),
      ...filteredSkillsCreds.map((x) => x.programmeId),
      ...filteredProCreds.map((x) => x.programmeId),
      ...filteredExperiential.map((x) => x.programmeId),
      ...filteredGradOutcomes.map((x) => x.programmeId),
    ]).size;

    const totalLearnersEnrolled = filteredProgression.reduce(
      (sum, r) => sum + r.admittedOrEnrolled,
      0
    );
    const totalCompleted = filteredProgression.reduce((sum, r) => sum + r.completed, 0);

    const eduAwarded = filteredEduCreds.reduce((s, r) => s + r.awardedCredential, 0);
    const eduEligible = filteredEduCreds.reduce((s, r) => s + r.eligiblePopulation, 0);

    const skcAwarded = filteredSkillsCreds.reduce((s, r) => s + r.awardedCount, 0);
    const skcEligible = filteredSkillsCreds.reduce((s, r) => s + r.eligibleLearners, 0);

    const proAwarded = filteredProCreds.reduce((s, r) => s + r.obtainedCredentialCount, 0);
    const proEligible = filteredProCreds.reduce((s, r) => s + r.eligibleLearners, 0);

    const expCommenced = filteredExperiential.reduce((s, r) => s + r.commencedCount, 0);
    const expEligible = filteredExperiential.reduce((s, r) => s + r.eligibleLearners, 0);
    const expCompleted = filteredExperiential.reduce((s, r) => s + r.completedCount, 0);

    const reportedGrads = filteredGradOutcomes.filter(
      (g) =>
        g.graduatesInCohort !== null &&
        g.employedCount !== null &&
        g.selfEmployedCount !== null &&
        g.unknownStatusCount !== null
    );
    const gradCohortSum = reportedGrads.reduce((s, g) => s + (g.graduatesInCohort ?? 0), 0);
    const gradEmployedSum = reportedGrads.reduce(
      (s, g) => s + (g.employedCount ?? 0) + (g.selfEmployedCount ?? 0),
      0
    );
    const gradKnownSum = reportedGrads.reduce(
      (s, g) => s + ((g.graduatesInCohort ?? 0) - (g.unknownStatusCount ?? 0)),
      0
    );

    return {
      programmesReported,
      totalLearnersEnrolled,
      completionRate: safeRatePct(totalCompleted, totalLearnersEnrolled),
      eduRate: safeRatePct(eduAwarded, eduEligible),
      skillsRate: safeRatePct(skcAwarded, skcEligible),
      proRate: safeRatePct(proAwarded, proEligible),
      expParticipationRate: safeRatePct(expCommenced, expEligible),
      expCompletionRate: safeRatePct(expCompleted, expCommenced),
      gradEmploymentAllRate: safeRatePct(gradEmployedSum, gradCohortSum),
      gradEmploymentKnownRate: safeRatePct(gradEmployedSum, gradKnownSum),
    };
  }, [
    filteredProgression,
    filteredEduCreds,
    filteredSkillsCreds,
    filteredProCreds,
    filteredExperiential,
    filteredGradOutcomes,
  ]);

  /* --- Multi-Period Cohort Comparison Series (Ignores periodFilter so periods can be compared side by side) --- */
  const periodComparisonRows = useMemo(() => {
    return OUTCOME_REPORTING_PERIODS.map((period) => {
      const progRows = PROGRAMME_PROGRESSION_SUMMARIES.filter(
        (r) => r.reportingPeriodId === period.id && matchingProgrammeIds.has(r.programmeId)
      );
      const expRows = EXPERIENTIAL_LEARNING_ACHIEVEMENTS.filter(
        (r) =>
          r.reportingPeriodId === period.id &&
          matchingProgrammeIds.has(r.programmeId) &&
          (!experientialTypeFilter || r.experienceType === experientialTypeFilter)
      );
      const gradRows = GRADUATE_OUTCOMES.filter(
        (r) =>
          r.reportingPeriodId === period.id &&
          matchingProgrammeIds.has(r.programmeId) &&
          r.graduatesInCohort !== null &&
          r.employedCount !== null &&
          r.selfEmployedCount !== null
      );

      const enrolled = progRows.reduce((s, r) => s + r.admittedOrEnrolled, 0);
      const completed = progRows.reduce((s, r) => s + r.completed, 0);
      const expComm = expRows.reduce((s, r) => s + r.commencedCount, 0);
      const expComp = expRows.reduce((s, r) => s + r.completedCount, 0);
      const gradTotal = gradRows.reduce((s, r) => s + (r.graduatesInCohort ?? 0), 0);
      const gradEmp = gradRows.reduce(
        (s, r) => s + (r.employedCount ?? 0) + (r.selfEmployedCount ?? 0),
        0
      );

      return {
        period,
        cohortCount: progRows.length,
        enrolled,
        completionRate: safeRatePct(completed, enrolled),
        experientialCompletionRate: safeRatePct(expComp, expComm),
        graduateEmploymentRate: safeRatePct(gradEmp, gradTotal),
      };
    });
  }, [matchingProgrammeIds, experientialTypeFilter]);

  const activePeriodsForComparison = periodComparisonRows
    .filter((r) => r.cohortCount > 0)
    .map((r) => r.period);
  const periodComparability = checkPeriodComparability(activePeriodsForComparison);

  const uniqueExperientialTypes = useMemo(
    () =>
      Array.from(new Set(EXPERIENTIAL_LEARNING_ACHIEVEMENTS.map((e) => e.experienceType))).sort(),
    []
  );

  return (
    <div className="bg-slate-50 pb-16">
      {/* Page Header */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-3xl">
              <p className="text-xs font-medium text-teal-700">
                Outcomes Transparency · Evidence &amp; Aggregate Achievement Reporting
              </p>
              <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0B1F3A] sm:text-4xl">
                Learner Achievements and Programme Outcomes
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Explore aggregate progression, credential attainment, experiential completion,
                assessed skills, and graduate destinations across Nigerian educational,
                occupational, professional, and certification programmes. Programme expectations are
                kept strictly separate from reported outcomes.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenExperientialHub}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#0B1F3A] hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              <span>Experiential Learning Hub</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
            </button>
          </div>

          <div
            role="note"
            className="mt-6 flex items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-700"
          >
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
            <div>
              <span className="font-semibold text-[#0B1F3A]">
                Methodology &amp; Demonstration Data Policy:{' '}
              </span>
              All figures on this page are aggregate illustrative demonstration records. Zero
              identifiable individual learner data is published. Percentages are always computed
              from explicit numerators and denominators; missing data is marked{' '}
              <span className="font-mono font-medium">Not reported</span> (never zero), and
              programme completion is never equated with external certification or professional
              licensure.
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-8 px-4 pt-8 sm:px-6 lg:px-8">
        {/* Interactive Filter Panel */}
        <section
          aria-label="Filter outcomes data"
          className="rounded-lg border border-slate-200 bg-white p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#0B1F3A]">
              <Filter className="h-4 w-4 text-teal-700" aria-hidden="true" />
              <span>Filter Outcomes by Programme, Provider, Credential &amp; Period</span>
            </div>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-700 hover:text-teal-800"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset Filters</span>
              </button>
            )}
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label
                htmlFor="filter-programme"
                className="block text-xs font-medium text-slate-600"
              >
                Programme
              </label>
              <select
                id="filter-programme"
                value={programmeFilter}
                onChange={(e) => setProgrammeFilter(e.target.value)}
                className="mt-1 h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-xs text-slate-900 focus:border-teal-600 focus:outline-none"
              >
                <option value="">All Programmes ({DEMO_PROGRAMMES.length})</option>
                {DEMO_PROGRAMMES.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="filter-provider" className="block text-xs font-medium text-slate-600">
                Provider / Institution
              </label>
              <select
                id="filter-provider"
                value={providerFilter}
                onChange={(e) => setProviderFilter(e.target.value)}
                className="mt-1 h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-xs text-slate-900 focus:border-teal-600 focus:outline-none"
              >
                <option value="">All Providers</option>
                {Object.values(PROVIDERS).map((prov) => (
                  <option key={prov.id} value={prov.id}>
                    {prov.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="filter-category" className="block text-xs font-medium text-slate-600">
                Programme Category
              </label>
              <select
                id="filter-category"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as '' | ProgrammeCategory)}
                className="mt-1 h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-xs text-slate-900 focus:border-teal-600 focus:outline-none"
              >
                <option value="">All Programme Categories</option>
                {PROGRAMME_CATEGORIES.map((cat) => (
                  <option key={cat.name} value={cat.name}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="filter-credential-category"
                className="block text-xs font-medium text-slate-600"
              >
                Credential Category
              </label>
              <select
                id="filter-credential-category"
                value={credentialCategoryFilter}
                onChange={(e) =>
                  setCredentialCategoryFilter(e.target.value as '' | CredentialCategory)
                }
                className="mt-1 h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-xs text-slate-900 focus:border-teal-600 focus:outline-none"
              >
                <option value="">All Credential Categories</option>
                {CREDENTIAL_FILTER_OPTIONS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="filter-period" className="block text-xs font-medium text-slate-600">
                Reporting Period
              </label>
              <select
                id="filter-period"
                value={periodFilter}
                onChange={(e) => setPeriodFilter(e.target.value)}
                className="mt-1 h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-xs text-slate-900 focus:border-teal-600 focus:outline-none"
              >
                <option value="">All Reporting Periods (2023–2026)</option>
                {OUTCOME_REPORTING_PERIODS.map((per) => (
                  <option key={per.id} value={per.id}>
                    {per.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="filter-experiential"
                className="block text-xs font-medium text-slate-600"
              >
                Experiential Learning Type
              </label>
              <select
                id="filter-experiential"
                value={experientialTypeFilter}
                onChange={(e) => setExperientialTypeFilter(e.target.value)}
                className="mt-1 h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-xs text-slate-900 focus:border-teal-600 focus:outline-none"
              >
                <option value="">All Experiential Types</option>
                {uniqueExperientialTypes.map((typeName) => {
                  const group = EXPERIENTIAL_TAXONOMY.find((t) => t.name === typeName)?.group;
                  return (
                    <option key={typeName} value={typeName}>
                      {typeName}
                      {group ? ` (${group})` : ''}
                    </option>
                  );
                })}
              </select>
            </div>
          </div>
        </section>

        {/* Platform-Level Summary Indicators */}
        <section aria-label="Platform-level summary indicators">
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-[#0B1F3A]">
              Platform-Level Summary Indicators (Filtered Cohort Aggregates)
            </h2>
            <span className="font-mono text-xs text-slate-500">
              {periodFilter ? `Period: ${getReportingPeriodLabel(periodFilter)}` : 'All Periods'}
            </span>
          </div>

          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <dt className="text-xs font-medium text-slate-500">
                Programmes &amp; Enrolled Learners
              </dt>
              <dd className="mt-1.5 font-mono text-2xl font-bold text-[#0B1F3A] tabular-nums">
                {summaryIndicators.totalLearnersEnrolled.toLocaleString()}
              </dd>
              <dd className="mt-1 text-xs text-slate-600">
                Across {summaryIndicators.programmesReported} programmes · Progression completion:{' '}
                <span className="font-mono font-semibold text-teal-800">
                  {summaryIndicators.completionRate.display}
                </span>
              </dd>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <dt className="text-xs font-medium text-slate-500">
                Educational Credential Attainment
                <MetricDefinitionNote
                  title="Educational Credential Attainment"
                  definition="Formally conferred degrees, HNDs, NDs, or NCEs divided by eligible cohort learners."
                  denominatorText={summaryIndicators.eduRate.fractionLabel}
                />
              </dt>
              <dd className="mt-1.5 font-mono text-2xl font-bold text-[#0B1F3A] tabular-nums">
                {summaryIndicators.eduRate.display}
              </dd>
              <dd className="mt-1 font-mono text-xs text-slate-600 tabular-nums">
                {summaryIndicators.eduRate.fractionLabel} eligible learners
              </dd>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <dt className="text-xs font-medium text-slate-500">
                Skills-Based &amp; Professional Credentials
              </dt>
              <dd className="mt-1.5 flex items-baseline gap-3 font-mono text-xl font-bold text-teal-800 tabular-nums">
                <span>{summaryIndicators.skillsRate.display}</span>
                <span className="text-xs font-normal text-slate-400">|</span>
                <span className="text-[#0B1F3A]">{summaryIndicators.proRate.display}</span>
              </dd>
              <dd className="mt-1 text-xs text-slate-600">
                Skills ({summaryIndicators.skillsRate.fractionLabel}) · Professional (
                {summaryIndicators.proRate.fractionLabel})
              </dd>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <dt className="text-xs font-medium text-slate-500">
                Experiential &amp; Graduate Outcomes
              </dt>
              <dd className="mt-1.5 flex items-baseline gap-3 font-mono text-xl font-bold text-[#0B1F3A] tabular-nums">
                <span>{summaryIndicators.expCompletionRate.display}</span>
                <span className="text-xs font-normal text-slate-400">|</span>
                <span className="text-teal-800">
                  {summaryIndicators.gradEmploymentKnownRate.display}
                </span>
              </dd>
              <dd className="mt-1 text-xs text-slate-600">
                Exp. completion ({summaryIndicators.expCompletionRate.fractionLabel}) · Grad
                employed (known: {summaryIndicators.gradEmploymentKnownRate.fractionLabel})
              </dd>
            </div>
          </dl>
        </section>

        {/* Cohort and Reporting-Period Comparison */}
        <section className="rounded-lg border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <p className="text-xs font-medium text-teal-700">
                Multi-Year Trend View · 2023/2024 to 2025/2026
              </p>
              <h2 className="mt-1 font-display text-xl font-semibold text-[#0B1F3A]">
                Cohort and Reporting-Period Comparison
              </h2>
            </div>
          </div>

          {!periodComparability.isComparable && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2.5 rounded-md border border-amber-700/30 bg-amber-50 p-3.5 text-xs text-amber-950"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
              <div>
                <span className="font-semibold">Methodology Consistency Warning: </span>
                {periodComparability.warningMessage}
              </div>
            </div>
          )}

          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {periodComparisonRows.map((row) => (
              <div
                key={row.period.id}
                className={`rounded-md border p-4 ${
                  periodFilter === row.period.id
                    ? 'border-teal-600 bg-teal-50/30'
                    : 'border-slate-200 bg-slate-50/40'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-sm font-bold text-[#0B1F3A]">
                    {row.period.label}
                  </span>
                  <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                    {row.cohortCount} cohorts · n={row.enrolled}
                  </span>
                </div>

                {row.cohortCount === 0 ? (
                  <p className="mt-3 text-xs text-slate-500">
                    No matching cohorts reported in this period for active filters.
                  </p>
                ) : (
                  <div className="mt-3 space-y-3 text-xs">
                    <div>
                      <div className="flex justify-between">
                        <span className="text-slate-600">Cohort Completion</span>
                        <span className="font-mono font-semibold text-[#0B1F3A] tabular-nums">
                          {row.completionRate.display} ({row.completionRate.fractionLabel})
                        </span>
                      </div>
                      <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                        <div
                          className="h-full bg-[#0B1F3A]"
                          style={{ width: `${row.completionRate.pct ?? 0}%` }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between">
                        <span className="text-slate-600">Experiential Completion</span>
                        <span className="font-mono font-semibold text-teal-800 tabular-nums">
                          {row.experientialCompletionRate.display} (
                          {row.experientialCompletionRate.fractionLabel})
                        </span>
                      </div>
                      <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                        <div
                          className="h-full bg-teal-600"
                          style={{ width: `${row.experientialCompletionRate.pct ?? 0}%` }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between">
                        <span className="text-slate-600">Grad Employed (All Grads)</span>
                        <span className="font-mono font-semibold text-slate-800 tabular-nums">
                          {row.graduateEmploymentRate.display} (
                          {row.graduateEmploymentRate.fractionLabel})
                        </span>
                      </div>
                      <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                        <div
                          className="h-full bg-slate-600"
                          style={{ width: `${row.graduateEmploymentRate.pct ?? 0}%` }}
                        />
                      </div>
                    </div>
                  </div>
                )}

                <p className="mt-3 border-t border-slate-200 pt-2 text-[11px] leading-relaxed text-slate-500">
                  {row.period.methodologyNote}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Expandable Outcome Categories A–H */}
        <div className="space-y-5">
          {/* SECTION A */}
          <section className="rounded-lg border border-slate-200 bg-white">
            <button
              type="button"
              onClick={() => toggleSection('A')}
              aria-expanded={expandedSections.A}
              className="flex w-full items-center justify-between gap-4 border-b border-slate-100 px-6 py-4 text-left"
            >
              <div>
                <h2 className="font-display text-lg font-semibold text-[#0B1F3A]">
                  A. Learner Population and Programme Progression ({filteredProgression.length})
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Admitted/enrolled baseline compared against completed, withdrew, and still in
                  progress counts.
                </p>
              </div>
              {expandedSections.A ? (
                <ChevronUp className="h-5 w-5 text-slate-500 shrink-0" />
              ) : (
                <ChevronDown className="h-5 w-5 text-slate-500 shrink-0" />
              )}
            </button>
            {expandedSections.A && (
              <div className="p-6">
                {filteredProgression.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    No progression cohort records match the current filters.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[780px] text-left text-xs">
                      <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                        <tr>
                          <th className="px-3 py-2.5 font-semibold">Programme &amp; Period</th>
                          <th className="px-3 py-2.5 font-semibold">Enrolled</th>
                          <th className="px-3 py-2.5 font-semibold">Completed</th>
                          <th className="px-3 py-2.5 font-semibold">Withdrew</th>
                          <th className="px-3 py-2.5 font-semibold">In Progress</th>
                          <th className="px-3 py-2.5 font-semibold">Completion Rate</th>
                          <th className="px-3 py-2.5 font-semibold">Withdrawal Rate</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredProgression.map((row) => {
                          const prog = programmeById[row.programmeId];
                          const rates = calculateProgressionRates(row);
                          return (
                            <tr key={row.id} className="align-top">
                              <td className="px-3 py-3">
                                <button
                                  type="button"
                                  onClick={() => onSelectProgramme(row.programmeId)}
                                  className="font-semibold text-[#0B1F3A] hover:text-teal-700 hover:underline text-left"
                                >
                                  {prog?.title ?? row.programmeId}
                                </button>
                                <div className="text-[11px] text-slate-500">
                                  {getReportingPeriodLabel(row.reportingPeriodId)} ·{' '}
                                  {prog?.providerName}
                                </div>
                              </td>
                              <td className="px-3 py-3 font-mono tabular-nums">
                                {row.admittedOrEnrolled}
                              </td>
                              <td className="px-3 py-3 font-mono font-semibold text-teal-800 tabular-nums">
                                {row.completed}
                              </td>
                              <td className="px-3 py-3 font-mono tabular-nums">{row.withdrew}</td>
                              <td className="px-3 py-3 font-mono tabular-nums">
                                {row.stillInProgress}
                              </td>
                              <td className="px-3 py-3 font-mono font-semibold text-[#0B1F3A] tabular-nums">
                                {rates.completionRate.display}
                                <div className="text-[10px] font-normal text-slate-500">
                                  {rates.completionRate.fractionLabel}
                                </div>
                              </td>
                              <td className="px-3 py-3 font-mono text-slate-700 tabular-nums">
                                {rates.withdrawalRate.display}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </section>

          {/* SECTION B */}
          <section className="rounded-lg border border-slate-200 bg-white">
            <button
              type="button"
              onClick={() => toggleSection('B')}
              aria-expanded={expandedSections.B}
              className="flex w-full items-center justify-between gap-4 border-b border-slate-100 px-6 py-4 text-left"
            >
              <div>
                <h2 className="font-display text-lg font-semibold text-[#0B1F3A]">
                  B. Educational Credential Achievement ({filteredEduCreds.length})
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Distinguishes learners completing academic requirements from those formally
                  conferred degrees, HNDs, NDs, or NCEs.
                </p>
              </div>
              {expandedSections.B ? (
                <ChevronUp className="h-5 w-5 text-slate-500 shrink-0" />
              ) : (
                <ChevronDown className="h-5 w-5 text-slate-500 shrink-0" />
              )}
            </button>
            {expandedSections.B && (
              <div className="p-6">
                {filteredEduCreds.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    No educational credential attainment records apply to the active filters (note:
                    occupational and standalone certification programmes do not award formal
                    educational degrees/diplomas).
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[780px] text-left text-xs">
                      <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                        <tr>
                          <th className="px-3 py-2.5 font-semibold">Programme &amp; Credential</th>
                          <th className="px-3 py-2.5 font-semibold">Eligible</th>
                          <th className="px-3 py-2.5 font-semibold">Completed Reqs</th>
                          <th className="px-3 py-2.5 font-semibold">Awarded</th>
                          <th className="px-3 py-2.5 font-semibold">Awaiting</th>
                          <th className="px-3 py-2.5 font-semibold">Attainment Rate</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredEduCreds.map((rec) => {
                          const prog = programmeById[rec.programmeId];
                          const rates = calculateEducationalCredentialRates(rec);
                          return (
                            <tr key={rec.id} className="align-top">
                              <td className="px-3 py-3">
                                <button
                                  type="button"
                                  onClick={() => onSelectProgramme(rec.programmeId)}
                                  className="font-semibold text-[#0B1F3A] hover:text-teal-700 hover:underline text-left"
                                >
                                  {CREDENTIALS[rec.credentialId]?.name ?? rec.credentialId}
                                </button>
                                <div className="text-[11px] text-slate-500">
                                  {prog?.title} · {getReportingPeriodLabel(rec.reportingPeriodId)}
                                </div>
                              </td>
                              <td className="px-3 py-3 font-mono tabular-nums">
                                {rec.eligiblePopulation}
                              </td>
                              <td className="px-3 py-3 font-mono tabular-nums">
                                {rec.completedRequirements}
                              </td>
                              <td className="px-3 py-3 font-mono font-semibold text-teal-800 tabular-nums">
                                {rec.awardedCredential}
                              </td>
                              <td className="px-3 py-3 font-mono tabular-nums">
                                {rec.awaitingAward}
                              </td>
                              <td className="px-3 py-3 font-mono font-semibold text-[#0B1F3A] tabular-nums">
                                {rates.attainmentRate.display}
                                <div className="text-[10px] font-normal text-slate-500">
                                  {rates.attainmentRate.fractionLabel}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </section>

          {/* SECTION C */}
          <section className="rounded-lg border border-slate-200 bg-white">
            <button
              type="button"
              onClick={() => toggleSection('C')}
              aria-expanded={expandedSections.C}
              className="flex w-full items-center justify-between gap-4 border-b border-slate-100 px-6 py-4 text-left"
            >
              <div>
                <h2 className="font-display text-lg font-semibold text-[#0B1F3A]">
                  C. Skills-Based Credential Achievement ({filteredSkillsCreds.length})
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  NSQ/NSQF awards, international cloud/security credentials, and industry
                  certifications tracked separately from academic conferrals.
                </p>
              </div>
              {expandedSections.C ? (
                <ChevronUp className="h-5 w-5 text-slate-500 shrink-0" />
              ) : (
                <ChevronDown className="h-5 w-5 text-slate-500 shrink-0" />
              )}
            </button>
            {expandedSections.C && (
              <div className="p-6">
                {filteredSkillsCreds.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    No skills-based credential records match the active filters.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[780px] text-left text-xs">
                      <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                        <tr>
                          <th className="px-3 py-2.5 font-semibold">Credential &amp; Programme</th>
                          <th className="px-3 py-2.5 font-semibold">Eligible</th>
                          <th className="px-3 py-2.5 font-semibold">Assessed</th>
                          <th className="px-3 py-2.5 font-semibold">Awarded</th>
                          <th className="px-3 py-2.5 font-semibold">Pass / Assessed</th>
                          <th className="px-3 py-2.5 font-semibold">Cohort Attainment</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredSkillsCreds.map((rec) => {
                          const prog = programmeById[rec.programmeId];
                          const rates = calculateSkillsCredentialRates(rec);
                          return (
                            <tr key={rec.id} className="align-top">
                              <td className="px-3 py-3">
                                <div className="font-semibold text-[#0B1F3A]">
                                  {CREDENTIALS[rec.credentialId]?.name ?? rec.credentialId}
                                </div>
                                <div className="text-[11px] text-slate-500">
                                  <button
                                    type="button"
                                    onClick={() => onSelectProgramme(rec.programmeId)}
                                    className="text-teal-700 hover:underline"
                                  >
                                    {prog?.title}
                                  </button>{' '}
                                  · {getReportingPeriodLabel(rec.reportingPeriodId)} ·{' '}
                                  {rec.frameworkOrScheme}
                                </div>
                              </td>
                              <td className="px-3 py-3 font-mono tabular-nums">
                                {rec.eligibleLearners}
                              </td>
                              <td className="px-3 py-3 font-mono tabular-nums">
                                {rec.assessedCount}
                              </td>
                              <td className="px-3 py-3 font-mono font-semibold text-teal-800 tabular-nums">
                                {rec.awardedCount}
                              </td>
                              <td className="px-3 py-3 font-mono text-slate-800 tabular-nums">
                                {rates.assessmentPassRate.display}
                                <div className="text-[10px] text-slate-500">
                                  {rates.assessmentPassRate.fractionLabel}
                                </div>
                              </td>
                              <td className="px-3 py-3 font-mono font-semibold text-[#0B1F3A] tabular-nums">
                                {rates.attainmentRate.display}
                                <div className="text-[10px] font-normal text-slate-500">
                                  {rates.attainmentRate.fractionLabel}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </section>

          {/* SECTION D */}
          <section className="rounded-lg border border-slate-200 bg-white">
            <button
              type="button"
              onClick={() => toggleSection('D')}
              aria-expanded={expandedSections.D}
              className="flex w-full items-center justify-between gap-4 border-b border-slate-100 px-6 py-4 text-left"
            >
              <div>
                <h2 className="font-display text-lg font-semibold text-[#0B1F3A]">
                  D. Professional Credential &amp; Membership Achievement ({filteredProCreds.length}
                  )
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Separates programme completion, external qualifying exams, and statutory body
                  membership or practice licensing.
                </p>
              </div>
              {expandedSections.D ? (
                <ChevronUp className="h-5 w-5 text-slate-500 shrink-0" />
              ) : (
                <ChevronDown className="h-5 w-5 text-slate-500 shrink-0" />
              )}
            </button>
            {expandedSections.D && (
              <div className="p-6">
                {filteredProCreds.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    No professional credential achievement records match the active filters.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[780px] text-left text-xs">
                      <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                        <tr>
                          <th className="px-3 py-2.5 font-semibold">Credential &amp; Programme</th>
                          <th className="px-3 py-2.5 font-semibold">Eligible</th>
                          <th className="px-3 py-2.5 font-semibold">Sat Exam</th>
                          <th className="px-3 py-2.5 font-semibold">Passed (Exam Rate)</th>
                          <th className="px-3 py-2.5 font-semibold">Obtained Credential</th>
                          <th className="px-3 py-2.5 font-semibold">Membership / Licence</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredProCreds.map((rec) => {
                          const prog = programmeById[rec.programmeId];
                          const rates = calculateProfessionalCredentialRates(rec);
                          return (
                            <tr key={rec.id} className="align-top">
                              <td className="px-3 py-3">
                                <div className="font-semibold text-[#0B1F3A]">
                                  {CREDENTIALS[rec.credentialId]?.name ?? rec.credentialId}
                                </div>
                                <div className="text-[11px] text-slate-500">
                                  <button
                                    type="button"
                                    onClick={() => onSelectProgramme(rec.programmeId)}
                                    className="text-teal-700 hover:underline"
                                  >
                                    {prog?.title}
                                  </button>{' '}
                                  · {getReportingPeriodLabel(rec.reportingPeriodId)}
                                </div>
                              </td>
                              <td className="px-3 py-3 font-mono tabular-nums">
                                {rec.eligibleLearners}
                              </td>
                              <td className="px-3 py-3 font-mono tabular-nums">
                                {rec.satAssessmentCount}
                              </td>
                              <td className="px-3 py-3 font-mono font-semibold text-teal-800 tabular-nums">
                                {rec.passedCount} ({rates.assessmentPassRate.display})
                              </td>
                              <td className="px-3 py-3 font-mono font-semibold text-[#0B1F3A] tabular-nums">
                                {rec.obtainedCredentialCount} ({rates.credentialAttainmentRate.display})
                              </td>
                              <td className="px-3 py-3 font-mono text-slate-800 tabular-nums">
                                {rec.obtainedMembershipOrRecognitionCount !== undefined &&
                                rates.membershipRate
                                  ? `${rec.obtainedMembershipOrRecognitionCount} (${rates.membershipRate.display})`
                                  : 'Not reported'}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </section>

          {/* SECTION E */}
          <section className="rounded-lg border border-slate-200 bg-white">
            <button
              type="button"
              onClick={() => toggleSection('E')}
              aria-expanded={expandedSections.E}
              className="flex w-full items-center justify-between gap-4 border-b border-slate-100 px-6 py-4 text-left"
            >
              <div>
                <h2 className="font-display text-lg font-semibold text-[#0B1F3A]">
                  E. Experiential Learning Achievement ({filteredExperiential.length})
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Tracks eligible learners, participation/commencement, completion among
                  participants, and learning outcomes achieved.
                </p>
              </div>
              {expandedSections.E ? (
                <ChevronUp className="h-5 w-5 text-slate-500 shrink-0" />
              ) : (
                <ChevronDown className="h-5 w-5 text-slate-500 shrink-0" />
              )}
            </button>
            {expandedSections.E && (
              <div className="p-6">
                {filteredExperiential.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    No experiential learning achievement records match the active filters.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[820px] text-left text-xs">
                      <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                        <tr>
                          <th className="px-3 py-2.5 font-semibold">Programme &amp; Type</th>
                          <th className="px-3 py-2.5 font-semibold">Eligible</th>
                          <th className="px-3 py-2.5 font-semibold">Commenced (Rate)</th>
                          <th className="px-3 py-2.5 font-semibold">Completed (Among Part.)</th>
                          <th className="px-3 py-2.5 font-semibold">Outcomes Met (Among Part.)</th>
                          <th className="px-3 py-2.5 font-semibold">Outcomes Met (Completers)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredExperiential.map((rec) => {
                          const prog = programmeById[rec.programmeId];
                          const rates = calculateExperientialRates(rec);
                          return (
                            <tr key={rec.id} className="align-top">
                              <td className="px-3 py-3">
                                <button
                                  type="button"
                                  onClick={() => onSelectProgramme(rec.programmeId)}
                                  className="font-semibold text-[#0B1F3A] hover:text-teal-700 hover:underline text-left"
                                >
                                  {prog?.title ?? rec.programmeId}
                                </button>
                                <div className="text-[11px] text-slate-500">
                                  {rec.experienceType} ·{' '}
                                  {getReportingPeriodLabel(rec.reportingPeriodId)}
                                </div>
                              </td>
                              <td className="px-3 py-3 font-mono tabular-nums">
                                {rec.eligibleLearners}
                              </td>
                              <td className="px-3 py-3 font-mono text-slate-900 tabular-nums">
                                {rec.commencedCount} ({rates.participationRate.display})
                              </td>
                              <td className="px-3 py-3 font-mono font-semibold text-teal-800 tabular-nums">
                                {rec.completedCount} ({rates.completionAmongParticipants.display})
                              </td>
                              <td className="px-3 py-3 font-mono text-slate-800 tabular-nums">
                                {rates.achievementAmongParticipants.display}
                                <div className="text-[10px] text-slate-500">
                                  {rates.achievementAmongParticipants.fractionLabel}
                                </div>
                              </td>
                              <td className="px-3 py-3 font-mono font-semibold text-[#0B1F3A] tabular-nums">
                                {rates.achievementAmongCompleters.display}
                                <div className="text-[10px] font-normal text-slate-500">
                                  {rates.achievementAmongCompleters.fractionLabel}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}

                <div className="mt-6 border-t border-slate-200 pt-2">
                  <ExperientialOutcomesDashboard onSelectProgramme={onSelectProgramme} />
                </div>
              </div>
            )}
          </section>

          {/* SECTION F */}
          <section className="rounded-lg border border-slate-200 bg-white">
            <button
              type="button"
              onClick={() => toggleSection('F')}
              aria-expanded={expandedSections.F}
              className="flex w-full items-center justify-between gap-4 border-b border-slate-100 px-6 py-4 text-left"
            >
              <div>
                <h2 className="font-display text-lg font-semibold text-[#0B1F3A]">
                  F. Skills and Competency Achievement (
                  {filteredSkills.length + filteredCompetencies.length})
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Assessed performance against explicit skill and competency standards (distinct
                  from curriculum-intended skills).
                </p>
              </div>
              {expandedSections.F ? (
                <ChevronUp className="h-5 w-5 text-slate-500 shrink-0" />
              ) : (
                <ChevronDown className="h-5 w-5 text-slate-500 shrink-0" />
              )}
            </button>
            {expandedSections.F && (
              <div className="p-6">
                {filteredSkills.length === 0 && filteredCompetencies.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    No skill or competency assessment records match the active filters.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[780px] text-left text-xs">
                      <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                        <tr>
                          <th className="px-3 py-2.5 font-semibold">Skill / Competency</th>
                          <th className="px-3 py-2.5 font-semibold">Programme</th>
                          <th className="px-3 py-2.5 font-semibold">Assessment Method</th>
                          <th className="px-3 py-2.5 font-semibold">Assessed</th>
                          <th className="px-3 py-2.5 font-semibold">Met Standard</th>
                          <th className="px-3 py-2.5 font-semibold">Achievement %</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredSkills.map((sk) => {
                          const rate = calculateSkillOrCompetencyRate(sk);
                          return (
                            <tr key={sk.id} className="align-top">
                              <td className="px-3 py-3">
                                <span className="text-[10px] font-semibold uppercase text-teal-700">
                                  Skill
                                </span>
                                <div className="font-semibold text-[#0B1F3A]">
                                  {SKILLS[sk.skillId]?.name ?? sk.skillId}
                                </div>
                              </td>
                              <td className="px-3 py-3">
                                <button
                                  type="button"
                                  onClick={() => onSelectProgramme(sk.programmeId)}
                                  className="text-teal-700 hover:underline text-left"
                                >
                                  {programmeById[sk.programmeId]?.title ?? sk.programmeId}
                                </button>
                              </td>
                              <td className="px-3 py-3 text-slate-600">{sk.assessmentMethod}</td>
                              <td className="px-3 py-3 font-mono tabular-nums">
                                {sk.assessedCount}
                              </td>
                              <td className="px-3 py-3 font-mono font-semibold text-teal-800 tabular-nums">
                                {sk.metStandardCount}
                              </td>
                              <td className="px-3 py-3 font-mono font-semibold text-[#0B1F3A] tabular-nums">
                                {rate.display}
                              </td>
                            </tr>
                          );
                        })}
                        {filteredCompetencies.map((cp) => {
                          const rate = calculateSkillOrCompetencyRate(cp);
                          return (
                            <tr key={cp.id} className="align-top">
                              <td className="px-3 py-3">
                                <span className="text-[10px] font-semibold uppercase text-[#0B1F3A]">
                                  Competency
                                </span>
                                <div className="font-semibold text-[#0B1F3A]">
                                  {COMPETENCIES[cp.competencyId]?.name ?? cp.competencyId}
                                </div>
                              </td>
                              <td className="px-3 py-3">
                                <button
                                  type="button"
                                  onClick={() => onSelectProgramme(cp.programmeId)}
                                  className="text-teal-700 hover:underline text-left"
                                >
                                  {programmeById[cp.programmeId]?.title ?? cp.programmeId}
                                </button>
                              </td>
                              <td className="px-3 py-3 text-slate-600">{cp.assessmentMethod}</td>
                              <td className="px-3 py-3 font-mono tabular-nums">
                                {cp.assessedCount}
                              </td>
                              <td className="px-3 py-3 font-mono font-semibold text-teal-800 tabular-nums">
                                {cp.metStandardCount}
                              </td>
                              <td className="px-3 py-3 font-mono font-semibold text-[#0B1F3A] tabular-nums">
                                {rate.display}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </section>

          {/* SECTION G */}
          <section className="rounded-lg border border-slate-200 bg-white">
            <button
              type="button"
              onClick={() => toggleSection('G')}
              aria-expanded={expandedSections.G}
              className="flex w-full items-center justify-between gap-4 border-b border-slate-100 px-6 py-4 text-left"
            >
              <div>
                <h2 className="font-display text-lg font-semibold text-[#0B1F3A]">
                  G. Graduate Progression and Employment Outcomes ({filteredGradOutcomes.length})
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Shows employment across all graduates, known-status graduates, and survey
                  respondents separately, plus further education and incomplete-reporting records.
                </p>
              </div>
              {expandedSections.G ? (
                <ChevronUp className="h-5 w-5 text-slate-500 shrink-0" />
              ) : (
                <ChevronDown className="h-5 w-5 text-slate-500 shrink-0" />
              )}
            </button>
            {expandedSections.G && (
              <div className="p-6">
                {filteredGradOutcomes.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    No graduate progression records match the active filters.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[860px] text-left text-xs">
                      <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                        <tr>
                          <th className="px-3 py-2.5 font-semibold">Programme &amp; Window</th>
                          <th className="px-3 py-2.5 font-semibold">Grads / Surveyed</th>
                          <th className="px-3 py-2.5 font-semibold">Employed (All Grads)</th>
                          <th className="px-3 py-2.5 font-semibold">Employed (Known Status)</th>
                          <th className="px-3 py-2.5 font-semibold">Employed (Respondents)</th>
                          <th className="px-3 py-2.5 font-semibold">Further Study</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredGradOutcomes.map((grad) => {
                          const prog = programmeById[grad.programmeId];
                          const rates = calculateGraduateOutcomeRates(grad);
                          const ver = getVerificationForEvidence(grad.evidenceId);
                          return (
                            <tr key={grad.id} className="align-top">
                              <td className="px-3 py-3">
                                <button
                                  type="button"
                                  onClick={() => onSelectProgramme(grad.programmeId)}
                                  className="font-semibold text-[#0B1F3A] hover:text-teal-700 hover:underline text-left"
                                >
                                  {prog?.title ?? grad.programmeId}
                                </button>
                                <div className="text-[11px] text-slate-500">
                                  {getReportingPeriodLabel(grad.reportingPeriodId)} ·{' '}
                                  {grad.monthsAfterGraduation} mo post-completion
                                </div>
                              </td>
                              {grad.graduatesInCohort === null ? (
                                <td colSpan={5} className="px-3 py-3 text-amber-900">
                                  <VerificationLabel status={ver.status} />{' '}
                                  <span className="ml-2">{grad.reportingCompletenessNote}</span>
                                </td>
                              ) : (
                                <>
                                  <td className="px-3 py-3 font-mono tabular-nums">
                                    {grad.graduatesInCohort} / {grad.contactedOrSurveyed}
                                    <div className="text-[10px] text-slate-500">
                                      Resp: {rates.surveyResponseRate.display}
                                    </div>
                                  </td>
                                  <td className="px-3 py-3 font-mono font-semibold text-[#0B1F3A] tabular-nums">
                                    {rates.employmentAllGraduates.display}
                                    <div className="text-[10px] font-normal text-slate-500">
                                      {rates.employmentAllGraduates.fractionLabel}
                                    </div>
                                  </td>
                                  <td className="px-3 py-3 font-mono font-semibold text-teal-800 tabular-nums">
                                    {rates.employmentKnownStatus.display}
                                    <div className="text-[10px] font-normal text-slate-500">
                                      {rates.employmentKnownStatus.fractionLabel}
                                    </div>
                                  </td>
                                  <td className="px-3 py-3 font-mono text-slate-800 tabular-nums">
                                    {rates.employmentSurveyRespondents.display}
                                    <div className="text-[10px] text-slate-500">
                                      {rates.employmentSurveyRespondents.fractionLabel}
                                    </div>
                                  </td>
                                  <td className="px-3 py-3 font-mono text-slate-800 tabular-nums">
                                    {rates.furtherStudyAllGraduates.display}
                                  </td>
                                </>
                              )}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </section>

          {/* SECTION H */}
          <section className="rounded-lg border border-slate-200 bg-white">
            <button
              type="button"
              onClick={() => toggleSection('H')}
              aria-expanded={expandedSections.H}
              className="flex w-full items-center justify-between gap-4 border-b border-slate-100 px-6 py-4 text-left"
            >
              <div>
                <h2 className="font-display text-lg font-semibold text-[#0B1F3A]">
                  H. Evidence, Reporting Definitions and Data Quality ({filteredEvidence.length})
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Complete audit trail: reporting organisation, numerator/denominator basis, source
                  document, dates, and verification status.
                </p>
              </div>
              {expandedSections.H ? (
                <ChevronUp className="h-5 w-5 text-slate-500 shrink-0" />
              ) : (
                <ChevronDown className="h-5 w-5 text-slate-500 shrink-0" />
              )}
            </button>
            {expandedSections.H && (
              <div className="p-6">
                {filteredEvidence.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    No evidence records correspond to the current filter selection.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[880px] text-left text-xs">
                      <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                        <tr>
                          <th className="px-3 py-2.5 font-semibold">Metric &amp; Definition</th>
                          <th className="px-3 py-2.5 font-semibold">Programme &amp; Period</th>
                          <th className="px-3 py-2.5 font-semibold">Numerator / Denominator</th>
                          <th className="px-3 py-2.5 font-semibold">Source &amp; Method</th>
                          <th className="px-3 py-2.5 font-semibold">Verification Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredEvidence.map((ev) => {
                          const ver = getVerificationForEvidence(ev.id);
                          const prog = programmeById[ev.programmeId];
                          return (
                            <tr key={ev.id} className="align-top">
                              <td className="px-3 py-3">
                                <div className="font-semibold text-[#0B1F3A]">{ev.metricName}</div>
                                <div className="mt-0.5 text-[11px] text-slate-600">
                                  {ev.metricDefinition}
                                </div>
                                <div className="mt-0.5 font-mono text-[10px] text-slate-400">
                                  {ev.id}
                                </div>
                              </td>
                              <td className="px-3 py-3">
                                <button
                                  type="button"
                                  onClick={() => onSelectProgramme(ev.programmeId)}
                                  className="font-medium text-teal-700 hover:underline text-left"
                                >
                                  {prog?.title ?? ev.programmeId}
                                </button>
                                <div className="text-[11px] text-slate-500">
                                  {getReportingPeriodLabel(ev.reportingPeriodId)}
                                </div>
                              </td>
                              <td className="px-3 py-3 font-mono tabular-nums">
                                <div className="font-semibold text-[#0B1F3A]">
                                  {ev.calculatedValueLabel}
                                </div>
                                <div className="text-[11px] text-slate-600">
                                  {ev.numerator !== null && ev.denominator !== null
                                    ? `${ev.numerator} / ${ev.denominator}`
                                    : 'Unreported'}
                                </div>
                                <div className="text-[10px] text-slate-500">
                                  {ev.denominatorLabel}
                                </div>
                              </td>
                              <td className="px-3 py-3 text-slate-600">
                                <div className="font-medium text-slate-800">{ev.sourceDocument}</div>
                                <div className="text-[11px]">
                                  {ev.reportingOrganisation} · {ev.measurementMethod}
                                </div>
                                <div className="font-mono text-[10px] text-slate-500">
                                  Pub: {ev.sourcePublicationDate} · Sub: {ev.dateSubmitted}
                                </div>
                              </td>
                              <td className="px-3 py-3">
                                <VerificationLabel status={ver.status} />
                                <div className="mt-1 text-[11px] text-slate-500">
                                  {ver.reviewerNote}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
