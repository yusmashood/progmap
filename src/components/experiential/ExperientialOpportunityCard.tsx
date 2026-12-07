import React from 'react';
import {
  ArrowRight,
  Building2,
  Calendar,
  Clock,
  MapPin,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { SKILLS } from '../../data/entities';
import {
  getAssociationsForOpportunity,
  getQualityProfileForOpportunity,
  getRemunerationProfileForOpportunity,
} from '../../data/experientialData';
import { DEMO_PROGRAMMES } from '../../data/programmes';
import {
  ExperientialLearningOpportunity,
  ExperientialLearningQualityProfile,
  ExperientialLearningRemunerationProfile,
} from '../../types/programme';
import { isEligiblePublicOpportunity } from '../../utils/discoveryFilters';

interface ExperientialOpportunityCardProps {
  opportunity: ExperientialLearningOpportunity;
  remunerationOverride?: ExperientialLearningRemunerationProfile;
  qualityOverride?: ExperientialLearningQualityProfile;
  extraLinkedProgrammeIds?: string[];
  onSelectOpportunity: (opportunityId: string) => void;
  onSelectHost: (hostId: string) => void;
  onSelectProgramme: (programmeId: string) => void;
}

export const ExperientialOpportunityCard: React.FC<ExperientialOpportunityCardProps> = ({
  opportunity,
  remunerationOverride,
  qualityOverride,
  extraLinkedProgrammeIds = [],
  onSelectOpportunity,
  onSelectHost,
  onSelectProgramme,
}) => {
  const associations = getAssociationsForOpportunity(opportunity.id);
  const linkedProgrammeIds = Array.from(
    new Set([
      opportunity.programmeId,
      ...(opportunity.relatedProgrammeIds ?? []),
      ...associations.map((a) => a.programmeId),
      ...extraLinkedProgrammeIds,
    ])
  );
  const linkedProgrammes = linkedProgrammeIds
    .map((id) => DEMO_PROGRAMMES.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const skillNames = (opportunity.skillIds ?? [])
    .map((id) => SKILLS[id]?.name)
    .filter((name): name is string => Boolean(name));

  const remuneration =
    remunerationOverride ?? getRemunerationProfileForOpportunity(opportunity);
  const quality = qualityOverride ?? getQualityProfileForOpportunity(opportunity);

  const isIndependentlyVerified = Boolean(
    quality &&
      (quality.independentlyVerified ||
        quality.qualityTier === 'Independently verified quality' ||
        quality.qualityTier === 'Demonstrated quality')
  );

  const learningProviderName =
    opportunity.organisationalRoles.find((r) => r.role === 'Learning provider')?.organisationName ??
    opportunity.organisationalRoles.find((r) => r.role === 'Opportunity publisher')
      ?.organisationName;

  const hasConfirmedDirectPay = Boolean(
    remuneration && remuneration.isDirectMonetaryCompensation && remuneration.providerConfirmed
  );

  const isPubliclyEligible = isEligiblePublicOpportunity(opportunity, remuneration, quality);

  return (
    <article className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-6 transition-colors hover:border-slate-300">
      <div>
        {/* Clean Unboxed Category & Verification Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-1.5 font-medium text-teal-800">
            <span>{opportunity.experienceType}</span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span className="text-slate-600">{opportunity.deliveryMode}</span>
          </div>

          <span
            className={`inline-flex items-center gap-1 font-medium ${
              isIndependentlyVerified ? 'text-emerald-800' : 'text-amber-800'
            }`}
          >
            {isIndependentlyVerified ? (
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <ShieldAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            )}
            <span>
              {isIndependentlyVerified ? 'Verified quality (Demo)' : 'Provider-declared'}
            </span>
          </span>
        </div>

        {/* Opportunity Title */}
        <h3 className="mt-3 font-display text-lg font-semibold leading-snug text-[#0B1F3A]">
          {isPubliclyEligible ? (
            <button
              type="button"
              onClick={() => onSelectOpportunity(opportunity.id)}
              className="text-left transition-colors hover:text-teal-700"
            >
              {opportunity.title}
            </button>
          ) : (
            <span>{opportunity.title}</span>
          )}
        </h3>

        {/* Host Organisation */}
        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
          {opportunity.hostId && opportunity.hostName ? (
            <button
              type="button"
              onClick={() => onSelectHost(opportunity.hostId!)}
              className="inline-flex items-center gap-1.5 text-left font-medium text-teal-700 hover:underline"
            >
              <Building2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{opportunity.hostName}</span>
            </button>
          ) : (
            <span className="font-medium text-slate-800">
              {opportunity.hostName ?? learningProviderName ?? opportunity.hostSector}
            </span>
          )}
          {opportunity.hostType && (
            <>
              <span aria-hidden="true" className="text-slate-400">
                ·
              </span>
              <span className="text-xs text-slate-600">{opportunity.hostType}</span>
            </>
          )}
        </div>

        {/* Location, Duration, Application Deadline */}
        <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
            <span>{opportunity.locationLabel}</span>
          </span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span className="inline-flex items-center gap-1 tabular-nums">
            <Clock className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
            <span>{opportunity.duration}</span>
          </span>
          {opportunity.applicationDeadline && (
            <>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Calendar className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                <span>Deadline: {opportunity.applicationDeadline}</span>
              </span>
            </>
          )}
        </div>

        {/* Compensation Highlight Strip */}
        <div className="mt-4 rounded-md border border-slate-200 bg-slate-50 px-4 py-3 text-xs">
          {hasConfirmedDirectPay && remuneration ? (
            <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
              <div className="tabular-nums">
                <span className="text-sm font-semibold text-emerald-900">
                  {remuneration.currency !== 'N/A' ? `${remuneration.currency} ` : ''}
                  {remuneration.amountOrRange}
                </span>
                <span aria-hidden="true" className="mx-1.5 text-slate-400">
                  ·
                </span>
                <span className="font-medium text-slate-700">
                  {remuneration.paymentFrequencyOrBasis}
                </span>
              </div>
              <span className="text-slate-600">
                {remuneration.remunerationType}
                {remuneration.payerOrganisationName
                  ? ` · Paid by ${remuneration.payerOrganisationName}`
                  : ''}
              </span>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2 text-slate-700">
              <span>
                <strong className="text-[#0B1F3A]">
                  {remuneration ? remuneration.remunerationType : 'Compensation'}:
                </strong>{' '}
                {remuneration ? remuneration.amountOrRange : opportunity.compensationOrSupport}
              </span>
              {remuneration &&
                remuneration.isDirectMonetaryCompensation &&
                !remuneration.providerConfirmed && (
                  <span className="font-medium text-amber-800">
                    Pending provider confirmation
                  </span>
                )}
            </div>
          )}
        </div>

        {opportunity.description && (
          <p className="mt-3.5 text-sm leading-relaxed text-slate-600 line-clamp-2">
            {opportunity.description}
          </p>
        )}

        {/* Scannable Structured Metadata */}
        <dl className="mt-4 grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 text-xs sm:grid-cols-2">
          <div>
            <dt className="font-medium text-slate-500">Eligibility</dt>
            <dd className="mt-0.5 leading-relaxed text-slate-800">
              {opportunity.eligibility?.minProgrammeStage ?? 'See opportunity profile'}
              {opportunity.eligibility?.requiredBackground
                ? ` — ${opportunity.eligibility.requiredBackground}`
                : ''}
            </dd>
          </div>
          {skillNames.length > 0 && (
            <div>
              <dt className="font-medium text-slate-500">Key Skills</dt>
              <dd className="mt-0.5 leading-relaxed text-slate-800">
                {skillNames.slice(0, 3).join(' · ')}
              </dd>
            </div>
          )}
          {linkedProgrammes.length > 0 && (
            <div className="sm:col-span-2">
              <dt className="font-medium text-slate-500">Related Programmes</dt>
              <dd className="mt-0.5 flex flex-wrap gap-x-3 gap-y-1">
                {linkedProgrammes.slice(0, 3).map((prog) => (
                  <button
                    key={prog.id}
                    type="button"
                    onClick={() => onSelectProgramme(prog.id)}
                    className="text-left font-medium text-teal-700 hover:underline"
                  >
                    {prog.title}
                  </button>
                ))}
              </dd>
            </div>
          )}
        </dl>
      </div>

      {/* Footer Action */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <span className="text-xs text-slate-500">
          Demo record · {opportunity.publicationStatus}
        </span>
        {isPubliclyEligible ? (
          <button
            type="button"
            onClick={() => onSelectOpportunity(opportunity.id)}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md bg-[#0B1F3A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#132E53] whitespace-nowrap shrink-0"
          >
            <span>View Opportunity</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        ) : (
          <span className="text-xs font-medium text-slate-600">
            Internal learning-model record — not publicly listed
          </span>
        )}
      </div>
    </article>
  );
};
