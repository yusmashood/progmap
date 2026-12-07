import React from 'react';
import { RotateCcw, Search } from 'lucide-react';
import { PROGRAMME_CATEGORIES } from '../../data/programmes';
import { ProgrammeCategory } from '../../types/programme';
import { getRecognisedAcronymInfo } from '../../utils/searchHelpers';

interface EmptySearchStateProps {
  searchQuery: string;
  categoryName?: string;
  categoryTotalCount?: number;
  onClearFiltersKeepCategory?: () => void;
  onResetAll: () => void;
  onSelectCategory: (category: ProgrammeCategory) => void;
}

export const EmptySearchState: React.FC<EmptySearchStateProps> = ({
  searchQuery,
  categoryName,
  categoryTotalCount,
  onClearFiltersKeepCategory,
  onResetAll,
  onSelectCategory,
}) => {
  const isCategoryEmptyInDataset =
    Boolean(categoryName) && categoryTotalCount === 0 && !searchQuery.trim();
  const hasScopedRecords =
    Boolean(categoryName) && typeof categoryTotalCount === 'number' && categoryTotalCount > 0;
  const recognisedAcronym = searchQuery.trim()
    ? getRecognisedAcronymInfo(searchQuery)
    : undefined;

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-10 text-center sm:p-12">
      <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-500">
        <Search className="h-5 w-5" aria-hidden="true" />
      </div>
      <h2 className="mt-4 font-display text-lg font-semibold text-[#0B1F3A]">
        {isCategoryEmptyInDataset
          ? `No records currently catalogued in ${categoryName}`
          : searchQuery.trim() && categoryName
          ? `No matching records in ${categoryName}`
          : searchQuery.trim()
          ? 'No matching records found'
          : 'No matching programmes found'}
      </h2>
      <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-slate-600">
        {isCategoryEmptyInDataset
          ? `There are currently no verified or illustrative programme records classified under ${categoryName} in the dataset. Unrelated records are intentionally not shown here.`
          : hasScopedRecords && searchQuery.trim()
          ? recognisedAcronym
            ? `No records in ${categoryName} currently match "${recognisedAcronym.displayLabel}" (${recognisedAcronym.meaning}) with the active filters (${categoryTotalCount} ${
                categoryTotalCount === 1 ? 'record is' : 'records are'
              } available in this category). Unrelated records are intentionally excluded.`
            : `No records in ${categoryName} matched "${searchQuery.trim()}" with the current filters (${categoryTotalCount} ${
                categoryTotalCount === 1 ? 'record is' : 'records are'
              } available in this category).`
          : hasScopedRecords
          ? `No records in ${categoryName} matched your active filter combination (${categoryTotalCount} ${
              categoryTotalCount === 1 ? 'record exists' : 'records exist'
            } in this category).`
          : searchQuery.trim()
          ? recognisedAcronym
            ? `"${recognisedAcronym.displayLabel}" (${recognisedAcronym.meaning}) is recognised, but there are currently no matching programmes, paid opportunities, institutions, or skills and occupations catalogued in the ProgMap dataset. Unrelated records are intentionally excluded.`
            : `No programmes, paid opportunities, institutions, or skills and occupations matched "${searchQuery.trim()}".`
          : 'No programmes matched the combination of filters you selected.'}
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        {hasScopedRecords && onClearFiltersKeepCategory && (
          <button
            type="button"
            onClick={onClearFiltersKeepCategory}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-md bg-teal-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-teal-800"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              Show all {categoryTotalCount} in {categoryName}
            </span>
          </button>
        )}
        <button
          type="button"
          onClick={onResetAll}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-md bg-[#0B1F3A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#132E53]"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{categoryName ? 'Browse All Programmes' : 'Clear All Filters'}</span>
        </button>
      </div>

      <div className="mt-8 border-t border-slate-100 pt-6">
        <p className="text-xs font-medium text-slate-500">
          Or browse directly by programme classification:
        </p>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          {PROGRAMME_CATEGORIES.map((cat) => (
            <button
              key={cat.name}
              type="button"
              onClick={() => onSelectCategory(cat.name)}
              className="min-h-[36px] rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-teal-600 hover:text-teal-800"
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
