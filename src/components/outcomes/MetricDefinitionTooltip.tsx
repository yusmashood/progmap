import React, { useState } from 'react';
import { HelpCircle } from 'lucide-react';
import { VerificationStatus } from '../../types/programme';

interface MetricDefinitionNoteProps {
  title: string;
  definition: string;
  denominatorText?: string;
}

export const MetricDefinitionNote: React.FC<MetricDefinitionNoteProps> = ({
  title,
  definition,
  denominatorText,
}) => {
  const [open, setOpen] = useState(false);

  return (
    <span className="relative inline-flex items-center">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        title={`${title}: ${definition}`}
        aria-expanded={open}
        aria-label={`Metric definition for ${title}`}
        className="ml-1 inline-flex items-center text-slate-400 hover:text-teal-700 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
      >
        <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
      {open && (
        <span
          role="note"
          className="absolute left-0 top-6 z-30 w-64 rounded-md border border-slate-300 bg-white p-2.5 text-left text-[11px] leading-relaxed text-slate-700 shadow-lg"
        >
          <span className="block font-semibold text-[#0B1F3A]">{title}</span>
          <span className="mt-1 block">{definition}</span>
          {denominatorText && (
            <span className="mt-1 block font-mono text-[10px] text-teal-800">
              Denominator: {denominatorText}
            </span>
          )}
        </span>
      )}
    </span>
  );
};

interface VerificationLabelProps {
  status: VerificationStatus;
}

export const VerificationLabel: React.FC<VerificationLabelProps> = ({ status }) => {
  let tone = 'border-slate-300 bg-slate-50 text-slate-700';
  if (status === 'Verified against cited evidence' || status === 'Verified against cited source') {
    tone = 'border-teal-700/30 bg-teal-50 text-teal-900';
  } else if (status === 'Incomplete reporting' || status === 'Outdated reporting') {
    tone = 'border-amber-700/30 bg-amber-50 text-amber-900';
  } else if (
    status === 'Source provided, pending verification' ||
    status === 'Institution-reported, not independently verified'
  ) {
    tone = 'border-slate-300 bg-white text-[#0B1F3A]';
  }

  return (
    <span className={`inline-block rounded border px-2 py-0.5 text-[11px] font-medium ${tone}`}>
      {status}
    </span>
  );
};
