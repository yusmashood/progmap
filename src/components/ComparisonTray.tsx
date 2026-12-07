import React from 'react';
import { AlertCircle, ArrowRight, Trash2, X } from 'lucide-react';
import { DEMO_PROGRAMMES } from '../data/programmes';
import { AppRoute } from '../types/programme';

interface ComparisonTrayProps {
  compareIds: string[];
  currentRoute: AppRoute;
  limitNotice: string | null;
  onDismissLimitNotice: () => void;
  onRemoveCompare: (programmeId: string) => void;
  onClearCompare: () => void;
  onOpenCompare: () => void;
}

export const ComparisonTray: React.FC<ComparisonTrayProps> = ({
  compareIds,
  currentRoute,
  limitNotice,
  onDismissLimitNotice,
  onRemoveCompare,
  onClearCompare,
  onOpenCompare,
}) => {
  const selectedProgrammes = compareIds
    .map((id) => DEMO_PROGRAMMES.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const showStickyTray = currentRoute !== 'compare' && selectedProgrammes.length > 0;

  if (!limitNotice && !showStickyTray) {
    return null;
  }

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 pointer-events-none">
      <div className="mx-auto max-w-7xl px-3 pb-3 sm:px-6 lg:px-8 space-y-2">
        {limitNotice && (
          <div
            role="alert"
            className="pointer-events-auto flex items-center justify-between gap-3 rounded-lg border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs text-amber-950 shadow-md"
          >
            <div className="flex items-center gap-2.5">
              <AlertCircle className="h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
              <span className="font-medium">{limitNotice}</span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {currentRoute !== 'compare' && (
                <button
                  type="button"
                  onClick={() => {
                    onDismissLimitNotice();
                    onOpenCompare();
                  }}
                  className="rounded border border-amber-400 bg-white px-2.5 py-1 font-semibold text-amber-950 hover:bg-amber-100 whitespace-nowrap"
                >
                  Review Selection
                </button>
              )}
              <button
                type="button"
                onClick={onDismissLimitNotice}
                aria-label="Dismiss comparison limit message"
                className="rounded p-1 text-amber-800 hover:bg-amber-200/70"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {showStickyTray && (
          <aside
            aria-label="Comparison selection bar"
            className="pointer-events-auto flex items-center justify-between gap-3 rounded-lg border border-slate-700 bg-[#0B1F3A] px-3.5 py-2 text-white shadow-lg sm:px-4 sm:py-2.5"
          >
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <span className="font-mono text-xs font-semibold text-teal-300 tabular-nums whitespace-nowrap shrink-0">
                Compare: {selectedProgrammes.length} of 4
              </span>

              <div className="hidden lg:flex items-center gap-1.5 min-w-0 overflow-hidden">
                {selectedProgrammes.map((prog) => (
                  <span
                    key={prog.id}
                    className="inline-flex max-w-[200px] items-center gap-1.5 rounded border border-slate-600 bg-slate-800/80 px-2 py-1 text-xs text-slate-100"
                  >
                    <span className="truncate">{prog.title}</span>
                    <button
                      type="button"
                      onClick={() => onRemoveCompare(prog.id)}
                      aria-label={`Remove ${prog.title} from comparison`}
                      className="rounded p-0.5 text-slate-300 hover:bg-slate-700 hover:text-white shrink-0"
                    >
                      <X className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </span>
                ))}
              </div>

              {selectedProgrammes.length === 1 && (
                <span className="hidden sm:inline text-xs text-slate-300 truncate">
                  Select 1 more programme to compare side-by-side
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onClearCompare}
                className="inline-flex min-h-[36px] items-center gap-1 rounded-md border border-slate-600 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800 whitespace-nowrap"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Clear</span>
              </button>

              <button
                type="button"
                onClick={onOpenCompare}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md bg-teal-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-teal-500 whitespace-nowrap"
              >
                <span>Compare</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
};
