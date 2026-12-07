import React from 'react';
import {
  ArrowRight,
  Award,
  Briefcase,
  Building2,
  Compass,
  Cpu,
  FlaskConical,
  GraduationCap,
  Hammer,
  HandHeart,
  HeartHandshake,
  Lightbulb,
  Microscope,
  Stethoscope,
  Users,
} from 'lucide-react';
import { ExperientialLearningOpportunity, ExperientialType } from '../../types/programme';

export interface ExperientialCategoryCardConfig {
  id: string;
  section: 'off-campus' | 'on-campus';
  title: string;
  description: string;
  mappedTypes: ExperientialType[];
  controlledScopeNote: string;
  iconKey:
    | 'siwes'
    | 'internship'
    | 'service'
    | 'field'
    | 'apprenticeship'
    | 'mentorship'
    | 'clinical'
    | 'community'
    | 'laboratory'
    | 'simulation'
    | 'research'
    | 'capstone'
    | 'studio'
    | 'enterprise';
}

export const EXPERIENTIAL_CATEGORY_CARDS: ExperientialCategoryCardConfig[] = [
  // Section A: Off-campus and External Experiential Learning
  {
    id: 'siwes-industrial',
    section: 'off-campus',
    title: 'SIWES / Industrial Training',
    description:
      'Structured Student Industrial Work Experience Scheme placements and supervised industrial training rotations.',
    mappedTypes: ['Industrial Attachment (SIWES)'],
    controlledScopeNote: 'Industrial Attachment (SIWES)',
    iconKey: 'siwes',
  },
  {
    id: 'internships',
    section: 'off-campus',
    title: 'Internships',
    description:
      'Structured workplace internships in industry, technology, finance, media, and public organisations.',
    mappedTypes: ['Internship'],
    controlledScopeNote: 'Internship',
    iconKey: 'internship',
  },
  {
    id: 'service-learning',
    section: 'off-campus',
    title: 'Service Learning',
    description:
      'Credit-bearing civic engagement and public-interest practice linked to structured academic reflection.',
    mappedTypes: ['Service Learning'],
    controlledScopeNote: 'Service Learning',
    iconKey: 'service',
  },
  {
    id: 'field-experience',
    section: 'off-campus',
    title: 'Field Experience',
    description:
      'Off-site surveys, ecological enumeration, agricultural field practice, and environmental data collection.',
    mappedTypes: ['Fieldwork', 'Agricultural Field Practice'],
    controlledScopeNote: 'Fieldwork · Agricultural Field Practice',
    iconKey: 'field',
  },
  {
    id: 'apprenticeships',
    section: 'off-campus',
    title: 'Apprenticeships',
    description:
      'Guided trade, technical, and craft mastery alongside certified master practitioners and site crews.',
    mappedTypes: ['Apprenticeship'],
    controlledScopeNote: 'Apprenticeship',
    iconKey: 'apprenticeship',
  },
  {
    id: 'industry-mentorship',
    section: 'off-campus',
    title: 'Industry Mentorship',
    description:
      'Structured practitioner coaching, portfolio critiques, and professional practice shadowing.',
    mappedTypes: [],
    controlledScopeNote: 'Industry Mentorship',
    iconKey: 'mentorship',
  },
  {
    id: 'clinical-professional',
    section: 'off-campus',
    title: 'Clinical and Professional Placements',
    description:
      'Supervised hospital postings, teaching practice placements, and regulated professional practice rotations.',
    mappedTypes: ['Clinical Placement', 'Professional Practice Placement', 'Teaching Practice'],
    controlledScopeNote: 'Clinical Placement · Teaching Practice · Professional Placement',
    iconKey: 'clinical',
  },
  {
    id: 'community-based',
    section: 'off-campus',
    title: 'Community-Based Learning',
    description:
      'Collaborative learning embedded with community organisations, local enterprises, and civic partners.',
    mappedTypes: ['Community-Based Learning'],
    controlledScopeNote: 'Community-Based Learning',
    iconKey: 'community',
  },

  // Section B: On-campus and Institution-based Experiential Learning
  {
    id: 'laboratory-experience',
    section: 'on-campus',
    title: 'Laboratory Experience',
    description:
      'Hands-on bench experimentation, hardware instrumentation, and controlled scientific testing in labs.',
    mappedTypes: ['Laboratory-Based Practical Learning'],
    controlledScopeNote: 'Laboratory-Based Practical Learning',
    iconKey: 'laboratory',
  },
  {
    id: 'simulation-based',
    section: 'on-campus',
    title: 'Simulation-Based Learning',
    description:
      'Structured clinical, engineering, audit, and operational scenario drills in simulated environments.',
    mappedTypes: ['Simulation-Based Practical Learning'],
    controlledScopeNote: 'Simulation-Based Practical Learning',
    iconKey: 'simulation',
  },
  {
    id: 'undergraduate-research',
    section: 'on-campus',
    title: 'Undergraduate Research',
    description:
      'Faculty-supervised inquiry, experimental design, data analysis, and applied research projects.',
    mappedTypes: ['Applied Research Project'],
    controlledScopeNote: 'Applied Research Project',
    iconKey: 'research',
  },
  {
    id: 'capstone-projects',
    section: 'on-campus',
    title: 'Capstone Projects',
    description:
      'Culminating industry-sponsored briefs, interdisciplinary builds, and product development projects.',
    mappedTypes: [
      'Capstone / Industry Project',
      'Industry-Sponsored Project',
      'Product Development Project',
    ],
    controlledScopeNote: 'Capstone / Industry Project · Industry-Sponsored Project',
    iconKey: 'capstone',
  },
  {
    id: 'studio-workshop',
    section: 'on-campus',
    title: 'Studio and Workshop Practice',
    description:
      'Design studios, fabrication workshops, media production suites, and physical prototyping labs.',
    mappedTypes: ['Studio Practice'],
    controlledScopeNote: 'Studio Practice',
    iconKey: 'studio',
  },
  {
    id: 'entrepreneurship-enterprise',
    section: 'on-campus',
    title: 'Entrepreneurship and Enterprise Projects',
    description:
      'Venture creation studios, client-facing enterprise sprints, and applied business incubation practice.',
    mappedTypes: ['Enterprise Project', 'Entrepreneurship Practice'],
    controlledScopeNote: 'Enterprise Project · Entrepreneurship Practice',
    iconKey: 'enterprise',
  },
];

function renderCategoryIcon(iconKey: ExperientialCategoryCardConfig['iconKey']) {
  const cls = 'h-5 w-5 text-teal-700';
  switch (iconKey) {
    case 'siwes':
      return <Building2 className={cls} aria-hidden="true" />;
    case 'internship':
      return <Briefcase className={cls} aria-hidden="true" />;
    case 'service':
      return <HandHeart className={cls} aria-hidden="true" />;
    case 'field':
      return <Compass className={cls} aria-hidden="true" />;
    case 'apprenticeship':
      return <Hammer className={cls} aria-hidden="true" />;
    case 'mentorship':
      return <Users className={cls} aria-hidden="true" />;
    case 'clinical':
      return <Stethoscope className={cls} aria-hidden="true" />;
    case 'community':
      return <HeartHandshake className={cls} aria-hidden="true" />;
    case 'laboratory':
      return <FlaskConical className={cls} aria-hidden="true" />;
    case 'simulation':
      return <Cpu className={cls} aria-hidden="true" />;
    case 'research':
      return <Microscope className={cls} aria-hidden="true" />;
    case 'capstone':
      return <GraduationCap className={cls} aria-hidden="true" />;
    case 'studio':
      return <Award className={cls} aria-hidden="true" />;
    case 'enterprise':
      return <Lightbulb className={cls} aria-hidden="true" />;
  }
}

export function doesOpportunityMatchCategoryCard(
  opp: ExperientialLearningOpportunity,
  card: ExperientialCategoryCardConfig
): boolean {
  if (card.mappedTypes.length === 0) return false;
  return card.mappedTypes.includes(opp.experienceType);
}

interface ExperientialCategoryLandingProps {
  opportunities: ExperientialLearningOpportunity[];
  onSelectCategory: (categoryId: string) => void;
  onBrowseAllOpportunities: () => void;
}

export const ExperientialCategoryLanding: React.FC<ExperientialCategoryLandingProps> = ({
  opportunities,
  onSelectCategory,
  onBrowseAllOpportunities,
}) => {
  const offCampusCards = EXPERIENTIAL_CATEGORY_CARDS.filter((c) => c.section === 'off-campus');
  const onCampusCards = EXPERIENTIAL_CATEGORY_CARDS.filter((c) => c.section === 'on-campus');

  const renderCard = (card: ExperientialCategoryCardConfig) => {
    const matchCount = opportunities.filter((opp) =>
      doesOpportunityMatchCategoryCard(opp, card)
    ).length;

    return (
      <button
        key={card.id}
        type="button"
        onClick={() => onSelectCategory(card.id)}
        className="group flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-5 text-left transition-colors hover:border-teal-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
      >
        <div>
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-slate-200 bg-slate-50 transition-colors group-hover:border-teal-200 group-hover:bg-teal-50">
              {renderCategoryIcon(card.iconKey)}
            </span>
            <span className="font-mono text-xs text-slate-500 tabular-nums">
              {matchCount === 0
                ? '0 listings'
                : `${matchCount} ${matchCount === 1 ? 'listing' : 'listings'}`}
            </span>
          </div>

          <h3 className="mt-4 font-display text-base font-semibold text-[#0B1F3A] group-hover:text-teal-700 transition-colors">
            {card.title}
          </h3>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{card.description}</p>
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs">
          <span className="truncate text-[11px] text-slate-500">{card.controlledScopeNote}</span>
          <span className="inline-flex items-center gap-1 font-semibold text-teal-700 shrink-0">
            <span>Explore</span>
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </span>
        </div>
      </button>
    );
  };

  return (
    <div className="mx-auto mt-8 max-w-7xl space-y-12 px-4 sm:px-6 lg:px-8">
      {/* Quick Action Bar */}
      <div className="flex flex-col justify-between gap-4 rounded-lg border border-slate-200 bg-white p-5 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-base font-semibold text-[#0B1F3A]">
            Select a category below to filter experiential learning opportunities
          </h2>
          <p className="mt-0.5 text-xs text-slate-600">
            Covers both off-campus workplace/community placements and on-campus laboratory,
            simulation, research, capstone, and enterprise learning.
          </p>
        </div>
        <button
          type="button"
          onClick={onBrowseAllOpportunities}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-md bg-[#0B1F3A] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#132E53] whitespace-nowrap shrink-0"
        >
          <span>Browse All Opportunities ({opportunities.length})</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Section A: Off-campus and External Experiential Learning */}
      <section aria-labelledby="off-campus-heading">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium text-teal-700">Section A · External &amp; Workplace</p>
            <h2
              id="off-campus-heading"
              className="mt-1 font-display text-2xl font-bold tracking-tight text-[#0B1F3A]"
            >
              Off-campus and External Experiential Learning
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Industry, clinical, community, agricultural, and field placements hosted outside the
              classroom.
            </p>
          </div>
          <span className="font-mono text-xs text-slate-500 shrink-0">8 categories</span>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {offCampusCards.map(renderCard)}
        </div>
      </section>

      {/* Section B: On-campus and Institution-based Experiential Learning */}
      <section aria-labelledby="on-campus-heading">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium text-teal-700">
              Section B · Campus, Lab &amp; Studio
            </p>
            <h2
              id="on-campus-heading"
              className="mt-1 font-display text-2xl font-bold tracking-tight text-[#0B1F3A]"
            >
              On-campus and Institution-based Experiential Learning
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Structured laboratory, simulation, research, capstone, studio, and enterprise
              experiences delivered by educational providers.
            </p>
          </div>
          <span className="font-mono text-xs text-slate-500 shrink-0">6 categories</span>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {onCampusCards.map(renderCard)}
        </div>
      </section>
    </div>
  );
};
