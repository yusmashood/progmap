import React from 'react';
import {
  EvidenceRecord,
  LearnerAchievementSummary,
  Programme,
  ProgrammeOutcome,
  VerificationRecord,
} from '../../types/programme';
import { ProgrammeOutcomesDashboard } from '../outcomes/ProgrammeOutcomesDashboard';

interface EntryOutcomesSourcesSectionProps {
  programme: Programme;
  achievements: LearnerAchievementSummary[];
  outcomeSummary?: ProgrammeOutcome;
  evidence: EvidenceRecord[];
  verifications: Record<string, VerificationRecord>;
  onOpenOutcomesHub?: () => void;
}

export const EntryOutcomesSourcesSection: React.FC<EntryOutcomesSourcesSectionProps> = ({
  programme,
  achievements,
  evidence,
  verifications,
  onOpenOutcomesHub,
}) => {
  return (
    <div id="section-governance" className="space-y-8">
      {/* Section H: Entry and Participation Requirements */}
      <section className="rounded-lg border border-slate-200 bg-white p-6 sm:p-8">
        <div className="border-b border-slate-100 pb-4">
          <p className="text-xs font-medium text-teal-700">Section H · Eligibility</p>
          <h2 className="mt-1 font-display text-xl font-semibold text-[#0B1F3A]">
            Entry and Participation Requirements
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            All entry criteria below are illustrative examples; verify official requirements directly
            with the provider or statutory admissions body.
          </p>
        </div>

        <dl className="mt-5 grid gap-5 sm:grid-cols-2 text-sm">
          <div>
            <dt className="text-xs font-medium text-slate-500">Academic / General Entry</dt>
            <dd className="mt-1 leading-relaxed text-slate-800">{programme.entryRequirements}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">
              Required Subjects or Prior Qualifications
            </dt>
            <dd className="mt-1 leading-relaxed text-slate-800">
              {programme.requiredSubjectsOrPriorQuals}
            </dd>
          </div>
          {programme.requiredExperience && (
            <div>
              <dt className="text-xs font-medium text-slate-500">
                Required Professional / Occupational Experience
              </dt>
              <dd className="mt-1 leading-relaxed text-slate-800">
                {programme.requiredExperience}
              </dd>
            </div>
          )}
          <div>
            <dt className="text-xs font-medium text-slate-500">
              Relevant Examinations / Assessments
            </dt>
            <dd className="mt-1 leading-relaxed text-slate-800">{programme.relevantAssessments}</dd>
          </div>
          {programme.additionalParticipationRequirements && (
            <div>
              <dt className="text-xs font-medium text-slate-500">
                Additional Programme Requirements
              </dt>
              <dd className="mt-1 leading-relaxed text-slate-800">
                {programme.additionalParticipationRequirements}
              </dd>
            </div>
          )}
          <div className="sm:col-span-2 border-t border-slate-100 pt-4">
            <dt className="text-xs font-medium text-slate-500">
              Application &amp; Admission Information (Illustrative)
            </dt>
            <dd className="mt-1 leading-relaxed text-slate-700">{programme.admissionOverview}</dd>
          </div>
        </dl>
      </section>

      {/* Section I: Programme-Level Outcomes Dashboard (A-H) */}
      <ProgrammeOutcomesDashboard
        programme={programme}
        legacyAchievements={achievements}
        onOpenOutcomesHub={onOpenOutcomesHub}
      />

      {/* Section J: Information Sources and Verification */}
      <section className="rounded-lg border border-slate-200 bg-white p-6 sm:p-8">
        <div className="border-b border-slate-100 pb-4">
          <p className="text-xs font-medium text-teal-700">Section J · Provenance &amp; Auditability</p>
          <h2 className="mt-1 font-display text-xl font-semibold text-[#0B1F3A]">
            Information Sources and Verification
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            ProgMap records provenance and review status for every programme data block and only
            displays verified status when supporting institutional evidence has been reviewed.
          </p>
        </div>

        <div className="mt-5 overflow-x-auto rounded-md border border-slate-200">
          <table className="w-full min-w-[700px] text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-600">
              <tr>
                <th className="px-4 py-3">Information Item</th>
                <th className="px-4 py-3">Source Organisation &amp; Reference</th>
                <th className="px-4 py-3">Source / Checked Date</th>
                <th className="px-4 py-3">Verification Status</th>
                <th className="px-4 py-3">Contributor</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {evidence.map((ev) => {
                const ver = verifications[ev.id];
                return (
                  <tr key={ev.id} className="align-top">
                    <td className="px-4 py-3 font-semibold text-[#0B1F3A]">
                      {ev.informationItem}
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      <div className="font-medium">{ev.sourceOrganisation}</div>
                      <div className="mt-0.5 text-slate-500">{ev.sourceReference}</div>
                    </td>
                    <td className="px-4 py-3 font-mono text-slate-600 tabular-nums">
                      <div>Source: {ev.dateOfSource}</div>
                      {ver && <div>Checked: {ver.lastCheckedDate}</div>}
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-medium text-slate-900">
                        {ver?.status ?? 'Illustrative demonstration data'}
                      </span>
                      {ver?.reviewerNote && (
                        <div className="mt-0.5 text-slate-500">{ver.reviewerNote}</div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{ev.responsibleContributor}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
