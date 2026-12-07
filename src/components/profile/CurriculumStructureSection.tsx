import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import {
  Competency,
  CourseOrModule,
  ProgrammeLearningOutcome,
  Skill,
} from '../../types/programme';

interface CurriculumStructureSectionProps {
  modules: CourseOrModule[];
  learningOutcomes: ProgrammeLearningOutcome[];
  skillsLookup: Record<string, Skill>;
  competenciesLookup: Record<string, Competency>;
}

export const CurriculumStructureSection: React.FC<CurriculumStructureSectionProps> = ({
  modules,
  learningOutcomes,
  skillsLookup,
  competenciesLookup,
}) => {
  const [expandedIds, setExpandedIds] = useState<string[]>(() =>
    modules.length > 0 ? [modules[0].id] : []
  );

  const toggleModule = (id: string) => {
    setExpandedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <section
      id="section-structure"
      className="rounded-lg border border-slate-200 bg-white p-6 sm:p-8"
    >
      <div className="border-b border-slate-100 pb-4">
        <p className="text-xs font-medium text-teal-700">Section E · Courses &amp; Modules</p>
        <h2 className="mt-1 font-display text-xl font-semibold text-[#0B1F3A]">
          Programme Structure
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Individual courses or learning modules represent components within this programme. Select
          any module below to inspect its knowledge area, credits, and mapped learning outcomes.
        </p>
      </div>

      <div className="mt-5 divide-y divide-slate-200 border border-slate-200 rounded-md">
        {modules.map((mod) => {
          const isOpen = expandedIds.includes(mod.id);
          const linkedOutcomes = learningOutcomes.filter((lo) =>
            mod.learningOutcomeIds.includes(lo.id)
          );
          return (
            <div key={mod.id} className="bg-white">
              <button
                type="button"
                onClick={() => toggleModule(mod.id)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-4 px-4 py-4 text-left hover:bg-slate-50 transition-colors"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono font-medium text-teal-700">{mod.code}</span>
                    <span aria-hidden="true">·</span>
                    <span>{mod.knowledgeArea}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{mod.periodLabel}</span>
                    {mod.credits && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{mod.credits}</span>
                      </>
                    )}
                  </div>
                  <div className="mt-1 font-display text-base font-semibold text-[#0B1F3A]">
                    {mod.title}
                  </div>
                </div>
                {isOpen ? (
                  <ChevronUp className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
                )}
              </button>

              {isOpen && (
                <div className="border-t border-slate-100 bg-slate-50/50 px-4 py-4 text-sm space-y-3">
                  <p className="leading-relaxed text-slate-700">{mod.description}</p>

                  {linkedOutcomes.length > 0 && (
                    <div>
                      <div className="text-xs font-semibold text-slate-500">
                        Associated Learning Outcomes
                      </div>
                      <ul className="mt-1 space-y-1 text-xs text-slate-700">
                        {linkedOutcomes.map((lo) => (
                          <li key={lo.id}>· {lo.statement}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="grid gap-3 pt-1 sm:grid-cols-2 text-xs">
                    <div>
                      <span className="font-semibold text-slate-500">Mapped Skills: </span>
                      <span className="text-slate-800">
                        {mod.skillIds
                          .map((id) => skillsLookup[id]?.name)
                          .filter(Boolean)
                          .join(' · ')}
                      </span>
                    </div>
                    <div>
                      <span className="font-semibold text-slate-500">Mapped Competencies: </span>
                      <span className="text-slate-800">
                        {mod.competencyIds
                          .map((id) => competenciesLookup[id]?.name)
                          .filter(Boolean)
                          .join(' · ')}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
