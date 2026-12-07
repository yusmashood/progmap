import React from 'react';
import { RotateCcw } from 'lucide-react';
import {
  DURATION_BUCKETS,
  QUALIFICATION_LEVELS,
  STUDY_MODES,
} from '../../data/programmes';
import {
  DurationBucket,
  Programme,
  ProgrammeCategory,
  ProgrammeFilterState,
  ProgrammeProviderSegment,
  QualificationLevel,
  StudyMode,
} from '../../types/programme';
import {
  doesProgrammeMatchProviderSegment,
  PROGRAMME_PROVIDER_SEGMENTS,
} from '../../utils/discoveryFilters';
import { ProgrammeCategoryFilter } from './ProgrammeCategoryFilter';

interface ProgrammeFilterPanelProps {
  filters: ProgrammeFilterState;
  allProgrammes: Programme[];
  /** Records belonging to the currently selected Programme category page. */
  scopedProgrammes?: Programme[];
  onToggleCategory: (cat: ProgrammeCategory) => void;
  onClearCategories: () => void;
  onChangeProviderSegment?: (segment: '' | ProgrammeProviderSegment) => void;
  onChangeDiscipline?: (discipline: string) => void;
  onToggleStudyMode: (mode: StudyMode) => void;
  onToggleQualification: (level: QualificationLevel) => void;
  onChangeState: (state: string) => void;
  onChangeCity: (city: string) => void;
  onChangeDuration: (duration: '' | DurationBucket) => void;
  onChangeProvider: (providerId: string) => void;
  onResetAll: () => void;
}

export const ProgrammeFilterPanel: React.FC<ProgrammeFilterPanelProps> = ({
  filters,
  allProgrammes,
  scopedProgrammes,
  onToggleCategory,
  onClearCategories,
  onChangeProviderSegment,
  onChangeDiscipline,
  onToggleStudyMode,
  onToggleQualification,
  onChangeState,
  onChangeCity,
  onChangeDuration,
  onChangeProvider,
  onResetAll,
}) => {
  const facetPool = scopedProgrammes ?? allProgrammes;

  const disciplines = React.useMemo(
    () => Array.from(new Set(facetPool.map((p) => p.disciplineArea))).sort(),
    [facetPool]
  );

  const states = React.useMemo(
    () => Array.from(new Set(facetPool.map((p) => p.location.state))).sort(),
    [facetPool]
  );

  const cities = React.useMemo(() => {
    const byState = filters.state
      ? facetPool.filter((p) => p.location.state === filters.state)
      : facetPool;
    return Array.from(new Set(byState.map((p) => p.location.city))).sort();
  }, [facetPool, filters.state]);

  const providers = React.useMemo(() => {
    const map = new Map<string, string>();
    for (const p of facetPool) {
      map.set(p.providerId, p.providerName);
    }
    return Array.from(map.entries()).sort((a, b) => a[1].localeCompare(b[1]));
  }, [facetPool]);

  const availableDurations = React.useMemo(() => {
    const present = new Set(facetPool.map((p) => p.durationBucket));
    return DURATION_BUCKETS.filter((b) => present.has(b) || filters.durationBucket === b);
  }, [facetPool, filters.durationBucket]);

  const visibleQualificationLevels = React.useMemo(
    () =>
      QUALIFICATION_LEVELS.filter(
        (level) =>
          !filters.providerSegment ||
          facetPool.some((p) => p.qualificationLevel === level) ||
          filters.qualificationLevels.includes(level)
      ),
    [facetPool, filters.providerSegment, filters.qualificationLevels]
  );

  const hasAnyFilter =
    filters.query.trim() !== '' ||
    filters.categories.length > 0 ||
    Boolean(filters.providerSegment) ||
    Boolean(filters.discipline) ||
    filters.studyModes.length > 0 ||
    filters.qualificationLevels.length > 0 ||
    filters.state !== '' ||
    filters.city !== '' ||
    filters.durationBucket !== '' ||
    filters.providerId !== '';

  return (
    <aside
      aria-label="Programme filters"
      className="space-y-6 rounded-lg border border-slate-200 bg-white p-5"
    >
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div>
          <h2 className="font-display text-sm font-semibold text-[#0B1F3A]">Filter Programmes</h2>
          {filters.providerSegment && (
            <p className="mt-0.5 text-[11px] text-slate-500 tabular-nums">
              Options scoped to {facetPool.length} category{' '}
              {facetPool.length === 1 ? 'record' : 'records'}
            </p>
          )}
        </div>
        {hasAnyFilter && (
          <button
            type="button"
            onClick={onResetAll}
            className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 hover:text-teal-800 whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
        )}
      </div>

      {/* 1. Institution / Provider Type Grouping */}
      {onChangeProviderSegment && (
        <div>
          <label
            htmlFor="filter-provider-segment-select"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            Institution Type / Category
          </label>
          <select
            id="filter-provider-segment-select"
            value={filters.providerSegment ?? ''}
            onChange={(e) =>
              onChangeProviderSegment(e.target.value as '' | ProgrammeProviderSegment)
            }
            className="h-10 w-full rounded-md border border-slate-300 bg-white px-2.5 text-xs text-slate-800 focus:border-teal-600 focus:outline-none"
          >
            <option value="">All Programmes ({allProgrammes.length})</option>
            {PROGRAMME_PROVIDER_SEGMENTS.map((seg) => {
              const count = allProgrammes.filter((p) =>
                doesProgrammeMatchProviderSegment(p, seg.key)
              ).length;
              return (
                <option key={seg.key} value={seg.key}>
                  {seg.label} ({count})
                </option>
              );
            })}
          </select>
        </div>
      )}

      {/* 2. Discipline / Subject Filter */}
      {onChangeDiscipline && (
        <div className="border-t border-slate-100 pt-5">
          <label
            htmlFor="filter-discipline-select"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            Discipline / Subject
          </label>
          <select
            id="filter-discipline-select"
            value={filters.discipline ?? ''}
            onChange={(e) => onChangeDiscipline(e.target.value)}
            className="h-10 w-full rounded-md border border-slate-300 bg-white px-2.5 text-xs text-slate-800 focus:border-teal-600 focus:outline-none"
          >
            <option value="">All Disciplines ({disciplines.length})</option>
            {disciplines.map((disc) => {
              const count = facetPool.filter((p) => p.disciplineArea === disc).length;
              return (
                <option key={disc} value={disc}>
                  {disc} ({count})
                </option>
              );
            })}
          </select>
        </div>
      )}

      {/* 3. Institution / Provider Filter */}
      <div className="border-t border-slate-100 pt-5">
        <label
          htmlFor="filter-provider-select"
          className="mb-1.5 block text-xs font-semibold text-slate-700"
        >
          Institution / Provider
        </label>
        <select
          id="filter-provider-select"
          value={filters.providerId}
          onChange={(e) => onChangeProvider(e.target.value)}
          className="h-10 w-full rounded-md border border-slate-300 bg-white px-2.5 text-xs text-slate-800 focus:border-teal-600 focus:outline-none"
        >
          <option value="">All Providers ({providers.length})</option>
          {providers.map(([id, name]) => {
            const count = facetPool.filter((p) => p.providerId === id).length;
            return (
              <option key={id} value={id}>
                {name} ({count})
              </option>
            );
          })}
        </select>
      </div>

      {/* 4. Location Filters (State + City) */}
      <div className="space-y-3 border-t border-slate-100 pt-5">
        <h3 className="text-xs font-semibold text-slate-700">State &amp; Location</h3>
        <div>
          <label htmlFor="filter-state-select" className="mb-1 block text-xs text-slate-500">
            State
          </label>
          <select
            id="filter-state-select"
            value={filters.state}
            onChange={(e) => onChangeState(e.target.value)}
            className="h-10 w-full rounded-md border border-slate-300 bg-white px-2.5 text-xs text-slate-800 focus:border-teal-600 focus:outline-none"
          >
            <option value="">All States ({states.length})</option>
            {states.map((st) => {
              const count = facetPool.filter((p) => p.location.state === st).length;
              return (
                <option key={st} value={st}>
                  {st} ({count})
                </option>
              );
            })}
          </select>
        </div>

        <div>
          <label htmlFor="filter-city-select" className="mb-1 block text-xs text-slate-500">
            City / Axis
          </label>
          <select
            id="filter-city-select"
            value={filters.city}
            onChange={(e) => onChangeCity(e.target.value)}
            className="h-10 w-full rounded-md border border-slate-300 bg-white px-2.5 text-xs text-slate-800 focus:border-teal-600 focus:outline-none"
          >
            <option value="">All Cities ({cities.length})</option>
            {cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 5. Qualification Level Filter */}
      <div className="border-t border-slate-100 pt-5">
        <h3 className="mb-2.5 text-xs font-semibold text-slate-700">
          Qualification Level
        </h3>
        {visibleQualificationLevels.length > 0 ? (
          <div className="space-y-1.5" role="group" aria-label="Qualification level filters">
            {visibleQualificationLevels.map((level) => {
              const checked = filters.qualificationLevels.includes(level);
              const count = facetPool.filter((p) => p.qualificationLevel === level).length;
              return (
                <label
                  key={level}
                  className="flex min-h-[34px] cursor-pointer items-center justify-between gap-2 rounded px-1.5 py-1 text-xs text-slate-700 hover:bg-slate-50"
                >
                  <span className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onToggleQualification(level)}
                      className="h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
                    />
                    <span>{level}</span>
                  </span>
                  <span className="font-mono text-slate-400 tabular-nums">{count}</span>
                </label>
              );
            })}
          </div>
        ) : (
          <p className="text-xs leading-relaxed text-slate-500">
            No academic qualification levels specified for records in this category.
          </p>
        )}
      </div>

      {/* 6. Duration Filter */}
      <div className="border-t border-slate-100 pt-5">
        <label
          htmlFor="filter-duration-select"
          className="mb-1.5 block text-xs font-semibold text-slate-700"
        >
          Duration
        </label>
        <select
          id="filter-duration-select"
          value={filters.durationBucket}
          onChange={(e) => onChangeDuration(e.target.value as '' | DurationBucket)}
          className="h-10 w-full rounded-md border border-slate-300 bg-white px-2.5 text-xs text-slate-800 focus:border-teal-600 focus:outline-none"
        >
          <option value="">Any Duration</option>
          {availableDurations.map((bucket) => {
            const count = facetPool.filter((p) => p.durationBucket === bucket).length;
            return (
              <option key={bucket} value={bucket}>
                {bucket} ({count})
              </option>
            );
          })}
        </select>
      </div>

      {/* 7. Study Mode Filter */}
      <div className="border-t border-slate-100 pt-5">
        <h3 className="mb-2.5 text-xs font-semibold text-slate-700">Study Mode</h3>
        <div className="space-y-1.5" role="group" aria-label="Study mode filters">
          {STUDY_MODES.map((mode) => {
            const checked = filters.studyModes.includes(mode);
            const count = facetPool.filter((p) => p.studyMode === mode).length;
            if (filters.providerSegment && count === 0 && !checked) return null;
            return (
              <label
                key={mode}
                className="flex min-h-[34px] cursor-pointer items-center justify-between gap-2 rounded px-1.5 py-1 text-xs text-slate-700 hover:bg-slate-50"
              >
                <span className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleStudyMode(mode)}
                    className="h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
                  />
                  <span>{mode}</span>
                </span>
                <span className="font-mono text-slate-400 tabular-nums">{count}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* 8. Programme Classification Taxonomy Filter */}
      <div className="border-t border-slate-100 pt-5">
        <h3 className="mb-2.5 text-xs font-semibold text-slate-700">Programme Classification</h3>
        <ProgrammeCategoryFilter
          selectedCategories={filters.categories}
          allProgrammes={facetPool}
          onToggleCategory={onToggleCategory}
          onClearCategories={onClearCategories}
        />
      </div>
    </aside>
  );
};
