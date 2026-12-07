import { getRemunerationProfileForOpportunity } from '../data/experientialData';
import {
  getOutcomesBundleForProgramme,
  getReportingPeriodLabel,
  getVerificationForEvidence,
} from '../data/outcomesData';
import { getProgrammeProfileBundle } from '../data/programmeDetails';
import {
  Programme,
  ProgrammeCategory,
  QualificationLevel,
  StudyMode,
} from '../types/programme';
import {
  calculateEducationalCredentialRates,
  calculateExperientialRates,
  calculateGraduateOutcomeRates,
  calculateProfessionalCredentialRates,
  calculateProgressionRates,
  calculateSkillsCredentialRates,
} from './outcomesCalculations';

export interface ComparisonCellText {
  kind: 'text';
  value: string;
  subtext?: string;
  state: 'populated' | 'not-applicable' | 'not-provided';
}

export interface ComparisonCellList {
  kind: 'list';
  items: string[];
  sharedItems: string[];
  uniqueItems: string[];
  emptyLabel: string;
  state: 'populated' | 'not-applicable' | 'not-provided';
}

export interface ComparisonCredentialItem {
  name: string;
  category: string;
  awardingOrganisation: string;
  awardedBy: string;
  statusLabel: string;
  assessmentRequirement: string;
}

export interface ComparisonCellCredentials {
  kind: 'credentials';
  items: ComparisonCredentialItem[];
  emptyLabel: string;
}

export interface ComparisonCellModules {
  kind: 'modules';
  items: { code: string; title: string; knowledgeArea: string; periodLabel: string; credits?: string }[];
  emptyLabel: string;
}

export type ComparisonCell =
  | ComparisonCellText
  | ComparisonCellList
  | ComparisonCellCredentials
  | ComparisonCellModules;

export interface ComparisonRow {
  id: string;
  label: string;
  helperNote?: string;
  hasDifference: boolean;
  isIdentical: boolean;
  cells: Record<string, ComparisonCell>;
}

export interface ComparisonSection {
  id: string;
  code: string;
  title: string;
  subtitle?: string;
  rows: ComparisonRow[];
}

function normalizeStr(v: string): string {
  return v.trim().toLowerCase();
}

function evaluateTextDiff(cells: ComparisonCellText[]): {
  hasDifference: boolean;
  isIdentical: boolean;
} {
  if (cells.length <= 1) return { hasDifference: false, isIdentical: true };
  const signatures = cells.map((c) => `${c.state}:${normalizeStr(c.value)}`);
  const unique = new Set(signatures);
  return {
    hasDifference: unique.size > 1,
    isIdentical: unique.size === 1,
  };
}

function computeListSharedAndUnique(
  rawLists: { programmeId: string; items: string[]; state: 'populated' | 'not-applicable' | 'not-provided'; emptyLabel: string }[]
): {
  hasDifference: boolean;
  isIdentical: boolean;
  cells: Record<string, ComparisonCellList>;
} {
  const populatedLists = rawLists.filter((r) => r.state === 'populated' && r.items.length > 0);
  const sharedSet = new Set<string>();

  if (rawLists.length > 1 && populatedLists.length === rawLists.length) {
    const firstItems = populatedLists[0].items;
    for (const item of firstItems) {
      const norm = normalizeStr(item);
      if (populatedLists.every((l) => l.items.some((x) => normalizeStr(x) === norm))) {
        sharedSet.add(norm);
      }
    }
  }

  const cells: Record<string, ComparisonCellList> = {};
  const signatures: string[] = [];

  for (const entry of rawLists) {
    const sharedItems = entry.items.filter((i) => sharedSet.has(normalizeStr(i)));
    const uniqueItems = entry.items.filter((i) => !sharedSet.has(normalizeStr(i)));
    cells[entry.programmeId] = {
      kind: 'list',
      items: entry.items,
      sharedItems,
      uniqueItems,
      emptyLabel: entry.emptyLabel,
      state: entry.state,
    };
    const sortedNorm = [...entry.items].map(normalizeStr).sort().join('|');
    signatures.push(`${entry.state}:${sortedNorm}`);
  }

  const uniqueSignatures = new Set(signatures);
  return {
    hasDifference: uniqueSignatures.size > 1,
    isIdentical: uniqueSignatures.size === 1,
    cells,
  };
}

function makeTextRow(
  id: string,
  label: string,
  programmes: Programme[],
  getter: (p: Programme) => ComparisonCellText,
  helperNote?: string
): ComparisonRow {
  const cells: Record<string, ComparisonCellText> = {};
  const list: ComparisonCellText[] = [];
  for (const p of programmes) {
    const cell = getter(p);
    cells[p.id] = cell;
    list.push(cell);
  }
  const { hasDifference, isIdentical } = evaluateTextDiff(list);
  return { id, label, helperNote, hasDifference, isIdentical, cells };
}

function makeListRow(
  id: string,
  label: string,
  programmes: Programme[],
  getter: (p: Programme) => {
    items: string[];
    state?: 'populated' | 'not-applicable' | 'not-provided';
    emptyLabel?: string;
  },
  helperNote?: string
): ComparisonRow {
  const rawLists = programmes.map((p) => {
    const res = getter(p);
    const items = res.items.filter(Boolean);
    const state =
      res.state ?? (items.length > 0 ? 'populated' : 'not-provided');
    return {
      programmeId: p.id,
      items,
      state,
      emptyLabel: res.emptyLabel ?? 'Information not provided',
    };
  });
  const { hasDifference, isIdentical, cells } = computeListSharedAndUnique(rawLists);
  return { id, label, helperNote, hasDifference, isIdentical, cells };
}

function mapCredentialStatusLabel(obligation: string, mandateOrigin: string): string {
  if (mandateOrigin === 'Official Programme Requirement' && obligation === 'Mandatory') {
    return 'Required credential';
  }
  if (mandateOrigin === 'ProgMap Illustrative Policy Design') {
    return `Included / Recommended (${obligation} · Illustrative Policy Design)`;
  }
  if (obligation === 'Progression Route' || mandateOrigin === 'Post-Completion Progression Route') {
    return 'Available through progression';
  }
  return 'Optional credential';
}

function pickLatest<T extends { reportingPeriodId: string }>(items: T[]): T | undefined {
  if (items.length === 0) return undefined;
  return items[items.length - 1];
}

export function buildComparisonMatrix(programmes: Programme[]): ComparisonSection[] {
  if (programmes.length === 0) return [];

  const bundles = new Map(
    programmes.map((p) => [
      p.id,
      getProgrammeProfileBundle(
        p.id,
        p.outcomesData,
        p.category,
        p.providerId,
        Boolean(p.experientialLearning)
      ),
    ])
  );
  const outcomesBundles = new Map(
    programmes.map((p) => [p.id, getOutcomesBundleForProgramme(p.id)])
  );

  /* Section A: Programme Overview */
  const sectionA: ComparisonSection = {
    id: 'overview',
    code: 'A',
    title: 'Programme Overview',
    rows: [
      makeTextRow('ov-title', 'Programme Title', programmes, (p) => ({
        kind: 'text',
        value: p.title,
        state: 'populated',
      })),
      makeTextRow('ov-cat', 'Programme Category', programmes, (p) => ({
        kind: 'text',
        value: p.category,
        state: 'populated',
      })),
      makeTextRow('ov-prov', 'Provider / Institution', programmes, (p) => ({
        kind: 'text',
        value: p.providerName,
        state: 'populated',
      })),
      makeTextRow('ov-prov-type', 'Provider Type', programmes, (p) => ({
        kind: 'text',
        value: p.providerType,
        state: 'populated',
      })),
      makeTextRow('ov-loc', 'Location', programmes, (p) => ({
        kind: 'text',
        value: `${p.location.city}, ${p.location.state}, ${p.location.country}`,
        state: 'populated',
      })),
      makeTextRow('ov-dur', 'Programme Duration', programmes, (p) => ({
        kind: 'text',
        value: p.duration,
        state: 'populated',
      })),
      makeTextRow('ov-mode', 'Study Mode', programmes, (p) => ({
        kind: 'text',
        value: p.studyMode,
        state: 'populated',
      })),
      makeTextRow('ov-status', 'Programme Status', programmes, (p) => ({
        kind: 'text',
        value: p.status,
        state: 'populated',
      })),
      makeTextRow('ov-disc', 'Subject / Discipline Area', programmes, (p) => ({
        kind: 'text',
        value: p.disciplineArea,
        state: 'populated',
      })),
    ],
  };

  /* Section B: Admission and Participation Requirements */
  const sectionB: ComparisonSection = {
    id: 'admission',
    code: 'B',
    title: 'Admission and Participation Requirements',
    subtitle: 'Illustrative entry criteria; absence of a requirement does not imply a deficiency.',
    rows: [
      makeTextRow('adm-acad', 'Academic Entry Requirements', programmes, (p) => ({
        kind: 'text',
        value: p.entryRequirements || 'Information not provided',
        state: p.entryRequirements ? 'populated' : 'not-provided',
      })),
      makeTextRow('adm-subj', 'Required Prior Qualifications / Subjects', programmes, (p) => ({
        kind: 'text',
        value: p.requiredSubjectsOrPriorQuals || 'Information not provided',
        state: p.requiredSubjectsOrPriorQuals ? 'populated' : 'not-provided',
      })),
      makeTextRow('adm-exp', 'Professional or Occupational Experience', programmes, (p) => {
        if (p.requiredExperience) {
          return { kind: 'text', value: p.requiredExperience, state: 'populated' };
        }
        return {
          kind: 'text',
          value: 'Not applicable (No prior work experience required)',
          state: 'not-applicable',
        };
      }),
      makeTextRow('adm-exam', 'Required Examinations / Assessments', programmes, (p) => ({
        kind: 'text',
        value: p.relevantAssessments || 'Information not provided',
        state: p.relevantAssessments ? 'populated' : 'not-provided',
      })),
      makeTextRow('adm-other', 'Other Participation Conditions', programmes, (p) => {
        if (p.additionalParticipationRequirements) {
          return { kind: 'text', value: p.additionalParticipationRequirements, state: 'populated' };
        }
        return {
          kind: 'text',
          value: 'Information not provided',
          state: 'not-provided',
        };
      }),
    ],
  };

  /* Section C: Educational Credential Outcomes */
  const sectionC: ComparisonSection = {
    id: 'educational-credentials',
    code: 'C',
    title: 'Educational Credential Outcomes',
    subtitle: 'Conventional academic awards apply to Educational Programmes only.',
    rows: [
      makeTextRow('edu-award', 'Educational Award', programmes, (p) =>
        p.category === 'Educational Programmes'
          ? { kind: 'text', value: p.awardOrCredential, state: 'populated' }
          : {
              kind: 'text',
              value: `Not applicable (${p.category} track)`,
              state: 'not-applicable',
            }
      ),
      makeTextRow('edu-org', 'Awarding Institution', programmes, (p) =>
        p.category === 'Educational Programmes'
          ? { kind: 'text', value: p.providerName, state: 'populated' }
          : { kind: 'text', value: 'Not applicable', state: 'not-applicable' }
      ),
      makeTextRow('edu-lvl', 'Academic Qualification Level', programmes, (p) =>
        p.category === 'Educational Programmes'
          ? {
              kind: 'text',
              value: p.qualificationLevel ?? 'Information not provided',
              state: p.qualificationLevel ? 'populated' : 'not-provided',
            }
          : { kind: 'text', value: 'Not applicable', state: 'not-applicable' }
      ),
      makeTextRow('edu-comp', 'Educational Completion Requirements', programmes, (p) =>
        p.category === 'Educational Programmes'
          ? {
              kind: 'text',
              value: p.educationalCompletionRequirements ?? 'Information not provided',
              state: p.educationalCompletionRequirements ? 'populated' : 'not-provided',
            }
          : { kind: 'text', value: 'Not applicable', state: 'not-applicable' }
      ),
      makeListRow('edu-prog', 'Academic Progression Opportunities', programmes, (p) =>
        p.category === 'Educational Programmes'
          ? {
              items: p.academicProgressionOptions ?? [],
              state:
                p.academicProgressionOptions && p.academicProgressionOptions.length > 0
                  ? 'populated'
                  : 'not-provided',
              emptyLabel: 'Information not provided',
            }
          : {
              items: [],
              state: 'not-applicable',
              emptyLabel: 'Not applicable',
            }
      ),
    ],
  };

  /* Section D: Skills-Based and Professional Credential Outcomes */
  const credentialCells: Record<string, ComparisonCellCredentials> = {};
  const credSignatures: string[] = [];
  for (const p of programmes) {
    const bundle = bundles.get(p.id)!;
    const items: ComparisonCredentialItem[] = bundle.credentialRelationships
      .filter((c) => c.credential && c.credential.category !== 'Educational Qualification')
      .map(({ relationship, credential }) => ({
        name: credential.name,
        category: credential.category,
        awardingOrganisation: credential.awardingOrganisation,
        awardedBy: relationship.awardedBy,
        statusLabel: mapCredentialStatusLabel(relationship.obligation, relationship.mandateOrigin),
        assessmentRequirement: relationship.assessmentRequirement,
      }));
    credentialCells[p.id] = {
      kind: 'credentials',
      items,
      emptyLabel: 'No additional skills-based or professional credentials listed',
    };
    credSignatures.push(
      items
        .map((i) => normalizeStr(i.name))
        .sort()
        .join('|')
    );
  }
  const credSigSet = new Set(credSignatures);

  const sectionD: ComparisonSection = {
    id: 'additional-credentials',
    code: 'D',
    title: 'Skills-Based and Professional Credential Outcomes',
    subtitle:
      'Distinguishes provider-issued certificates from external NSQ, industry, or professional body awards.',
    rows: [
      {
        id: 'cred-list',
        label: 'Connected Credentials, Issuing Bodies & Status',
        hasDifference: credSigSet.size > 1,
        isIdentical: credSigSet.size === 1,
        cells: credentialCells,
      },
    ],
  };

  /* Section E: Skills and Competencies */
  const sectionE: ComparisonSection = {
    id: 'skills-competencies',
    code: 'E',
    title: 'Skills and Competencies',
    subtitle:
      'Highlights skills shared across compared programmes alongside unique programme capabilities. Skills and competencies are reported separately.',
    rows: [
      makeListRow(
        'sk-tech',
        'Technical & Applied Skills',
        programmes,
        (p) => {
          const bundle = bundles.get(p.id)!;
          const skillNames = new Set<string>(p.skillsDeveloped);
          bundle.learningOutcomes.forEach((lo) =>
            lo.skillIds.forEach((id) => {
              const sk = bundle.skillsLookup[id];
              if (sk) skillNames.add(sk.name);
            })
          );
          return { items: Array.from(skillNames) };
        },
        'Shared vs unique skills across selected programmes'
      ),
      makeListRow(
        'sk-comp',
        'Integrated Competencies',
        programmes,
        (p) => {
          const bundle = bundles.get(p.id)!;
          const compNames = new Set<string>(p.competenciesDeveloped);
          bundle.learningOutcomes.forEach((lo) =>
            lo.competencyIds.forEach((id) => {
              const cp = bundle.competenciesLookup[id];
              if (cp) compNames.add(cp.name);
            })
          );
          return { items: Array.from(compNames) };
        },
        'Integrated professional judgement & execution standards'
      ),
      makeListRow('sk-lo', 'Key Learning Outcomes', programmes, (p) => {
        const bundle = bundles.get(p.id)!;
        const statements =
          bundle.learningOutcomes.length > 0
            ? bundle.learningOutcomes.map((lo) => lo.statement)
            : p.educationalOutcomes;
        return { items: statements };
      }),
    ],
  };

  /* Section F: Curriculum and Learning Structure */
  const moduleCells: Record<string, ComparisonCellModules> = {};
  const modSignatures: string[] = [];
  for (const p of programmes) {
    const bundle = bundles.get(p.id)!;
    const mods = bundle.modules.map((m) => ({
      code: m.code,
      title: m.title,
      knowledgeArea: m.knowledgeArea,
      periodLabel: m.periodLabel,
      credits: m.credits,
    }));
    moduleCells[p.id] = {
      kind: 'modules',
      items: mods,
      emptyLabel: 'Module breakdown not provided',
    };
    modSignatures.push(mods.map((m) => normalizeStr(m.title)).sort().join('|'));
  }
  const modSigSet = new Set(modSignatures);

  const sectionF: ComparisonSection = {
    id: 'curriculum',
    code: 'F',
    title: 'Curriculum and Learning Structure',
    rows: [
      {
        id: 'cur-mods',
        label: 'Courses / Modules',
        hasDifference: modSigSet.size > 1,
        isIdentical: modSigSet.size === 1,
        cells: moduleCells,
      },
      makeListRow('cur-areas', 'Core Knowledge Areas', programmes, (p) => {
        const bundle = bundles.get(p.id)!;
        const areas = Array.from(new Set(bundle.modules.map((m) => m.knowledgeArea)));
        return { items: areas };
      }),
      makeTextRow('cur-prac', 'Practical / Lab & Assessment Approach', programmes, (p) => {
        const bundle = bundles.get(p.id)!;
        const hasExp = bundle.experientialRequirements.length > 0;
        const expType = bundle.experientialRequirements[0]?.experienceType;
        return {
          kind: 'text',
          value: hasExp
            ? `Coursework & practical labs plus ${expType}`
            : 'Structured coursework, labs, and scenario assessments',
          state: 'populated',
        };
      }),
    ],
  };

  /* Section G: Experiential and Work-Based Learning */
  const sectionG: ComparisonSection = {
    id: 'experiential',
    code: 'G',
    title: 'Experiential and Work-Based Learning',
    subtitle:
      'Separates programme requirements (PGM-PROP-B-005/006/007 & A-061), provider facilitation, unified ExperientialLearningOpportunity records (Knowledge Model vs Remunerated Marketplace), and Outcomes-domain participation.',
    rows: [
      makeTextRow('exp-req', '1. Experiential Learning Requirement & Associations', programmes, (p) => {
        const bundle = bundles.get(p.id)!;
        const reqs = bundle.experientialRequirements;
        const assocs = bundle.experientialAssociations;
        const courseAssocs = bundle.courseLearningAssociations;
        if (reqs.length === 0 && assocs.length === 0) {
          return {
            kind: 'text',
            value: 'Not applicable (No workplace placement requirement)',
            state: 'not-applicable',
          };
        }
        const reqSummary =
          reqs.length > 0
            ? reqs
                .map(
                  (r) =>
                    `${r.obligation} — ${r.experienceType} (${r.requiredDuration}, ${r.timing})`
                )
                .join('; ')
            : assocs.map((a) => `${a.associationKind} (${a.requiredDuration})`).join('; ');
        const courseText =
          courseAssocs.length > 0
            ? ` · Course-linked: ${courseAssocs.length} module(s)`
            : '';
        return {
          kind: 'text',
          value: reqSummary,
          subtext: `${assocs.length} association(s) [PGM-PROP-B-005/006/007, A-061]${courseText}`,
          state: 'populated',
        };
      }),
      makeTextRow('exp-prov', '2. Provider Provision & Sourcing Responsibility', programmes, (p) => {
        const bundle = bundles.get(p.id)!;
        const prov = bundle.experientialProvisions[0];
        if (!prov) {
          if (bundle.experientialRequirements.length > 0) {
            return {
              kind: 'text',
              value: 'Information not provided',
              state: 'not-provided',
            };
          }
          return {
            kind: 'text',
            value: 'Not applicable',
            state: 'not-applicable',
          };
        }
        const orgText = prov.providerOrganisesOrFacilitates
          ? 'Provider organises or facilitates'
          : 'Not directly organised by provider';
        const srcText = prov.learnerSourcesIndependently
          ? 'Learners may/must source independently'
          : 'No independent sourcing required';
        return {
          kind: 'text',
          value: `${orgText} · ${srcText}`,
          subtext: prov.facilitationSummary,
          state: 'populated',
        };
      }),
      makeTextRow(
        'exp-opp',
        '3. Connected Opportunities (Knowledge Model vs Remunerated Marketplace)',
        programmes,
        (p) => {
          const bundle = bundles.get(p.id)!;
          const opps = bundle.experientialOpportunities;
          if (opps.length === 0) {
            return {
              kind: 'text',
              value:
                'No listed experiential opportunities (Requirement or association does not guarantee an active slot)',
              state: 'not-provided',
            };
          }
          const publishedCount = opps.filter((o) => o.publicationStatus === 'Published').length;
          return {
            kind: 'text',
            value: opps
              .map((o) => {
                const rem = getRemunerationProfileForOpportunity(o);
                const payTag = rem?.isDirectMonetaryCompensation
                  ? `${rem.remunerationType}: ${rem.amountOrRange}`
                  : rem?.remunerationType ?? o.compensationOrSupport;
                return `${o.title} [${o.learningEnvironment} · ${o.deliveryMode} · ${payTag}]`;
              })
              .join('; '),
            subtext: `${opps.length} unified record(s) · ${publishedCount} Published to Public Remunerated Marketplace`,
            state: 'populated',
          };
        }
      ),
      makeTextRow(
        'exp-part',
        '4. Illustrative Learner Participation & Completion (Outcomes Domain)',
        programmes,
        (p) => {
          const bundle = bundles.get(p.id)!;
          const outBundle = outcomesBundles.get(p.id)!;
          const expAch = pickLatest(outBundle.experientialAchievements);
          if (expAch) {
            const rates = calculateExperientialRates(expAch);
            return {
              kind: 'text',
              value: `Commenced: ${rates.participationRate.display} (${expAch.commencedCount} / ${expAch.eligibleLearners} eligible) · Completed: ${rates.completionAmongParticipants.display} (${expAch.completedCount} / ${expAch.commencedCount} commenced)`,
              subtext: `Outcomes met: ${rates.achievementAmongCompleters.display} of completers · ${getReportingPeriodLabel(expAch.reportingPeriodId)} (Outcomes Domain)`,
              state: 'populated',
            };
          }
          const summary = bundle.experientialSummaries[0];
          if (summary) {
            return {
              kind: 'text',
              value: `Commencement: ${summary.commencementRatePct}% (${summary.commencedCount} of ${summary.eligibleLearners} eligible) · Completion: ${summary.completionAmongCommencedPct}% (${summary.completedCount} of ${summary.commencedCount} commenced)`,
              subtext: `${summary.reportingPeriod} — Illustrative Outcomes Domain aggregate`,
              state: 'populated',
            };
          }
          if (bundle.experientialRequirements.length === 0) {
            return { kind: 'text', value: 'Not applicable', state: 'not-applicable' };
          }
          return {
            kind: 'text',
            value: 'Outcome data not available',
            state: 'not-provided',
          };
        }
      ),
    ],
  };

  /* Section H: Occupations and Industries */
  const sectionH: ComparisonSection = {
    id: 'occupations-industries',
    code: 'H',
    title: 'Occupations and Industries',
    subtitle: 'Connected occupations and industries represent potential pathways, not guaranteed employment.',
    rows: [
      makeListRow('occ-roles', 'Related Occupations (Potential Pathways)', programmes, (p) => ({
        items: p.relatedOccupations,
      })),
      makeListRow('occ-ind', 'Relevant Industries', programmes, (p) => ({
        items: p.relatedIndustries,
      })),
      makeListRow('occ-rel-progs', 'Related Programmes', programmes, (p) => {
        const bundle = bundles.get(p.id)!;
        const relNames = bundle.occupations.map(
          (o) => `${o.occupation?.title}: ${o.occupation?.typicalProgression}`
        );
        return {
          items: relNames.length > 0 ? relNames : [],
          emptyLabel: 'Information not provided',
        };
      }, 'Illustrative career progression trajectories'),
    ],
  };

  /* Section I: Learner Achievements and Programme Outcomes */
  const sectionI: ComparisonSection = {
    id: 'outcomes',
    code: 'I',
    title: 'Learner Achievements and Programme Outcomes',
    subtitle:
      'Synchronized with Programme Outcomes records. All metrics show explicit numerators, denominators, and reporting periods.',
    rows: [
      makeTextRow('out-comp', 'Programme Completion Rate', programmes, (p) => {
        const outBundle = outcomesBundles.get(p.id)!;
        const progRec = pickLatest(outBundle.progression);
        if (!progRec) {
          return { kind: 'text', value: 'Outcome data not available', state: 'not-provided' };
        }
        const rates = calculateProgressionRates(progRec);
        return {
          kind: 'text',
          value: `${rates.completionRate.display} (${progRec.completed} of ${progRec.admittedOrEnrolled} enrolled)`,
          subtext: `Period: ${getReportingPeriodLabel(progRec.reportingPeriodId)} · Withdrew: ${progRec.withdrew} · In progress: ${progRec.stillInProgress} (Illustrative)`,
          state: 'populated',
        };
      }),
      makeTextRow('out-edu', 'Educational Credential Attainment', programmes, (p) => {
        if (p.category !== 'Educational Programmes') {
          return { kind: 'text', value: 'Not applicable', state: 'not-applicable' };
        }
        const outBundle = outcomesBundles.get(p.id)!;
        const eduRec = pickLatest(outBundle.educationalCredentials);
        if (!eduRec) {
          return { kind: 'text', value: 'Outcome data not available', state: 'not-provided' };
        }
        const rates = calculateEducationalCredentialRates(eduRec);
        return {
          kind: 'text',
          value: `${rates.attainmentRate.display} formally awarded (${eduRec.awardedCredential} of ${eduRec.eligiblePopulation} eligible)`,
          subtext: `Completed requirements: ${eduRec.completedRequirements} · Awaiting award: ${eduRec.awaitingAward} · ${getReportingPeriodLabel(eduRec.reportingPeriodId)}`,
          state: 'populated',
        };
      }),
      makeTextRow('out-skill-cred', 'Skills-Based Credential Attainment', programmes, (p) => {
        const outBundle = outcomesBundles.get(p.id)!;
        const latestPeriodId = outBundle.periods[outBundle.periods.length - 1]?.id;
        const skcList = outBundle.skillsCredentials.filter(
          (x) => !latestPeriodId || x.reportingPeriodId === latestPeriodId
        );
        const skcRec = skcList[0];
        if (!skcRec) {
          return { kind: 'text', value: 'Outcome data not available', state: 'not-provided' };
        }
        const rates = calculateSkillsCredentialRates(skcRec);
        return {
          kind: 'text',
          value: `${rates.attainmentRate.display} of cohort (${skcRec.awardedCount} of ${skcRec.eligibleLearners} eligible)`,
          subtext: `${skcRec.frameworkOrScheme} · Pass among assessed: ${rates.assessmentPassRate.display} (${skcRec.passedCount}/${skcRec.assessedCount})`,
          state: 'populated',
        };
      }),
      makeTextRow('out-prof-cred', 'Professional Credential Attainment', programmes, (p) => {
        const outBundle = outcomesBundles.get(p.id)!;
        const proRec = pickLatest(outBundle.professionalCredentials);
        if (!proRec) {
          return { kind: 'text', value: 'Outcome data not available', state: 'not-provided' };
        }
        const rates = calculateProfessionalCredentialRates(proRec);
        const memPart =
          proRec.obtainedMembershipOrRecognitionCount !== undefined && rates.membershipRate
            ? ` · Membership/Licence: ${rates.membershipRate.display} (${proRec.obtainedMembershipOrRecognitionCount}/${proRec.eligibleLearners})`
            : '';
        return {
          kind: 'text',
          value: `${rates.credentialAttainmentRate.display} credential stage (${proRec.obtainedCredentialCount} of ${proRec.eligibleLearners} eligible)`,
          subtext: `Exam pass: ${rates.assessmentPassRate.display} (${proRec.passedCount}/${proRec.satAssessmentCount} sat)${memPart}`,
          state: 'populated',
        };
      }),
      makeTextRow('out-grad', 'Graduate Progression & Employment Outcomes', programmes, (p) => {
        const outBundle = outcomesBundles.get(p.id)!;
        const gradRec = pickLatest(outBundle.graduateOutcomes);
        if (!gradRec) {
          return { kind: 'text', value: 'Outcome data not available', state: 'not-provided' };
        }
        if (gradRec.graduatesInCohort === null) {
          return {
            kind: 'text',
            value: 'Incomplete reporting (survey pending)',
            subtext: gradRec.reportingCompletenessNote,
            state: 'not-provided',
          };
        }
        const rates = calculateGraduateOutcomeRates(gradRec);
        return {
          kind: 'text',
          value: `${rates.employmentAllGraduates.display} of all cohort grads (${rates.employmentAllGraduates.fractionLabel})`,
          subtext: `Known status: ${rates.employmentKnownStatus.display} (${rates.employmentKnownStatus.fractionLabel}) · Further study: ${rates.furtherStudyAllGraduates.display} · ${gradRec.monthsAfterGraduation} mo (${getReportingPeriodLabel(gradRec.reportingPeriodId)})`,
          state: 'populated',
        };
      }),
    ],
  };

  /* Section J: Evidence and Information Quality */
  const sectionJ: ComparisonSection = {
    id: 'evidence',
    code: 'J',
    title: 'Evidence and Information Quality',
    subtitle: 'Provenance and verification transparency without treating completeness as superiority.',
    rows: [
      makeTextRow('ev-src', 'Information Source Availability', programmes, (p) => {
        const bundle = bundles.get(p.id)!;
        const outBundle = outcomesBundles.get(p.id)!;
        const sourceLabel =
          outBundle.evidenceList[0]?.sourceDocument ?? bundle.evidence[0]?.sourceReference;
        return {
          kind: 'text',
          value: sourceLabel ?? 'Information not provided',
          state: sourceLabel ? 'populated' : 'not-provided',
        };
      }),
      makeTextRow('ev-org', 'Source Organisation', programmes, (p) => ({
        kind: 'text',
        value: p.providerName,
        state: 'populated',
      })),
      makeTextRow('ev-upd', 'Last Updated Date', programmes, (p) => ({
        kind: 'text',
        value: p.lastUpdated,
        state: 'populated',
      })),
      makeTextRow('ev-ver', 'Verification & Evidence Status', programmes, (p) => {
        const bundle = bundles.get(p.id)!;
        const outBundle = outcomesBundles.get(p.id)!;
        const outStatuses = outBundle.evidenceList.map(
          (ev) => getVerificationForEvidence(ev.id).status
        );
        const legacyStatuses = Object.values(bundle.verifications).map((v) => v.status);
        const statuses = Array.from(new Set([...outStatuses, ...legacyStatuses]));
        return {
          kind: 'text',
          value: statuses.join(' · '),
          state: 'populated',
        };
      }),
      makeTextRow('ev-comp', 'Registry Record Completeness (Informational)', programmes, (p) => {
        const populatedCount = [
          Boolean(p.qualificationLevel),
          Boolean(p.requiredExperience),
          Boolean(p.additionalParticipationRequirements),
          Boolean(p.experientialLearning),
          Boolean(p.outcomesData),
        ].filter(Boolean).length;
        return {
          kind: 'text',
          value: `${populatedCount + 10} of 15 optional/core fields populated (Neutral inventory)`,
          state: 'populated',
        };
      }),
    ],
  };

  return [
    sectionA,
    sectionB,
    sectionC,
    sectionD,
    sectionE,
    sectionF,
    sectionG,
    sectionH,
    sectionI,
    sectionJ,
  ];
}

export interface FitPreferences {
  preferredCategory: '' | ProgrammeCategory;
  preferredQualification: '' | QualificationLevel;
  desiredSkill: string;
  wantsWorkplaceLearning: 'any' | 'required' | 'not-required';
  preferredStudyMode: '' | StudyMode;
  preferredState: string;
  maxDurationMonths: number | '';
}

export interface FitEvaluationResult {
  programmeId: string;
  matchedCriteria: string[];
  unmatchedCriteria: string[];
  totalCriteriaChecked: number;
}

export function evaluateProgrammeFit(
  programmes: Programme[],
  prefs: FitPreferences
): FitEvaluationResult[] {
  return programmes.map((p) => {
    const matchedCriteria: string[] = [];
    const unmatchedCriteria: string[] = [];

    if (prefs.preferredCategory) {
      if (p.category === prefs.preferredCategory) {
        matchedCriteria.push(`Category (${prefs.preferredCategory})`);
      } else {
        unmatchedCriteria.push(`Category (${prefs.preferredCategory})`);
      }
    }

    if (prefs.preferredQualification) {
      if (p.qualificationLevel === prefs.preferredQualification) {
        matchedCriteria.push(`Qualification (${prefs.preferredQualification})`);
      } else {
        unmatchedCriteria.push(`Qualification (${prefs.preferredQualification})`);
      }
    }

    if (prefs.desiredSkill.trim()) {
      const q = prefs.desiredSkill.trim().toLowerCase();
      const hasSkill =
        p.skillsDeveloped.some((s) => s.toLowerCase().includes(q)) ||
        p.relatedOccupations.some((o) => o.toLowerCase().includes(q));
      if (hasSkill) {
        matchedCriteria.push(`Skill / Role (${prefs.desiredSkill.trim()})`);
      } else {
        unmatchedCriteria.push(`Skill / Role (${prefs.desiredSkill.trim()})`);
      }
    }

    if (prefs.wantsWorkplaceLearning !== 'any') {
      const hasRequiredExp = Boolean(p.experientialLearning?.required);
      if (prefs.wantsWorkplaceLearning === 'required') {
        if (hasRequiredExp) {
          matchedCriteria.push('Mandatory workplace / experiential learning');
        } else {
          unmatchedCriteria.push('Mandatory workplace / experiential learning');
        }
      } else {
        if (!hasRequiredExp) {
          matchedCriteria.push('No mandatory workplace placement');
        } else {
          unmatchedCriteria.push('No mandatory workplace placement');
        }
      }
    }

    if (prefs.preferredStudyMode) {
      if (p.studyMode === prefs.preferredStudyMode) {
        matchedCriteria.push(`Study Mode (${prefs.preferredStudyMode})`);
      } else {
        unmatchedCriteria.push(`Study Mode (${prefs.preferredStudyMode})`);
      }
    }

    if (prefs.preferredState) {
      if (p.location.state === prefs.preferredState) {
        matchedCriteria.push(`Location (${prefs.preferredState})`);
      } else {
        unmatchedCriteria.push(`Location (${prefs.preferredState})`);
      }
    }

    if (prefs.maxDurationMonths !== '') {
      if (p.durationMonths <= prefs.maxDurationMonths) {
        matchedCriteria.push(`Duration ≤ ${prefs.maxDurationMonths} months`);
      } else {
        unmatchedCriteria.push(`Duration ≤ ${prefs.maxDurationMonths} months`);
      }
    }

    return {
      programmeId: p.id,
      matchedCriteria,
      unmatchedCriteria,
      totalCriteriaChecked: matchedCriteria.length + unmatchedCriteria.length,
    };
  });
}
