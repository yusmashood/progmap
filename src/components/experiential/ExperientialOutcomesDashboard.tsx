import React, { useMemo } from 'react';
import { Info } from 'lucide-react';
import { EXPERIENTIAL_OPPORTUNITIES_EXTENDED } from '../../data/experientialData';
import {
  EXPERIENTIAL_TREND_OUTCOMES,
  LEARNER_EXPERIENTIAL_SUMMARIES,
} from '../../data/outcomesData';
import { EXPERIENTIAL_PROVISIONS, EXPERIENTIAL_REQUIREMENTS } from '../../data/programmeDetails';
import { DEMO_PROGRAMMES } from '../../data/programmes';

interface ExperientialOutcomesDashboardProps {
  onSelectProgramme: (programmeId: string) => void;
}

export const ExperientialOutcomesDashboard: React.FC<ExperientialOutcomesDashboardProps> = ({
  onSelectProgramme,
}) => {
  const stats = useMemo(() => {
    const programmesWithReq = new Set(EXPERIENTIAL_REQUIREMENTS.map((r) => r.programmeId)).size;
    const programmesWithProv = new Set(EXPERIENTIAL_PROVISIONS.map((p) => p.programmeId)).size;
    const totalOpportunities = EXPERIENTIAL_OPPORTUNITIES_EXTENDED.length;

    const totalEligible = LEARNER_EXPERIENTIAL_SUMMARIES.reduce(
      (sum, s) => sum + s.eligibleLearners,
      0
    );
    const totalCommenced = LEARNER_EXPERIENTIAL_SUMMARIES.reduce(
      (sum, s) => sum + s.commencedCount,
      0
    );
    const totalCompleted = LEARNER_EXPERIENTIAL_SUMMARIES.reduce(
      (sum, s) => sum + s.completedCount,
      0
    );

    const byTypeMap = new Map<
      string,
      { type: string; eligible: number; commenced: number; completed: number }
    >();
    LEARNER_EXPERIENTIAL_SUMMARIES.forEach((s) => {
      const existing = byTypeMap.get(s.experienceType) ?? {
        type: s.experienceType,
        eligible: 0,
        commenced: 0,
        completed: 0,
      };
      existing.eligible += s.eligibleLearners;
      existing.commenced += s.commencedCount;
      existing.completed += s.completedCount;
      byTypeMap.set(s.experienceType, existing);
    });

    const byType = Array.from(byTypeMap.values()).map((row) => ({
      ...row,
      participationPct: Math.round((row.commenced / row.eligible) * 100),
      completionAmongCommencedPct: Math.round((row.completed / row.commenced) * 100),
    }));

    const byProgramme = LEARNER_EXPERIENTIAL_SUMMARIES.map((s) => {
      const prog = DEMO_PROGRAMMES.find((p) => p.id === s.programmeId);
      return {
        ...s,
        programmeTitle: prog?.title ?? s.programmeId,
        programmeCode: prog?.code ?? s.programmeId,
      };
    });

    return {
      programmesWithReq,
      programmesWithProv,
      totalOpportunities,
      totalEligible,
      totalCommenced,
      totalCompleted,
      byType,
      byProgramme,
    };
  }, []);

  return (
    <section
      id="experiential-outcomes-dashboard"
      aria-labelledby="experiential-outcomes-heading"
      className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8"
    >
      <div className="rounded-lg border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs font-medium text-teal-700">
              Layer 4 · Aggregate Participation &amp; Completion (Illustrative Demo Data)
            </p>
            <h2
              id="experiential-outcomes-heading"
              className="mt-1 font-display text-2xl font-bold tracking-tight text-[#0B1F3A]"
            >
              Experiential Learning Outcomes
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-600">
              Aggregate demonstration metrics computed directly from the ProgMap registry. Every
              figure identifies its reporting period and denominator, and represents illustrative
              sample cohorts rather than verified Nigerian national statistics.
            </p>
          </div>
          <span className="inline-block rounded border border-amber-200 bg-amber-50 px-2.5 py-1 font-mono text-xs font-medium text-amber-900 whitespace-nowrap shrink-0">
            Illustrative Sample Figures Only
          </span>
        </div>

        {/* 5 Mandatory Summary Metric Cards */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div className="rounded-md border border-slate-200 bg-slate-50/70 p-4">
            <div className="text-xs font-medium text-slate-600">
              Programmes with Requirements
            </div>
            <div className="mt-2 font-mono text-2xl font-bold text-[#0B1F3A] tabular-nums">
              {stats.programmesWithReq}
            </div>
            <div className="mt-1 text-[11px] text-slate-500 tabular-nums">
              of {DEMO_PROGRAMMES.length} registry programmes
            </div>
          </div>

          <div className="rounded-md border border-slate-200 bg-slate-50/70 p-4">
            <div className="text-xs font-medium text-slate-600">
              Programmes with Recorded Provisions
            </div>
            <div className="mt-2 font-mono text-2xl font-bold text-[#0B1F3A] tabular-nums">
              {stats.programmesWithProv}
            </div>
            <div className="mt-1 text-[11px] text-slate-500 tabular-nums">
              of {stats.programmesWithReq} with requirements
            </div>
          </div>

          <div className="rounded-md border border-slate-200 bg-slate-50/70 p-4">
            <div className="text-xs font-medium text-slate-600">
              Listed Demo Opportunities
            </div>
            <div className="mt-2 font-mono text-2xl font-bold text-teal-700 tabular-nums">
              {stats.totalOpportunities}
            </div>
            <div className="mt-1 text-[11px] text-slate-500">
              Illustrative placement records
            </div>
          </div>

          <div className="rounded-md border border-slate-200 bg-slate-50/70 p-4">
            <div className="text-xs font-medium text-slate-600">
              Learners Who Commenced (Demo)
            </div>
            <div className="mt-2 font-mono text-2xl font-bold text-[#0B1F3A] tabular-nums">
              {stats.totalCommenced}
            </div>
            <div className="mt-1 text-[11px] text-slate-500 tabular-nums">
              of {stats.totalEligible} eligible (2025/2026)
            </div>
          </div>

          <div className="rounded-md border border-slate-200 bg-slate-50/70 p-4">
            <div className="text-xs font-medium text-slate-600">
              Learners Who Completed (Demo)
            </div>
            <div className="mt-2 font-mono text-2xl font-bold text-teal-700 tabular-nums">
              {stats.totalCompleted}
            </div>
            <div className="mt-1 text-[11px] text-slate-500 tabular-nums">
              of {stats.totalCommenced} commenced (2025/2026)
            </div>
          </div>
        </div>

        {/* 4 Illustrative Charts Grid */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Chart 1: Participation by Experience Type */}
          <div className="rounded-md border border-slate-200 bg-slate-50/40 p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="font-display text-sm font-semibold text-[#0B1F3A]">
                  1. Participation Rate by Experience Type
                </h3>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  Denominator: Eligible learners per experience type · 2025/2026 (Illustrative)
                </p>
              </div>
              <span className="font-mono text-[10px] font-medium text-amber-900 bg-amber-50 border border-amber-200 rounded px-1.5 py-0.5">
                Illustrative
              </span>
            </div>

            <div className="mt-4 space-y-3">
              {stats.byType.map((row) => (
                <div key={`part-${row.type}`} className="text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-slate-800">{row.type}</span>
                    <span className="font-mono text-slate-700 tabular-nums">
                      {row.participationPct}% ({row.commenced}/{row.eligible} eligible)
                    </span>
                  </div>
                  <div className="mt-1 h-2.5 w-full overflow-hidden rounded-sm bg-slate-200">
                    <div
                      className="h-full bg-[#0B1F3A]"
                      style={{ width: `${row.participationPct}%` }}
                      aria-hidden="true"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Chart 2: Completion by Experience Type */}
          <div className="rounded-md border border-slate-200 bg-slate-50/40 p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="font-display text-sm font-semibold text-[#0B1F3A]">
                  2. Completion Rate by Experience Type
                </h3>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  Denominator: Learners who commenced · 2025/2026 (Illustrative)
                </p>
              </div>
              <span className="font-mono text-[10px] font-medium text-amber-900 bg-amber-50 border border-amber-200 rounded px-1.5 py-0.5">
                Illustrative
              </span>
            </div>

            <div className="mt-4 space-y-3">
              {stats.byType.map((row) => (
                <div key={`comp-${row.type}`} className="text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-slate-800">{row.type}</span>
                    <span className="font-mono text-teal-800 tabular-nums">
                      {row.completionAmongCommencedPct}% ({row.completed}/{row.commenced} commenced)
                    </span>
                  </div>
                  <div className="mt-1 h-2.5 w-full overflow-hidden rounded-sm bg-slate-200">
                    <div
                      className="h-full bg-teal-600"
                      style={{ width: `${row.completionAmongCommencedPct}%` }}
                      aria-hidden="true"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Chart 3: Participation by Programme */}
          <div className="rounded-md border border-slate-200 bg-slate-50/40 p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="font-display text-sm font-semibold text-[#0B1F3A]">
                  3. Participation &amp; Completion by Programme
                </h3>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  Denominator: Programme-eligible learners · 2025/2026 (Illustrative)
                </p>
              </div>
              <span className="font-mono text-[10px] font-medium text-amber-900 bg-amber-50 border border-amber-200 rounded px-1.5 py-0.5">
                Illustrative
              </span>
            </div>

            <div className="mt-4 space-y-3 max-h-80 overflow-y-auto pr-1">
              {stats.byProgramme.map((row) => (
                <div key={row.id} className="text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectProgramme(row.programmeId)}
                      className="font-medium text-[#0B1F3A] hover:text-teal-700 hover:underline text-left"
                    >
                      {row.programmeTitle}
                    </button>
                    <span className="font-mono text-[11px] text-slate-600 tabular-nums">
                      {row.commencedCount} commenced / {row.eligibleLearners} eligible ·{' '}
                      {row.completedCount} completed ({row.completionAmongCommencedPct}%)
                    </span>
                  </div>
                  <div className="mt-1 h-2.5 w-full overflow-hidden rounded-sm bg-slate-200 relative">
                    <div
                      className="h-full bg-slate-400"
                      style={{ width: `${row.commencementRatePct}%` }}
                      title={`Commenced: ${row.commencementRatePct}%`}
                    />
                    <div
                      className="absolute inset-y-0 left-0 bg-teal-600"
                      style={{
                        width: `${Math.round((row.completedCount / row.eligibleLearners) * 100)}%`,
                      }}
                      title={`Completed of eligible: ${Math.round(
                        (row.completedCount / row.eligibleLearners) * 100
                      )}%`}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-4 border-t border-slate-200 pt-2.5 text-[11px] text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-2.5 bg-teal-600" aria-hidden="true" />
                Completed
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-2.5 bg-slate-400" aria-hidden="true" />
                Commenced (Did not complete gap)
              </span>
            </div>
          </div>

          {/* Chart 4: Completion Trends Across Reporting Periods */}
          <div className="rounded-md border border-slate-200 bg-slate-50/40 p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="font-display text-sm font-semibold text-[#0B1F3A]">
                  4. Commencement &amp; Completion Trends Across Reporting Periods
                </h3>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  Denominator: Aggregate sample cohorts per session · 2023/2024–2025/2026 (Illustrative)
                </p>
              </div>
              <span className="font-mono text-[10px] font-medium text-amber-900 bg-amber-50 border border-amber-200 rounded px-1.5 py-0.5">
                Illustrative
              </span>
            </div>

            <div className="mt-4 space-y-4">
              {EXPERIENTIAL_TREND_OUTCOMES.map((period) => (
                <div
                  key={period.id}
                  className="rounded border border-slate-200 bg-white p-3 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono font-semibold text-[#0B1F3A]">
                      {period.cohortLabel}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {period.verificationStatus}
                    </span>
                  </div>

                  <div className="mt-2.5 space-y-2">
                    <div>
                      <div className="flex justify-between text-[11px] text-slate-700 tabular-nums">
                        <span>Commencement Rate (commenced / eligible)</span>
                        <span className="font-mono font-semibold">
                          {period.commencementRatePct}% ({period.commencedCount}/
                          {period.eligibleLearners})
                        </span>
                      </div>
                      <div className="mt-1 h-2 w-full rounded-sm bg-slate-200">
                        <div
                          className="h-full bg-[#0B1F3A]"
                          style={{ width: `${period.commencementRatePct}%` }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-[11px] text-slate-700 tabular-nums">
                        <span>Completion Rate Among Commenced</span>
                        <span className="font-mono font-semibold text-teal-800">
                          {period.completionRateAmongCommencedPct}% ({period.completedCount}/
                          {period.commencedCount})
                        </span>
                      </div>
                      <div className="mt-1 h-2 w-full rounded-sm bg-slate-200">
                        <div
                          className="h-full bg-teal-600"
                          style={{ width: `${period.completionRateAmongCommencedPct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div
          role="note"
          className="mt-6 flex items-start gap-3 rounded-md border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-700"
        >
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
          <p>
            <span className="font-semibold text-[#0B1F3A]">Methodological Safeguard: </span>
            Commencement does not automatically establish successful completion, and experiential
            completion does not automatically establish independent competency attainment. All
            figures above are synthetic MVP demonstration records and do not represent national or
            institutional statistics.
          </p>
        </div>
      </div>
    </section>
  );
};
