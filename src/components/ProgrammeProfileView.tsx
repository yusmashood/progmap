import React, { useMemo, useState } from 'react';
import { ArrowLeft, Check, Compass, Info, Plus } from 'lucide-react';
import { getProgrammeProfileBundle } from '../data/programmeDetails';
import { Programme } from '../types/programme';
import { Breadcrumb } from './Breadcrumb';
import { ProgrammeCategoryLabel } from './discovery/ProgrammeCategoryLabel';
import { CareerPathwaysSection } from './profile/CareerPathwaysSection';
import { CredentialsSection } from './profile/CredentialsSection';
import { CurriculumStructureSection } from './profile/CurriculumStructureSection';
import { EntryOutcomesSourcesSection } from './profile/EntryOutcomesSourcesSection';
import { ExperientialProfileSection } from './profile/ExperientialProfileSection';
import { LearningOutcomesSection } from './profile/LearningOutcomesSection';

interface ProgrammeProfileViewProps {
  programme: Programme;
  isCompared: boolean;
  onNavigateHome?: () => void;
  onBack: () => void;
  onToggleCompare: (programmeId: string) => void;
  onOpenCompare: () => void;
  onExploreTerm: (searchTerm: string) => void;
  onSelectProgramme: (programmeId: string) => void;
  onOpenExperientialHub: () => void;
  onOpenOutcomesHub?: () => void;
  onSelectOpportunity: (opportunityId: string) => void;
  onSelectHost: (hostId: string) => void;
}

type ProfileTab =
  | 'all'
  | 'learning'
  | 'credentials'
  | 'experiential'
  | 'governance';

const PROFILE_TABS: { id: ProfileTab; label: string }[] = [
  { id: 'all', label: 'All Sections (A–J)' },
  { id: 'learning', label: 'Learning & Skills (B)' },
  { id: 'credentials', label: 'Credentials & Structure (C–E)' },
  { id: 'experiential', label: 'Experiential & Careers (F–G)' },
  { id: 'governance', label: 'Entry, Outcomes & Sources (H–J)' },
];

export const ProgrammeProfileView: React.FC<ProgrammeProfileViewProps> = ({
  programme,
  isCompared,
  onNavigateHome,
  onBack,
  onToggleCompare,
  onOpenCompare,
  onExploreTerm,
  onSelectProgramme,
  onOpenExperientialHub,
  onOpenOutcomesHub,
  onSelectOpportunity,
  onSelectHost,
}) => {
  const [activeTab, setActiveTab] = useState<ProfileTab>('all');

  const bundle = useMemo(
    () =>
      getProgrammeProfileBundle(
        programme.id,
        programme.outcomesData,
        programme.category,
        programme.providerId,
        Boolean(programme.experientialLearning)
      ),
    [programme]
  );

  return (
    <div className="bg-slate-50 pb-16">
      {/* Section A: Programme Identity and Overview */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          {/* Breadcrumb & Primary Actions */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Breadcrumb
              items={[
                ...(onNavigateHome
                  ? [{ label: 'Home', onClick: onNavigateHome }]
                  : [{ label: 'Home' }]),
                { label: 'Programmes', onClick: onBack },
                { label: programme.title },
              ]}
            />

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onExploreTerm(programme.disciplineArea)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
              >
                <Compass className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                <span>Explore Related Programmes</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleCompare(programme.id)}
                aria-pressed={isCompared}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-md border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  isCompared
                    ? 'border-teal-600 bg-teal-50 text-teal-800'
                    : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
                }`}
              >
                {isCompared ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>In Comparison</span>
                  </>
                ) : (
                  <>
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add to Compare</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onOpenCompare}
                className="inline-flex min-h-[40px] items-center rounded-md bg-[#0B1F3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#132E53] transition-colors whitespace-nowrap shrink-0"
              >
                Compare View
              </button>
            </div>
          </div>

          {/* Identity Metadata */}
          <div className="mt-6 flex flex-wrap items-center gap-2.5 text-xs text-slate-500">
            <ProgrammeCategoryLabel category={programme.category} />
            <span className="font-mono font-medium text-slate-700">
              ID: {programme.id} · {programme.code}
            </span>
            <span aria-hidden="true">·</span>
            <span>{programme.status}</span>
            <span aria-hidden="true">·</span>
            <span>Last updated: {programme.lastUpdated}</span>
          </div>

          <h1 className="mt-3 max-w-4xl font-display text-3xl font-bold tracking-tight text-[#0B1F3A] sm:text-4xl text-balance">
            {programme.title}
          </h1>

          {/* Clickable Provider Relationship */}
          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
            <button
              type="button"
              onClick={() => onExploreTerm(programme.providerName)}
              className="font-semibold text-teal-700 hover:underline text-left"
            >
              {programme.providerName}
            </button>
            <span aria-hidden="true" className="text-slate-400">
              ·
            </span>
            <span className="text-slate-600">{programme.providerType}</span>
          </div>

          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-slate-600">
            {programme.description}
          </p>

          {/* Visible Illustrative Demonstration Data Banner */}
          {programme.isDemonstrationData && (
            <div
              role="note"
              className="mt-6 flex items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-700"
            >
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
              <div>
                <span className="font-semibold text-[#0B1F3A]">
                  Illustrative Demonstration Data:{' '}
                </span>
                {programme.dataSourceNote}
              </div>
            </div>
          )}

          {/* Overview Specification Grid */}
          <dl className="mt-8 grid grid-cols-1 gap-6 border-t border-slate-200 pt-6 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <dt className="text-xs font-medium text-slate-500">Discipline Area</dt>
              <dd className="mt-1 text-sm font-semibold text-slate-900">
                {programme.disciplineArea}
              </dd>
              <dd className="mt-0.5 text-xs text-slate-500">
                {programme.qualificationLevel
                  ? `Qualification: ${programme.qualificationLevel}`
                  : 'Non-academic qualification track'}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">Duration &amp; Study Mode</dt>
              <dd className="mt-1 text-sm font-semibold text-slate-900 tabular-nums">
                {programme.duration}
              </dd>
              <dd className="mt-0.5 text-xs text-slate-500">{programme.studyMode}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">Location</dt>
              <dd className="mt-1 text-sm font-semibold text-slate-900">
                {programme.location.city}, {programme.location.state}
              </dd>
              <dd className="mt-0.5 text-xs text-slate-500">{programme.location.country}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">Illustrative Entry Summary</dt>
              <dd className="mt-1 text-xs leading-relaxed text-slate-700">
                {programme.entryRequirements}
              </dd>
            </div>
          </dl>

          {/* Profile Section Filter Tabs */}
          <div
            role="tablist"
            aria-label="Programme profile sections"
            className="mt-8 flex flex-wrap gap-2 border-t border-slate-200 pt-5"
          >
            {PROFILE_TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`min-h-[38px] rounded-md border px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-[#0B1F3A] bg-[#0B1F3A] text-white'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Profile Content Stack */}
      <div className="mx-auto mt-8 max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
        {(activeTab === 'all' || activeTab === 'learning') && (
          <LearningOutcomesSection
            learningOutcomes={bundle.learningOutcomes}
            skillsLookup={bundle.skillsLookup}
            competenciesLookup={bundle.competenciesLookup}
            onExploreSkill={onExploreTerm}
          />
        )}

        {(activeTab === 'all' || activeTab === 'credentials') && (
          <>
            <CredentialsSection
              programme={programme}
              credentialRelationships={bundle.credentialRelationships}
              onExploreCredential={onExploreTerm}
              onExploreProvider={onExploreTerm}
            />
            <CurriculumStructureSection
              modules={bundle.modules}
              learningOutcomes={bundle.learningOutcomes}
              skillsLookup={bundle.skillsLookup}
              competenciesLookup={bundle.competenciesLookup}
            />
          </>
        )}

        {(activeTab === 'all' || activeTab === 'experiential') && (
          <>
            <ExperientialProfileSection
              requirements={bundle.experientialRequirements}
              provisions={bundle.experientialProvisions}
              associations={bundle.experientialAssociations}
              courseAssociations={bundle.courseLearningAssociations}
              modules={bundle.modules}
              opportunities={bundle.experientialOpportunities}
              summaries={bundle.experientialSummaries}
              skillsLookup={bundle.skillsLookup}
              competenciesLookup={bundle.competenciesLookup}
              onOpenExperientialHub={onOpenExperientialHub}
              onOpenOutcomesHub={onOpenOutcomesHub}
              onSelectOpportunity={onSelectOpportunity}
              onSelectHost={onSelectHost}
            />
            <CareerPathwaysSection
              programme={programme}
              occupations={bundle.occupations}
              industries={bundle.industries}
              onExploreTerm={onExploreTerm}
              onSelectProgramme={onSelectProgramme}
            />
          </>
        )}

        {(activeTab === 'all' || activeTab === 'governance') && (
          <EntryOutcomesSourcesSection
            programme={programme}
            achievements={bundle.achievements}
            outcomeSummary={bundle.outcomeSummary}
            evidence={bundle.evidence}
            verifications={bundle.verifications}
            onOpenOutcomesHub={onOpenOutcomesHub}
          />
        )}
      </div>
    </div>
  );
};
