import React from 'react';
import { Check } from 'lucide-react';
import {
  Competency,
  ProgrammeLearningOutcome,
  Skill,
} from '../../types/programme';

interface LearningOutcomesSectionProps {
  learningOutcomes: ProgrammeLearningOutcome[];
  skillsLookup: Record<string, Skill>;
  competenciesLookup: Record<string, Competency>;
  onExploreSkill: (term: string) => void;
}

export const LearningOutcomesSection: React.FC<LearningOutcomesSectionProps> = ({
  learningOutcomes,
  skillsLookup,
  competenciesLookup,
  onExploreSkill,
}) => {
  const uniqueSkills = React.useMemo(() => {
    const ids = new Set<string>();
    learningOutcomes.forEach((lo) => lo.skillIds.forEach((id) => ids.add(id)));
    return Array.from(ids)
      .map((id) => skillsLookup[id])
      .filter(Boolean);
  }, [learningOutcomes, skillsLookup]);

  const uniqueCompetencies = React.useMemo(() => {
    const ids = new Set<string>();
    learningOutcomes.forEach((lo) => lo.competencyIds.forEach((id) => ids.add(id)));
    return Array.from(ids)
      .map((id) => competenciesLookup[id])
      .filter(Boolean);
  }, [learningOutcomes, competenciesLookup]);

  return (
    <section
      id="section-learning"
      className="rounded-lg border border-slate-200 bg-white p-6 sm:p-8"
    >
      <div className="border-b border-slate-100 pb-4">
        <p className="text-xs font-medium text-teal-700">Section B · Learning &amp; Capability</p>
        <h2 className="mt-1 font-display text-xl font-semibold text-[#0B1F3A]">
          What You Will Learn and Be Able to Do
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          ProgMap separates discrete <strong className="text-slate-800">skills</strong> (practical
          techniques such as programming, load auditing, or financial reporting) from integrated{' '}
          <strong className="text-slate-800">competencies</strong> (applying knowledge, skills, and
          professional judgement to perform tasks to an expected standard).
        </p>
      </div>

      {/* Learning Outcomes linked to Knowledge Areas, Skills, and Competencies */}
      <div className="mt-6 space-y-4">
        <h3 className="text-xs font-semibold tracking-wide text-slate-500">
          Learning Outcomes &amp; Knowledge Areas
        </h3>
        <div className="divide-y divide-slate-100 rounded-md border border-slate-200 bg-slate-50/40">
          {learningOutcomes.map((lo) => (
            <div key={lo.id} className="p-4 sm:p-5">
              <div className="text-xs font-medium text-teal-700">{lo.knowledgeArea}</div>
              <p className="mt-1 flex items-start gap-2 text-sm font-medium leading-relaxed text-slate-900">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
                <span>{lo.statement}</span>
              </p>
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 pl-6 text-xs text-slate-600">
                <span>
                  <strong className="text-slate-700">Skills:</strong>{' '}
                  {lo.skillIds
                    .map((id) => skillsLookup[id]?.name)
                    .filter(Boolean)
                    .join(' · ')}
                </span>
                <span>
                  <strong className="text-slate-700">Competency standard:</strong>{' '}
                  {lo.competencyIds
                    .map((id) => competenciesLookup[id]?.name)
                    .filter(Boolean)
                    .join(' · ')}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Distinct Skills vs Competencies Side-by-Side */}
      <div className="mt-7 grid gap-6 border-t border-slate-100 pt-6 md:grid-cols-2">
        <div>
          <h3 className="text-xs font-semibold tracking-wide text-slate-500">
            Discrete Skills Developed
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Click any skill to discover other programmes developing it.
          </p>
          <div className="mt-3 divide-y divide-slate-100 border-t border-slate-100">
            {uniqueSkills.map((skill) => (
              <div key={skill.id} className="py-3">
                <button
                  type="button"
                  onClick={() => onExploreSkill(skill.name)}
                  className="text-left text-sm font-semibold text-[#0B1F3A] hover:text-teal-700 transition-colors"
                >
                  {skill.name}
                </button>
                <div className="mt-0.5 text-xs text-slate-500">{skill.domain}</div>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">{skill.description}</p>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-xs font-semibold tracking-wide text-slate-500">
            Integrated Competencies Developed
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Integrated judgement and execution standards expected upon completion.
          </p>
          <div className="mt-3 divide-y divide-slate-100 border-t border-slate-100">
            {uniqueCompetencies.map((comp) => (
              <div key={comp.id} className="py-3">
                <div className="text-sm font-semibold text-[#0B1F3A]">{comp.name}</div>
                <div className="mt-0.5 text-xs text-slate-500">{comp.domain}</div>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {comp.standardDescription}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
