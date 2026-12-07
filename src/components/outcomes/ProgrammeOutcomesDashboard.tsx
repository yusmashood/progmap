import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Info,
} from 'lucide-react';
import { COMPETENCIES, CREDENTIALS, SKILLS } from '../../data/entities';
import {
  getOutcomesBundleForProgramme,
  getReportingPeriodLabel,
  getVerificationForEvidence,
} from '../../data/outcomesData';
import { LearnerAchievementSummary, Programme } from '../../types/programme';
import {
  calculateEducationalCredentialRates,
  calculateExperientialRates,
  calculateGraduateOutcomeRates,
  calculateProfessionalCredentialRates,
  calculateProgressionRates,
  calculateSkillOrCompetencyRate,
  calculateSkillsCredentialRates,
  checkPeriodComparability,
} from '../../utils/outcomesCalculations';
import { MetricDefinitionNote, VerificationLabel } from './MetricDefinitionTooltip';

interface ProgrammeOutcomesDashboardProps {
  programme: Programme;
  legacyAchievements: LearnerAchievementSummary[];
  onOpenOutcomesHub?: () => void;
}

export const ProgrammeOutcomesDashboard: React.FC<ProgrammeOutcomesDashboardProps> = ({
  programme,
  legacyAchievements,
  onOpenOutcomesHub,
}) => {
  const fullBundle = useMemo(
    () => getOutcomesBundleForProgramme(programme.id),
    [programme.id]
  );

  const latestPeriodId =
    fullBundle.periods.length > 0
      ? fullBundle.periods[fullBundle.periods.length - 1].id
      : '';

  const [selectedPeriodId, setSelectedPeriodId] = useState<string>(latestPeriodId);
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    A: true,
    B: true,
    C: true,
    D: true,
    E: true,
    F: true,
    G: true,
    H: false,
  });

  useEffect(() => {
    setSelectedPeriodId(latestPeriodId);
  }, [latestPeriodId, programme.id]);

  const activeBundle = useMemo(
    () =>
      selectedPeriodId
        ? getOutcomesBundleForProgramme(programme.id, selectedPeriodId)
        : fullBundle,
    [programme.id, selectedPeriodId, fullBundle]
  );

  const comparability = useMemo(
    () => checkPeriodComparability(fullBundle.periods),
    [fullBundle.periods]
  );

  const toggleSection = (key: string) => {
    setExpandedSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const hasAnyStructuredOutcomes =
    fullBundle.progression.length > 0 ||
    fullBundle.educationalCredentials.length > 0 ||
    fullBundle.skillsCredentials.length > 0 ||
    fullBundle.professionalCredentials.length > 0 ||
    fullBundle.experientialAchievements.length > 0 ||
    fullBundle.skillAchievements.length > 0 ||
    fullBundle.competencyAchievements.length > 0 ||
    fullBundle.graduateOutcomes.length > 0;

  const isEducationalAwardApplicable = programme.category === 'Educational Programmes';

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-6 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <p className="text-xs font-medium text-teal-700">
            Section I · Learner Achievements and Programme Outcomes (Sections A–H)
          </p>
          <h2 className="mt-1 font-display text-xl font-semibold text-[#0B1F3A]">
            Learner Achievements and Programme Outcomes
          </h2>
          <p className="mt-1 max-w-3xl text-xs leading-relaxed text-slate-600">
            Programme expectations are kept strictly separate from actual learner results. All
            metrics display explicit denominators, reporting periods, and verification statuses.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {fullBundle.periods.length > 1 && (
            <div className="flex items-center gap-2">
              <label
                htmlFor={`period-select-${programme.id}`}
                className="text-xs font-medium text-slate-600"
              >
                Reporting Period:
              </label>
              <select
                id={`period-select-${programme.id}`}
                value={selectedPeriodId}
                onChange={(e) => setSelectedPeriodId(e.target.value)}
                className="h-9 rounded-md border border-slate-300 bg-white px-2.5 text-xs font-medium text-[#0B1F3A] focus:border-teal-600 focus:outline-none"
              >
                {fullBundle.periods.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          {onOpenOutcomesHub && (
            <button
              type="button"
              onClick={onOpenOutcomesHub}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-[#0B1F3A] hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              <span>Platform Outcomes Explorer</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Transparency Notice */}
      <div className="mt-4 flex items-start gap-2.5 rounded-md border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-700">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
        <p>
          <strong>Illustrative Demonstration Data Notice:</strong> Cohort numbers below are
          aggregate demonstration records designed to model outcomes transparency. Zero individual
          learner records are stored or displayed, and unreported figures are never treated as zero.
        </p>
      </div>

      {/* Cohort Comparability Check */}
      {fullBundle.periods.length > 1 && !comparability.isComparable && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2.5 rounded-md border border-amber-700/30 bg-amber-50 p-3.5 text-xs text-amber-950"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
          <div>
            <span className="font-semibold">Cohort Comparability Notice: </span>
            {comparability.warningMessage}
          </div>
        </div>
      )}

      {/* Multi-period Cohort Quick Comparison Bar when > 1 period exists */}
      {fullBundle.progression.length > 1 && (
        <div className="mt-5 rounded-md border border-slate-200 bg-slate-50/70 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-[#0B1F3A]">
              Multi-Period Cohort Comparison ({fullBundle.periods.map((p) => p.label).join(' · ')})
            </h3>
            <span className="text-[11px] text-slate-500">
              Select a reporting period above to inspect detailed sub-metrics
            </span>
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            {fullBundle.progression.map((prog) => {
              const rates = calculateProgressionRates(prog);
              const grad = fullBundle.graduateOutcomes.find(
                (g) => g.reportingPeriodId === prog.reportingPeriodId
              );
              const gradRates = grad ? calculateGraduateOutcomeRates(grad) : null;
              const isSelected = prog.reportingPeriodId === selectedPeriodId;
              return (
                <button
                  key={prog.id}
                  type="button"
                  onClick={() => setSelectedPeriodId(prog.reportingPeriodId)}
                  className={`rounded-md border p-3 text-left transition-colors ${
                    isSelected
                      ? 'border-teal-600 bg-white ring-1 ring-teal-600/20'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-[#0B1F3A]">
                      {getReportingPeriodLabel(prog.reportingPeriodId)}
                    </span>
                    <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                      n={prog.admittedOrEnrolled}
                    </span>
                  </div>
                  <div className="mt-2 space-y-1 text-xs">
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-600">Completion:</span>
                      <span className="font-mono font-semibold text-teal-800 tabular-nums">
                        {rates.completionRate.display} ({rates.completionRate.fractionLabel})
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-600">Employed (all grads):</span>
                      <span className="font-mono font-semibold text-[#0B1F3A] tabular-nums">
                        {gradRates ? gradRates.employmentAllGraduates.display : 'Not reported'}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {!hasAnyStructuredOutcomes ? (
        <div className="mt-6 space-y-4">
          <div className="rounded-md border border-slate-200 bg-slate-50 p-5 text-xs text-slate-700">
            <p className="font-semibold text-[#0B1F3A]">
              Detailed Cohort Breakdown Not Yet Submitted for This Demo Programme
            </p>
            <p className="mt-1 leading-relaxed text-slate-600">
              ProgMap never fabricates zeroes for unreported cohorts. Where available, baseline
              expectation-versus-result summary lines from the programme overview are shown below.
            </p>
          </div>
          {legacyAchievements.length > 0 && (
            <div className="overflow-x-auto rounded-md border border-slate-200">
              <table className="w-full min-w-[600px] text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-600">
                  <tr>
                    <th className="px-4 py-3">Outcome Category</th>
                    <th className="px-4 py-3">Programme Expectation</th>
                    <th className="px-4 py-3">Illustrative Summary</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {legacyAchievements.map((item) => (
                    <tr key={item.id} className="align-top">
                      <td className="px-4 py-3 font-semibold text-[#0B1F3A]">{item.category}</td>
                      <td className="px-4 py-3 text-slate-600">{item.programmeExpectation}</td>
                      <td className="px-4 py-3 font-mono text-slate-800">
                        {item.reportedIllustrativeResult}
                      </td>
                      <td className="px-4 py-3 text-slate-500">{item.verificationStatus}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {/* A. Learner Population and Programme Progression */}
          <div className="rounded-md border border-slate-200">
            <button
              type="button"
              onClick={() => toggleSection('A')}
              aria-expanded={expandedSections.A}
              className="flex w-full items-center justify-between gap-4 bg-slate-50 px-4 py-3 text-left"
            >
              <div>
                <span className="text-xs font-semibold text-[#0B1F3A]">
                  A. Learner Population and Programme Progression
                </span>
                <span className="ml-2 text-[11px] text-slate-500">
                  Cohort intake, completion, withdrawal, and active participation
                </span>
              </div>
              {expandedSections.A ? (
                <ChevronUp className="h-4 w-4 text-slate-500 shrink-0" />
              ) : (
                <ChevronDown className="h-4 w-4 text-slate-500 shrink-0" />
              )}
            </button>
            {expandedSections.A && (
              <div className="p-4">
                {activeBundle.progression.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    Progression counts not reported for the selected period.
                  </p>
                ) : (
                  activeBundle.progression.map((prog) => {
                    const rates = calculateProgressionRates(prog);
                    const ver = getVerificationForEvidence(prog.evidenceId);
                    const cohort = activeBundle.cohorts.find((c) => c.id === prog.cohortId);
                    return (
                      <div key={prog.id} className="space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="font-medium text-slate-800">
                            {cohort?.cohortName ?? getReportingPeriodLabel(prog.reportingPeriodId)}
                          </span>
                          <VerificationLabel status={ver.status} />
                        </div>
                        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                          <div className="rounded border border-slate-200 p-2.5">
                            <dt className="text-[11px] text-slate-500">
                              Admitted / Enrolled
                              <MetricDefinitionNote
                                title="Admitted / Enrolled"
                                definition="Total learners entering the cohort denominator."
                                denominatorText="Cohort entry baseline"
                              />
                            </dt>
                            <dd className="mt-1 font-mono text-base font-semibold text-[#0B1F3A] tabular-nums">
                              {prog.admittedOrEnrolled}
                            </dd>
                          </div>
                          <div className="rounded border border-slate-200 p-2.5">
                            <dt className="text-[11px] text-slate-500">Completed</dt>
                            <dd className="mt-1 font-mono text-base font-semibold text-teal-800 tabular-nums">
                              {prog.completed}
                            </dd>
                          </div>
                          <div className="rounded border border-slate-200 p-2.5">
                            <dt className="text-[11px] text-slate-500">Withdrew</dt>
                            <dd className="mt-1 font-mono text-base font-semibold text-slate-800 tabular-nums">
                              {prog.withdrew}
                            </dd>
                          </div>
                          <div className="rounded border border-slate-200 p-2.5">
                            <dt className="text-[11px] text-slate-500">Still in Progress</dt>
                            <dd className="mt-1 font-mono text-base font-semibold text-slate-800 tabular-nums">
                              {prog.stillInProgress}
                            </dd>
                          </div>
                          <div className="rounded border border-slate-200 p-2.5">
                            <dt className="text-[11px] text-slate-500">
                              Completion Rate
                              <MetricDefinitionNote
                                title="Completion Rate"
                                definition="Learners completing all academic/training requirements divided by admitted/enrolled cohort."
                                denominatorText={`${prog.admittedOrEnrolled} admitted/enrolled`}
                              />
                            </dt>
                            <dd className="mt-1 font-mono text-base font-semibold text-teal-800 tabular-nums">
                              {rates.completionRate.display}
                            </dd>
                            <dd className="font-mono text-[10px] text-slate-500 tabular-nums">
                              {rates.completionRate.fractionLabel}
                            </dd>
                          </div>
                          <div className="rounded border border-slate-200 p-2.5">
                            <dt className="text-[11px] text-slate-500">Withdrawal Rate</dt>
                            <dd className="mt-1 font-mono text-base font-semibold text-slate-800 tabular-nums">
                              {rates.withdrawalRate.display}
                            </dd>
                            <dd className="font-mono text-[10px] text-slate-500 tabular-nums">
                              {rates.withdrawalRate.fractionLabel}
                            </dd>
                          </div>
                        </dl>
                        <p className="text-xs text-slate-600">{prog.reportingNote}</p>
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </div>

          {/* B. Educational Credential Achievement */}
          <div className="rounded-md border border-slate-200">
            <button
              type="button"
              onClick={() => toggleSection('B')}
              aria-expanded={expandedSections.B}
              className="flex w-full items-center justify-between gap-4 bg-slate-50 px-4 py-3 text-left"
            >
              <div>
                <span className="text-xs font-semibold text-[#0B1F3A]">
                  B. Educational Credential Achievement
                </span>
                <span className="ml-2 text-[11px] text-slate-500">
                  Formal degree/diploma conferral vs. requirement completion
                </span>
              </div>
              {expandedSections.B ? (
                <ChevronUp className="h-4 w-4 text-slate-500 shrink-0" />
              ) : (
                <ChevronDown className="h-4 w-4 text-slate-500 shrink-0" />
              )}
            </button>
            {expandedSections.B && (
              <div className="p-4">
                {!isEducationalAwardApplicable && activeBundle.educationalCredentials.length === 0 ? (
                  <p className="text-xs text-slate-600">
                    <strong>Not applicable:</strong> This {programme.category.toLowerCase()} track
                    does not confer an academic degree, ND, HND, or NCE educational qualification.
                    See Sections C and D for skills-based and professional credentials.
                  </p>
                ) : activeBundle.educationalCredentials.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    Educational credential award figures not reported for this period.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[680px] text-left text-xs">
                      <thead className="border-b border-slate-200 text-slate-600">
                        <tr>
                          <th className="py-2 pr-3 font-semibold">Credential &amp; Awarding Body</th>
                          <th className="px-3 py-2 font-semibold">Eligible</th>
                          <th className="px-3 py-2 font-semibold">Completed Reqs</th>
                          <th className="px-3 py-2 font-semibold">Awarded</th>
                          <th className="px-3 py-2 font-semibold">Awaiting Award</th>
                          <th className="px-3 py-2 font-semibold">Attainment Rate</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {activeBundle.educationalCredentials.map((rec) => {
                          const rates = calculateEducationalCredentialRates(rec);
                          const cred = CREDENTIALS[rec.credentialId];
                          return (
                            <tr key={rec.id} className="align-top">
                              <td className="py-2.5 pr-3">
                                <div className="font-semibold text-[#0B1F3A]">
                                  {cred?.name ?? rec.credentialId}
                                </div>
                                <div className="text-[11px] text-slate-500">
                                  {rec.awardingInstitution}
                                </div>
                                {rec.note && (
                                  <div className="mt-1 text-[11px] text-slate-600">{rec.note}</div>
                                )}
                              </td>
                              <td className="px-3 py-2.5 font-mono tabular-nums">
                                {rec.eligiblePopulation}
                              </td>
                              <td className="px-3 py-2.5 font-mono tabular-nums">
                                {rec.completedRequirements}
                              </td>
                              <td className="px-3 py-2.5 font-mono font-semibold text-teal-800 tabular-nums">
                                {rec.awardedCredential}
                              </td>
                              <td className="px-3 py-2.5 font-mono tabular-nums">
                                {rec.awaitingAward}
                              </td>
                              <td className="px-3 py-2.5 font-mono font-semibold text-[#0B1F3A] tabular-nums">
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
          </div>

          {/* C. Skills-Based Credential Achievement */}
          <div className="rounded-md border border-slate-200">
            <button
              type="button"
              onClick={() => toggleSection('C')}
              aria-expanded={expandedSections.C}
              className="flex w-full items-center justify-between gap-4 bg-slate-50 px-4 py-3 text-left"
            >
              <div>
                <span className="text-xs font-semibold text-[#0B1F3A]">
                  C. Skills-Based Credential Achievement
                </span>
                <span className="ml-2 text-[11px] text-slate-500">
                  NSQ/NSQF awards, industry certifications, and optional external credentials
                </span>
              </div>
              {expandedSections.C ? (
                <ChevronUp className="h-4 w-4 text-slate-500 shrink-0" />
              ) : (
                <ChevronDown className="h-4 w-4 text-slate-500 shrink-0" />
              )}
            </button>
            {expandedSections.C && (
              <div className="p-4">
                {activeBundle.skillsCredentials.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    No skills-based credential achievement records reported for this programme in the
                    selected period.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[740px] text-left text-xs">
                      <thead className="border-b border-slate-200 text-slate-600">
                        <tr>
                          <th className="py-2 pr-3 font-semibold">Credential &amp; Scheme</th>
                          <th className="px-3 py-2 font-semibold">Eligible</th>
                          <th className="px-3 py-2 font-semibold">Assessed</th>
                          <th className="px-3 py-2 font-semibold">Passed</th>
                          <th className="px-3 py-2 font-semibold">Awarded</th>
                          <th className="px-3 py-2 font-semibold">Pass / Assessed</th>
                          <th className="px-3 py-2 font-semibold">Cohort Attainment</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {activeBundle.skillsCredentials.map((rec) => {
                          const rates = calculateSkillsCredentialRates(rec);
                          const cred = CREDENTIALS[rec.credentialId];
                          return (
                            <tr key={rec.id} className="align-top">
                              <td className="py-2.5 pr-3">
                                <div className="font-semibold text-[#0B1F3A]">
                                  {cred?.name ?? rec.credentialId}
                                </div>
                                <div className="text-[11px] text-slate-500">
                                  {rec.issuer} · {rec.frameworkOrScheme}
                                  {rec.qualificationLevel ? ` · ${rec.qualificationLevel}` : ''}
                                </div>
                                <div className="mt-0.5 text-[11px] text-slate-600">
                                  Method: {rec.assessmentMethod}
                                </div>
                                {rec.isPolicyDesignNote && (
                                  <div className="mt-1 text-[11px] text-teal-800">
                                    {rec.isPolicyDesignNote}
                                  </div>
                                )}
                              </td>
                              <td className="px-3 py-2.5 font-mono tabular-nums">
                                {rec.eligibleLearners}
                              </td>
                              <td className="px-3 py-2.5 font-mono tabular-nums">
                                {rec.assessedCount}
                              </td>
                              <td className="px-3 py-2.5 font-mono tabular-nums">
                                {rec.passedCount}
                              </td>
                              <td className="px-3 py-2.5 font-mono font-semibold text-teal-800 tabular-nums">
                                {rec.awardedCount}
                              </td>
                              <td className="px-3 py-2.5 font-mono text-slate-800 tabular-nums">
                                {rates.assessmentPassRate.display}
                                <div className="text-[10px] text-slate-500">
                                  {rates.assessmentPassRate.fractionLabel}
                                </div>
                              </td>
                              <td className="px-3 py-2.5 font-mono font-semibold text-[#0B1F3A] tabular-nums">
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
          </div>

          {/* D. Professional Credential Achievement */}
          <div className="rounded-md border border-slate-200">
            <button
              type="button"
              onClick={() => toggleSection('D')}
              aria-expanded={expandedSections.D}
              className="flex w-full items-center justify-between gap-4 bg-slate-50 px-4 py-3 text-left"
            >
              <div>
                <span className="text-xs font-semibold text-[#0B1F3A]">
                  D. Professional Credential &amp; Membership Achievement
                </span>
                <span className="ml-2 text-[11px] text-slate-500">
                  Separates external exam pass from professional body membership/licence
                </span>
              </div>
              {expandedSections.D ? (
                <ChevronUp className="h-4 w-4 text-slate-500 shrink-0" />
              ) : (
                <ChevronDown className="h-4 w-4 text-slate-500 shrink-0" />
              )}
            </button>
            {expandedSections.D && (
              <div className="p-4">
                {activeBundle.professionalCredentials.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    No statutory/professional body credential achievement records reported for this
                    programme in the selected period.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {activeBundle.professionalCredentials.map((rec) => {
                      const rates = calculateProfessionalCredentialRates(rec);
                      const cred = CREDENTIALS[rec.credentialId];
                      return (
                        <div key={rec.id} className="rounded border border-slate-200 p-3.5 text-xs">
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                              <div className="font-semibold text-[#0B1F3A]">
                                {cred?.name ?? rec.credentialId}
                              </div>
                              <div className="text-[11px] text-slate-500">
                                {rec.professionalBody}
                              </div>
                            </div>
                            <span className="font-mono text-xs font-semibold text-teal-800 tabular-nums">
                              Exam Pass: {rates.assessmentPassRate.display} (
                              {rates.assessmentPassRate.fractionLabel})
                            </span>
                          </div>
                          <dl className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-6">
                            <div>
                              <dt className="text-[11px] text-slate-500">Eligible</dt>
                              <dd className="font-mono font-semibold text-slate-900 tabular-nums">
                                {rec.eligibleLearners}
                              </dd>
                            </div>
                            <div>
                              <dt className="text-[11px] text-slate-500">Registered</dt>
                              <dd className="font-mono font-semibold text-slate-900 tabular-nums">
                                {rec.registeredCount}
                              </dd>
                            </div>
                            <div>
                              <dt className="text-[11px] text-slate-500">Sat Exam</dt>
                              <dd className="font-mono font-semibold text-slate-900 tabular-nums">
                                {rec.satAssessmentCount}
                              </dd>
                            </div>
                            <div>
                              <dt className="text-[11px] text-slate-500">Passed Exam</dt>
                              <dd className="font-mono font-semibold text-teal-800 tabular-nums">
                                {rec.passedCount}
                              </dd>
                            </div>
                            <div>
                              <dt className="text-[11px] text-slate-500">Credential Stage</dt>
                              <dd className="font-mono font-semibold text-[#0B1F3A] tabular-nums">
                                {rec.obtainedCredentialCount} ({rates.credentialAttainmentRate.display})
                              </dd>
                            </div>
                            <div>
                              <dt className="text-[11px] text-slate-500">Membership / Licence</dt>
                              <dd className="font-mono font-semibold text-[#0B1F3A] tabular-nums">
                                {rec.obtainedMembershipOrRecognitionCount !== undefined &&
                                rates.membershipRate
                                  ? `${rec.obtainedMembershipOrRecognitionCount} (${rates.membershipRate.display})`
                                  : 'Not reported'}
                              </dd>
                            </div>
                          </dl>
                          <p className="mt-2.5 text-[11px] leading-relaxed text-slate-600">
                            {rec.distinctionNote}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* E. Experiential Learning Achievement */}
          <div className="rounded-md border border-slate-200">
            <button
              type="button"
              onClick={() => toggleSection('E')}
              aria-expanded={expandedSections.E}
              className="flex w-full items-center justify-between gap-4 bg-slate-50 px-4 py-3 text-left"
            >
              <div>
                <span className="text-xs font-semibold text-[#0B1F3A]">
                  E. Experiential Learning Achievement
                </span>
                <span className="ml-2 text-[11px] text-slate-500">
                  Distinguishes eligible, commenced, completed, and outcomes achieved
                </span>
              </div>
              {expandedSections.E ? (
                <ChevronUp className="h-4 w-4 text-slate-500 shrink-0" />
              ) : (
                <ChevronDown className="h-4 w-4 text-slate-500 shrink-0" />
              )}
            </button>
            {expandedSections.E && (
              <div className="p-4">
                {activeBundle.experientialAchievements.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    No experiential learning achievement counts reported for the selected period.
                  </p>
                ) : (
                  activeBundle.experientialAchievements.map((rec) => {
                    const rates = calculateExperientialRates(rec);
                    return (
                      <div key={rec.id} className="space-y-3 text-xs">
                        <div className="font-semibold text-[#0B1F3A]">{rec.experienceType}</div>
                        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                          <div className="rounded border border-slate-200 p-2.5">
                            <dt className="text-[11px] text-slate-500">Eligible</dt>
                            <dd className="mt-1 font-mono text-sm font-semibold text-[#0B1F3A] tabular-nums">
                              {rec.eligibleLearners}
                            </dd>
                          </div>
                          <div className="rounded border border-slate-200 p-2.5">
                            <dt className="text-[11px] text-slate-500">Commenced</dt>
                            <dd className="mt-1 font-mono text-sm font-semibold text-slate-900 tabular-nums">
                              {rec.commencedCount} ({rates.participationRate.display})
                            </dd>
                          </div>
                          <div className="rounded border border-slate-200 p-2.5">
                            <dt className="text-[11px] text-slate-500">Completed</dt>
                            <dd className="mt-1 font-mono text-sm font-semibold text-teal-800 tabular-nums">
                              {rec.completedCount} ({rates.completionAmongParticipants.display})
                            </dd>
                          </div>
                          <div className="rounded border border-slate-200 p-2.5">
                            <dt className="text-[11px] text-slate-500">Did Not Complete</dt>
                            <dd className="mt-1 font-mono text-sm font-semibold text-slate-700 tabular-nums">
                              {rec.didNotCompleteCount}
                            </dd>
                          </div>
                          <div className="rounded border border-slate-200 p-2.5">
                            <dt className="text-[11px] text-slate-500">Outcomes Met (Participants)</dt>
                            <dd className="mt-1 font-mono text-sm font-semibold text-[#0B1F3A] tabular-nums">
                              {rates.achievementAmongParticipants.display}
                            </dd>
                            <dd className="font-mono text-[10px] text-slate-500 tabular-nums">
                              {rates.achievementAmongParticipants.fractionLabel}
                            </dd>
                          </div>
                          <div className="rounded border border-slate-200 p-2.5">
                            <dt className="text-[11px] text-slate-500">Outcomes Met (Completers)</dt>
                            <dd className="mt-1 font-mono text-sm font-semibold text-teal-800 tabular-nums">
                              {rates.achievementAmongCompleters.display}
                            </dd>
                            <dd className="font-mono text-[10px] text-slate-500 tabular-nums">
                              {rates.achievementAmongCompleters.fractionLabel}
                            </dd>
                          </div>
                        </dl>
                        <p className="text-slate-600">{rec.assessmentSummary}</p>
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </div>

          {/* F. Skills and Competency Achievement */}
          <div className="rounded-md border border-slate-200">
            <button
              type="button"
              onClick={() => toggleSection('F')}
              aria-expanded={expandedSections.F}
              className="flex w-full items-center justify-between gap-4 bg-slate-50 px-4 py-3 text-left"
            >
              <div>
                <span className="text-xs font-semibold text-[#0B1F3A]">
                  F. Skills and Competency Achievement
                </span>
                <span className="ml-2 text-[11px] text-slate-500">
                  Assessed performance vs. curriculum intent
                </span>
              </div>
              {expandedSections.F ? (
                <ChevronUp className="h-4 w-4 text-slate-500 shrink-0" />
              ) : (
                <ChevronDown className="h-4 w-4 text-slate-500 shrink-0" />
              )}
            </button>
            {expandedSections.F && (
              <div className="p-4">
                {activeBundle.skillAchievements.length === 0 &&
                activeBundle.competencyAchievements.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    Skill and competency assessment breakdowns are not reported for the selected
                    period. Curriculum-intended skills are listed in Section B without assuming
                    attainment.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[700px] text-left text-xs">
                      <thead className="border-b border-slate-200 text-slate-600">
                        <tr>
                          <th className="py-2 pr-3 font-semibold">Kind &amp; Name</th>
                          <th className="px-3 py-2 font-semibold">Assessment Method &amp; Standard</th>
                          <th className="px-3 py-2 font-semibold">Assessed</th>
                          <th className="px-3 py-2 font-semibold">Met Standard</th>
                          <th className="px-3 py-2 font-semibold">Attainment %</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {activeBundle.skillAchievements.map((sk) => {
                          const rate = calculateSkillOrCompetencyRate(sk);
                          return (
                            <tr key={sk.id} className="align-top">
                              <td className="py-2.5 pr-3">
                                <span className="text-[10px] font-semibold uppercase tracking-wide text-teal-700">
                                  Skill
                                </span>
                                <div className="font-semibold text-[#0B1F3A]">
                                  {SKILLS[sk.skillId]?.name ?? sk.skillId}
                                </div>
                              </td>
                              <td className="px-3 py-2.5 text-slate-600">
                                <div>{sk.assessmentMethod}</div>
                                <div className="mt-0.5 text-[11px] text-slate-500">
                                  Standard: {sk.assessmentStandard}
                                </div>
                              </td>
                              <td className="px-3 py-2.5 font-mono tabular-nums">
                                {sk.assessedCount}
                              </td>
                              <td className="px-3 py-2.5 font-mono font-semibold text-teal-800 tabular-nums">
                                {sk.metStandardCount}
                              </td>
                              <td className="px-3 py-2.5 font-mono font-semibold text-[#0B1F3A] tabular-nums">
                                {rate.display}
                              </td>
                            </tr>
                          );
                        })}
                        {activeBundle.competencyAchievements.map((cp) => {
                          const rate = calculateSkillOrCompetencyRate(cp);
                          return (
                            <tr key={cp.id} className="align-top">
                              <td className="py-2.5 pr-3">
                                <span className="text-[10px] font-semibold uppercase tracking-wide text-[#0B1F3A]">
                                  Competency
                                </span>
                                <div className="font-semibold text-[#0B1F3A]">
                                  {COMPETENCIES[cp.competencyId]?.name ?? cp.competencyId}
                                </div>
                              </td>
                              <td className="px-3 py-2.5 text-slate-600">
                                <div>{cp.assessmentMethod}</div>
                                <div className="mt-0.5 text-[11px] text-slate-500">
                                  Standard: {cp.assessmentStandard}
                                </div>
                              </td>
                              <td className="px-3 py-2.5 font-mono tabular-nums">
                                {cp.assessedCount}
                              </td>
                              <td className="px-3 py-2.5 font-mono font-semibold text-teal-800 tabular-nums">
                                {cp.metStandardCount}
                              </td>
                              <td className="px-3 py-2.5 font-mono font-semibold text-[#0B1F3A] tabular-nums">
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
          </div>

          {/* G. Graduate Progression and Employment Outcomes */}
          <div className="rounded-md border border-slate-200">
            <button
              type="button"
              onClick={() => toggleSection('G')}
              aria-expanded={expandedSections.G}
              className="flex w-full items-center justify-between gap-4 bg-slate-50 px-4 py-3 text-left"
            >
              <div>
                <span className="text-xs font-semibold text-[#0B1F3A]">
                  G. Graduate Progression and Employment Outcomes
                </span>
                <span className="ml-2 text-[11px] text-slate-500">
                  Explicitly separates all graduates vs. known status vs. survey respondents
                </span>
              </div>
              {expandedSections.G ? (
                <ChevronUp className="h-4 w-4 text-slate-500 shrink-0" />
              ) : (
                <ChevronDown className="h-4 w-4 text-slate-500 shrink-0" />
              )}
            </button>
            {expandedSections.G && (
              <div className="p-4">
                {activeBundle.graduateOutcomes.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    Graduate destination survey data has not been reported for this cohort. Unreported
                    outcomes are not assumed to be zero.
                  </p>
                ) : (
                  activeBundle.graduateOutcomes.map((grad) => {
                    const rates = calculateGraduateOutcomeRates(grad);
                    const ver = getVerificationForEvidence(grad.evidenceId);
                    return (
                      <div key={grad.id} className="space-y-3 text-xs">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-medium text-slate-800">
                            Follow-up window: {grad.monthsAfterGraduation} months post-completion ·{' '}
                            {getReportingPeriodLabel(grad.reportingPeriodId)}
                          </span>
                          <VerificationLabel status={ver.status} />
                        </div>

                        {grad.graduatesInCohort === null ? (
                          <div className="rounded border border-amber-700/30 bg-amber-50 p-3 text-amber-950">
                            <strong>{ver.status}:</strong> {grad.reportingCompletenessNote}
                          </div>
                        ) : (
                          <>
                            <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                              <div className="rounded border border-slate-200 p-2.5">
                                <dt className="text-[11px] text-slate-500">
                                  Employed + Self-Employed (All Graduates)
                                </dt>
                                <dd className="mt-1 font-mono text-base font-semibold text-[#0B1F3A] tabular-nums">
                                  {rates.employmentAllGraduates.display}
                                </dd>
                                <dd className="font-mono text-[10px] text-slate-500">
                                  {rates.employmentAllGraduates.fractionLabel} cohort grads
                                </dd>
                              </div>
                              <div className="rounded border border-slate-200 p-2.5">
                                <dt className="text-[11px] text-slate-500">
                                  Employed (Known Status Only)
                                </dt>
                                <dd className="mt-1 font-mono text-base font-semibold text-teal-800 tabular-nums">
                                  {rates.employmentKnownStatus.display}
                                </dd>
                                <dd className="font-mono text-[10px] text-slate-500">
                                  {rates.employmentKnownStatus.fractionLabel} known
                                </dd>
                              </div>
                              <div className="rounded border border-slate-200 p-2.5">
                                <dt className="text-[11px] text-slate-500">
                                  Employed (Survey Respondents)
                                </dt>
                                <dd className="mt-1 font-mono text-base font-semibold text-slate-900 tabular-nums">
                                  {rates.employmentSurveyRespondents.display}
                                </dd>
                                <dd className="font-mono text-[10px] text-slate-500">
                                  {rates.employmentSurveyRespondents.fractionLabel} surveyed
                                </dd>
                              </div>
                              <div className="rounded border border-slate-200 p-2.5">
                                <dt className="text-[11px] text-slate-500">
                                  Further Education / Response Rate
                                </dt>
                                <dd className="mt-1 font-mono text-base font-semibold text-slate-900 tabular-nums">
                                  {rates.furtherStudyAllGraduates.display}
                                </dd>
                                <dd className="font-mono text-[10px] text-slate-500">
                                  Response: {rates.surveyResponseRate.display} (
                                  {rates.surveyResponseRate.fractionLabel})
                                </dd>
                              </div>
                            </dl>
                            <div className="flex flex-wrap gap-x-5 gap-y-1 text-[11px] text-slate-600">
                              <span>Salaried employed: {grad.employedCount}</span>
                              <span>Self-employed / enterprise: {grad.selfEmployedCount}</span>
                              <span>Further study: {grad.furtherEducationCount}</span>
                              <span>Seeking work: {grad.seekingEmploymentCount}</span>
                              <span>Unknown status: {grad.unknownStatusCount}</span>
                            </div>
                            <p className="text-slate-600">{grad.reportingCompletenessNote}</p>
                          </>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </div>

          {/* H. Evidence, Reporting and Data Quality */}
          <div className="rounded-md border border-slate-200">
            <button
              type="button"
              onClick={() => toggleSection('H')}
              aria-expanded={expandedSections.H}
              className="flex w-full items-center justify-between gap-4 bg-slate-50 px-4 py-3 text-left"
            >
              <div>
                <span className="text-xs font-semibold text-[#0B1F3A]">
                  H. Outcome Evidence, Reporting Definitions &amp; Data Quality (
                  {activeBundle.evidenceList.length} records)
                </span>
                <span className="ml-2 text-[11px] text-slate-500">
                  Numerators, denominators, source documents, and verification status
                </span>
              </div>
              {expandedSections.H ? (
                <ChevronUp className="h-4 w-4 text-slate-500 shrink-0" />
              ) : (
                <ChevronDown className="h-4 w-4 text-slate-500 shrink-0" />
              )}
            </button>
            {expandedSections.H && (
              <div className="overflow-x-auto p-4">
                <table className="w-full min-w-[760px] text-left text-xs">
                  <thead className="border-b border-slate-200 text-slate-600">
                    <tr>
                      <th className="py-2 pr-3 font-semibold">Metric &amp; Definition</th>
                      <th className="px-3 py-2 font-semibold">Fraction &amp; Value</th>
                      <th className="px-3 py-2 font-semibold">Method &amp; Source</th>
                      <th className="px-3 py-2 font-semibold">Verification Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {activeBundle.evidenceList.map((ev) => {
                      const ver = getVerificationForEvidence(ev.id);
                      return (
                        <tr key={ev.id} className="align-top">
                          <td className="py-2.5 pr-3">
                            <div className="font-semibold text-[#0B1F3A]">{ev.metricName}</div>
                            <div className="mt-0.5 text-[11px] text-slate-600">
                              {ev.metricDefinition}
                            </div>
                            <div className="mt-0.5 font-mono text-[10px] text-slate-400">
                              ID: {ev.id}
                            </div>
                          </td>
                          <td className="px-3 py-2.5 font-mono text-slate-800 tabular-nums">
                            <div className="font-semibold text-[#0B1F3A]">
                              {ev.calculatedValueLabel}
                            </div>
                            <div className="text-[11px] text-slate-500">
                              {ev.numerator !== null && ev.denominator !== null
                                ? `${ev.numerator} / ${ev.denominator}`
                                : 'Unreported'}
                            </div>
                            <div className="text-[10px] text-slate-500">{ev.denominatorLabel}</div>
                          </td>
                          <td className="px-3 py-2.5 text-slate-600">
                            <div className="font-medium text-slate-800">{ev.sourceDocument}</div>
                            <div className="text-[11px]">
                              {ev.reportingOrganisation} · {ev.measurementMethod}
                            </div>
                            <div className="font-mono text-[10px] text-slate-500">
                              Published: {ev.sourcePublicationDate} · Submitted: {ev.dateSubmitted}
                            </div>
                          </td>
                          <td className="px-3 py-2.5">
                            <VerificationLabel status={ver.status} />
                            <div className="mt-1 text-[11px] text-slate-500">{ver.reviewerNote}</div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
