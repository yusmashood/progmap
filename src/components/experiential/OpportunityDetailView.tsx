import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Info,
  Layers,
  MapPin,
  ShieldAlert,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { COMPETENCIES, CREDENTIALS, SKILLS } from '../../data/entities';
import {
  getAssociationsForOpportunity,
  getCourseAssociationsForOpportunity,
  getHostById,
  getLifecycleBundleForOpportunity,
  getQualityProfileForOpportunity,
  getRemunerationProfileForOpportunity,
} from '../../data/experientialData';
import { EXPERIENTIAL_REQUIREMENTS, PROGRAMME_MODULES } from '../../data/programmeDetails';
import { DEMO_PROGRAMMES } from '../../data/programmes';
import {
  ExperientialLearningAssociation,
  ExperientialLearningOpportunity,
  ExperientialLearningQualityProfile,
  ExperientialLearningRemunerationProfile,
} from '../../types/programme';
import { isExternalPublicHost } from '../../data/categoryRegistry';
import {
  evaluateMarketplaceEligibility,
  PROGMAP_KNOWLEDGE_GRAPH_DOMAINS,
} from '../../utils/experientialValidation';
import { isEligiblePublicOpportunity } from '../../utils/discoveryFilters';
import { Breadcrumb } from '../Breadcrumb';
import { ProgrammeCategoryLabel } from '../discovery/ProgrammeCategoryLabel';

interface OpportunityDetailViewProps {
  opportunity: ExperientialLearningOpportunity;
  remunerationOverride?: ExperientialLearningRemunerationProfile;
  qualityOverride?: ExperientialLearningQualityProfile;
  associationsOverride?: ExperientialLearningAssociation[];
  onNavigateHome?: () => void;
  onBackToExperiential: () => void;
  onSelectProgramme: (programmeId: string) => void;
  onSelectHost: (hostId: string) => void;
}

type LifecycleTab =
  | 'publication'
  | 'applications'
  | 'participations'
  | 'assessments'
  | 'achievements'
  | 'payments';

export const OpportunityDetailView: React.FC<OpportunityDetailViewProps> = ({
  opportunity,
  remunerationOverride,
  qualityOverride,
  associationsOverride,
  onNavigateHome,
  onBackToExperiential,
  onSelectProgramme,
  onSelectHost,
}) => {
  const [lifecycleTab, setLifecycleTab] = useState<LifecycleTab>('publication');

  const host = opportunity.hostId ? getHostById(opportunity.hostId) : undefined;
  const remuneration =
    remunerationOverride ?? getRemunerationProfileForOpportunity(opportunity);
  const quality = qualityOverride ?? getQualityProfileForOpportunity(opportunity);

  const associations = useMemo(() => {
    if (associationsOverride && associationsOverride.length > 0) {
      return associationsOverride;
    }
    return getAssociationsForOpportunity(opportunity.id);
  }, [associationsOverride, opportunity.id]);

  const courseAssociations = useMemo(
    () => getCourseAssociationsForOpportunity(opportunity.id),
    [opportunity.id]
  );

  const lifecycle = useMemo(
    () => getLifecycleBundleForOpportunity(opportunity.id),
    [opportunity.id]
  );

  const marketplaceEval = useMemo(
    () => evaluateMarketplaceEligibility(opportunity, remuneration, quality),
    [opportunity, remuneration, quality]
  );

  const linkedProgrammeIds = Array.from(
    new Set([
      opportunity.programmeId,
      ...(opportunity.relatedProgrammeIds ?? []),
      ...associations.map((a) => a.programmeId),
    ])
  );
  const linkedProgrammes = linkedProgrammeIds
    .map((id) => DEMO_PROGRAMMES.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const linkedRequirements = (opportunity.relatedRequirementIds ?? [])
    .map((id) => EXPERIENTIAL_REQUIREMENTS.find((r) => r.id === id))
    .filter((r): r is NonNullable<typeof r> => Boolean(r));

  const skills = (opportunity.skillIds ?? [])
    .map((id) => SKILLS[id])
    .filter((s): s is NonNullable<typeof s> => Boolean(s));

  const competencies = (opportunity.competencyIds ?? [])
    .map((id) => COMPETENCIES[id])
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  const linkedCredentials = (opportunity.linkedCredentialIds ?? [])
    .map((id) => CREDENTIALS[id])
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  const activeGraphDomains = PROGMAP_KNOWLEDGE_GRAPH_DOMAINS.filter((d) =>
    opportunity.knowledgeGraphDomains.includes(d.domain)
  );

  const isPublished = opportunity.publicationStatus === 'Published';
  const isExternalHost = isExternalPublicHost(opportunity);
  const isPublicMarketplaceOpportunity = isEligiblePublicOpportunity(
    opportunity,
    remuneration,
    quality
  );

  if (!isPublicMarketplaceOpportunity) {
    const reasonSummary = !isExternalHost
      ? 'This record is an institution-based or on-campus curriculum learning activity rather than an externally hosted opportunity.'
      : !remuneration || !remuneration.isDirectMonetaryCompensation
      ? `This record does not offer qualifying direct monetary compensation (${remuneration?.remunerationType ?? 'Unpaid / not specified'}).`
      : opportunity.publicationStatus === 'Pending verification' || !remuneration.providerConfirmed
      ? 'This record is currently pending provider confirmation or verification and has not been published.'
      : `This record currently has a non-public status (${opportunity.publicationStatus}) and is not published as an active listing.`;

    return (
      <div className="min-h-[75vh] bg-slate-50 pb-16">
        <section className="border-b border-slate-200 bg-white">
          <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
            <Breadcrumb
              items={[
                ...(onNavigateHome
                  ? [{ label: 'Home', onClick: onNavigateHome }]
                  : [{ label: 'Home' }]),
                { label: 'Opportunities', onClick: onBackToExperiential },
                { label: 'Not Publicly Listed' },
              ]}
            />

            <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50/70 p-6">
              <div className="flex items-start gap-3">
                <ShieldAlert
                  className="mt-0.5 h-6 w-6 shrink-0 text-amber-800"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-mono text-xs font-semibold text-amber-900">
                    Non-Public Experiential Learning Record
                  </p>
                  <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#0B1F3A] sm:text-3xl">
                    This opportunity is not available in the public marketplace
                  </h1>
                  <p className="mt-3 text-sm leading-relaxed text-slate-700">{reasonSummary}</p>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    ProgMap&apos;s public Opportunities marketplace displays only published,
                    externally hosted opportunities that provide verified direct monetary
                    compensation. Underlying curriculum, unpaid, in-kind, reimbursement-only,
                    pending-verification, draft, and on-campus records are preserved in the
                    internal knowledge model to support programme requirement and learning
                    relationships.
                  </p>

                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={onBackToExperiential}
                      className="inline-flex items-center gap-1.5 rounded-md bg-teal-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-teal-800"
                    >
                      <span>Browse Public Paid Opportunities</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    {host && (
                      <button
                        type="button"
                        onClick={() => onSelectHost(host.id)}
                        className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#0B1F3A] transition-colors hover:border-teal-700 hover:text-teal-800"
                      >
                        <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>View Host Profile</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {linkedProgrammes.length > 0 && (
              <div className="mt-6 rounded-lg border border-slate-200 bg-white p-6">
                <h2 className="font-display text-base font-semibold text-[#0B1F3A]">
                  Connected Programme Details ({linkedProgrammes.length})
                </h2>
                <p className="mt-1 text-xs text-slate-600">
                  Curriculum-linked experiential learning expectations remain documented within
                  the associated programme profile below.
                </p>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {linkedProgrammes.map((prog) => (
                    <div
                      key={prog.id}
                      className="rounded-md border border-slate-200 bg-slate-50/70 p-4 text-xs"
                    >
                      <ProgrammeCategoryLabel category={prog.category} />
                      <h3 className="mt-1.5 font-semibold text-[#0B1F3A]">{prog.title}</h3>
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
              </div>
            )}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="min-h-[75vh] bg-slate-50 pb-16">
      {/* Header & Overview */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <Breadcrumb
            items={[
              ...(onNavigateHome
                ? [{ label: 'Home', onClick: onNavigateHome }]
                : [{ label: 'Home' }]),
              { label: 'Opportunities', onClick: onBackToExperiential },
              { label: opportunity.title },
            ]}
          />

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="inline-block rounded border border-teal-200 bg-teal-50 px-2.5 py-0.5 text-xs font-medium text-teal-900">
              {opportunity.experienceType}
            </span>
            <span className="inline-block rounded border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-slate-800">
              Environment: {opportunity.learningEnvironment}
            </span>
            <span className="inline-block rounded border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-slate-800">
              Delivery: {opportunity.deliveryMode}
            </span>
            <span
              className={`inline-block rounded border px-2.5 py-0.5 font-mono text-xs font-medium ${
                isPublished
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  : 'border-amber-200 bg-amber-50 text-amber-900'
              }`}
            >
              {isPublished
                ? 'Published · Public Remunerated Marketplace'
                : `Internal Knowledge Model (${opportunity.publicationStatus})`}
            </span>
            {quality && (
              <span className="inline-block rounded border border-slate-300 bg-white px-2.5 py-0.5 font-mono text-xs font-medium text-[#0B1F3A]">
                {quality.qualityTier}
              </span>
            )}
          </div>

          <h1 className="mt-3 max-w-4xl font-display text-3xl font-bold tracking-tight text-[#0B1F3A] text-balance">
            {opportunity.title}
          </h1>

          {/* Host / Primary Organisation Link */}
          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
            {host ? (
              <button
                type="button"
                onClick={() => onSelectHost(host.id)}
                className="inline-flex items-center gap-1.5 font-semibold text-teal-700 hover:underline text-left"
              >
                <Building2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{host.name}</span>
              </button>
            ) : (
              <span className="font-semibold text-slate-800">
                {opportunity.hostName ??
                  opportunity.organisationalRoles[0]?.organisationName ??
                  opportunity.hostSector}
              </span>
            )}
            {opportunity.hostType && (
              <>
                <span aria-hidden="true" className="text-slate-400">
                  ·
                </span>
                <span className="text-slate-600">{opportunity.hostType}</span>
              </>
            )}
            <span aria-hidden="true" className="text-slate-400">
              ·
            </span>
            <span className="text-slate-600">{opportunity.hostSector}</span>
          </div>

          {/* Mandatory Non-Live-Vacancy Banner */}
          <div
            role="note"
            className="mt-6 flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50/70 p-4 text-xs leading-relaxed text-amber-950"
          >
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
            <div>
              <span className="font-semibold">
                Unified ExperientialLearningOpportunity Record (Illustrative Demo):{' '}
              </span>
              This record implements Sections A–H of the ProgMap model across all learning
              environments (paid and unpaid). It is not a live job or vacancy portal, and aggregate
              learner outcomes live separately in the Outcomes domain.
            </div>
          </div>

          {/* Key Schedule & Location Metadata Grid */}
          <dl className="mt-8 grid grid-cols-1 gap-6 border-t border-slate-200 pt-6 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <dt className="text-xs font-medium text-slate-500">
                Section D · Environment &amp; Location
              </dt>
              <dd className="mt-1 flex items-start gap-1.5 text-sm font-semibold text-slate-900">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
                <span>{opportunity.locationLabel}</span>
              </dd>
              <dd className="mt-0.5 text-xs text-slate-500">{opportunity.deliveryArrangement}</dd>
            </div>

            <div>
              <dt className="text-xs font-medium text-slate-500">
                Section C · Duration (PGM-PROP-A-061)
              </dt>
              <dd className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-slate-900 tabular-nums">
                <Clock className="h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
                <span>{opportunity.requiredDuration || opportunity.duration}</span>
              </dd>
              <dd className="mt-0.5 text-xs text-slate-500">
                {opportunity.startDateLabel ?? 'Cohort-scheduled (Demo)'}
              </dd>
            </div>

            <div>
              <dt className="text-xs font-medium text-slate-500">Application Deadline</dt>
              <dd className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-slate-900 tabular-nums">
                <Calendar className="h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
                <span>{opportunity.applicationDeadline ?? 'Not applicable (Demo)'}</span>
              </dd>
              <dd className="mt-0.5 text-xs text-slate-500">
                {opportunity.deadlineCategory ?? 'Illustrative timeline'}
              </dd>
            </div>

            <div>
              <dt className="text-xs font-medium text-slate-500">
                Section G · Remuneration Classification
              </dt>
              <dd className="mt-1 text-sm font-semibold text-slate-900">
                {remuneration ? remuneration.remunerationType : 'Not specified'}
              </dd>
              <dd className="mt-0.5 text-xs text-slate-500">
                {remuneration ? remuneration.amountOrRange : opportunity.compensationOrSupport}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Main Content */}
      <div className="mx-auto mt-8 max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left Column: Sections A–H & Separate Lifecycle Records */}
          <div className="space-y-6 lg:col-span-8">
            {/* Section A & B: Identification, Learning Activities & Learning Design */}
            <section className="rounded-lg border border-slate-200 bg-white p-6">
              <p className="font-mono text-[11px] font-semibold text-teal-700">
                SECTIONS A &amp; B · IDENTIFICATION, ACTIVITIES &amp; LEARNING DESIGN
              </p>
              <h2 className="mt-1 font-display text-lg font-semibold text-[#0B1F3A]">
                Experience Description, Activities &amp; Learning Objectives
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-700">
                {opportunity.description ?? opportunity.availabilityNote}
              </p>

              {/* Controlled Learning Activities */}
              <div className="mt-4">
                <h3 className="text-xs font-semibold text-slate-600">
                  Controlled Learning Activities
                </h3>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {opportunity.learningActivities.map((act) => (
                    <span
                      key={act}
                      className="rounded border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-800"
                    >
                      {act}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-5 grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
                <div>
                  <h3 className="text-xs font-semibold text-slate-600">Learning Objectives</h3>
                  <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-700">
                    {opportunity.learningObjectives.map((obj) => (
                      <li key={obj}>· {obj}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="text-xs font-semibold text-slate-600">
                    Expected Learning Outcomes
                  </h3>
                  <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-700">
                    {opportunity.expectedLearningOutcomes.map((out) => (
                      <li key={out}>· {out}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Distinct Skills vs Competencies */}
              <div className="mt-5 grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
                <div className="rounded-md border border-slate-200 bg-slate-50/50 p-4">
                  <h3 className="text-xs font-semibold text-[#0B1F3A]">
                    Targeted Technical &amp; Applied Skills
                  </h3>
                  {skills.length > 0 ? (
                    <ul className="mt-2 space-y-1.5 text-xs">
                      {skills.map((s) => (
                        <li key={s.id}>
                          <div className="font-medium text-slate-900">{s.name}</div>
                          <div className="text-[11px] text-slate-500">{s.domain}</div>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-2 text-xs text-slate-500">Information not provided</p>
                  )}
                </div>

                <div className="rounded-md border border-slate-200 bg-slate-50/50 p-4">
                  <h3 className="text-xs font-semibold text-[#0B1F3A]">
                    Integrated Workplace Competencies
                  </h3>
                  {competencies.length > 0 ? (
                    <ul className="mt-2 space-y-1.5 text-xs">
                      {competencies.map((c) => (
                        <li key={c.id}>
                          <div className="font-medium text-slate-900">{c.name}</div>
                          <div className="text-[11px] text-slate-600">{c.standardDescription}</div>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-2 text-xs text-slate-500">Information not provided</p>
                  )}
                </div>
              </div>
            </section>

            {/* Section C: Multi-Programme Associations & Eligibility */}
            <section className="rounded-lg border border-slate-200 bg-white p-6">
              <p className="font-mono text-[11px] font-semibold text-teal-700">
                SECTION C &amp; PART 2 · PARTICIPATION &amp; PROGRAMME ASSOCIATIONS
              </p>
              <h2 className="mt-1 font-display text-lg font-semibold text-[#0B1F3A]">
                Multi-Programme Associations ({associations.length}) &amp; Eligibility
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                One shared ExperientialLearningOpportunity links to multiple programmes via separate
                ExperientialLearningAssociation records (preserving PGM-PROP-B-005/006/007 and
                PGM-PROP-A-061: requiredDuration) without duplicating the opportunity.
              </p>

              {associations.length > 0 && (
                <div className="mt-4 space-y-3">
                  {associations.map((assoc) => {
                    const prog = DEMO_PROGRAMMES.find((p) => p.id === assoc.programmeId);
                    return (
                      <div
                        key={assoc.id}
                        className="rounded-md border border-slate-200 bg-slate-50/60 p-4 text-xs"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono font-semibold text-teal-800">
                            {assoc.id} · {assoc.associationKind}
                          </span>
                          <span className="font-mono text-[11px] text-slate-600">
                            {assoc.registryPropertyRefs.join(', ')}
                          </span>
                        </div>
                        <div className="mt-1.5 font-semibold text-[#0B1F3A]">
                          {prog ? (
                            <button
                              type="button"
                              onClick={() => onSelectProgramme(prog.id)}
                              className="text-left hover:text-teal-700 hover:underline"
                            >
                              {prog.title} ({prog.code})
                            </button>
                          ) : (
                            assoc.programmeId
                          )}
                        </div>
                        <p className="mt-1 text-slate-700">{assoc.programmeSpecificRelevance}</p>
                        <dl className="mt-2 grid gap-2 border-t border-slate-200/70 pt-2 sm:grid-cols-3">
                          <div>
                            <dt className="text-slate-500">Required Duration</dt>
                            <dd className="font-medium text-slate-900">{assoc.requiredDuration}</dd>
                          </div>
                          <div>
                            <dt className="text-slate-500">Places Allocation</dt>
                            <dd className="font-medium text-slate-900">
                              {assoc.availableLearnerPlacesAllocation ??
                                opportunity.availablePositions ??
                                'Shared cohort'}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-slate-500">Programme Eligibility</dt>
                            <dd className="text-slate-700">{assoc.programmeSpecificEligibility}</dd>
                          </div>
                        </dl>
                      </div>
                    );
                  })}
                </div>
              )}

              {courseAssociations.length > 0 && (
                <div className="mt-4 rounded-md border border-teal-200/70 bg-teal-50/40 p-3.5 text-xs">
                  <div className="font-semibold text-[#0B1F3A]">
                    Optional Course-Level Associations (CourseLearningAssociation)
                  </div>
                  <ul className="mt-2 space-y-1">
                    {courseAssociations.map((ca) => {
                      const mod = PROGRAMME_MODULES.find((m) => m.id === ca.courseOrModuleId);
                      return (
                        <li key={ca.id} className="text-slate-700">
                          <span className="font-mono font-semibold text-teal-800">
                            {mod ? `${mod.code} — ${mod.title}` : ca.courseOrModuleId}
                          </span>
                          : {ca.integrationNote} ({ca.creditAlignment})
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}

              <dl className="mt-4 grid gap-4 border-t border-slate-100 pt-4 text-xs sm:grid-cols-2">
                <div>
                  <dt className="font-semibold text-slate-500">Minimum Programme Stage</dt>
                  <dd className="mt-1 text-slate-800">
                    {opportunity.eligibility?.minProgrammeStage ?? 'Information not provided'}
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-slate-500">Required Background</dt>
                  <dd className="mt-1 text-slate-800">
                    {opportunity.eligibility?.requiredBackground ?? 'Information not provided'}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="font-semibold text-slate-500">
                    Application Instructions &amp; Additional Conditions
                  </dt>
                  <dd className="mt-1 text-slate-700">
                    {opportunity.eligibility?.additionalConditions} ·{' '}
                    {opportunity.applicationInstructions}
                  </dd>
                </div>
              </dl>
            </section>

            {/* Sections D, E, F: Environment, Supervision, Safety, Assessment & Credentials */}
            <section className="rounded-lg border border-slate-200 bg-white p-6">
              <p className="font-mono text-[11px] font-semibold text-teal-700">
                SECTIONS D, E &amp; F · ENVIRONMENT, SUPERVISION, SAFETY &amp; ASSESSMENT
              </p>
              <h2 className="mt-1 font-display text-lg font-semibold text-[#0B1F3A]">
                Delivery Environment, Safeguarding &amp; Assessment Design
              </h2>
              <dl className="mt-4 grid gap-4 text-xs sm:grid-cols-2">
                <div>
                  <dt className="font-semibold text-slate-500">
                    Learning Environment &amp; Delivery Mode
                  </dt>
                  <dd className="mt-1 text-slate-900">
                    {opportunity.learningEnvironment} · {opportunity.deliveryMode}
                  </dd>
                  <dd className="mt-0.5 text-slate-600">{opportunity.deliveryArrangement}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-slate-500">
                    Equipment / Facility Requirements
                  </dt>
                  <dd className="mt-1 text-slate-700">
                    {opportunity.equipmentOrFacilityRequirements ?? 'Information not provided'}
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-slate-500">Supervision Model</dt>
                  <dd className="mt-1 text-slate-800">{opportunity.supervisionModel}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-slate-500">Learner Support Arrangements</dt>
                  <dd className="mt-1 text-slate-800">{opportunity.learnerSupportArrangements}</dd>
                </div>
                <div className="sm:col-span-2 rounded-md border border-slate-200 bg-slate-50 p-3">
                  <dt className="font-semibold text-[#0B1F3A]">Safety &amp; Safeguarding</dt>
                  <dd className="mt-1 text-slate-700">{opportunity.safetyAndSafeguarding}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-slate-500">Assessment Method</dt>
                  <dd className="mt-1 text-slate-800">{opportunity.assessmentMethod}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-slate-500">
                    Completion Condition &amp; Required Evidence
                  </dt>
                  <dd className="mt-1 text-slate-800">
                    {opportunity.completionCondition} · Evidence: {opportunity.evidenceRequired}
                  </dd>
                </div>
                {linkedCredentials.length > 0 && (
                  <div className="sm:col-span-2">
                    <dt className="font-semibold text-slate-500">Linked Credentials</dt>
                    <dd className="mt-1 flex flex-wrap gap-2">
                      {linkedCredentials.map((cred) => (
                        <span
                          key={cred.id}
                          className="rounded border border-teal-200 bg-teal-50 px-2 py-0.5 font-medium text-teal-900"
                        >
                          {cred.name} ({cred.awardingOrganisation})
                        </span>
                      ))}
                    </dd>
                  </div>
                )}
              </dl>
            </section>

            {/* Section G: Remuneration Profile & Marketplace Eligibility Diagnostics */}
            <section className="rounded-lg border border-slate-200 bg-white p-6">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-mono text-[11px] font-semibold text-teal-700">
                    SECTION G &amp; PART 4 · REMUNERATION &amp; MARKETPLACE GATE
                  </p>
                  <h2 className="mt-1 font-display text-lg font-semibold text-[#0B1F3A]">
                    ExperientialLearningRemunerationProfile &amp; Public Marketplace Check
                  </h2>
                </div>
                <span
                  className={`inline-flex items-center gap-1 rounded border px-2.5 py-1 font-mono text-xs font-semibold ${
                    marketplaceEval.isEligibleForPublicMarketplace
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                      : 'border-amber-200 bg-amber-50 text-amber-900'
                  }`}
                >
                  {marketplaceEval.isEligibleForPublicMarketplace ? (
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>
                    {marketplaceEval.isEligibleForPublicMarketplace
                      ? 'Eligible for Public Remunerated Marketplace'
                      : 'Internal Knowledge Model Only'}
                  </span>
                </span>
              </div>

              {remuneration && (
                <dl className="mt-4 grid gap-3 rounded-md border border-slate-200 bg-slate-50/70 p-4 text-xs sm:grid-cols-3">
                  <div>
                    <dt className="text-slate-500">Remuneration Type</dt>
                    <dd className="mt-0.5 font-semibold text-[#0B1F3A]">
                      {remuneration.remunerationType}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Direct Monetary Compensation?</dt>
                    <dd className="mt-0.5 font-semibold text-slate-900">
                      {remuneration.isDirectMonetaryCompensation ? 'Yes (Qualifying)' : 'No'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Amount / Range &amp; Frequency</dt>
                    <dd className="mt-0.5 font-medium text-slate-900">
                      {remuneration.amountOrRange} · {remuneration.paymentFrequencyOrBasis}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Payer Organisation</dt>
                    <dd className="mt-0.5 font-medium text-slate-900">
                      {remuneration.payerOrganisationName}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Defined Learner Entitlement?</dt>
                    <dd className="mt-0.5 font-medium text-slate-900">
                      {remuneration.hasDefinedLearnerEntitlement ? 'Yes' : 'No'} · Provider confirmed:{' '}
                      {remuneration.providerConfirmed ? 'Yes' : 'Pending'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Payment Terms</dt>
                    <dd className="mt-0.5 text-slate-700">{remuneration.paymentTerms}</dd>
                  </div>
                  <div className="sm:col-span-3 border-t border-slate-200/70 pt-2 text-slate-600">
                    <strong className="text-slate-800">Classification Note: </strong>
                    {remuneration.classificationNote}
                  </div>
                </dl>
              )}

              {/* 8 Marketplace Eligibility Checks */}
              <div className="mt-4">
                <h3 className="text-xs font-semibold text-[#0B1F3A]">
                  8-Point Public Remunerated Marketplace Eligibility Evaluation
                </h3>
                <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                  {marketplaceEval.checks.map((chk) => (
                    <li
                      key={chk.criterionId}
                      className={`rounded border p-2.5 text-xs ${
                        chk.passed
                          ? 'border-emerald-200/80 bg-emerald-50/40'
                          : 'border-amber-200/80 bg-amber-50/40'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-semibold text-[#0B1F3A]">
                          {chk.criterionId}
                        </span>
                        <span
                          className={`font-mono text-[11px] font-semibold ${
                            chk.passed ? 'text-emerald-800' : 'text-amber-900'
                          }`}
                        >
                          {chk.passed ? 'PASS' : 'BLOCKED'}
                        </span>
                      </div>
                      <div className="mt-1 font-medium text-slate-900">{chk.label}</div>
                      <div className="mt-0.5 text-[11px] text-slate-600">{chk.reason}</div>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {/* Section H: Quality Assurance Profile */}
            {quality && (
              <section className="rounded-lg border border-slate-200 bg-white p-6">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-[11px] font-semibold text-teal-700">
                      SECTION H &amp; PART 7 · QUALITY ASSURANCE PROFILE
                    </p>
                    <h2 className="mt-1 font-display text-lg font-semibold text-[#0B1F3A]">
                      ExperientialLearningQualityProfile
                    </h2>
                  </div>
                  <span className="rounded border border-slate-300 bg-slate-50 px-2.5 py-1 font-mono text-xs font-semibold text-[#0B1F3A]">
                    {quality.qualityTier}
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-slate-600">{quality.reviewerNote}</p>

                <dl className="mt-4 grid gap-3 text-xs sm:grid-cols-3">
                  <div>
                    <dt className="text-slate-500">Supervision Standard</dt>
                    <dd className="mt-0.5 font-medium text-slate-900">
                      {quality.supervisionRatioOrStandard}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Monitoring Mechanism</dt>
                    <dd className="mt-0.5 font-medium text-slate-900">
                      {quality.qualityMonitoringMechanism}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Verification Origin</dt>
                    <dd className="mt-0.5 font-medium text-slate-900">
                      {quality.verifiedBy ?? `Provider-declared (${quality.providerDeclaredAt})`}
                    </dd>
                  </div>
                </dl>

                <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                  {quality.dimensionChecks.map((dim) => (
                    <div
                      key={dim.dimension}
                      className="rounded border border-slate-200 bg-slate-50/60 p-2.5 text-[11px]"
                    >
                      <div className="font-semibold text-[#0B1F3A]">{dim.label}</div>
                      <div className="mt-0.5 font-mono text-teal-800">{dim.status}</div>
                      <p className="mt-1 text-slate-600">{dim.evidenceSummary}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Part 6: Separate Lifecycle & Transactional Records */}
            <section className="rounded-lg border border-slate-200 bg-white p-6">
              <p className="font-mono text-[11px] font-semibold text-teal-700">
                PART 6 · SEPARATE LIFECYCLE &amp; TRANSACTIONAL RECORDS
              </p>
              <h2 className="mt-1 font-display text-lg font-semibold text-[#0B1F3A]">
                Publication, Application, Participation, Assessment, Achievement &amp; Payout Logs
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Transactional events and actual payment performance are stored in separate models
                outside ExperientialLearningOpportunity.
              </p>

              <div className="mt-4 flex flex-wrap gap-1.5 border-b border-slate-200 pb-3">
                {(
                  [
                    ['publication', 'Publication'],
                    ['applications', `Applications (${lifecycle.applications.length})`],
                    ['participations', `Participations (${lifecycle.participations.length})`],
                    ['assessments', `Assessments (${lifecycle.assessments.length})`],
                    ['achievements', `Achievements (${lifecycle.achievements.length})`],
                    ['payments', `Payment Performance (${lifecycle.paymentPerformances.length})`],
                  ] as [LifecycleTab, string][]
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setLifecycleTab(key)}
                    className={`rounded border px-3 py-1.5 text-xs font-medium transition-colors ${
                      lifecycleTab === key
                        ? 'border-[#0B1F3A] bg-[#0B1F3A] text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="mt-4 text-xs">
                {lifecycleTab === 'publication' && (
                  lifecycle.publication ? (
                    <dl className="grid gap-3 rounded border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2">
                      <div>
                        <dt className="text-slate-500">Publication Channel</dt>
                        <dd className="font-semibold text-[#0B1F3A]">
                          {lifecycle.publication.channel}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-slate-500">Status &amp; Gate Passed?</dt>
                        <dd className="font-mono font-semibold text-teal-800">
                          {lifecycle.publication.status} ·{' '}
                          {lifecycle.publication.eligibilityPassed ? 'Eligible' : 'Blocked'}
                        </dd>
                      </div>
                      <div className="sm:col-span-2">
                        <dt className="text-slate-500">Eligibility Summary</dt>
                        <dd className="text-slate-700">{lifecycle.publication.eligibilitySummary}</dd>
                      </div>
                    </dl>
                  ) : (
                    <p className="text-slate-500">
                      Session / unsubmitted record — no publication audit entry recorded yet.
                    </p>
                  )
                )}

                {lifecycleTab === 'applications' && (
                  lifecycle.applications.length > 0 ? (
                    <div className="space-y-2.5">
                      {lifecycle.applications.map((app) => (
                        <div key={app.id} className="rounded border border-slate-200 bg-slate-50 p-3">
                          <div className="flex justify-between font-mono font-semibold text-[#0B1F3A]">
                            <span>{app.id} · {app.applicantCohortRef}</span>
                            <span className="text-teal-800">{app.applicationStatus}</span>
                          </div>
                          <p className="mt-1 text-slate-600">
                            Submitted {app.submittedDate} · Association {app.associationId} · {app.notes}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-slate-500">No anonymised sample application records for this opportunity.</p>
                  )
                )}

                {lifecycleTab === 'participations' && (
                  lifecycle.participations.length > 0 ? (
                    <div className="space-y-2.5">
                      {lifecycle.participations.map((part) => (
                        <div key={part.id} className="rounded border border-slate-200 bg-slate-50 p-3">
                          <div className="flex justify-between font-mono font-semibold text-[#0B1F3A]">
                            <span>{part.id} · {part.cohortRef}</span>
                            <span className="text-teal-800">{part.participationStatus}</span>
                          </div>
                          <p className="mt-1 text-slate-600">
                            {part.attendanceOrHoursLogged} · Check-ins: {part.supervisionCheckInsCompleted} · {part.note}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-slate-500">No sample participation logs recorded for this opportunity.</p>
                  )
                )}

                {lifecycleTab === 'assessments' && (
                  lifecycle.assessments.length > 0 ? (
                    <div className="space-y-2.5">
                      {lifecycle.assessments.map((asmt) => (
                        <div key={asmt.id} className="rounded border border-slate-200 bg-slate-50 p-3">
                          <div className="flex justify-between font-mono font-semibold text-[#0B1F3A]">
                            <span>{asmt.id} · {asmt.assessmentOrganisationName}</span>
                            <span className="text-teal-800">{asmt.outcome}</span>
                          </div>
                          <p className="mt-1 text-slate-600">
                            {asmt.assessmentMethod} · Evidence: {asmt.evidenceSubmitted} ({asmt.assessmentDate})
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-slate-500">No sample assessment records for this opportunity.</p>
                  )
                )}

                {lifecycleTab === 'achievements' && (
                  lifecycle.achievements.length > 0 ? (
                    <div className="space-y-2.5">
                      {lifecycle.achievements.map((ach) => (
                        <div key={ach.id} className="rounded border border-slate-200 bg-slate-50 p-3">
                          <div className="flex justify-between font-mono font-semibold text-[#0B1F3A]">
                            <span>{ach.id} · {ach.cohortRef}</span>
                            <span className="text-teal-800">{ach.achievementStatus}</span>
                          </div>
                          <p className="mt-1 text-slate-600">
                            Verified skills: {ach.verifiedSkillIds.length} · Verified competencies:{' '}
                            {ach.verifiedCompetencyIds.length} · Verification: {ach.verificationStatus}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-slate-500">No sample achievement records for this opportunity.</p>
                  )
                )}

                {lifecycleTab === 'payments' && (
                  lifecycle.paymentPerformances.length > 0 ? (
                    <div className="space-y-2.5">
                      {lifecycle.paymentPerformances.map((pay) => (
                        <div key={pay.id} className="rounded border border-slate-200 bg-slate-50 p-3">
                          <div className="flex justify-between font-mono font-semibold text-[#0B1F3A]">
                            <span>{pay.payerOrganisationName}</span>
                            <span className="text-amber-900">{pay.disbursementStatus}</span>
                          </div>
                          <p className="mt-1 text-slate-700">
                            Declared: {pay.declaredRemunerationSummary} · Actual: {pay.onTimePaymentRateNote}
                          </p>
                          {pay.discrepancyNote && (
                            <p className="mt-1 text-slate-600">Note: {pay.discrepancyNote}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-slate-500">
                      No payment performance record logged (declared remuneration remains separate from
                      observed payout execution).
                    </p>
                  )
                )}
              </div>
            </section>
          </div>

          {/* Right Column: Organisational Roles (Part 3), Host, Programmes, Requirements, Knowledge Graph */}
          <div className="space-y-6 lg:col-span-4">
            {/* Part 3: Organisational Roles */}
            <section className="rounded-lg border border-slate-200 bg-white p-6">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-teal-700" aria-hidden="true" />
                <h2 className="font-display text-base font-semibold text-[#0B1F3A]">
                  Organisational Roles ({opportunity.organisationalRoles.length})
                </h2>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Explicitly separates Publisher, Learning Provider, Host, Supervisor, Assessor,
                Payer, and Partner organisations.
              </p>
              <ul className="mt-3 space-y-2.5 text-xs">
                {opportunity.organisationalRoles.map((r) => (
                  <li key={r.id} className="rounded border border-slate-200 bg-slate-50 p-3">
                    <div className="font-mono text-[11px] font-semibold text-teal-800">{r.role}</div>
                    <div className="mt-0.5 font-semibold text-[#0B1F3A]">{r.organisationName}</div>
                    <div className="text-[11px] text-slate-500">{r.organisationType}</div>
                    <p className="mt-1 text-slate-600">{r.responsibilityNote}</p>
                  </li>
                ))}
              </ul>
            </section>

            {/* Host Card */}
            <section className="rounded-lg border border-slate-200 bg-white p-6">
              <h2 className="font-display text-base font-semibold text-[#0B1F3A]">
                Host / Delivery Facility
              </h2>
              {host ? (
                <div className="mt-3 space-y-2.5 text-xs">
                  <div className="font-semibold text-slate-900">{host.name}</div>
                  <div className="text-slate-600">
                    {host.organisationType} · {host.industry}
                  </div>
                  <div className="text-slate-500">
                    {host.location.city}, {host.location.state}, {host.location.country}
                  </div>
                  <p className="leading-relaxed text-slate-600">{host.description}</p>
                  <button
                    type="button"
                    onClick={() => onSelectHost(host.id)}
                    className="inline-flex items-center gap-1.5 font-semibold text-teal-700 hover:underline pt-1"
                  >
                    <span>View Host Organisation Profile</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <p className="mt-2 text-xs text-slate-600">
                  Delivered by {opportunity.organisationalRoles[0]?.organisationName ?? opportunity.hostSector}.
                </p>
              )}
            </section>

            {/* Related Programmes */}
            <section className="rounded-lg border border-slate-200 bg-white p-6">
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-teal-700" aria-hidden="true" />
                <h2 className="font-display text-base font-semibold text-[#0B1F3A]">
                  Connected Programmes ({linkedProgrammes.length})
                </h2>
              </div>
              <div className="mt-3 space-y-3">
                {linkedProgrammes.map((prog) => (
                  <div
                    key={prog.id}
                    className="rounded-md border border-slate-200 bg-slate-50/60 p-3.5 text-xs"
                  >
                    <ProgrammeCategoryLabel category={prog.category} />
                    <div className="mt-2 font-mono text-[11px] text-slate-500">{prog.code}</div>
                    <h3 className="mt-0.5 font-semibold text-[#0B1F3A]">{prog.title}</h3>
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
            </section>

            {/* Related Requirements */}
            <section className="rounded-lg border border-slate-200 bg-white p-6">
              <h2 className="font-display text-base font-semibold text-[#0B1F3A]">
                Linked Programme Requirements ({linkedRequirements.length})
              </h2>
              {linkedRequirements.length > 0 ? (
                <ul className="mt-3 space-y-2.5 text-xs">
                  {linkedRequirements.map((req) => (
                    <li key={req.id} className="rounded border border-slate-200 bg-slate-50 p-3">
                      <div className="font-mono text-[11px] text-teal-800">
                        {req.id} · {req.obligation}
                      </div>
                      <div className="mt-0.5 font-semibold text-[#0B1F3A]">{req.title}</div>
                      <div className="mt-1 text-slate-600">
                        {req.requiredDuration} · {req.timing}
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-xs text-slate-500">
                  Enrichment / optional association (no mandatory requirement link required).
                </p>
              )}
            </section>

            {/* Part 10: CTDL & Schema.org Knowledge Graph Domains + Evidence */}
            <section className="rounded-lg border border-slate-200 bg-white p-6">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-teal-700" aria-hidden="true" />
                <h2 className="font-display text-base font-semibold text-[#0B1F3A]">
                  Knowledge Graph &amp; Verification
                </h2>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {activeGraphDomains.map((d) => (
                  <span
                    key={d.domain}
                    className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[11px] text-[#0B1F3A]"
                    title={d.summary}
                  >
                    Domain {d.domain}: {d.name}
                  </span>
                ))}
              </div>
              {opportunity.evidence && (
                <dl className="mt-4 space-y-2 border-t border-slate-100 pt-3 text-xs">
                  <div>
                    <dt className="text-slate-500">Source Organisation</dt>
                    <dd className="font-medium text-slate-800">
                      {opportunity.evidence.sourceOrganisation}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Verification Status</dt>
                    <dd className="font-medium text-amber-900">
                      {opportunity.evidence.verificationStatus}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Reviewer Note</dt>
                    <dd className="text-slate-600">{opportunity.evidence.reviewerNote}</dd>
                  </div>
                </dl>
              )}
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};
