import React from 'react';
import { ArrowRight, Building2, Info, MapPin, ShieldCheck } from 'lucide-react';
import {
  getOpportunitiesForHost,
  getRemunerationProfileForOpportunity,
} from '../../data/experientialData';
import { DEMO_PROGRAMMES } from '../../data/programmes';
import {
  ExperientialLearningHost,
  ExperientialLearningOpportunity,
  ExperientialLearningQualityProfile,
  ExperientialLearningRemunerationProfile,
} from '../../types/programme';
import { getEligiblePublicOpportunitiesForHost } from '../../utils/discoveryFilters';
import { Breadcrumb } from '../Breadcrumb';
import { ProgrammeCategoryLabel } from '../discovery/ProgrammeCategoryLabel';

interface HostDetailViewProps {
  host: ExperientialLearningHost;
  customOpportunities?: ExperientialLearningOpportunity[];
  customRemunerations?: Record<string, ExperientialLearningRemunerationProfile>;
  customQualities?: Record<string, ExperientialLearningQualityProfile>;
  onNavigateHome?: () => void;
  onBackToExperiential: () => void;
  onSelectOpportunity: (opportunityId: string) => void;
  onSelectProgramme: (programmeId: string) => void;
}

export const HostDetailView: React.FC<HostDetailViewProps> = ({
  host,
  customOpportunities = [],
  customRemunerations = {},
  customQualities = {},
  onNavigateHome,
  onBackToExperiential,
  onSelectOpportunity,
  onSelectProgramme,
}) => {
  const publicOpportunities = getEligiblePublicOpportunitiesForHost(
    host.id,
    customOpportunities,
    customRemunerations,
    customQualities
  );

  // Preserve legitimate programme-to-experiential-learning linkages from the underlying model
  // without exposing non-public opportunity records as public marketplace listings.
  const allLinkedOpportunities = getOpportunitiesForHost(host.id);
  const relatedProgrammeIds = Array.from(
    new Set(
      [...publicOpportunities, ...allLinkedOpportunities].flatMap((opp) => [
        opp.programmeId,
        ...(opp.relatedProgrammeIds ?? []),
      ])
    )
  );
  const relatedProgrammes = relatedProgrammeIds
    .map((id) => DEMO_PROGRAMMES.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <div className="min-h-[75vh] bg-slate-50 pb-16">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <Breadcrumb
            items={[
              ...(onNavigateHome
                ? [{ label: 'Home', onClick: onNavigateHome }]
                : [{ label: 'Home' }]),
              { label: 'Opportunities', onClick: onBackToExperiential },
              { label: host.name },
            ]}
          />

          <div className="mt-5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
            <span className="font-medium text-teal-800">{host.organisationType}</span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span className="font-mono text-slate-600">Illustrative demonstration host</span>
          </div>

          <h1 className="mt-3 flex items-center gap-2.5 font-display text-3xl font-bold tracking-tight text-[#0B1F3A]">
            <Building2 className="h-7 w-7 shrink-0 text-teal-700" aria-hidden="true" />
            <span>{host.name}</span>
          </h1>

          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-600">
            <span className="font-medium text-slate-800">{host.industry}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-4 w-4 text-slate-400" aria-hidden="true" />
              <span>
                {host.location.city}, {host.location.state}, {host.location.country}
              </span>
            </span>
          </div>

          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-slate-700">
            {host.description}
          </p>

          <div
            role="note"
            className="mt-6 flex items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-700"
          >
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
            <p>
              <span className="font-semibold text-[#0B1F3A]">Partnership Transparency: </span>
              This host profile is an illustrative demonstration entity. ProgMap does not claim
              a live corporate partnership, official endorsement, or active placement guarantee.
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto mt-8 max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            <section className="rounded-lg border border-slate-200 bg-white p-6">
              <h2 className="font-display text-lg font-semibold text-[#0B1F3A]">
                Public Paid Opportunities ({publicOpportunities.length})
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Only published, externally hosted opportunities with verified direct monetary
                compensation are displayed in the public ProgMap Opportunities marketplace.
              </p>

              {publicOpportunities.length > 0 ? (
                <div className="mt-4 space-y-3">
                  {publicOpportunities.map((opp) => {
                    const remuneration =
                      customRemunerations[opp.remunerationProfileId] ??
                      getRemunerationProfileForOpportunity(opp);
                    const amountText = remuneration
                      ? remuneration.currency !== 'N/A' &&
                        !remuneration.amountOrRange.includes(remuneration.currency) &&
                        !remuneration.amountOrRange.includes('₦')
                        ? `${remuneration.currency} ${remuneration.amountOrRange}`
                        : remuneration.amountOrRange
                      : undefined;

                    return (
                      <article
                        key={opp.id}
                        className="rounded-md border border-slate-200 bg-slate-50/50 p-4 text-xs"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="rounded border border-teal-200 bg-teal-50 px-2 py-0.5 font-medium text-teal-900">
                            {opp.experienceType}
                          </span>
                          <span className="font-mono text-emerald-900">
                            Published · Direct monetary pay
                          </span>
                        </div>
                        <h3 className="mt-2 font-display text-base font-semibold text-[#0B1F3A]">
                          {opp.title}
                        </h3>
                        <p className="mt-1 text-slate-600">
                          {opp.locationLabel} · {opp.duration}
                        </p>
                        {remuneration && amountText && (
                          <p className="mt-1.5 font-medium text-emerald-900 tabular-nums">
                            {amountText} · {remuneration.remunerationType} (
                            {remuneration.paymentFrequencyOrBasis})
                          </p>
                        )}
                        <button
                          type="button"
                          onClick={() => onSelectOpportunity(opp.id)}
                          className="mt-3 inline-flex items-center gap-1.5 font-semibold text-teal-700 hover:underline"
                        >
                          <span>View Opportunity Details</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="mt-4 rounded-md border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-600">
                  <p className="font-medium text-slate-800">
                    No published paid opportunities are currently listed for this host.
                  </p>
                  <p className="mt-1">
                    Unpaid, in-kind, reimbursement-only, pending-verification, draft, and
                    on-campus curriculum records are excluded from public marketplace listings.
                  </p>
                  <button
                    type="button"
                    onClick={onBackToExperiential}
                    className="mt-3 inline-flex items-center gap-1.5 font-semibold text-teal-700 hover:underline"
                  >
                    <span>Browse Public Paid Opportunities</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              )}
            </section>

            <section className="rounded-lg border border-slate-200 bg-white p-6">
              <h2 className="font-display text-lg font-semibold text-[#0B1F3A]">
                Connected Programmes ({relatedProgrammes.length})
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Programmes associated with this organisation through published placements or
                curriculum-linked experiential learning relationships.
              </p>
              {relatedProgrammes.length > 0 ? (
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {relatedProgrammes.map((prog) => (
                    <div
                      key={prog.id}
                      className="rounded-md border border-slate-200 bg-slate-50/50 p-4 text-xs"
                    >
                      <ProgrammeCategoryLabel category={prog.category} />
                      <div className="mt-2 font-mono text-[11px] text-slate-500">{prog.code}</div>
                      <h3 className="mt-0.5 font-semibold text-[#0B1F3A]">{prog.title}</h3>
                      <p className="mt-0.5 text-slate-600">{prog.providerName}</p>
                      <button
                        type="button"
                        onClick={() => onSelectProgramme(prog.id)}
                        className="mt-2 inline-flex items-center gap-1 font-semibold text-teal-700 hover:underline"
                      >
                        <span>View Programme Profile</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-xs text-slate-600">
                  No connected programmes recorded for this host.
                </p>
              )}
            </section>
          </div>

          <div className="space-y-6 lg:col-span-4">
            <section className="rounded-lg border border-slate-200 bg-white p-6">
              <h2 className="font-display text-base font-semibold text-[#0B1F3A]">
                Organisation Details &amp; Verification
              </h2>
              <dl className="mt-4 space-y-3 text-xs">
                <div>
                  <dt className="text-slate-500">Verified Website</dt>
                  <dd className="mt-0.5 font-medium text-slate-800">
                    {host.website ?? 'Not published / Illustrative demonstration host'}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Contact Note</dt>
                  <dd className="mt-0.5 text-slate-700">
                    {host.contactInfo ?? 'Information not provided'}
                  </dd>
                </div>
                <div className="border-t border-slate-100 pt-3">
                  <dt className="flex items-center gap-1.5 font-semibold text-slate-700">
                    <ShieldCheck className="h-4 w-4 text-teal-700" aria-hidden="true" />
                    <span>Evidence &amp; Verification Status</span>
                  </dt>
                  <dd className="mt-1 font-medium text-amber-900">
                    {host.evidence.verificationStatus}
                  </dd>
                  <dd className="mt-0.5 text-slate-600">
                    {host.evidence.sourceOrganisation} · {host.evidence.sourceReference} (
                    {host.evidence.dateOfSource})
                  </dd>
                  <dd className="mt-1 text-slate-500">{host.evidence.reviewerNote}</dd>
                </div>
              </dl>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};
