import React from 'react';
import { ProgrammeCategory } from '../../types/programme';

interface ProgrammeCategoryLabelProps {
  category: ProgrammeCategory;
}

const CATEGORY_STYLES: Record<ProgrammeCategory, string> = {
  'Educational Programmes': 'border-slate-300 bg-slate-100 text-[#0B1F3A]',
  'Occupational Programmes': 'border-teal-200 bg-teal-50 text-teal-900',
  'Professional Programmes': 'border-sky-200 bg-sky-50 text-sky-900',
  'Certification Programmes': 'border-amber-200 bg-amber-50 text-amber-900',
};

export const ProgrammeCategoryLabel: React.FC<ProgrammeCategoryLabelProps> = ({ category }) => {
  return (
    <span
      className={`inline-block rounded border px-2 py-0.5 text-xs font-medium whitespace-nowrap ${CATEGORY_STYLES[category]}`}
    >
      {category}
    </span>
  );
};
