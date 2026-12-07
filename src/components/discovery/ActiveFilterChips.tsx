import React from 'react';
import { X } from 'lucide-react';
import {
  Programme,
  ProgrammeCategory,
  ProgrammeFilterState,
  QualificationLevel,
  StudyMode,
} from '../../types/programme';
import { getProgrammeSegmentLabel } from '../../utils/discoveryFilters';

interface ActiveFilterChipsProps {
  filters: ProgrammeFilterState;
  allProgrammes: Programme[];
  onClearQuery: () => void;
  onRemoveCategory: (cat: ProgrammeCategory) => void;
  onClearProviderSegment?: () => void;
  onClearDiscipline?: () => void;
  onRemoveStudyMode: (mode: StudyMode) => void;
  onRemoveQualification: (level: QualificationLevel) => void;
  onClearState: () => void;
  onClearCity: () => void;
  onClearDuration: () => void;
  onClearProvider: () => void;
  onResetAll: () => void;
}

export const ActiveFilterChips: React.FC<ActiveFilterChipsProps> = ({
  filters,
  allProgrammes,
  onClearQuery,
  onRemoveCategory,
  onClearProviderSegment,
  onClearDiscipline,
  onRemoveStudyMode,
  onRemoveQualification,
  onClearState,
  onClearCity,
  onClearDuration,
  onClearProvider,
  onResetAll,
}) => {
  const chips: { key: string; label: string; onRemove: () => void }[] = [];

  if (filters.query.trim()) {
    chips.push({
      key: 'query',
      label: `Search: "${filters.query.trim()}"`,
      onRemove: onClearQuery,
    });
  }

  for (const cat of filters.categories) {
    chips.push({
      key: `cat-${cat}`,
      label: cat,
      onRemove: () => onRemoveCategory(cat),
    });
  }

  if (filters.providerSegment && onClearProviderSegment) {
    chips.push({
      key: `segment-${filters.providerSegment}`,
      label: `Category: ${getProgrammeSegmentLabel(filters.providerSegment)}`,
      onRemove: onClearProviderSegment,
    });
  }

  if (filters.discipline && onClearDiscipline) {
    chips.push({
      key: 'discipline',
      label: `Discipline: ${filters.discipline}`,
      onRemove: onClearDiscipline,
    });
  }

  for (const mode of filters.studyModes) {
    chips.push({
      key: `mode-${mode}`,
      label: `Mode: ${mode}`,
      onRemove: () => onRemoveStudyMode(mode),
    });
  }

  for (const qual of filters.qualificationLevels) {
    chips.push({
      key: `qual-${qual}`,
      label: `Qualification: ${qual}`,
      onRemove: () => onRemoveQualification(qual),
    });
  }

  if (filters.state) {
    chips.push({
      key: 'state',
      label: `State: ${filters.state}`,
      onRemove: onClearState,
    });
  }

  if (filters.city) {
    chips.push({
      key: 'city',
      label: `City: ${filters.city}`,
      onRemove: onClearCity,
    });
  }

  if (filters.durationBucket) {
    chips.push({
      key: 'duration',
      label: `Duration: ${filters.durationBucket}`,
      onRemove: onClearDuration,
    });
  }

  if (filters.providerId) {
    const prov = allProgrammes.find((p) => p.providerId === filters.providerId);
    chips.push({
      key: 'provider',
      label: `Provider: ${prov ? prov.providerName : filters.providerId}`,
      onRemove: onClearProvider,
    });
  }

  if (chips.length === 0) return null;

  return (
    <div className="mb-5 flex flex-wrap items-center gap-2" aria-label="Active filters">
      <span className="text-xs font-medium text-slate-500">Active filters:</span>
      {chips.map((chip) => (
        <button
          key={chip.key}
          type="button"
          onClick={chip.onRemove}
          className="inline-flex min-h-[32px] items-center gap-1.5 rounded border border-teal-200 bg-teal-50 px-2.5 py-1 text-xs font-medium text-teal-900 transition-colors hover:border-teal-400 hover:bg-teal-100"
        >
          <span className="max-w-[240px] truncate">{chip.label}</span>
          <X className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        </button>
      ))}
      <button
        type="button"
        onClick={onResetAll}
        className="ml-1 text-xs font-semibold text-slate-600 underline decoration-slate-300 underline-offset-4 hover:text-[#0B1F3A]"
      >
        Clear all
      </button>
    </div>
  );
};
