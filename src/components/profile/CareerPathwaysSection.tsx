import React from 'react';
import { ArrowRight, Info } from 'lucide-react';
import { DEMO_PROGRAMMES } from '../../data/programmes';
import {
  Industry,
  Occupation,
  Programme,
  ProgrammeIndustryRelationship,
  ProgrammeOccupationRelationship,
} from '../../types/programme';
import { ProgrammeCategoryLabel } from '../discovery/ProgrammeCategoryLabel';

interface CareerPathwaysSectionProps {
  programme: Programme;
  occupations: {
    relationship: ProgrammeOccupationRelationship;
    occupation: Occupation;
  }[];
  industries: {
    relationship: ProgrammeIndustryRelationship;
    industry: Industry;
  }[];
  onExploreTerm: (term: string) => void;
  onSelectProgramme: (programmeId: string) => void;
}

export const CareerPathwaysSection: React.FC<CareerPathwaysSectionProps> = ({
  programme,
  occupations,
  industries,
  onExploreTerm,
  onSelectProgramme,
}) => {
  const relatedProgrammes = programme.relatedProgrammeIds
    .map((id) => DEMO_PROGRAMMES.find((p) => p.id === id))
    .filter((p): p is Programme => Boolean(p));

  return (
    <section
      id="section-careers"
      className="rounded-lg border border-slate-200 bg-white p-6 sm:p-8"
    >
      <div className="border-b border-slate-100 pb-4">
        <p className="text-xs font-medium text-teal-700">
          Section G · Occupations, Industries &amp; Connected Pathways
        </p>
        <h2 className="mt-1 font-display text-xl font-semibold text-[#0B1F3A]">
          Career Opportunities
        </h2>
      </div>

      {/* Explicit Pathway vs Guarantee Notice */}
      <div className="mt-5 flex items-start gap-2.5 rounded-md border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-700">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
        <p>
          Career connections represent <strong className="text-[#0B1F3A]">potential pathways</strong>{' '}
          based on curriculum and competency mapping—not guaranteed employment outcomes.
        </p>
      </div>

      {/* Connected Occupations */}
      <div className="mt-6">
        <h3 className="text-xs font-semibold tracking-wide text-slate-500">
          Related Occupations &amp; Progression
        </h3>
        <div className="mt-3 divide-y divide-slate-100 border border-slate-200 rounded-md">
          {occupations.map(({ relationship, occupation }) => {
            if (!occupation) return null;
            return (
              <div key={occupation.id} className="p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onExploreTerm(occupation.title)}
                    className="text-left font-display text-base font-semibold text-[#0B1F3A] hover:text-teal-700 transition-colors"
                  >
                    {occupation.title}
                  </button>
                  <span className="font-mono text-xs text-teal-700">
                    {relationship.pathwayRelevance}
                  </span>
                </div>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">
                  {occupation.roleDescription}
                </p>
                <div className="mt-2 text-xs text-slate-500">
                  <strong className="text-slate-700">Potential progression:</strong>{' '}
                  {occupation.typicalProgression}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Relevant Industries */}
      <div className="mt-7 border-t border-slate-100 pt-6">
        <h3 className="text-xs font-semibold tracking-wide text-slate-500">Relevant Industries</h3>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          {industries.map(({ relationship, industry }) => {
            if (!industry) return null;
            return (
              <button
                key={industry.id}
                type="button"
                onClick={() => onExploreTerm(industry.name)}
                className="rounded-md border border-slate-200 bg-slate-50/60 p-4 text-left hover:border-teal-600 transition-colors"
              >
                <div className="text-sm font-semibold text-[#0B1F3A]">{industry.name}</div>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {relationship.relevanceNote}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Related Occupational, Professional & Certification Programmes */}
      {relatedProgrammes.length > 0 && (
        <div className="mt-7 border-t border-slate-100 pt-6">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-semibold tracking-wide text-slate-500">
              Related Programmes &amp; Certification Pathways
            </h3>
            <button
              type="button"
              onClick={() => onExploreTerm(programme.disciplineArea)}
              className="text-xs font-semibold text-teal-700 hover:underline"
            >
              Explore Related Programmes →
            </button>
          </div>
          <div className="mt-3 grid gap-4 md:grid-cols-2">
            {relatedProgrammes.map((rel) => (
              <button
                key={rel.id}
                type="button"
                onClick={() => onSelectProgramme(rel.id)}
                className="flex items-center justify-between gap-3 rounded-md border border-slate-200 bg-white p-4 text-left hover:border-teal-600 transition-colors"
              >
                <div>
                  <ProgrammeCategoryLabel category={rel.category} />
                  <div className="mt-2 text-sm font-semibold text-[#0B1F3A]">{rel.title}</div>
                  <div className="mt-0.5 text-xs text-slate-500">
                    {rel.providerName} · {rel.duration}
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
