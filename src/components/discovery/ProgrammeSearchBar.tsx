import React from 'react';
import { Search, X } from 'lucide-react';

interface ProgrammeSearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit?: () => void;
  placeholder?: string;
}

export const ProgrammeSearchBar: React.FC<ProgrammeSearchBarProps> = ({
  value,
  onChange,
  onSubmit,
  placeholder = 'Search programmes, institutions, skills or occupations...',
}) => {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit?.();
  };

  return (
    <form
      onSubmit={handleSubmit}
      role="search"
      aria-label="Search programmes, institutions, skills or occupations"
      className="flex flex-col gap-2.5 sm:flex-row sm:items-stretch"
    >
      <label htmlFor="discovery-search-input" className="sr-only">
        Search programmes, institutions, skills or occupations
      </label>
      <div className="relative flex min-w-0 flex-1 items-center">
        <Search
          className="pointer-events-none absolute left-3.5 h-4 w-4 text-slate-500"
          aria-hidden="true"
        />
        <input
          id="discovery-search-input"
          type="search"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="h-12 w-full rounded-md border border-slate-300 bg-white pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-500 transition-colors focus:border-teal-700 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
        />
        {value.trim() !== '' && (
          <button
            type="button"
            onClick={() => onChange('')}
            aria-label="Clear search query"
            className="absolute right-2.5 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded text-slate-500 hover:bg-slate-100 hover:text-slate-800"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>
      <button
        type="submit"
        className="inline-flex h-12 cursor-pointer items-center justify-center rounded-md bg-teal-700 px-6 text-sm font-semibold text-white transition-colors hover:bg-teal-800 whitespace-nowrap shrink-0"
      >
        Search
      </button>
    </form>
  );
};
