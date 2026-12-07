import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  Building2,
  ChevronDown,
  ChevronUp,
  Info,
  Layers,
  ShieldCheck,
} from 'lucide-react';
import {
  getQualityProfileForOpportunity,
  getRemunerationProfileForOpportunity,
} from '../../data/experientialData';
import {
  Competency,
  CourseLearningAssociation,
  CourseOrModule,
  ExperientialLearningAssociation,
  ExperientialLearningOpportunity,
  ExperientialLearningProvision,
  ExperientialLearningRequirement,
  LearnerExperientialLearningSummary,
  Skill,
} from '../../types/programme';
import { isEligiblePublicOpportunity } from '../../utils/discoveryFilters';

interface ExperientialProfileSectionProps {
  requirements: ExperientialLearningRequirement[];
  provisions: ExperientialLearningProvision[];
  associations: ExperientialLearningAssociation[];
  courseAssociations: CourseLearningAssociation[];
  modules: CourseOrModule[];
  opportunities: ExperientialLearningOpportunity[];
  summaries: LearnerExperientialLearningSummary[];
  skillsLookup: Record<string, Skill>;
  competenciesLookup: Record<string, Competency>;
  onOpenExperientialHub: () => void;
  onOpenOutcomesHub?: () => void;
  onSelectOpportunity: (opportunityId: string) => void;
  onSelectHost: (hostId: string) => void;
}

export const ExperientialProfileSection: React.FC<ExperientialProfileSectionProps> = ({
  requirements,
  provisions,
  associations,
  courseAssociations,
  modules,
  opportunities,
  summaries,
  skillsLookup,
  competenciesLookup,
  onOpenExperientialHub,
  onOpenOutcomesHub,
  onSelectOpportunity,
  onSelectHost,
}) => {
  const [openLayers, setOpenLayers] = useState({
    requirements: true,
    provisions: true,
    opportunities: true,
    participation: true,
  });

  const toggleLayer = (key: keyof typeof openLayers) => {
    setOpenLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const moduleById = Object.fromEntries(modules.map((m) => [m.id, m]));

  return (
    <section
      id="section-experiential"
      className="rounded-lg border border-slate-200 bg-white p-6 sm:p-8"
    >
      <div className="flex flex-col justify-between gap-2 border-b border-slate-100 pb-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-teal-700">
            Section F · Experiential Learning Model &amp; Registry Alignment
          </p>
          <h2 className="mt-1 font-display text-xl font-semibold text-[#0B1F3A]">
            Experiential and Work-Based Learning
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            ProgMap maintains strict conceptual separation across{' '}
            <strong className="text-slate-800">1. Programme Requirements (PGM-PROP-*)</strong>,{' '}
            <strong className="text-slate-800">2. Associations &amp; Provider Provisions</strong>,{' '}
            <strong className="text-slate-800">3. Unified Opportunities</strong>, and{' '}
            <strong className="text-slate-800">4. Outcomes-Domain Results</strong>.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenExperientialHub}
          className="text-xs font-semibold text-teal-700 hover:underline whitespace-nowrap shrink-0"
        >
          Browse Experiential Learning Hub →
        </button>
      </div>

      <div className="mt-6 space-y-5">
        {/* ================================================================
            SUBSECTION 1: PROGRAMME REQUIREMENTS (PGM-PROP-B-005/006/007 & A-061)
            ================================================================ */}
        <div className="rounded-md border border-slate-200 bg-slate-50/50">
          <button
            type="button"
            onClick={() => toggleLayer('requirements')}
            aria-expanded={openLayers.requirements}
            className="flex w-full items-center justify-between gap-3 px-5 py-3.5 text-left"
          >
            <div>
              <span className="font-mono text-xs font-bold text-[#0B1F3A]">
                01. PROGRAMME REQUIREMENTS ({requirements.length})
              </span>
              <p className="text-[11px] text-slate-600">
                Formal programme expectations (preserving PGM-PROP-B-005/006/007 &amp; PGM-PROP-A-061:
                requiredDuration) — never implies guaranteed placement.
              </p>
            </div>
            {openLayers.requirements ? (
              <ChevronUp className="h-4 w-4 text-slate-500 shrink-0" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4 text-slate-500 shrink-0" aria-hidden="true" />
            )}
          </button>

          {openLayers.requirements && (
            <div className="border-t border-slate-200 p-5">
              {requirements.length === 0 ? (
                <div className="flex items-start gap-2.5 text-xs text-slate-600">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
                  <span>
                    No formal mandatory workplace requirement recorded for this programme. Check
                    associations below for optional enrichment opportunities.
                  </span>
                </div>
              ) : (
                <div className="space-y-4">
                  {requirements.map((req) => (
                    <div
                      key={req.id}
                      className="rounded-md border border-slate-200 bg-white p-4 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono font-semibold text-teal-800">
                            {req.id} · {req.experienceType}
                          </span>
                          {req.learningEnvironment && (
                            <span className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] text-slate-700">
                              {req.learningEnvironment}
                            </span>
                          )}
                        </div>
                        <span className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 font-semibold text-[#0B1F3A]">
                          {req.obligation}
                        </span>
                      </div>

                      <h3 className="mt-2 font-display text-base font-semibold text-[#0B1F3A]">
                        {req.title}
                      </h3>
                      {req.description && (
                        <p className="mt-1 leading-relaxed text-slate-600">{req.description}</p>
                      )}

                      <dl className="mt-4 grid gap-3 border-t border-slate-100 pt-3 sm:grid-cols-3">
                        <div>
                          <dt className="text-slate-500">
                            Required Duration (PGM-PROP-A-061)
                          </dt>
                          <dd className="mt-0.5 font-medium text-slate-900 tabular-nums">
                            {req.requiredDuration ?? req.expectedDuration}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-slate-500">Timing Stage</dt>
                          <dd className="mt-0.5 font-medium text-slate-900">{req.timing}</dd>
                        </div>
                        <div>
                          <dt className="text-slate-500">Minimum Participation</dt>
                          <dd className="mt-0.5 text-slate-700">
                            {req.minParticipationExpectations ?? 'Information not provided'}
                          </dd>
                        </div>
                        <div className="sm:col-span-3">
                          <dt className="text-slate-500">Assessment, Completion &amp; Evidence</dt>
                          <dd className="mt-0.5 text-slate-700">
                            {req.assessmentRequirement}
                            {req.completionConditions
                              ? ` · Completion: ${req.completionConditions}`
                              : ''}
                            {req.evidenceRequirements
                              ? ` · Evidence: ${req.evidenceRequirements}`
                              : ''}
                          </dd>
                        </div>
                        <div className="sm:col-span-3">
                          <dt className="text-slate-500">Skills &amp; Competencies Targeted</dt>
                          <dd className="mt-0.5 text-slate-800">
                            {req.skillIds
                              .map((id) => skillsLookup[id]?.name)
                              .filter(Boolean)
                              .join(' · ')}
                            {req.competencyIds.length > 0 &&
                              ` (${req.competencyIds
                                .map((id) => competenciesLookup[id]?.name)
                                .filter(Boolean)
                                .join(' · ')})`}
                          </dd>
                        </div>
                        {req.registryPropertyRefs && req.registryPropertyRefs.length > 0 && (
                          <div className="sm:col-span-3">
                            <dt className="text-slate-500">Preserved Registry Properties</dt>
                            <dd className="mt-0.5 font-mono text-[11px] text-slate-600">
                              {req.registryPropertyRefs.join(' · ')}
                            </dd>
                          </div>
                        )}
                      </dl>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* ================================================================
            SUBSECTION 2: ASSOCIATIONS (MANY-TO-MANY) & PROVIDER PROVISIONS
            ================================================================ */}
        <div className="rounded-md border border-slate-200 bg-white">
          <button
            type="button"
            onClick={() => toggleLayer('provisions')}
            aria-expanded={openLayers.provisions}
            className="flex w-full items-center justify-between gap-3 px-5 py-3.5 text-left"
          >
            <div>
              <span className="font-mono text-xs font-bold text-[#0B1F3A]">
                02. PROGRAMME ASSOCIATIONS ({associations.length}) &amp; PROVIDER PROVISIONS (
                {provisions.length})
              </span>
              <p className="text-[11px] text-slate-600">
                Explicit Programme–Opportunity associations, optional Course associations (
                {courseAssociations.length}), and provider facilitation rules.
              </p>
            </div>
            {openLayers.provisions ? (
              <ChevronUp className="h-4 w-4 text-slate-500 shrink-0" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4 text-slate-500 shrink-0" aria-hidden="true" />
            )}
          </button>

          {openLayers.provisions && (
            <div className="space-y-4 border-t border-slate-200 p-5">
              {/* Programme-Opportunity & Course Associations */}
              {associations.length > 0 && (
                <div className="space-y-2.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0B1F3A]">
                    <Layers className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                    <span>Programme Experiential Associations (ExperientialLearningAssociation)</span>
                  </div>
                  <div className="grid gap-3 md:grid-cols-2">
                    {associations.map((assoc) => (
                      <div
                        key={assoc.id}
                        className="rounded-md border border-slate-200 bg-slate-50/60 p-3.5 text-xs"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono font-semibold text-teal-800">
                            {assoc.id} · {assoc.associationKind}
                          </span>
                          <span className="font-mono text-[11px] text-slate-600 tabular-nums">
                            {assoc.requiredDuration}
                          </span>
                        </div>
                        <p className="mt-1.5 leading-relaxed text-slate-700">
                          {assoc.programmeSpecificRelevance}
                        </p>
                        <dl className="mt-2.5 space-y-1 border-t border-slate-200/70 pt-2 text-[11px]">
                          <div>
                            <dt className="inline font-semibold text-slate-600">Eligibility: </dt>
                            <dd className="inline text-slate-700">
                              {assoc.programmeSpecificEligibility}
                            </dd>
                          </div>
                          {assoc.availableLearnerPlacesAllocation && (
                            <div>
                              <dt className="inline font-semibold text-slate-600">
                                Seat Allocation:{' '}
                              </dt>
                              <dd className="inline text-slate-700">
                                {assoc.availableLearnerPlacesAllocation}
                              </dd>
                            </div>
                          )}
                          <div>
                            <dt className="inline font-semibold text-slate-600">Conditions: </dt>
                            <dd className="inline text-slate-700">{assoc.participationConditions}</dd>
                          </div>
                          <div>
                            <dt className="inline font-semibold text-slate-600">Properties: </dt>
                            <dd className="inline font-mono text-slate-600">
                              {assoc.registryPropertyRefs.join(', ')}
                            </dd>
                          </div>
                        </dl>
                        {assoc.opportunityId && (() => {
                          const assocOpp = opportunities.find((o) => o.id === assoc.opportunityId);
                          const assocRem = assocOpp
                            ? getRemunerationProfileForOpportunity(assocOpp)
                            : undefined;
                          const assocQa = assocOpp
                            ? getQualityProfileForOpportunity(assocOpp)
                            : undefined;
                          const isPublicAssoc = assocOpp
                            ? isEligiblePublicOpportunity(assocOpp, assocRem, assocQa)
                            : false;
                          return isPublicAssoc ? (
                            <button
                              type="button"
                              onClick={() => onSelectOpportunity(assoc.opportunityId!)}
                              className="mt-2 inline-flex items-center gap-1 font-semibold text-teal-700 hover:underline"
                            >
                              <span>Inspect Public Paid Opportunity ({assoc.opportunityId})</span>
                              <ArrowRight className="h-3 w-3" aria-hidden="true" />
                            </button>
                          ) : (
                            <p className="mt-2 text-[11px] text-slate-600">
                              Curriculum / non-public model record ({assoc.opportunityId}) — not
                              listed in the public paid Opportunities marketplace.
                            </p>
                          );
                        })()}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Optional CourseLearningAssociation Links */}
              {courseAssociations.length > 0 && (
                <div className="rounded-md border border-teal-200/70 bg-teal-50/40 p-3.5 text-xs">
                  <div className="font-semibold text-[#0B1F3A]">
                    Optional Course-Level Associations (CourseLearningAssociation)
                  </div>
                  <ul className="mt-2 space-y-1.5">
                    {courseAssociations.map((ca) => {
                      const mod = moduleById[ca.courseOrModuleId];
                      return (
                        <li key={ca.id} className="text-slate-700">
                          <span className="font-mono font-semibold text-teal-800">
                            {mod ? `${mod.code} (${mod.title})` : ca.courseOrModuleId}
                          </span>{' '}
                          — {ca.integrationNote}{' '}
                          <span className="text-slate-500">({ca.creditAlignment})</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}

              {/* Provider Provisions */}
              {provisions.length === 0 ? (
                <p className="text-xs text-slate-600">
                  <strong className="text-slate-800">Provider Provision Note: </strong>
                  No institutional placement facilitation arrangement is recorded for this programme
                  in the demonstration registry.
                </p>
              ) : (
                <div className="space-y-4">
                  {provisions.map((prov) => (
                    <div
                      key={prov.id}
                      className="rounded-md border border-slate-200 bg-slate-50/40 p-4 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono font-semibold text-slate-700">
                          {prov.id} · Linked to {prov.requirementId}
                        </span>
                        <span className="font-mono text-teal-800">
                          {prov.provisionStatus ?? 'Illustrative Demo Model'}
                        </span>
                      </div>

                      {prov.title && (
                        <h3 className="mt-1.5 font-display text-sm font-semibold text-[#0B1F3A]">
                          {prov.title}
                        </h3>
                      )}
                      <p className="mt-1 leading-relaxed text-slate-700">
                        {prov.facilitationSummary}
                      </p>

                      <dl className="mt-3 grid gap-3 border-t border-slate-200/70 pt-3 sm:grid-cols-2 lg:grid-cols-3">
                        <div>
                          <dt className="text-slate-500">Provider Organises / Facilitates?</dt>
                          <dd className="mt-0.5 font-semibold text-[#0B1F3A]">
                            {prov.providerOrganisesOrFacilitates
                              ? 'Yes — Provider facilitates or assigns'
                              : 'No — Not directly arranged by provider'}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-slate-500">Learner Independent Sourcing?</dt>
                          <dd className="mt-0.5 font-semibold text-[#0B1F3A]">
                            {prov.learnerSourcesIndependently
                              ? 'Required or permitted'
                              : 'Not required'}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-slate-500">Delivery Arrangement</dt>
                          <dd className="mt-0.5 text-slate-800">
                            {prov.deliveryArrangement ?? 'Information not provided'}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-slate-500">Expected Capacity</dt>
                          <dd className="mt-0.5 text-slate-800">
                            {prov.expectedCapacity ?? 'Information not provided'}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-slate-500">Supervision &amp; Assessment</dt>
                          <dd className="mt-0.5 text-slate-800">
                            {prov.supervisionModel}
                            {prov.assessmentArrangements ? ` · ${prov.assessmentArrangements}` : ''}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-slate-500">Funding / Support</dt>
                          <dd className="mt-0.5 text-slate-800">
                            {prov.fundingOrSupport ?? 'Information not provided'}
                          </dd>
                        </div>
                      </dl>

                      {prov.partnerHostId && (
                        <div className="mt-3 border-t border-slate-200/70 pt-2.5">
                          <button
                            type="button"
                            onClick={() => onSelectHost(prov.partnerHostId!)}
                            className="inline-flex items-center gap-1.5 font-semibold text-teal-700 hover:underline"
                          >
                            <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Inspect Illustrative Host Profile</span>
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* ================================================================
            SUBSECTION 3: UNIFIED EXPERIENTIAL LEARNING OPPORTUNITIES
            ================================================================ */}
        <div className="rounded-md border border-slate-200 bg-white">
          <button
            type="button"
            onClick={() => toggleLayer('opportunities')}
            aria-expanded={openLayers.opportunities}
            className="flex w-full items-center justify-between gap-3 px-5 py-3.5 text-left"
          >
            <div>
              <span className="font-mono text-xs font-bold text-teal-800">
                03. CONNECTED EXPERIENTIAL LEARNING OPPORTUNITIES ({opportunities.length} LISTED)
              </span>
              <p className="text-[11px] text-slate-600">
                Unified ExperientialLearningOpportunity records across workplace, lab, simulation,
                community, and research environments. Distinguishes internal knowledge-model entries
                from Published remunerated marketplace listings.
              </p>
            </div>
            {openLayers.opportunities ? (
              <ChevronUp className="h-4 w-4 text-slate-500 shrink-0" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4 text-slate-500 shrink-0" aria-hidden="true" />
            )}
          </button>

          {openLayers.opportunities && (
            <div className="border-t border-slate-200 p-5">
              {opportunities.length === 0 ? (
                <p className="text-xs leading-relaxed text-slate-600">
                  <strong className="text-slate-800">Information not provided: </strong>
                  No specific opportunity instances are currently listed for this programme in the
                  demonstration registry. A programme’s requirement does not automatically create an
                  external opportunity slot.
                </p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {opportunities.map((opp) => {
                    const rem = getRemunerationProfileForOpportunity(opp);
                    const qa = getQualityProfileForOpportunity(opp);
                    const isPublished = isEligiblePublicOpportunity(opp, rem, qa);

                    return (
                      <div key={opp.id} className="py-4 first:pt-0 last:pb-0 text-xs">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="rounded border border-teal-200 bg-teal-50 px-2 py-0.5 font-medium text-teal-900">
                              {opp.experienceType}
                            </span>
                            <span className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-slate-700">
                              {opp.learningEnvironment} · {opp.deliveryMode}
                            </span>
                            <span
                              className={`rounded border px-2 py-0.5 font-mono text-[11px] ${
                                isPublished
                                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                                  : 'border-slate-200 bg-slate-100 text-slate-700'
                              }`}
                            >
                              {isPublished
                                ? 'Marketplace: Published'
                                : `Knowledge Model (${opp.publicationStatus})`}
                            </span>
                          </div>
                          <span className="font-mono text-teal-800 tabular-nums">
                            {opp.duration}
                          </span>
                        </div>

                        <h3 className="mt-2 font-display text-sm font-semibold text-[#0B1F3A]">
                          {opp.title}
                        </h3>

                        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-slate-600">
                          {opp.hostId && opp.hostName ? (
                            <button
                              type="button"
                              onClick={() => onSelectHost(opp.hostId!)}
                              className="font-medium text-teal-700 hover:underline"
                            >
                              {opp.hostName}
                            </button>
                          ) : (
                            <span>{opp.hostSector}</span>
                          )}
                          <span aria-hidden="true">·</span>
                          <span>{opp.locationLabel}</span>
                          {rem && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-medium text-slate-800">
                                {rem.remunerationType} ({rem.amountOrRange})
                              </span>
                            </>
                          )}
                        </div>

                        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-600">
                          {qa && (
                            <span className="inline-flex items-center gap-1 font-medium text-[#0B1F3A]">
                              <ShieldCheck className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                              Quality: {qa.qualityTier}
                            </span>
                          )}
                          {opp.organisationalRoles.length > 0 && (
                            <span className="inline-flex items-center gap-1">
                              <Award className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                              {opp.organisationalRoles.length} organisational role assignments
                            </span>
                          )}
                        </div>

                        <p className="mt-1.5 text-slate-500">{opp.availabilityNote}</p>

                        <div className="mt-2.5">
                          {isPublished ? (
                            <button
                              type="button"
                              onClick={() => onSelectOpportunity(opp.id)}
                              className="inline-flex items-center gap-1.5 font-semibold text-[#0B1F3A] hover:text-teal-700 hover:underline"
                            >
                              <span>View Public Paid Opportunity Details</span>
                              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          ) : (
                            <p className="text-[11px] text-slate-600">
                              Preserved as a curriculum / internal model record ({opp.publicationStatus}) — not listed in the public paid Opportunities marketplace.
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* ================================================================
            SUBSECTION 4: OUTCOMES-DOMAIN PARTICIPATION & COMPLETION
            ================================================================ */}
        <div className="rounded-md border border-slate-200 bg-white">
          <button
            type="button"
            onClick={() => toggleLayer('participation')}
            aria-expanded={openLayers.participation}
            className="flex w-full items-center justify-between gap-3 px-5 py-3.5 text-left"
          >
            <div>
              <span className="font-mono text-xs font-bold text-[#0B1F3A]">
                04. OUTCOMES-DOMAIN PARTICIPATION &amp; COMPLETION ({summaries.length})
              </span>
              <p className="text-[11px] text-slate-600">
                Sourced from the Outcomes domain (never stored as a property of individual
                opportunities).
              </p>
            </div>
            {openLayers.participation ? (
              <ChevronUp className="h-4 w-4 text-slate-500 shrink-0" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4 text-slate-500 shrink-0" aria-hidden="true" />
            )}
          </button>

          {openLayers.participation && (
            <div className="border-t border-slate-200 p-5">
              {summaries.length === 0 ? (
                <p className="text-xs text-slate-600">
                  <strong className="text-slate-800">Information not provided: </strong>
                  Aggregate experiential participation and completion figures are not recorded for
                  this programme in the Outcomes demonstration dataset.
                </p>
              ) : (
                <div className="space-y-4">
                  {summaries.map((sum) => (
                    <div
                      key={sum.id}
                      className="rounded-md border border-slate-200 bg-slate-50/50 p-4 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono font-semibold text-[#0B1F3A]">
                          {sum.reportingPeriod} · {sum.experienceType}
                        </span>
                        <span className="rounded border border-amber-200 bg-amber-50 px-2 py-0.5 font-mono text-[11px] text-amber-900">
                          {sum.evidence.verificationStatus}
                        </span>
                      </div>

                      <dl className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                        <div>
                          <dt className="text-slate-500">Eligible Learners</dt>
                          <dd className="mt-0.5 font-mono text-sm font-bold text-[#0B1F3A] tabular-nums">
                            {sum.eligibleLearners}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-slate-500">Expected</dt>
                          <dd className="mt-0.5 font-mono text-sm font-bold text-slate-800 tabular-nums">
                            {sum.expectedToParticipate}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-slate-500">Commenced</dt>
                          <dd className="mt-0.5 font-mono text-sm font-bold text-[#0B1F3A] tabular-nums">
                            {sum.commencedCount} ({sum.commencementRatePct}%)
                          </dd>
                        </div>
                        <div>
                          <dt className="text-slate-500">Completed</dt>
                          <dd className="mt-0.5 font-mono text-sm font-bold text-teal-800 tabular-nums">
                            {sum.completedCount} ({sum.completionAmongCommencedPct}%)
                          </dd>
                        </div>
                        <div>
                          <dt className="text-slate-500">Did Not Complete</dt>
                          <dd className="mt-0.5 font-mono text-sm font-bold text-slate-700 tabular-nums">
                            {sum.didNotCompleteCount}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-slate-500">Denominators</dt>
                          <dd className="mt-0.5 text-[11px] text-slate-600 tabular-nums">
                            Commenced/Eligible · Completed/Commenced
                          </dd>
                        </div>
                      </dl>

                      <p className="mt-3 border-t border-slate-200/70 pt-2.5 text-slate-700">
                        <strong className="text-slate-900">Assessment Summary: </strong>
                        {sum.assessmentSummary}
                      </p>
                    </div>
                  ))}
                  {onOpenOutcomesHub && (
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={onOpenOutcomesHub}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 hover:underline"
                      >
                        <span>Inspect Full Outcomes Domain Section E</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
