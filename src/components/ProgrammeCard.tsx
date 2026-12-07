import React from 'react';
import { ArrowRight, Check, Clock, MapPin, Plus } from 'lucide-react';
import { Programme } from '../types/programme';
import { ProgrammeQualificationMatchContext } from '../utils/searchHelpers';
import { ProgrammeCategoryLabel } from './discovery/ProgrammeCategoryLabel';

interface ProgrammeCardProps {
  programme: Programme;
  isCompared: boolean;
  onSelect: (programmeId: string) => void;
  onToggleCompare: (programmeId: string) => void;
  qualificationMatchContext?: ProgrammeQualificationMatchContext;
}

export const ProgrammeCard: React.FC<ProgrammeCardProps> = ({
  programme,
  isCompared,
  onSelect,
  onToggleCompare,
  qualificationMatchContext,
}) => {
  return (
    <article className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-6 transition-colors hover:border-slate-300">
      <div>
        {/* Clean Unboxed Metadata Line */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <ProgrammeCategoryLabel category={programme.category} />
          <span className="font-mono text-xs text-slate-600">
            {programme.code}
            {programme.isDemonstrationData ? ' · Demo record' : ''}
          </span>
        </div>

        {/* Programme Title */}
        <h3 className="mt-3 font-display text-lg font-semibold leading-snug text-[#0B1F3A]">
          <button
            type="button"
            onClick={() => onSelect(programme.id)}
            className="text-left transition-colors hover:text-teal-700"
          >
            {programme.title}
          </button>
        </h3>

        {/* Institution & Institution Type */}
        <p className="mt-1.5 text-sm text-slate-700">
          <span className="font-medium text-slate-900">{programme.providerName}</span>
          {programme.providerType && (
            <>
              <span aria-hidden="true" className="mx-1.5 text-slate-400">
                ·
              </span>
              <span className="text-slate-600">{programme.providerType}</span>
            </>
          )}
        </p>

        {/* Location, Study Mode, Duration */}
        <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
            <span>
              {programme.location.city}, {programme.location.state}
            </span>
          </span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span className="inline-flex items-center gap-1 tabular-nums">
            <Clock className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
            <span>{programme.duration}</span>
          </span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span>{programme.studyMode}</span>
        </div>

        {/* Brief Description */}
        <p className="mt-3.5 text-sm leading-relaxed text-slate-600 line-clamp-3">
          {programme.description}
        </p>

        {/* Qualification & Key Skills */}
        <dl className="mt-5 grid grid-cols-1 gap-3.5 border-t border-slate-100 pt-4 text-xs sm:grid-cols-2">
          <div>
            <dt className="font-medium text-slate-500">Qualification</dt>
            <dd className="mt-0.5 text-sm font-medium text-slate-900">
              {programme.awardOrCredential}
              {programme.qualificationLevel ? (
                <span className="text-xs font-normal text-slate-600">
                  {' '}
                  · {programme.qualificationLevel}
                </span>
              ) : null}
            </dd>
            {qualificationMatchContext && (
              <p
                className={`mt-1 text-[11px] leading-snug ${
                  qualificationMatchContext.isPrimaryQualification
                    ? 'font-medium text-teal-800'
                    : 'text-slate-500'
                }`}
              >
                {qualificationMatchContext.isPrimaryQualification
                  ? `Direct match · ${qualificationMatchContext.label}`
                  : `Secondary mention · ${qualificationMatchContext.label}`}
              </p>
            )}
          </div>
          {programme.skillsDeveloped.length > 0 && (
            <div>
              <dt className="font-medium text-slate-500">Key Skills</dt>
              <dd className="mt-0.5 leading-relaxed text-slate-700">
                {programme.skillsDeveloped.slice(0, 3).join(' · ')}
              </dd>
            </div>
          )}
        </dl>
      </div>

      {/* Card Actions */}
      <div className="mt-6 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <button
          type="button"
          onClick={() => onSelect(programme.id)}
          className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-[#0B1F3A] transition-colors hover:text-teal-700 whitespace-nowrap shrink-0"
        >
          <span>View Programme</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => onToggleCompare(programme.id)}
          aria-pressed={isCompared}
          aria-label={
            isCompared
              ? `Remove ${programme.title} from comparison`
              : `Add ${programme.title} to comparison`
          }
          className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-md border px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
            isCompared
              ? 'border-teal-700 bg-teal-50 text-teal-900'
              : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400 hover:bg-slate-50'
          }`}
        >
          {isCompared ? (
            <>
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Added to Compare</span>
            </>
          ) : (
            <>
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Compare</span>
            </>
          )}
        </button>
      </div>
    </article>
  );
};
