import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, RotateCcw, SlidersHorizontal } from 'lucide-react';
import {
  DEMO_PROGRAMMES,
  PROGRAMME_CATEGORIES,
  QUALIFICATION_LEVELS,
  STUDY_MODES,
} from '../../data/programmes';
import { Programme, ProgrammeCategory, QualificationLevel, StudyMode } from '../../types/programme';
import { evaluateProgrammeFit, FitPreferences } from '../../utils/comparisonEngine';

interface ProgrammeFitPanelProps {
  programmes: Programme[];
  onSelectProgramme: (programmeId: string) => void;
}

const DEFAULT_PREFS: FitPreferences = {
  preferredCategory: '',
  preferredQualification: '',
  desiredSkill: '',
  wantsWorkplaceLearning: 'any',
  preferredStudyMode: '',
  preferredState: '',
  maxDurationMonths: '',
};

export const ProgrammeFitPanel: React.FC<ProgrammeFitPanelProps> = ({
  programmes,
  onSelectProgramme,
}) => {
  const [isOpen, setIsOpen] = useState(true);
  const [prefs, setPrefs] = useState<FitPreferences>(DEFAULT_PREFS);

  const availableStates = useMemo(
    () => Array.from(new Set(DEMO_PROGRAMMES.map((p) => p.location.state))).sort(),
    []
  );

  const suggestedSkills = useMemo(() => {
    const skills = new Set<string>();
    programmes.forEach((p) => {
      p.skillsDeveloped.slice(0, 3).forEach((s) => skills.add(s));
    });
    return Array.from(skills).slice(0, 6);
  }, [programmes]);

  const results = useMemo(() => evaluateProgrammeFit(programmes, prefs), [programmes, prefs]);
  const hasActivePrefs = results[0]?.totalCriteriaChecked > 0;

  return (
    <section
      aria-labelledby="programme-fit-heading"
      className="rounded-lg border border-slate-200 bg-white"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-6 py-4">
        <div>
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-teal-700" aria-hidden="true" />
            <h2
              id="programme-fit-heading"
              className="font-display text-lg font-semibold text-[#0B1F3A]"
            >
              Programme Fit Considerations
            </h2>
          </div>
          <p className="mt-1 text-xs text-slate-600">
            Optional filter check to see which of your selected priorities appear in each programme.
            Does not rank superiority or predict admission or employment.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {hasActivePrefs && (
            <button
              type="button"
              onClick={() => setPrefs(DEFAULT_PREFS)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset Considerations</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-expanded={isOpen}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-medium text-[#0B1F3A] hover:bg-slate-100 whitespace-nowrap shrink-0"
          >
            <span>{isOpen ? 'Hide' : 'Show'}</span>
            {isOpen ? (
              <ChevronUp className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {isOpen && (
        <div className="p-6 space-y-6">
          {/* Preferences Form Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label
                htmlFor="fit-category"
                className="block text-xs font-semibold text-slate-700"
              >
                Preferred Category
              </label>
              <select
                id="fit-category"
                value={prefs.preferredCategory}
                onChange={(e) =>
                  setPrefs((prev) => ({
                    ...prev,
                    preferredCategory: e.target.value as '' | ProgrammeCategory,
                  }))
                }
                className="mt-1.5 h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-xs text-slate-800 focus:border-teal-600 focus:outline-none"
              >
                <option value="">Any category</option>
                {PROGRAMME_CATEGORIES.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="fit-qualification"
                className="block text-xs font-semibold text-slate-700"
              >
                Preferred Qualification Level
              </label>
              <select
                id="fit-qualification"
                value={prefs.preferredQualification}
                onChange={(e) =>
                  setPrefs((prev) => ({
                    ...prev,
                    preferredQualification: e.target.value as '' | QualificationLevel,
                  }))
                }
                className="mt-1.5 h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-xs text-slate-800 focus:border-teal-600 focus:outline-none"
              >
                <option value="">Any qualification level</option>
                {QUALIFICATION_LEVELS.map((q) => (
                  <option key={q} value={q}>
                    {q}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="fit-workplace"
                className="block text-xs font-semibold text-slate-700"
              >
                Workplace / Experiential Learning
              </label>
              <select
                id="fit-workplace"
                value={prefs.wantsWorkplaceLearning}
                onChange={(e) =>
                  setPrefs((prev) => ({
                    ...prev,
                    wantsWorkplaceLearning: e.target.value as 'any' | 'required' | 'not-required',
                  }))
                }
                className="mt-1.5 h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-xs text-slate-800 focus:border-teal-600 focus:outline-none"
              >
                <option value="any">No preference</option>
                <option value="required">Mandatory workplace learning</option>
                <option value="not-required">No mandatory placement</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="fit-mode"
                className="block text-xs font-semibold text-slate-700"
              >
                Preferred Study Mode
              </label>
              <select
                id="fit-mode"
                value={prefs.preferredStudyMode}
                onChange={(e) =>
                  setPrefs((prev) => ({
                    ...prev,
                    preferredStudyMode: e.target.value as '' | StudyMode,
                  }))
                }
                className="mt-1.5 h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-xs text-slate-800 focus:border-teal-600 focus:outline-none"
              >
                <option value="">Any study mode</option>
                {STUDY_MODES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="fit-state"
                className="block text-xs font-semibold text-slate-700"
              >
                Preferred State / Location
              </label>
              <select
                id="fit-state"
                value={prefs.preferredState}
                onChange={(e) =>
                  setPrefs((prev) => ({
                    ...prev,
                    preferredState: e.target.value,
                  }))
                }
                className="mt-1.5 h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-xs text-slate-800 focus:border-teal-600 focus:outline-none"
              >
                <option value="">Any state / location</option>
                {availableStates.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="fit-duration"
                className="block text-xs font-semibold text-slate-700"
              >
                Maximum Duration
              </label>
              <select
                id="fit-duration"
                value={prefs.maxDurationMonths}
                onChange={(e) =>
                  setPrefs((prev) => ({
                    ...prev,
                    maxDurationMonths: e.target.value === '' ? '' : Number(e.target.value),
                  }))
                }
                className="mt-1.5 h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-xs text-slate-800 focus:border-teal-600 focus:outline-none"
              >
                <option value="">Any duration</option>
                <option value="3">Up to 3 months</option>
                <option value="6">Up to 6 months</option>
                <option value="12">Up to 12 months</option>
                <option value="24">Up to 2 years (24 months)</option>
                <option value="48">Up to 4 years (48 months)</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="fit-skill"
                className="block text-xs font-semibold text-slate-700"
              >
                Desired Skill or Target Occupation Keyword
              </label>
              <input
                id="fit-skill"
                type="text"
                value={prefs.desiredSkill}
                onChange={(e) =>
                  setPrefs((prev) => ({
                    ...prev,
                    desiredSkill: e.target.value,
                  }))
                }
                placeholder="e.g., Python, Solar PV, Accounting, Cloud..."
                className="mt-1.5 h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none"
              />
              {suggestedSkills.length > 0 && (
                <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-slate-500">
                  <span>Quick keywords:</span>
                  {suggestedSkills.map((sk) => (
                    <button
                      key={sk}
                      type="button"
                      onClick={() => setPrefs((prev) => ({ ...prev, desiredSkill: sk }))}
                      className="text-teal-700 hover:underline text-left"
                    >
                      {sk}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Neutral Fit Alignment Results */}
          {hasActivePrefs ? (
            <div className="grid grid-cols-1 gap-4 border-t border-slate-200 pt-5 md:grid-cols-2 lg:grid-cols-4">
              {programmes.map((prog) => {
                const res = results.find((r) => r.programmeId === prog.id);
                if (!res) return null;
                return (
                  <div
                    key={prog.id}
                    className="flex flex-col justify-between rounded-md border border-slate-200 bg-slate-50 p-4"
                  >
                    <div>
                      <div className="font-mono text-[11px] text-slate-500">{prog.code}</div>
                      <button
                        type="button"
                        onClick={() => onSelectProgramme(prog.id)}
                        className="mt-0.5 text-left font-display text-sm font-semibold text-[#0B1F3A] hover:text-teal-700"
                      >
                        {prog.title}
                      </button>

                      <div className="mt-3 font-mono text-xs font-semibold text-teal-800 tabular-nums">
                        Matches {res.matchedCriteria.length} of {res.totalCriteriaChecked} selected
                        considerations
                      </div>

                      {res.matchedCriteria.length > 0 && (
                        <div className="mt-3">
                          <div className="text-[11px] font-semibold text-slate-600">
                            Matches selected priorities:
                          </div>
                          <ul className="mt-1 space-y-1 text-xs text-teal-900">
                            {res.matchedCriteria.map((c) => (
                              <li key={c}>· {c}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {res.unmatchedCriteria.length > 0 && (
                        <div className="mt-3">
                          <div className="text-[11px] font-semibold text-slate-600">
                            Does not match selected priorities:
                          </div>
                          <ul className="mt-1 space-y-1 text-xs text-slate-600">
                            {res.unmatchedCriteria.map((c) => (
                              <li key={c}>· {c}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="rounded-md border border-dashed border-slate-200 bg-slate-50 px-4 py-4 text-xs text-slate-600">
              Select one or more considerations above to check which of your preferences align with
              each compared programme.
            </div>
          )}
        </div>
      )}
    </section>
  );
};
