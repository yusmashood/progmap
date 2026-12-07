import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  Programme,
  ProgrammeCategory,
  ProgrammeFilterState,
  ProgrammeSortOption,
  QualificationLevel,
  StudyMode,
} from '../../types/programme';
import {
  classifyProgrammeQualificationMatch,
  DEFAULT_SEARCH_PAGE_SIZE,
  getRecognisedQualificationQuery,
  paginateItems,
} from '../../utils/searchHelpers';
import { ProgrammeCard } from '../ProgrammeCard';
import { ActiveFilterChips } from './ActiveFilterChips';
import { EmptySearchState } from './EmptySearchState';

interface ProgrammeResultsProps {
  programmes: Programme[];
  totalCount: number;
  categoryName?: string;
  categoryTotalCount?: number;
  allProgrammes: Programme[];
  filters: ProgrammeFilterState;
  sortBy: ProgrammeSortOption;
  currentPage?: number;
  pageSize?: number;
  onPageChange?: (page: number) => void;
  compareIds: string[];
  onSortChange: (sort: ProgrammeSortOption) => void;
  onSelectProgramme: (programmeId: string) => void;
  onToggleCompare: (programmeId: string) => void;
  onClearQuery: () => void;
  onRemoveCategory: (cat: ProgrammeCategory) => void;
  onSelectSingleCategory: (cat: ProgrammeCategory) => void;
  onClearProviderSegment?: () => void;
  onClearDiscipline?: () => void;
  onClearFiltersKeepCategory?: () => void;
  onRemoveStudyMode: (mode: StudyMode) => void;
  onRemoveQualification: (level: QualificationLevel) => void;
  onClearState: () => void;
  onClearCity: () => void;
  onClearDuration: () => void;
  onClearProvider: () => void;
  onResetAll: () => void;
  hideEmptyState?: boolean;
}

export const ProgrammeResults: React.FC<ProgrammeResultsProps> = ({
  programmes,
  totalCount,
  categoryName,
  categoryTotalCount,
  allProgrammes,
  filters,
  sortBy,
  currentPage = 1,
  pageSize = DEFAULT_SEARCH_PAGE_SIZE,
  onPageChange,
  compareIds,
  onSortChange,
  onSelectProgramme,
  onToggleCompare,
  onClearQuery,
  onRemoveCategory,
  onSelectSingleCategory,
  onClearProviderSegment,
  onClearDiscipline,
  onClearFiltersKeepCategory,
  onRemoveStudyMode,
  onRemoveQualification,
  onClearState,
  onClearCity,
  onClearDuration,
  onClearProvider,
  onResetAll,
  hideEmptyState = false,
}) => {
  const paginated = paginateItems(programmes, currentPage, pageSize);
  const activeQualificationQuery = filters.query.trim()
    ? getRecognisedQualificationQuery(filters.query)
    : undefined;
  const qualificationBreakdown = activeQualificationQuery
    ? programmes.reduce(
        (acc, prog) => {
          const ctx = classifyProgrammeQualificationMatch(prog, filters.query);
          if (ctx?.isPrimaryQualification) acc.primary += 1;
          else if (ctx) acc.secondary += 1;
          return acc;
        },
        { primary: 0, secondary: 0 }
      )
    : null;

  return (
    <div>
      {/* Result Count & Sort Bar */}
      <div className="mb-4 flex flex-col justify-between gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-center">
        <div className="text-sm text-slate-600 tabular-nums">
          {paginated.totalPages > 1 ? (
            <>
              Showing{' '}
              <strong className="font-semibold text-[#0B1F3A]">
                {paginated.startIndex + 1}–{paginated.endIndex}
              </strong>{' '}
              of <strong className="font-semibold text-[#0B1F3A]">{programmes.length}</strong>{' '}
              {categoryName ? `${categoryName}` : 'matching educational programmes'} ({totalCount}{' '}
              total catalogue records)
            </>
          ) : categoryName && typeof categoryTotalCount === 'number' ? (
            <>
              Showing <strong className="font-semibold text-[#0B1F3A]">{programmes.length}</strong>{' '}
              of <strong className="font-semibold text-[#0B1F3A]">{categoryTotalCount}</strong> in{' '}
              {categoryName}{' '}
              <span className="text-xs text-slate-500">({totalCount} total across catalogue)</span>
            </>
          ) : (
            <>
              Showing <strong className="font-semibold text-[#0B1F3A]">{programmes.length}</strong>{' '}
              of {totalCount} programme records
            </>
          )}
          {activeQualificationQuery &&
            qualificationBreakdown &&
            qualificationBreakdown.secondary > 0 && (
              <span className="ml-2 text-xs text-slate-500">
                · {qualificationBreakdown.primary} direct {activeQualificationQuery.displayLabel}{' '}
                {qualificationBreakdown.primary === 1 ? 'qualification' : 'qualifications'},{' '}
                {qualificationBreakdown.secondary} secondary{' '}
                {qualificationBreakdown.secondary === 1 ? 'mention' : 'mentions'}
              </span>
            )}
        </div>

        <div className="flex items-center gap-2.5">
          <label
            htmlFor="results-sort-select"
            className="text-xs font-medium text-slate-600 whitespace-nowrap"
          >
            Sort by:
          </label>
          <select
            id="results-sort-select"
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as ProgrammeSortOption)}
            className="h-10 rounded-md border border-slate-300 bg-white px-3 text-xs font-medium text-slate-800 focus:border-teal-600 focus:outline-none"
          >
            <option value="relevance">Relevance</option>
            <option value="name-asc">Programme Name (A–Z)</option>
            <option value="duration-asc">Duration (Shortest First)</option>
          </select>
        </div>
      </div>

      <ActiveFilterChips
        filters={filters}
        allProgrammes={allProgrammes}
        onClearQuery={onClearQuery}
        onRemoveCategory={onRemoveCategory}
        onClearProviderSegment={onClearProviderSegment}
        onClearDiscipline={onClearDiscipline}
        onRemoveStudyMode={onRemoveStudyMode}
        onRemoveQualification={onRemoveQualification}
        onClearState={onClearState}
        onClearCity={onClearCity}
        onClearDuration={onClearDuration}
        onClearProvider={onClearProvider}
        onResetAll={onResetAll}
      />

      {paginated.items.length > 0 ? (
        <>
          <div className="grid gap-6 md:grid-cols-2">
            {paginated.items.map((programme) => (
              <ProgrammeCard
                key={programme.id}
                programme={programme}
                isCompared={compareIds.includes(programme.id)}
                onSelect={onSelectProgramme}
                onToggleCompare={onToggleCompare}
                qualificationMatchContext={
                  activeQualificationQuery
                    ? classifyProgrammeQualificationMatch(programme, filters.query)
                    : undefined
                }
              />
            ))}
          </div>

          {paginated.totalPages > 1 && onPageChange && (
            <nav
              aria-label="Programme results pagination"
              className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5"
            >
              <p className="text-xs text-slate-600 tabular-nums">
                Page <strong className="font-semibold text-[#0B1F3A]">{paginated.page}</strong> of{' '}
                {paginated.totalPages}
              </p>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={paginated.page <= 1}
                  onClick={() => onPageChange(paginated.page - 1)}
                  className="inline-flex min-h-[38px] cursor-pointer items-center gap-1 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-teal-700 hover:text-[#0B1F3A] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Previous</span>
                </button>
                {Array.from({ length: paginated.totalPages }, (_, i) => i + 1).map((pageNum) => {
                  const isCurrent = pageNum === paginated.page;
                  return (
                    <button
                      key={pageNum}
                      type="button"
                      aria-current={isCurrent ? 'page' : undefined}
                      onClick={() => onPageChange(pageNum)}
                      className={`inline-flex h-[38px] min-w-[38px] cursor-pointer items-center justify-center rounded-md border px-2.5 text-xs font-semibold tabular-nums transition-colors ${
                        isCurrent
                          ? 'border-[#0B1F3A] bg-[#0B1F3A] text-white'
                          : 'border-slate-300 bg-white text-slate-700 hover:border-teal-700 hover:text-[#0B1F3A]'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
                <button
                  type="button"
                  disabled={paginated.page >= paginated.totalPages}
                  onClick={() => onPageChange(paginated.page + 1)}
                  className="inline-flex min-h-[38px] cursor-pointer items-center gap-1 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-teal-700 hover:text-[#0B1F3A] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <span>Next</span>
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </nav>
          )}
        </>
      ) : !hideEmptyState ? (
        <EmptySearchState
          searchQuery={filters.query}
          categoryName={categoryName}
          categoryTotalCount={categoryTotalCount}
          onClearFiltersKeepCategory={onClearFiltersKeepCategory}
          onResetAll={onResetAll}
          onSelectCategory={onSelectSingleCategory}
        />
      ) : null}
    </div>
  );
};
