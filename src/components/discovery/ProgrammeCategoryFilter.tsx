import React from 'react';
import { PROGRAMME_CATEGORIES } from '../../data/programmes';
import { Programme, ProgrammeCategory } from '../../types/programme';

interface ProgrammeCategoryFilterProps {
  selectedCategories: ProgrammeCategory[];
  allProgrammes: Programme[];
  onToggleCategory: (category: ProgrammeCategory) => void;
  onClearCategories: () => void;
}

export const ProgrammeCategoryFilter: React.FC<ProgrammeCategoryFilterProps> = ({
  selectedCategories,
  allProgrammes,
  onToggleCategory,
  onClearCategories,
}) => {
  return (
    <div className="space-y-1.5" role="group" aria-label="Programme category filters">
      <button
        type="button"
        onClick={onClearCategories}
        aria-pressed={selectedCategories.length === 0}
        className={`flex min-h-[40px] w-full items-center justify-between rounded-md border px-3 py-2 text-left text-xs font-medium transition-colors ${
          selectedCategories.length === 0
            ? 'border-[#0B1F3A] bg-[#0B1F3A] text-white'
            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
        }`}
      >
        <span>All Categories</span>
        <span className="font-mono tabular-nums opacity-80">{allProgrammes.length}</span>
      </button>

      {PROGRAMME_CATEGORIES.map((cat) => {
        const active = selectedCategories.includes(cat.name);
        const count = allProgrammes.filter((p) => p.category === cat.name).length;
        return (
          <button
            key={cat.name}
            type="button"
            onClick={() => onToggleCategory(cat.name)}
            aria-pressed={active}
            className={`flex min-h-[40px] w-full items-center justify-between gap-2 rounded-md border px-3 py-2 text-left text-xs font-medium transition-colors ${
              active
                ? 'border-teal-700 bg-teal-50 text-teal-900'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <span className="truncate">{cat.name}</span>
            <span className="font-mono tabular-nums text-slate-500">{count}</span>
          </button>
        );
      })}
    </div>
  );
};
