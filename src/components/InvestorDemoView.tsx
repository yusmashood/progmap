import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  Briefcase,
  Building2,
  CheckCircle2,
  Compass,
  ExternalLink,
  GitCompare,
  Layers,
  ShieldCheck,
  Sparkles,
  Wrench,
} from 'lucide-react';
import {
  COMPETENCIES,
  CREDENTIALS,
  INDUSTRIES,
  OCCUPATIONS,
  PROVIDERS,
  SKILLS,
} from '../data/entities';
import {
  EXPERIENTIAL_ASSOCIATIONS,
  EXPERIENTIAL_HOSTS,
  EXPERIENTIAL_OPPORTUNITIES_EXTENDED,
  EXPERIENTIAL_TAXONOMY,
} from '../data/experientialData';
import {
  COMPETENCY_ACHIEVEMENTS,
  EDUCATIONAL_CREDENTIAL_ACHIEVEMENTS,
  EXPERIENTIAL_LEARNING_ACHIEVEMENTS,
  EXPERIENTIAL_TREND_OUTCOMES,
  GRADUATE_OUTCOMES,
  LEARNER_COHORTS,
  OUTCOME_EVIDENCE_RECORDS,
  OUTCOME_REPORTING_PERIODS,
  OUTCOME_VERIFICATIONS,
  PROFESSIONAL_CREDENTIAL_ACHIEVEMENTS,
  PROGRAMME_PROGRESSION_SUMMARIES,
  SKILL_ACHIEVEMENTS,
  SKILLS_CREDENTIAL_ACHIEVEMENTS,
} from '../data/outcomesData';
import {
  EXPERIENTIAL_PROVISIONS,
  EXPERIENTIAL_REQUIREMENTS,
  PROGRAMME_CREDENTIAL_RELATIONSHIPS,
  PROGRAMME_INDUSTRY_RELATIONSHIPS,
  PROGRAMME_OCCUPATION_RELATIONSHIPS,
} from '../data/programmeDetails';
import { DEMO_PROGRAMMES, PROGRAMME_CATEGORIES } from '../data/programmes';
import { AppRoute, ProgrammeCategory } from '../types/programme';
import { safeRatePct } from '../utils/outcomesCalculations';

interface InvestorDemoViewProps {
  onNavigate: (route: AppRoute, sectionId?: string) => void;
  onSelectProgramme: (programmeId: string) => void;
  onFilterByCategory: (category: ProgrammeCategory) => void;
}

interface SlideMeta {
  id: number;
  shortTitle: string;
  eyebrow: string;
  title: string;
}

const SLIDES: SlideMeta[] = [
  {
    id: 1,
    shortTitle: 'Problem',
    eyebrow: '01 / The Problem',
    title: 'Education, Skills, Practical Experience and Outcomes Are Disconnected',
  },
  {
    id: 2,
    shortTitle: 'Solution',
    eyebrow: '02 / The ProgMap Solution',
    title: 'Connected Educational Programmes & Learning Opportunities Infrastructure',
  },
  {
    id: 3,
    shortTitle: 'How It Works',
    eyebrow: '03 / How the Platform Works',
    title: 'Five-Step Connected Decision Journey & Live Presenter Flow',
  },
  {
    id: 4,
    shortTitle: 'Discovery',
    eyebrow: '04 / Programme Discovery',
    title: 'Structured Registry Across Four Distinct Programme Categories',
  },
  {
    id: 5,
    shortTitle: 'Connections',
    eyebrow: '05 / Programme Connections',
    title: 'Mapping Programmes to Skills, Credentials, Occupations and Industries',
  },
  {
    id: 6,
    shortTitle: 'Experiential',
    eyebrow: '06 / Experiential Learning',
    title: 'Making Workplace & Practical Learning Visible in Four Distinct Layers',
  },
  {
    id: 7,
    shortTitle: 'Outcomes',
    eyebrow: '07 / Learner Achievements & Outcomes',
    title: 'Separating Programme Expectations from Measured Cohort Results',
  },
  {
    id: 8,
    shortTitle: 'Market & Model',
    eyebrow: '08 / Market, Business Model, Roadmap & Governance',
    title: 'Nigeria-First Foundation, Scalable Architecture & Trust Governance',
  },
];

export const InvestorDemoView: React.FC<InvestorDemoViewProps> = ({
  onNavigate,
  onSelectProgramme,
  onFilterByCategory,
}) => {
  const [activeSlide, setActiveSlide] = useState<number>(1);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.key === 'ArrowRight') {
        setActiveSlide((prev) => Math.min(SLIDES.length, prev + 1));
      } else if (e.key === 'ArrowLeft') {
        setActiveSlide((prev) => Math.max(1, prev - 1));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const currentMeta = SLIDES.find((s) => s.id === activeSlide) ?? SLIDES[0];

  const categoryCounts = useMemo(() => {
    return PROGRAMME_CATEGORIES.map((cat) => ({
      ...cat,
      count: DEMO_PROGRAMMES.filter((p) => p.category === cat.name).length,
    }));
  }, []);

  const latestOutcomesStats = useMemo(() => {
    const latestPeriodId = 'period-2025-26';
    const prog2526 = PROGRAMME_PROGRESSION_SUMMARIES.filter(
      (p) => p.reportingPeriodId === latestPeriodId
    );
    const totalEnrolled = prog2526.reduce((sum, item) => sum + item.admittedOrEnrolled, 0);
    const completedRows = prog2526.filter((p) => p.completed !== null);
    const completedSum = completedRows.reduce((sum, item) => sum + (item.completed ?? 0), 0);
    const completedBase = completedRows.reduce((sum, item) => sum + item.admittedOrEnrolled, 0);
    const completionRate = safeRatePct(completedSum, completedBase);

    const edu2526 = EDUCATIONAL_CREDENTIAL_ACHIEVEMENTS.filter(
      (e) => e.reportingPeriodId === latestPeriodId
    );
    const eduAwarded = edu2526.reduce((sum, e) => sum + (e.awardedCredential ?? 0), 0);
    const eduEligible = edu2526.reduce(
      (sum, e) => sum + (e.awardedCredential !== null ? e.eligiblePopulation : 0),
      0
    );
    const eduRate = safeRatePct(eduAwarded, eduEligible);

    const exp2526 = EXPERIENTIAL_LEARNING_ACHIEVEMENTS.filter(
      (e) => e.reportingPeriodId === latestPeriodId
    );
    const expCompleted = exp2526.reduce((sum, e) => sum + (e.completedCount ?? 0), 0);
    const expCommenced = exp2526.reduce((sum, e) => sum + (e.commencedCount ?? 0), 0);
    const expCompletionAmongParticipants = safeRatePct(expCompleted, expCommenced);

    const verificationCounts = Object.values(OUTCOME_VERIFICATIONS).reduce<Record<string, number>>(
      (acc, v) => {
        acc[v.status] = (acc[v.status] || 0) + 1;
        return acc;
      },
      {}
    );

    return {
      totalCohorts: LEARNER_COHORTS.length,
      totalPeriods: OUTCOME_REPORTING_PERIODS.length,
      totalEvidenceRecords: OUTCOME_EVIDENCE_RECORDS.length,
      totalEnrolled2526: totalEnrolled,
      completionRate,
      eduRate,
      expCompletionAmongParticipants,
      skillsCredCount: SKILLS_CREDENTIAL_ACHIEVEMENTS.length,
      profCredCount: PROFESSIONAL_CREDENTIAL_ACHIEVEMENTS.length,
      skillAssessCount: SKILL_ACHIEVEMENTS.length,
      competencyAssessCount: COMPETENCY_ACHIEVEMENTS.length,
      gradOutcomeCount: GRADUATE_OUTCOMES.length,
      verificationCounts,
    };
  }, []);

  const latestExpTrend = EXPERIENTIAL_TREND_OUTCOMES[EXPERIENTIAL_TREND_OUTCOMES.length - 1];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Focused Presenter Top Bar */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-[#0B1F3A] text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="font-display text-base font-bold tracking-tight text-white whitespace-nowrap">
              ProgMap
            </span>
            <span className="hidden sm:inline text-slate-400" aria-hidden="true">
              |
            </span>
            <span className="text-xs font-medium text-teal-300 whitespace-nowrap">
              Investor Presentation Mode · Demonstration Version
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="mr-2 font-mono text-xs text-slate-300 tabular-nums whitespace-nowrap">
              Section {activeSlide} / {SLIDES.length}
            </span>
            <button
              type="button"
              onClick={() => setActiveSlide((prev) => Math.max(1, prev - 1))}
              disabled={activeSlide === 1}
              className="inline-flex h-9 items-center gap-1 rounded-md border border-slate-600 bg-[#132E53] px-3 text-xs font-medium text-white transition-colors hover:bg-[#193B69] disabled:opacity-40 whitespace-nowrap"
              aria-label="Previous presentation section"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Prev</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveSlide((prev) => Math.min(SLIDES.length, prev + 1))}
              disabled={activeSlide === SLIDES.length}
              className="inline-flex h-9 items-center gap-1 rounded-md bg-teal-600 px-3 text-xs font-semibold text-white transition-colors hover:bg-teal-500 disabled:opacity-40 whitespace-nowrap"
              aria-label="Next presentation section"
            >
              <span className="hidden sm:inline">Next</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="ml-1 inline-flex h-9 items-center gap-1.5 rounded-md border border-slate-500 bg-transparent px-3 text-xs font-medium text-slate-100 transition-colors hover:bg-white/10 whitespace-nowrap"
            >
              Exit Investor Demo
            </button>
          </div>
        </div>

        {/* Direct Section Stepper Strip */}
        <div className="border-t border-slate-700/80 bg-[#08172C]">
          <div className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-4 py-2 sm:px-6 lg:px-8">
            {SLIDES.map((slide) => {
              const isCurrent = slide.id === activeSlide;
              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setActiveSlide(slide.id)}
                  className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    isCurrent
                      ? 'bg-teal-600 text-white'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <span className="font-mono text-[11px] opacity-80 tabular-nums">
                    0{slide.id}
                  </span>
                  <span>{slide.shortTitle}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Presentation Stage */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="mb-6 flex flex-col gap-2 border-b border-slate-200 pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-xs font-semibold tracking-wide text-teal-700">
              {currentMeta.eyebrow}
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#0B1F3A] sm:text-3xl text-balance">
              {currentMeta.title}
            </h1>
          </div>
          <p className="text-xs text-slate-500 whitespace-nowrap">
            Interactive MVP Demonstration · All records clearly labelled
          </p>
        </div>

        {/* SLIDE 1: THE PROBLEM */}
        {activeSlide === 1 && (
          <div className="space-y-6">
            <div className="rounded-lg border border-slate-200 bg-white p-6 sm:p-8">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Core Market Problem
              </p>
              <blockquote className="mt-3 font-display text-xl font-semibold leading-snug text-[#0B1F3A] sm:text-2xl">
                “Prospective students, graduates and professionals struggle to understand the true
                educational, skills and career value of programmes because programme information,
                skills expectations, certifications, practical learning and outcomes are fragmented
                and unclear.”
              </blockquote>
            </div>

            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-lg border border-slate-200 bg-white p-5">
                <p className="font-mono text-xs font-medium text-teal-700">01. Fragmented Discovery</p>
                <h2 className="mt-2 font-display text-base font-semibold text-[#0B1F3A]">
                  Scattered Programme Information
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  University degrees, polytechnic diplomas, occupational bootcamps, and chartered
                  pathways sit in disconnected silos with incompatible descriptions.
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-white p-5">
                <p className="font-mono text-xs font-medium text-teal-700">02. Hidden Skills</p>
                <h2 className="mt-2 font-display text-base font-semibold text-[#0B1F3A]">
                  Unclear Competency Value
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Brochures list course titles without separating observable occupational skills,
                  workplace competencies, or credential readiness.
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-white p-5">
                <p className="font-mono text-xs font-medium text-teal-700">03. Invisible Practice</p>
                <h2 className="mt-2 font-display text-base font-semibold text-[#0B1F3A]">
                  Opaque Experiential Learning
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Learners rarely know before enrolling whether SIWES, apprenticeships, labs, or
                  clinical placements are required, provider-arranged, or actually completed.
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-white p-5">
                <p className="font-mono text-xs font-medium text-teal-700">04. Outcomes Blindspot</p>
                <h2 className="mt-2 font-display text-base font-semibold text-[#0B1F3A]">
                  Expectations Mistaken for Results
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Without cohort progression, credential conferral, and verification disclosures,
                  learners and employers cannot distinguish promises from measured evidence.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* SLIDE 2: THE PROGMAP SOLUTION */}
        {activeSlide === 2 && (
          <div className="space-y-6">
            <div className="rounded-lg border border-slate-200 bg-white p-6 sm:p-8">
              <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-7">
                  <p className="text-xs font-semibold uppercase tracking-wide text-teal-700">
                    ProgMap · Educational Programmes and Learning Opportunities Data Platform
                  </p>
                  <p className="mt-3 text-base leading-relaxed text-slate-800 sm:text-lg">
                    ProgMap is a connected educational programmes and learning opportunities
                    information platform designed to improve the discovery, understanding,
                    comparison and interoperability of educational programmes, experiential learning
                    opportunities, skills, occupations, credentials and learner outcomes.
                  </p>
                  <p className="mt-4 text-sm leading-relaxed text-slate-600">
                    Built Nigeria-first to reflect real post-secondary education and training
                    pathways—across universities, polytechnics, technical colleges, vocational
                    education and training providers, professional bodies, and private training
                    organisations—using a structured, interoperable data model designed to scale
                    across qualification systems.
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3 lg:col-span-5">
                  <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
                    <div className="font-mono text-2xl font-bold text-[#0B1F3A] tabular-nums">
                      {DEMO_PROGRAMMES.length}
                    </div>
                    <div className="mt-1 text-xs font-medium text-slate-600">
                      Structured Demo Programmes
                    </div>
                  </div>
                  <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
                    <div className="font-mono text-2xl font-bold text-[#0B1F3A] tabular-nums">
                      4
                    </div>
                    <div className="mt-1 text-xs font-medium text-slate-600">
                      Non-Conflated Categories
                    </div>
                  </div>
                  <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
                    <div className="font-mono text-2xl font-bold text-[#0B1F3A] tabular-nums">
                      {Object.keys(SKILLS).length}
                    </div>
                    <div className="mt-1 text-xs font-medium text-slate-600">
                      Mapped Skills Entities
                    </div>
                  </div>
                  <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
                    <div className="font-mono text-2xl font-bold text-[#0B1F3A] tabular-nums">
                      {latestOutcomesStats.totalCohorts}
                    </div>
                    <div className="mt-1 text-xs font-medium text-slate-600">
                      Illustrative Outcomes Cohorts
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-amber-200 bg-amber-50 p-5 text-sm text-amber-950">
              <span className="font-semibold">Demonstration Integrity Standard:</span> All records,
              fees, institutional names, and outcomes in this interactive MVP are structured
              illustrative demonstration entries. ProgMap never presents unverified placeholders as
              live national deployment or statutory accreditation.
            </div>
          </div>
        )}

        {/* SLIDE 3: HOW THE PLATFORM WORKS + LIVE PRESENTER FLOW */}
        {activeSlide === 3 && (
          <div className="space-y-6">
            <div className="grid gap-4 lg:grid-cols-5">
              {[
                {
                  step: '01',
                  title: 'Discover Programmes',
                  desc: 'Search and filter across academic, occupational, work-based, and certification categories.',
                  cta: 'Open Explore',
                  icon: Compass,
                  action: () => onNavigate('explore'),
                },
                {
                  step: '02',
                  title: 'Understand Profile',
                  desc: 'Inspect modules, skills, credentials, experiential terms, and outcomes on one profile.',
                  cta: 'Sample B.Sc. Profile',
                  icon: BookOpen,
                  action: () => onSelectProgramme('pc-edu-bsc-cs'),
                },
                {
                  step: '03',
                  title: 'Experiential Learning',
                  desc: 'Examine SIWES, internships, host sites, and cohort completion rates.',
                  cta: 'Open Experiential Hub',
                  icon: Wrench,
                  action: () => onNavigate('experiential'),
                },
                {
                  step: '04',
                  title: 'Compare Side-by-Side',
                  desc: 'Place up to 4 programmes in a neutral 10-section comparison matrix.',
                  cta: 'Open Comparison',
                  icon: GitCompare,
                  action: () => onNavigate('compare'),
                },
                {
                  step: '05',
                  title: 'Inspect Outcomes',
                  desc: 'Review cohort completion, credentials, and verification statuses with denominators.',
                  cta: 'Open Outcomes Hub',
                  icon: BarChart3,
                  action: () => onNavigate('outcomes'),
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.step}
                    className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-5"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-semibold text-teal-700">
                          STEP {item.step}
                        </span>
                        <Icon className="h-4 w-4 text-slate-500" aria-hidden="true" />
                      </div>
                      <h2 className="mt-3 font-display text-base font-semibold text-[#0B1F3A]">
                        {item.title}
                      </h2>
                      <p className="mt-2 text-xs leading-relaxed text-slate-600">{item.desc}</p>
                    </div>
                    <button
                      type="button"
                      onClick={item.action}
                      className="mt-4 inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-md border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-[#0B1F3A] transition-colors hover:bg-slate-100 whitespace-nowrap"
                    >
                      <span>{item.cta}</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-6">
              <h2 className="font-display text-base font-semibold text-[#0B1F3A]">
                Suggested Live Crucible Presenter Sequence (3–4 Minutes)
              </h2>
              <ol className="mt-3 grid gap-3 text-sm text-slate-700 sm:grid-cols-2">
                <li className="rounded-md bg-slate-50 p-3">
                  <span className="font-mono text-xs font-semibold text-teal-700">1. Discovery:</span>{' '}
                  Jump to <button type="button" onClick={() => onNavigate('explore')} className="font-semibold text-[#0B1F3A] underline">Explore Programmes</button> and toggle categories + practical learning filters.
                </li>
                <li className="rounded-md bg-slate-50 p-3">
                  <span className="font-mono text-xs font-semibold text-teal-700">2. Profile Depth:</span>{' '}
                  Open <button type="button" onClick={() => onSelectProgramme('pc-edu-bsc-cs')} className="font-semibold text-[#0B1F3A] underline">B.Sc. Computer Science</button> to show credentials vs. embedded skills vs. SIWES.
                </li>
                <li className="rounded-md bg-slate-50 p-3">
                  <span className="font-mono text-xs font-semibold text-teal-700">3. Neutral Comparison:</span>{' '}
                  Open <button type="button" onClick={() => onNavigate('compare')} className="font-semibold text-[#0B1F3A] underline">Programme Comparison</button> contrasting a 4-year B.Sc. against a 16-week Solar PV track.
                </li>
                <li className="rounded-md bg-slate-50 p-3">
                  <span className="font-mono text-xs font-semibold text-teal-700">4. Outcomes Evidence:</span>{' '}
                  Open <button type="button" onClick={() => onNavigate('outcomes')} className="font-semibold text-[#0B1F3A] underline">Programme Outcomes</button> to highlight denominator transparency &amp; verification logs.
                </li>
              </ol>
            </div>
          </div>
        )}

        {/* SLIDE 4: PROGRAMME DISCOVERY */}
        {activeSlide === 4 && (
          <div className="space-y-6">
            <div className="grid gap-5 md:grid-cols-2">
              {categoryCounts.map((cat) => (
                <div
                  key={cat.name}
                  className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-6"
                >
                  <div>
                    <div className="flex items-center justify-between gap-4">
                      <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
                        {cat.name}
                      </h2>
                      <span className="font-mono text-sm font-semibold text-teal-700 tabular-nums whitespace-nowrap">
                        {cat.count} demo programmes
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {cat.description}
                    </p>
                  </div>
                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                    <span className="text-xs text-slate-500">
                      Distinct non-conflated registry classification
                    </span>
                    <button
                      type="button"
                      onClick={() => onFilterByCategory(cat.name)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-800 whitespace-nowrap"
                    >
                      <span>Filter registry</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-6">
              <h3 className="font-display text-base font-semibold text-[#0B1F3A]">
                Multi-Faceted Search &amp; Filtering Dimensions
              </h3>
              <div className="mt-3 grid gap-3 text-xs text-slate-700 sm:grid-cols-3 lg:grid-cols-6">
                {[
                  'Programme Category',
                  'Qualification Level',
                  'Study Mode & Format',
                  'Location (Nigeria / Remote)',
                  'Experiential Inclusion',
                  'Tuition & Fee Range',
                ].map((facet) => (
                  <div
                    key={facet}
                    className="rounded border border-slate-200 bg-slate-50 px-3 py-2.5 font-medium"
                  >
                    {facet}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* SLIDE 5: PROGRAMME CONNECTIONS */}
        {activeSlide === 5 && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  label: 'Providers & Bodies',
                  count: Object.keys(PROVIDERS).length,
                  detail: 'Universities, polytechnics, TVET hubs, and professional tuition centres.',
                  icon: Building2,
                },
                {
                  label: 'Occupational Skills',
                  count: Object.keys(SKILLS).length,
                  detail: 'Technical, digital, vocational, and professional capabilities.',
                  icon: Sparkles,
                },
                {
                  label: 'Workplace Competencies',
                  count: Object.keys(COMPETENCIES).length,
                  detail: 'Observable behavioural and applied execution standards.',
                  icon: CheckCircle2,
                },
                {
                  label: 'Distinct Credentials',
                  count: Object.keys(CREDENTIALS).length,
                  detail: `${PROGRAMME_CREDENTIAL_RELATIONSHIPS.length} mapped awards separated into academic, skills, and chartered tiers.`,
                  icon: Award,
                },
                {
                  label: 'Target Occupations',
                  count: Object.keys(OCCUPATIONS).length,
                  detail: `${PROGRAMME_OCCUPATION_RELATIONSHIPS.length} occupation pathways—distinct from employing industries.`,
                  icon: Briefcase,
                },
                {
                  label: 'Connected Industries',
                  count: Object.keys(INDUSTRIES).length,
                  detail: `${PROGRAMME_INDUSTRY_RELATIONSHIPS.length} economic sectors where aligned roles operate.`,
                  icon: Layers,
                },
              ].map((node) => {
                const Icon = node.icon;
                return (
                  <div key={node.label} className="rounded-lg border border-slate-200 bg-white p-5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-500">{node.label}</span>
                      <Icon className="h-4 w-4 text-teal-700" aria-hidden="true" />
                    </div>
                    <div className="mt-2 font-mono text-2xl font-bold text-[#0B1F3A] tabular-nums">
                      {node.count}
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{node.detail}</p>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-col justify-between gap-4 rounded-lg border border-slate-200 bg-white p-6 sm:flex-row sm:items-center">
              <div className="max-w-2xl">
                <h3 className="font-display text-base font-semibold text-[#0B1F3A]">
                  Bidirectional Skill-First &amp; Occupation-First Discovery
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  Learners can start from a desired skill or target occupation and immediately trace
                  every educational, occupational, work-based, and certification programme that builds
                  it—without implying guaranteed employment.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('skills')}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-md bg-[#0B1F3A] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#132E53] whitespace-nowrap shrink-0"
              >
                <span>Open Skills &amp; Careers Explorer</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {/* SLIDE 6: EXPERIENTIAL LEARNING */}
        {activeSlide === 6 && (
          <div className="space-y-6">
            <div className="grid gap-5 md:grid-cols-2">
              <div className="rounded-lg border border-slate-200 bg-white p-6">
                <span className="font-mono text-xs font-semibold text-teal-700">LAYER 01</span>
                <h2 className="mt-1 font-display text-lg font-bold text-[#0B1F3A]">
                  Programme Requirements &amp; Associations
                </h2>
                <p className="mt-2 text-sm text-slate-600">
                  {EXPERIENTIAL_REQUIREMENTS.length} requirement specs and{' '}
                  {EXPERIENTIAL_ASSOCIATIONS.length} many-to-many Programme-Opportunity
                  associations preserving <span className="font-mono text-xs">PGM-PROP-B-005/006/007</span>{' '}
                  and <span className="font-mono text-xs">PGM-PROP-A-061: requiredDuration</span> across
                  every Educational Programme.
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-white p-6">
                <span className="font-mono text-xs font-semibold text-teal-700">LAYER 02</span>
                <h2 className="mt-1 font-display text-lg font-bold text-[#0B1F3A]">
                  Provider Provisions &amp; 7 Organisational Roles
                </h2>
                <p className="mt-2 text-sm text-slate-600">
                  {EXPERIENTIAL_PROVISIONS.length} provider arrangement records plus explicit
                  separation of Publisher, Learning Provider, Host, Supervisor, Assessor, Payer,
                  and Partner organisations.
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-white p-6">
                <span className="font-mono text-xs font-semibold text-teal-700">LAYER 03</span>
                <h2 className="mt-1 font-display text-lg font-bold text-[#0B1F3A]">
                  Unified ExperientialLearningOpportunity &amp; Marketplace Gate
                </h2>
                <p className="mt-2 text-sm text-slate-600">
                  {EXPERIENTIAL_OPPORTUNITIES_EXTENDED.length} unified records across{' '}
                  {Object.keys(EXPERIENTIAL_HOSTS).length} hosts and {EXPERIENTIAL_TAXONOMY.length}{' '}
                  types (Simulation, Lab, Clinical, Fieldwork, Service Learning, SIWES, Applied
                  Research). Paid Marketplace eligibility enforces direct monetary remuneration via{' '}
                  <span className="font-mono text-xs">ExperientialLearningRemunerationProfile</span>.
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-white p-6">
                <span className="font-mono text-xs font-semibold text-teal-700">LAYER 04</span>
                <h2 className="mt-1 font-display text-lg font-bold text-[#0B1F3A]">
                  Quality Tiers &amp; Outcomes-Domain Separation
                </h2>
                <p className="mt-2 text-sm text-slate-600">
                  Quality assurance distinguishes Provider-declared, Independently verified, and
                  Demonstrated quality. Aggregate cohort outcomes ({latestExpTrend.commencementRatePct}%
                  commenced · {latestExpTrend.completionRateAmongCommencedPct}% completed in{' '}
                  {latestExpTrend.reportingPeriod}) live strictly in the Outcomes domain.
                </p>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => onNavigate('experiential')}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-md bg-teal-700 px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-teal-800 whitespace-nowrap"
              >
                <span>Open Experiential Learning Hub</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {/* SLIDE 7: LEARNER ACHIEVEMENTS & OUTCOMES */}
        {activeSlide === 7 && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-lg border border-slate-200 bg-white p-5">
                <p className="text-xs font-medium text-slate-500">
                  2025/2026 Demo Cohort Intake (Aggregate)
                </p>
                <div className="mt-2 font-mono text-2xl font-bold text-[#0B1F3A] tabular-nums">
                  {latestOutcomesStats.totalEnrolled2526.toLocaleString()}
                </div>
                <p className="mt-1 text-xs text-slate-600">
                  Tracked across {latestOutcomesStats.totalPeriods} multi-year cycles
                </p>
              </div>

              <div className="rounded-lg border border-slate-200 bg-white p-5">
                <p className="text-xs font-medium text-slate-500">
                  Reported Programme Completion (2025/2026)
                </p>
                <div className="mt-2 font-mono text-2xl font-bold text-[#0B1F3A] tabular-nums">
                  {latestOutcomesStats.completionRate.display}
                </div>
                <p className="mt-1 font-mono text-xs text-slate-500 tabular-nums">
                  Denominator: {latestOutcomesStats.completionRate.fractionLabel}
                </p>
              </div>

              <div className="rounded-lg border border-slate-200 bg-white p-5">
                <p className="text-xs font-medium text-slate-500">
                  Educational Credentials Awarded (2025/2026)
                </p>
                <div className="mt-2 font-mono text-2xl font-bold text-[#0B1F3A] tabular-nums">
                  {latestOutcomesStats.eduRate.display}
                </div>
                <p className="mt-1 font-mono text-xs text-slate-500 tabular-nums">
                  Denominator: {latestOutcomesStats.eduRate.fractionLabel}
                </p>
              </div>

              <div className="rounded-lg border border-slate-200 bg-white p-5">
                <p className="text-xs font-medium text-slate-500">
                  Experiential Completion (Among Participants)
                </p>
                <div className="mt-2 font-mono text-2xl font-bold text-[#0B1F3A] tabular-nums">
                  {latestOutcomesStats.expCompletionAmongParticipants.display}
                </div>
                <p className="mt-1 font-mono text-xs text-slate-500 tabular-nums">
                  Denominator: {latestOutcomesStats.expCompletionAmongParticipants.fractionLabel}
                </p>
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-12">
              <div className="rounded-lg border border-slate-200 bg-white p-6 lg:col-span-7">
                <h2 className="font-display text-base font-semibold text-[#0B1F3A]">
                  Strict Measurement &amp; Outcome Separation Rules
                </h2>
                <ul className="mt-3 space-y-2.5 text-sm text-slate-700">
                  <li>
                    <span className="font-semibold text-[#0B1F3A]">Expectations vs. Results:</span>{' '}
                    Intended curricula and expected credentials are displayed separately from cohort
                    completion ({PROGRAMME_PROGRESSION_SUMMARIES.length} cohort progression tables)
                    and skill/competency assessment records ({latestOutcomesStats.skillAssessCount + latestOutcomesStats.competencyAssessCount} aggregate entries).
                  </li>
                  <li>
                    <span className="font-semibold text-[#0B1F3A]">
                      Awarded vs. Exam Pass vs. Licensure:
                    </span>{' '}
                    Educational awards, {latestOutcomesStats.skillsCredCount} skills credential
                    records, and {latestOutcomesStats.profCredCount} external professional exam
                    records use distinct eligible, sat, and passed denominators.
                  </li>
                  <li>
                    <span className="font-semibold text-[#0B1F3A]">
                      No Fabricated Percentages:
                    </span>{' '}
                    When cohort data is in progress or incomplete ({latestOutcomesStats.gradOutcomeCount}{' '}
                    graduate tracer logs), missing rates display as “Not reported” rather than zero.
                  </li>
                </ul>
              </div>

              <div className="rounded-lg border border-slate-200 bg-white p-6 lg:col-span-5">
                <h2 className="font-display text-base font-semibold text-[#0B1F3A]">
                  Evidence &amp; Verification Registry ({latestOutcomesStats.totalEvidenceRecords}{' '}
                  Records)
                </h2>
                <div className="mt-3 space-y-2 text-xs">
                  {Object.entries(latestOutcomesStats.verificationCounts).map(([status, count]) => (
                    <div
                      key={status}
                      className="flex items-center justify-between rounded bg-slate-50 px-3 py-2"
                    >
                      <span className="font-medium text-slate-700">{status}</span>
                      <span className="font-mono font-semibold text-[#0B1F3A] tabular-nums">
                        {count}
                      </span>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('outcomes')}
                  className="mt-4 inline-flex w-full min-h-[40px] items-center justify-center gap-2 rounded-md bg-[#0B1F3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#132E53]"
                >
                  <span>Inspect Live Outcomes Module</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* SLIDE 8: MARKET, BUSINESS MODEL, ROADMAP & GOVERNANCE */}
        {activeSlide === 8 && (
          <div className="space-y-6">
            {/* Market Opportunity */}
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-lg border border-slate-200 bg-white p-6">
                <h2 className="font-display text-base font-bold text-[#0B1F3A]">
                  Target Market Context (Nigeria-First, Internationally Scalable)
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Initial deployment targets Nigeria’s diverse education-to-work ecosystem before
                  scaling across African and international markets through standardised qualification
                  and skills schemas.
                </p>
                <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-slate-700">
                  {[
                    'Prospective tertiary students',
                    'Secondary school graduates',
                    'Working professionals upskilling',
                    'Universities & polytechnics',
                    'TVET & occupational trainers',
                    'Employers & apprenticeship hosts',
                    'Professional & certifying bodies',
                    'Education & workforce stakeholders',
                  ].map((stakeholder) => (
                    <div key={stakeholder} className="rounded bg-slate-50 px-2.5 py-2 font-medium">
                      {stakeholder}
                    </div>
                  ))}
                </div>
              </div>

              {/* Potential Business Model */}
              <div className="rounded-lg border border-slate-200 bg-white p-6">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-base font-bold text-[#0B1F3A]">
                    Potential Business Model (Proposed)
                  </h2>
                  <span className="font-mono text-[11px] font-medium text-teal-700">
                    Learners Free
                  </span>
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  Proposed B2B/institutional monetisation streams—not presented as validated live
                  revenue. Learners are never charged to discover or compare programmes.
                </p>
                <ul className="mt-3 space-y-2 text-xs text-slate-700">
                  <li>1. Institutional Verification &amp; Profile Management Subscriptions</li>
                  <li>2. Experiential Learning &amp; Employer Placement Partnerships</li>
                  <li>3. Outcomes Reporting &amp; Institutional Intelligence Dashboards</li>
                  <li>4. Workforce Skills Alignment &amp; Talent Discovery Tools for Employers</li>
                  <li>5. Ecosystem, Donor &amp; Sector Data Partnerships</li>
                </ul>
              </div>
            </div>

            {/* Planned 4-Phase Product Roadmap */}
            <div className="rounded-lg border border-slate-200 bg-white p-6">
              <h2 className="font-display text-base font-bold text-[#0B1F3A]">
                Planned Product Roadmap
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  {
                    phase: 'Phase 1 (Planned)',
                    title: 'Core Programme Registry & Discovery Foundation',
                    text: 'Taxonomy standardisation, structured profiles, skills/credential connections, and side-by-side comparison.',
                  },
                  {
                    phase: 'Phase 2 (Planned)',
                    title: 'Experiential Learning & Employer Integrations',
                    text: 'SIWES, apprenticeship, host organisation onboarding, and structured practical opportunity matching.',
                  },
                  {
                    phase: 'Phase 3 (Planned)',
                    title: 'Institutional Outcomes Reporting & Verification Workflows',
                    text: 'Institution portal for denominator-verified cohort submissions, evidence logs, and audit trails.',
                  },
                  {
                    phase: 'Phase 4 (Planned)',
                    title: 'Ecosystem Expansion & Regional Interoperability',
                    text: 'API interoperability across African and international qualification frameworks and workforce bodies.',
                  },
                ].map((rm) => (
                  <div key={rm.phase} className="rounded-md border border-slate-200 bg-slate-50 p-4">
                    <p className="font-mono text-[11px] font-semibold text-teal-700">{rm.phase}</p>
                    <h3 className="mt-1 font-display text-sm font-semibold text-[#0B1F3A]">
                      {rm.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{rm.text}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Trust, Data Governance & Verification */}
            <div className="rounded-lg border border-slate-200 bg-white p-6">
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-teal-700" aria-hidden="true" />
                <div>
                  <h2 className="font-display text-base font-bold text-[#0B1F3A]">
                    Trust, Data Governance &amp; Verification Framework
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    Credibility is ProgMap’s core moat. Every metric and credential requires
                    structured submission, named source attribution, linked evidence records,
                    verification review workflows, update timestamps, and institutional
                    accountability—clearly separating Verified, Pending Verification, Self-Reported,
                    and Illustrative Demonstration data across the entire platform.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
