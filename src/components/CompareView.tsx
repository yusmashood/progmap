import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Info,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { DEMO_PROGRAMMES } from '../data/programmes';
import { Programme } from '../types/programme';
import {
  buildComparisonMatrix,
  ComparisonCell,
  ComparisonCellModules,
  ComparisonRow,
  ComparisonSection,
} from '../utils/comparisonEngine';
import { ProgrammeFitPanel } from './compare/ProgrammeFitPanel';
import { ProgrammeCategoryLabel } from './discovery/ProgrammeCategoryLabel';

interface CompareViewProps {
  compareIds: string[];
  limitNotice: string | null;
  onDismissLimitNotice: () => void;
  onAddCompare: (programmeId: string) => void;
  onRemoveCompare: (programmeId: string) => void;
  onClearCompare: () => void;
  onSelectProgramme: (programmeId: string) => void;
  onExploreMore: () => void;
}

const ModulesCellRenderer: React.FC<{ cell: ComparisonCellModules }> = ({ cell }) => {
  const [expanded, setExpanded] = useState(false);

  if (cell.items.length === 0) {
    return <span className="text-xs italic text-slate-500">{cell.emptyLabel}</span>;
  }

  const visible = expanded ? cell.items : cell.items.slice(0, 3);
  const remaining = cell.items.length - visible.length;

  return (
    <div className="space-y-2">
      <div className="font-mono text-[11px] font-medium text-slate-500 tabular-nums">
        {cell.items.length} structured modules
      </div>
      <ul className="space-y-1.5 text-xs">
        {visible.map((m) => (
          <li key={`${m.code}-${m.title}`} className="rounded border border-slate-200 bg-slate-50/70 px-2.5 py-1.5">
            <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-teal-800">
              <span>{m.code}</span>
              <span className="text-slate-500">{m.periodLabel}</span>
            </div>
            <div className="mt-0.5 font-medium text-slate-900">{m.title}</div>
            <div className="text-[11px] text-slate-500">
              {m.knowledgeArea}
              {m.credits ? ` · ${m.credits}` : ''}
            </div>
          </li>
        ))}
      </ul>
      {cell.items.length > 3 && (
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="text-xs font-semibold text-teal-700 hover:underline"
        >
          {expanded ? 'Show fewer modules' : `Show ${remaining} more modules`}
        </button>
      )}
    </div>
  );
};

const ComparisonCellRenderer: React.FC<{ cell: ComparisonCell }> = ({ cell }) => {
  if (cell.kind === 'text') {
    if (cell.state === 'not-applicable') {
      return (
        <div className="rounded border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs italic text-slate-500">
          {cell.value}
        </div>
      );
    }
    if (cell.state === 'not-provided') {
      return (
        <div className="rounded border border-slate-200 bg-slate-50/80 px-2.5 py-1.5 text-xs text-slate-600">
          {cell.value}
        </div>
      );
    }
    return (
      <div className="text-xs leading-relaxed text-slate-800">
        <div className="font-medium text-slate-900">{cell.value}</div>
        {cell.subtext && <div className="mt-1 text-[11px] text-slate-600">{cell.subtext}</div>}
      </div>
    );
  }

  if (cell.kind === 'list') {
    if (cell.state === 'not-applicable') {
      return (
        <div className="rounded border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs italic text-slate-500">
          {cell.emptyLabel}
        </div>
      );
    }
    if (cell.state === 'not-provided' || cell.items.length === 0) {
      return (
        <div className="rounded border border-slate-200 bg-slate-50/80 px-2.5 py-1.5 text-xs text-slate-600">
          {cell.emptyLabel}
        </div>
      );
    }

    const hasShared = cell.sharedItems.length > 0;

    return (
      <div className="space-y-2.5 text-xs">
        {hasShared && (
          <div>
            <div className="text-[11px] font-semibold text-teal-800">
              Shared across compared ({cell.sharedItems.length})
            </div>
            <ul className="mt-1 space-y-1 text-slate-800">
              {cell.sharedItems.map((item) => (
                <li
                  key={`shared-${item}`}
                  className="rounded border border-teal-200 bg-teal-50/60 px-2 py-1 text-teal-950"
                >
                  {item}
                </li>
              ))}
            </ul>
          </div>
        )}

        {cell.uniqueItems.length > 0 && (
          <div>
            {hasShared && (
              <div className="text-[11px] font-semibold text-slate-600">
                Specific to this programme ({cell.uniqueItems.length})
              </div>
            )}
            <ul className={`${hasShared ? 'mt-1' : ''} space-y-1 text-slate-700`}>
              {cell.uniqueItems.map((item) => (
                <li key={`unique-${item}`} className="leading-snug">
                  · {item}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    );
  }

  if (cell.kind === 'credentials') {
    if (cell.items.length === 0) {
      return (
        <div className="rounded border border-slate-200 bg-slate-50/80 px-2.5 py-1.5 text-xs text-slate-600">
          {cell.emptyLabel}
        </div>
      );
    }
    return (
      <ul className="space-y-2 text-xs">
        {cell.items.map((cred) => (
          <li
            key={`${cred.name}-${cred.awardingOrganisation}`}
            className="rounded border border-slate-200 bg-slate-50/70 p-2.5"
          >
            <div className="font-semibold text-[#0B1F3A]">{cred.name}</div>
            <div className="mt-0.5 text-[11px] text-slate-600">
              {cred.category} · {cred.awardingOrganisation}
            </div>
            <div className="mt-1 text-[11px] font-medium text-teal-800">{cred.statusLabel}</div>
            <div className="mt-0.5 text-[11px] text-slate-500">
              {cred.awardedBy} · {cred.assessmentRequirement}
            </div>
          </li>
        ))}
      </ul>
    );
  }

  return <ModulesCellRenderer cell={cell} />;
};

export const CompareView: React.FC<CompareViewProps> = ({
  compareIds,
  limitNotice,
  onDismissLimitNotice,
  onAddCompare,
  onRemoveCompare,
  onClearCompare,
  onSelectProgramme,
  onExploreMore,
}) => {
  const [differencesOnly, setDifferencesOnly] = useState(false);
  const [collapsedSections, setCollapsedSections] = useState<Record<string, boolean>>({});
  const [selectedToAdd, setSelectedToAdd] = useState('');

  const selectedProgrammes: Programme[] = useMemo(
    () =>
      compareIds
        .map((id) => DEMO_PROGRAMMES.find((p) => p.id === id))
        .filter((p): p is Programme => Boolean(p)),
    [compareIds]
  );

  const availableToAdd = useMemo(
    () => DEMO_PROGRAMMES.filter((p) => !compareIds.includes(p.id)),
    [compareIds]
  );

  const sections: ComparisonSection[] = useMemo(
    () => buildComparisonMatrix(selectedProgrammes),
    [selectedProgrammes]
  );

  const { totalRowCount, differingRowCount } = useMemo(() => {
    let total = 0;
    let diff = 0;
    sections.forEach((sec) => {
      sec.rows.forEach((r) => {
        total += 1;
        if (r.hasDifference) diff += 1;
      });
    });
    return { totalRowCount: total, differingRowCount: diff };
  }, [sections]);

  const toggleSection = (sectionId: string) => {
    setCollapsedSections((prev) => ({
      ...prev,
      [sectionId]: !prev[sectionId],
    }));
  };

  const expandAllSections = () => {
    setCollapsedSections({});
  };

  const collapseAllSections = () => {
    const next: Record<string, boolean> = {};
    sections.forEach((s) => {
      next[s.id] = true;
    });
    setCollapsedSections(next);
  };

  const handleAddSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const nextId = e.target.value;
    setSelectedToAdd('');
    if (!nextId) return;
    onAddCompare(nextId);
  };

  const getVisibleRows = (sec: ComparisonSection): ComparisonRow[] => {
    if (!differencesOnly) return sec.rows;
    return sec.rows.filter((r) => r.hasDifference);
  };

  const scrollToFitPanel = () => {
    const el = document.getElementById('programme-fit-heading');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-[75vh] bg-slate-50 pb-20">
      {/* Header & Controls */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <div className="font-mono text-xs font-medium text-teal-700 tabular-nums">
                Programme Comparison Engine · {selectedProgrammes.length} of 4 selected
              </div>
              <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#0B1F3A]">
                Compare Programmes
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
                Understand the differences between programmes, qualifications, skills, practical
                learning and career opportunities before making your decision.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onExploreMore}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#0B1F3A] hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Explore Programmes</span>
              </button>

              {selectedProgrammes.length > 0 && (
                <button
                  type="button"
                  onClick={onClearCompare}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Clear All</span>
                </button>
              )}

              {availableToAdd.length > 0 && (
                <div className="flex items-center">
                  <label htmlFor="add-compare-select" className="sr-only">
                    Add a programme to comparison
                  </label>
                  <select
                    id="add-compare-select"
                    value={selectedToAdd}
                    onChange={handleAddSelectChange}
                    className="h-[42px] max-w-[290px] rounded-md border border-slate-300 bg-white px-3 text-xs font-medium text-slate-800 focus:border-teal-600 focus:outline-none"
                  >
                    <option value="">
                      {selectedProgrammes.length >= 4
                        ? 'Maximum 4 programmes selected (add to check limit)'
                        : `+ Add programme to compare (${selectedProgrammes.length}/4)...`}
                    </option>
                    {availableToAdd.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title} · {p.category.replace(' Programmes', '')}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </div>

          {limitNotice && (
            <div
              role="alert"
              className="mt-5 flex items-center justify-between gap-3 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-950"
            >
              <div className="flex items-center gap-2.5">
                <AlertCircle className="h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
                <span className="font-medium">{limitNotice}</span>
              </div>
              <button
                type="button"
                onClick={onDismissLimitNotice}
                aria-label="Dismiss limit notice"
                className="rounded p-1 text-amber-800 hover:bg-amber-200/70"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}

          {/* Neutrality & Missing Data Note */}
          <div
            role="note"
            className="mt-6 flex items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-700"
          >
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
            <p>
              <span className="font-semibold text-[#0B1F3A]">Neutral Factual Comparison: </span>
              ProgMap presents differences factually across educational, occupational,
              professional, and certification tracks without declaring any programme superior. Fields
              marked <span className="font-medium">Not applicable</span> reflect category structure,
              while <span className="font-medium">Information not provided</span> or{' '}
              <span className="font-medium">Outcome data not available</span> simply indicates
              unavailable demonstration records rather than negative quality.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto mt-8 max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
        {/* Case 0: Empty State */}
        {selectedProgrammes.length === 0 && (
          <div className="rounded-lg border border-slate-200 bg-white p-12 text-center">
            <h2 className="font-display text-lg font-semibold text-[#0B1F3A]">
              No programmes selected for comparison
            </h2>
            <p className="mx-auto mt-2 max-w-lg text-sm text-slate-600">
              Select between two and four programmes from the dropdown above or return to Explore
              Programmes to add programmes side-by-side.
            </p>
            <button
              type="button"
              onClick={onExploreMore}
              className="mt-5 inline-flex min-h-[42px] items-center gap-2 rounded-md bg-[#0B1F3A] px-5 py-2 text-sm font-semibold text-white hover:bg-[#132E53]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Browse Programmes</span>
            </button>
          </div>
        )}

        {/* Case 1: Only 1 Programme Selected */}
        {selectedProgrammes.length === 1 && (
          <div className="space-y-6">
            <div className="rounded-lg border border-slate-200 bg-white p-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <div className="font-mono text-xs text-teal-700">
                    1 of 4 selected · Minimum 2 programmes required for comparison
                  </div>
                  <h2 className="mt-1 font-display text-lg font-semibold text-[#0B1F3A]">
                    Add at least one more programme to begin side-by-side comparison
                  </h2>
                  <p className="mt-1 text-xs text-slate-600">
                    Use the &ldquo;+ Add programme to compare&rdquo; selector above or browse
                    Explore Programmes to select a second programme.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onExploreMore}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md bg-[#0B1F3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#132E53] whitespace-nowrap shrink-0"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Browse Programmes</span>
                </button>
              </div>
            </div>

            <div className="max-w-md rounded-lg border border-slate-200 bg-white p-6">
              <div className="flex items-start justify-between gap-3">
                <ProgrammeCategoryLabel category={selectedProgrammes[0].category} />
                <button
                  type="button"
                  onClick={() => onRemoveCompare(selectedProgrammes[0].id)}
                  aria-label={`Remove ${selectedProgrammes[0].title} from comparison`}
                  className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <div className="mt-3 font-mono text-xs text-slate-500">
                {selectedProgrammes[0].code}
              </div>
              <h3 className="mt-1 font-display text-base font-semibold text-[#0B1F3A]">
                {selectedProgrammes[0].title}
              </h3>
              <p className="mt-1 text-xs text-slate-600">{selectedProgrammes[0].providerName}</p>
              <button
                type="button"
                onClick={() => onSelectProgramme(selectedProgrammes[0].id)}
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 hover:underline"
              >
                <span>View Full Programme Profile</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {/* Case 2+: Full 2–4 Programme Comparison */}
        {selectedProgrammes.length >= 2 && (
          <>
            {/* Selected Programmes Strip */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {selectedProgrammes.map((prog) => (
                <div
                  key={prog.id}
                  className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <ProgrammeCategoryLabel category={prog.category} />
                      <button
                        type="button"
                        onClick={() => onRemoveCompare(prog.id)}
                        aria-label={`Remove ${prog.title} from comparison`}
                        className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 shrink-0"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                    <div className="mt-2.5 font-mono text-[11px] text-slate-500">{prog.code}</div>
                    <h2 className="mt-0.5 font-display text-sm font-semibold leading-snug text-[#0B1F3A]">
                      <button
                        type="button"
                        onClick={() => onSelectProgramme(prog.id)}
                        className="text-left hover:text-teal-700"
                      >
                        {prog.title}
                      </button>
                    </h2>
                    <p className="mt-1 text-xs text-slate-600">{prog.providerName}</p>
                    <p className="mt-1 text-[11px] text-slate-500 tabular-nums">
                      {prog.duration} · {prog.studyMode} · {prog.location.state}
                    </p>
                  </div>

                  <div className="mt-3 border-t border-slate-100 pt-2.5">
                    <button
                      type="button"
                      onClick={() => onSelectProgramme(prog.id)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:underline"
                    >
                      <span>Open Profile</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Matrix Controls Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-slate-200 bg-white px-5 py-3.5">
              <div className="flex flex-wrap items-center gap-2">
                <div
                  role="group"
                  aria-label="Comparison dimension filter"
                  className="inline-flex rounded-md border border-slate-300 bg-slate-50 p-0.5"
                >
                  <button
                    type="button"
                    onClick={() => setDifferencesOnly(false)}
                    aria-pressed={!differencesOnly}
                    className={`rounded px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                      !differencesOnly
                        ? 'bg-[#0B1F3A] text-white'
                        : 'text-slate-700 hover:text-[#0B1F3A]'
                    }`}
                  >
                    Show all dimensions ({totalRowCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => setDifferencesOnly(true)}
                    aria-pressed={differencesOnly}
                    className={`rounded px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                      differencesOnly
                        ? 'bg-[#0B1F3A] text-white'
                        : 'text-slate-700 hover:text-[#0B1F3A]'
                    }`}
                  >
                    Show key differences ({differingRowCount})
                  </button>
                </div>

                <button
                  type="button"
                  onClick={scrollToFitPanel}
                  className="min-h-[34px] rounded-md border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-900 hover:bg-teal-100 whitespace-nowrap"
                >
                  Programme Fit Considerations
                </button>
              </div>

              <div className="flex items-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={expandAllSections}
                  className="rounded border border-slate-300 bg-white px-2.5 py-1.5 font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                >
                  Expand all
                </button>
                <button
                  type="button"
                  onClick={collapseAllSections}
                  className="rounded border border-slate-300 bg-white px-2.5 py-1.5 font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                >
                  Collapse all
                </button>
              </div>
            </div>

            {/* Sections A–J Comparison Matrix */}
            <div className="space-y-5">
              {sections.map((section) => {
                const visibleRows = getVisibleRows(section);
                const isCollapsed = Boolean(collapsedSections[section.id]);
                const sectionDiffCount = section.rows.filter((r) => r.hasDifference).length;

                return (
                  <section
                    key={section.id}
                    aria-labelledby={`compare-sec-${section.id}`}
                    className="overflow-hidden rounded-lg border border-slate-200 bg-white"
                  >
                    <button
                      type="button"
                      onClick={() => toggleSection(section.id)}
                      aria-expanded={!isCollapsed}
                      className="flex w-full items-center justify-between gap-4 border-b border-slate-200 bg-slate-50 px-5 py-4 text-left hover:bg-slate-100/70 transition-colors"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold text-teal-700">
                            SECTION {section.code}
                          </span>
                          <h2
                            id={`compare-sec-${section.id}`}
                            className="font-display text-base font-semibold text-[#0B1F3A]"
                          >
                            {section.title}
                          </h2>
                          <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                            ({sectionDiffCount} differing / {section.rows.length} dimensions)
                          </span>
                        </div>
                        {section.subtitle && (
                          <p className="mt-1 text-xs text-slate-600">{section.subtitle}</p>
                        )}
                      </div>
                      {isCollapsed ? (
                        <ChevronDown className="h-5 w-5 shrink-0 text-slate-500" aria-hidden="true" />
                      ) : (
                        <ChevronUp className="h-5 w-5 shrink-0 text-slate-500" aria-hidden="true" />
                      )}
                    </button>

                    {!isCollapsed && (
                      <>
                        {visibleRows.length === 0 ? (
                          <div className="px-5 py-6 text-xs text-slate-600">
                            All dimensions in this section are identical across the currently
                            selected programmes. Switch to &ldquo;Show all dimensions&rdquo; to
                            inspect them.
                          </div>
                        ) : (
                          <>
                            {/* Desktop Side-by-Side Matrix */}
                            <div className="hidden md:block overflow-x-auto">
                              <table className="w-full min-w-[760px] table-fixed border-collapse text-left">
                                <thead>
                                  <tr className="border-b border-slate-200 bg-white text-xs text-slate-500">
                                    <th className="w-56 px-5 py-3 font-semibold">Dimension</th>
                                    {selectedProgrammes.map((prog) => (
                                      <th
                                        key={prog.id}
                                        className="border-l border-slate-100 px-5 py-3 font-semibold text-[#0B1F3A]"
                                      >
                                        <span className="block truncate">{prog.title}</span>
                                      </th>
                                    ))}
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-200">
                                  {visibleRows.map((row) => (
                                    <tr key={row.id} className="align-top">
                                      <th
                                        scope="row"
                                        className="bg-slate-50/60 px-5 py-4 text-left text-xs font-semibold text-slate-700"
                                      >
                                        <div>{row.label}</div>
                                        {row.helperNote && (
                                          <div className="mt-1 font-normal text-[11px] text-slate-500">
                                            {row.helperNote}
                                          </div>
                                        )}
                                        <div className="mt-2 font-mono text-[10px] uppercase tracking-wide">
                                          {row.hasDifference ? (
                                            <span className="text-teal-700">Differs</span>
                                          ) : (
                                            <span className="text-slate-400">Identical</span>
                                          )}
                                        </div>
                                      </th>
                                      {selectedProgrammes.map((prog) => (
                                        <td
                                          key={prog.id}
                                          className="border-l border-slate-100 px-5 py-4 align-top"
                                        >
                                          <ComparisonCellRenderer cell={row.cells[prog.id]} />
                                        </td>
                                      ))}
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>

                            {/* Mobile Responsive Stacked Cards */}
                            <div className="divide-y divide-slate-200 md:hidden">
                              {visibleRows.map((row) => (
                                <div key={row.id} className="p-4 space-y-3">
                                  <div className="flex items-start justify-between gap-2">
                                    <div>
                                      <h3 className="text-xs font-semibold text-[#0B1F3A]">
                                        {row.label}
                                      </h3>
                                      {row.helperNote && (
                                        <p className="mt-0.5 text-[11px] text-slate-500">
                                          {row.helperNote}
                                        </p>
                                      )}
                                    </div>
                                    <span className="font-mono text-[10px] uppercase tracking-wide shrink-0">
                                      {row.hasDifference ? (
                                        <span className="text-teal-700">Differs</span>
                                      ) : (
                                        <span className="text-slate-400">Identical</span>
                                      )}
                                    </span>
                                  </div>

                                  <div className="space-y-2.5">
                                    {selectedProgrammes.map((prog) => (
                                      <div
                                        key={prog.id}
                                        className="rounded-md border border-slate-200 bg-slate-50/50 p-3"
                                      >
                                        <div className="mb-1.5 text-[11px] font-semibold text-[#0B1F3A]">
                                          {prog.title}
                                        </div>
                                        <ComparisonCellRenderer cell={row.cells[prog.id]} />
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </>
                        )}
                      </>
                    )}
                  </section>
                );
              })}
            </div>

            {/* Optional Neutral Programme Fit Considerations */}
            <ProgrammeFitPanel
              programmes={selectedProgrammes}
              onSelectProgramme={onSelectProgramme}
            />
          </>
        )}
      </section>
    </div>
  );
};
