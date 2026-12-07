import React, { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Info, Search } from 'lucide-react';
import {
  COMPETENCIES,
  CREDENTIALS,
  INDUSTRIES,
  OCCUPATIONS,
  SKILLS,
} from '../data/entities';
import {
  PROGRAMME_CREDENTIAL_RELATIONSHIPS,
  PROGRAMME_INDUSTRY_RELATIONSHIPS,
  PROGRAMME_LEARNING_OUTCOMES,
  PROGRAMME_OCCUPATION_RELATIONSHIPS,
} from '../data/programmeDetails';
import { DEMO_PROGRAMMES, SKILL_CAREER_CLUSTERS } from '../data/programmes';
import {
  computeSkillRelevanceScore,
  normalizeSearchQuery,
} from '../utils/searchHelpers';
import { EditorialImage } from './EditorialImage';
import { ProgrammeCategoryLabel } from './discovery/ProgrammeCategoryLabel';

interface SkillsCareersViewProps {
  onSelectProgramme: (programmeId: string) => void;
  onExploreWithQuery: (query: string) => void;
}

export const SkillsCareersView: React.FC<SkillsCareersViewProps> = ({
  onSelectProgramme,
  onExploreWithQuery,
}) => {
  const [selectedClusterId, setSelectedClusterId] = useState<string>(SKILL_CAREER_CLUSTERS[0].id);
  const [selectedSkillId, setSelectedSkillId] = useState<string>('skill-ts-api');
  const [selectedOccupationId, setSelectedOccupationId] = useState<string>('occ-swe');
  const [skillSearch, setSkillSearch] = useState('');

  const activeCluster =
    SKILL_CAREER_CLUSTERS.find((c) => c.id === selectedClusterId) ?? SKILL_CAREER_CLUSTERS[0];

  const skillList = useMemo(() => Object.values(SKILLS), []);
  const occupationList = useMemo(() => Object.values(OCCUPATIONS), []);
  const activeSkill = SKILLS[selectedSkillId] ?? skillList[0];
  const activeOccupation = OCCUPATIONS[selectedOccupationId] ?? occupationList[0];

  /* Programmes and competencies connected to the selected Skill */
  const skillConnections = useMemo(() => {
    const matchingOutcomes = PROGRAMME_LEARNING_OUTCOMES.filter((lo) =>
      lo.skillIds.includes(activeSkill.id)
    );
    const programmeIds = new Set(matchingOutcomes.map((lo) => lo.programmeId));
    const programmes = DEMO_PROGRAMMES.filter((p) => programmeIds.has(p.id));
    const compIds = new Set(matchingOutcomes.flatMap((lo) => lo.competencyIds));
    const competencies = Array.from(compIds)
      .map((id) => COMPETENCIES[id])
      .filter(Boolean);
    return { programmes, competencies };
  }, [activeSkill.id]);

  /* Programmes, credentials, industries, and skills connected to the selected Occupation */
  const occupationConnections = useMemo(() => {
    const occRels = PROGRAMME_OCCUPATION_RELATIONSHIPS.filter(
      (r) => r.occupationId === activeOccupation.id
    );
    const programmeIds = occRels.map((r) => r.programmeId);
    const programmes = occRels
      .map((rel) => ({
        rel,
        programme: DEMO_PROGRAMMES.find((p) => p.id === rel.programmeId),
      }))
      .filter((x) => Boolean(x.programme));

    const credRels = PROGRAMME_CREDENTIAL_RELATIONSHIPS.filter((r) =>
      programmeIds.includes(r.programmeId)
    );
    const uniqueCreds = Array.from(new Set(credRels.map((r) => r.credentialId)))
      .map((cid) => CREDENTIALS[cid])
      .filter(Boolean);

    const relSkillIds = Array.from(
      new Set(
        PROGRAMME_LEARNING_OUTCOMES.filter((lo) =>
          programmeIds.includes(lo.programmeId)
        ).flatMap((lo) => lo.skillIds)
      )
    );
    const relatedSkills = relSkillIds.map((sid) => SKILLS[sid]).filter(Boolean);

    const relIndustryIds = Array.from(
      new Set(
        PROGRAMME_INDUSTRY_RELATIONSHIPS.filter((r) =>
          programmeIds.includes(r.programmeId)
        ).map((r) => r.industryId)
      )
    );
    const relatedIndustries = relIndustryIds.map((iid) => INDUSTRIES[iid]).filter(Boolean);

    return { programmes, uniqueCreds, relatedSkills, relatedIndustries };
  }, [activeOccupation.id]);

  const allSkillsIndex = useMemo(() => {
    const items = skillList.map((skill) => {
      const pids = Array.from(
        new Set(
          PROGRAMME_LEARNING_OUTCOMES.filter((lo) => lo.skillIds.includes(skill.id)).map(
            (lo) => lo.programmeId
          )
        )
      );
      return {
        id: skill.id,
        name: skill.name,
        domain: skill.domain,
        description: skill.description,
        programmeCount: pids.length,
      };
    });
    const q = normalizeSearchQuery(skillSearch);
    if (!q) return items;
    return items
      .map((item) => ({ item, score: computeSkillRelevanceScore(item, q) }))
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score || a.item.name.localeCompare(b.item.name))
      .map((entry) => entry.item);
  }, [skillList, skillSearch]);

  return (
    <div className="bg-slate-50 pb-16">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <p className="text-xs font-medium tracking-wide text-teal-700">
                Competency &amp; Career Pathway Mapping
              </p>
              <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0B1F3A] sm:text-4xl text-balance">
                Skills, Occupations &amp; Industry Pathways
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-600">
                Explore how skills, competencies, occupations, and industries connect across all
                four programme categories—Educational, Occupational, Professional, and Certification
                programmes.
              </p>

              <div
                role="note"
                className="mt-6 flex items-start gap-2.5 rounded-md border border-slate-200 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-700"
              >
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
                <div>
                  <strong>Occupation vs. Industry Distinction:</strong> An{' '}
                  <span className="font-semibold text-[#0B1F3A]">Occupation</span> is a specific
                  role or practice function (e.g., <em>Software Engineer</em>), whereas an{' '}
                  <span className="font-semibold text-[#0B1F3A]">Industry</span> is the broader
                  economic sector (e.g., <em>Computing &amp; Information Technology</em> or{' '}
                  <em>Financial Services &amp; FinTech</em>). Mapped connections indicate potential
                  pathways, not guaranteed employment outcomes.
                </div>
              </div>
            </div>
            <div className="lg:col-span-5">
              <EditorialImage
                src="/src/assets/images/skills_digital_analytics_1794847620470.jpg"
                alt="Nigerian professionals collaborating with laptops and architectural plans in a modern workspace"
                caption="Illustrative collaborative digital and technical planning environment"
                aspectClassName="aspect-[4/3]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Skill -> Programmes Explorer */}
      <section className="mx-auto mt-10 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-lg border border-slate-200 bg-white p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-medium text-teal-700">1. Skill-First Discovery</p>
              <h2 className="mt-1 font-display text-xl font-bold text-[#0B1F3A]">
                Explore a Skill &amp; Discover Associated Programmes
              </h2>
            </div>
            <div className="w-full sm:w-80">
              <label
                htmlFor="select-example-skill"
                className="block text-xs font-medium text-slate-600"
              >
                Select an Example Skill
              </label>
              <select
                id="select-example-skill"
                value={activeSkill.id}
                onChange={(e) => setSelectedSkillId(e.target.value)}
                className="mt-1 h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-xs font-medium text-[#0B1F3A] focus:border-teal-600 focus:outline-none"
              >
                {skillList.map((sk) => (
                  <option key={sk.id} value={sk.id}>
                    {sk.name} ({sk.domain})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-5 grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-4">
              <div>
                <div className="text-xs font-medium text-slate-500">
                  Skill Domain: {activeSkill.domain}
                </div>
                <h3 className="mt-1 font-display text-lg font-semibold text-[#0B1F3A]">
                  {activeSkill.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {activeSkill.description}
                </p>
              </div>

              {skillConnections.competencies.length > 0 && (
                <div className="border-t border-slate-100 pt-4">
                  <div className="text-xs font-semibold text-slate-500">
                    Connected Broad Competencies
                  </div>
                  <ul className="mt-2 space-y-2">
                    {skillConnections.competencies.map((comp) => (
                      <li
                        key={comp.id}
                        className="rounded border border-slate-200 bg-slate-50 p-3 text-xs"
                      >
                        <div className="font-semibold text-[#0B1F3A]">{comp.name}</div>
                        <div className="mt-0.5 text-slate-600">{comp.standardDescription}</div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="lg:col-span-7">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-xs font-semibold tracking-wide text-slate-500">
                  Programmes Developing This Skill ({skillConnections.programmes.length})
                </h4>
                <button
                  type="button"
                  onClick={() => onExploreWithQuery(activeSkill.name)}
                  className="text-xs font-semibold text-teal-700 hover:underline"
                >
                  Search in Registry
                </button>
              </div>

              {skillConnections.programmes.length === 0 ? (
                <p className="mt-3 text-xs text-slate-500">
                  No demonstration programmes mapped directly to this skill yet.
                </p>
              ) : (
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {skillConnections.programmes.map((prog) => (
                    <button
                      key={prog.id}
                      type="button"
                      onClick={() => onSelectProgramme(prog.id)}
                      className="flex flex-col justify-between rounded-md border border-slate-200 bg-slate-50/70 p-4 text-left transition-colors hover:border-teal-600 hover:bg-white"
                    >
                      <div>
                        <ProgrammeCategoryLabel category={prog.category} />
                        <div className="mt-2 text-sm font-semibold text-[#0B1F3A]">
                          {prog.title}
                        </div>
                        <div className="mt-1 text-xs text-slate-500">{prog.providerName}</div>
                      </div>
                      <div className="mt-3 flex items-center justify-between border-t border-slate-200/70 pt-2 text-xs font-medium text-teal-700">
                        <span>{prog.duration}</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Occupation -> Programmes, Credentials & Skills Explorer */}
      <section className="mx-auto mt-8 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-lg border border-slate-200 bg-white p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-medium text-teal-700">2. Occupation-First Discovery</p>
              <h2 className="mt-1 font-display text-xl font-bold text-[#0B1F3A]">
                Explore an Occupation &amp; Trace Programmes, Credentials &amp; Skills
              </h2>
            </div>
            <div className="w-full sm:w-80">
              <label
                htmlFor="select-example-occupation"
                className="block text-xs font-medium text-slate-600"
              >
                Select a Target Occupation
              </label>
              <select
                id="select-example-occupation"
                value={activeOccupation.id}
                onChange={(e) => setSelectedOccupationId(e.target.value)}
                className="mt-1 h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-xs font-medium text-[#0B1F3A] focus:border-teal-600 focus:outline-none"
              >
                {occupationList.map((occ) => (
                  <option key={occ.id} value={occ.id}>
                    {occ.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-5 grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-4">
              <div>
                <div className="text-xs font-medium text-slate-500">Occupation (Job Role)</div>
                <h3 className="mt-1 font-display text-lg font-semibold text-[#0B1F3A]">
                  {activeOccupation.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {activeOccupation.roleDescription}
                </p>
                <div className="mt-3 rounded border border-slate-200 bg-slate-50 p-3 text-xs">
                  <span className="font-semibold text-[#0B1F3A]">Typical Progression: </span>
                  <span className="text-slate-600">{activeOccupation.typicalProgression}</span>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-4">
                <div className="text-xs font-semibold text-slate-500">
                  Industries Employing This Occupation (Sector Context)
                </div>
                <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
                  {occupationConnections.relatedIndustries.map((ind) => (
                    <li key={ind.id}>
                      <span className="font-semibold text-[#0B1F3A]">{ind.name}:</span>{' '}
                      {ind.sectorContext}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-slate-100 pt-4">
                <div className="text-xs font-semibold text-slate-500">Relevant Mapped Skills</div>
                <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1.5 text-xs text-teal-800">
                  {occupationConnections.relatedSkills.map((sk) => (
                    <button
                      key={sk.id}
                      type="button"
                      onClick={() => setSelectedSkillId(sk.id)}
                      className="underline decoration-teal-600/40 underline-offset-4 hover:text-[#0B1F3A]"
                    >
                      {sk.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-6">
              <div>
                <h4 className="text-xs font-semibold tracking-wide text-slate-500">
                  Related Programmes Across Categories ({occupationConnections.programmes.length})
                </h4>
                <div className="mt-3 grid gap-3">
                  {occupationConnections.programmes.map(({ rel, programme }) =>
                    programme ? (
                      <button
                        key={programme.id}
                        type="button"
                        onClick={() => onSelectProgramme(programme.id)}
                        className="flex items-center justify-between gap-4 rounded-md border border-slate-200 bg-slate-50/70 p-4 text-left transition-colors hover:border-teal-600 hover:bg-white"
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                            <ProgrammeCategoryLabel category={programme.category} />
                            <span aria-hidden="true">·</span>
                            <span>{rel.pathwayRelevance}</span>
                          </div>
                          <div className="mt-1.5 text-sm font-semibold text-[#0B1F3A]">
                            {programme.title}
                          </div>
                          <div className="mt-0.5 text-xs text-slate-600">{rel.notes}</div>
                        </div>
                        <ArrowRight className="h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
                      </button>
                    ) : null
                  )}
                </div>
              </div>

              <div className="border-t border-slate-100 pt-5">
                <h4 className="text-xs font-semibold tracking-wide text-slate-500">
                  Associated Educational, Skills-Based &amp; Professional Credentials
                </h4>
                <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  {occupationConnections.uniqueCreds.map((cred) => (
                    <li
                      key={cred.id}
                      className="rounded border border-slate-200 bg-slate-50 p-3 text-xs"
                    >
                      <div className="text-[11px] font-medium text-teal-800">{cred.category}</div>
                      <div className="mt-0.5 font-semibold text-[#0B1F3A]">{cred.name}</div>
                      <div className="mt-0.5 text-[11px] text-slate-500">
                        {cred.awardingOrganisation}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Industry Cluster Switcher */}
      <section className="mx-auto mt-10 max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className="font-display text-xl font-bold text-[#0B1F3A]">
          3. Explore by Industry &amp; Occupation Cluster
        </h2>

        <div className="mt-4 flex flex-wrap gap-2">
          {SKILL_CAREER_CLUSTERS.map((cluster) => {
            const active = cluster.id === activeCluster.id;
            return (
              <button
                key={cluster.id}
                type="button"
                onClick={() => setSelectedClusterId(cluster.id)}
                className={`min-h-[40px] rounded-md border px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'border-[#0B1F3A] bg-[#0B1F3A] text-white'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {cluster.industry}
              </button>
            );
          })}
        </div>

        <div className="mt-6 rounded-lg border border-slate-200 bg-white p-6 sm:p-8">
          <div className="max-w-3xl">
            <h3 className="font-display text-2xl font-semibold text-[#0B1F3A]">
              {activeCluster.industry}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {activeCluster.description}
            </p>
          </div>

          <div className="mt-8 grid gap-8 border-t border-slate-100 pt-6 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h4 className="text-xs font-semibold tracking-wide text-slate-500">
                Core Industry Competencies
              </h4>
              <ul className="mt-3 space-y-2.5 text-sm text-slate-800">
                {activeCluster.coreSkills.map((skill) => (
                  <li key={skill} className="flex items-start justify-between gap-3">
                    <span className="flex items-start gap-2">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-teal-700"
                        aria-hidden="true"
                      />
                      <span>{skill}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => onExploreWithQuery(skill)}
                      className="text-xs font-medium text-teal-700 hover:underline whitespace-nowrap shrink-0"
                    >
                      Filter
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-7">
              <h4 className="text-xs font-semibold tracking-wide text-slate-500">
                Occupations &amp; Potential Entry Pathways (Not Guaranteed)
              </h4>
              <div className="mt-3 divide-y divide-slate-100 border-t border-slate-100">
                {activeCluster.occupations.map((occ) => (
                  <div key={occ.title} className="py-3.5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div className="text-sm font-semibold text-[#0B1F3A]">{occ.title}</div>
                      <div className="text-xs font-medium text-teal-700">{occ.demandContext}</div>
                    </div>
                    <div className="mt-1 text-xs text-slate-600">
                      Typical entry: {occ.entryLevel} · Settings: {occ.typicalSetting}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-8 border-t border-slate-100 pt-6">
            <h4 className="text-xs font-semibold tracking-wide text-slate-500">
              Qualifying Demonstration Programmes in This Sector
            </h4>
            <div className="mt-3 grid gap-4 md:grid-cols-2">
              {activeCluster.programmeIds.map((pid) => {
                const prog = DEMO_PROGRAMMES.find((p) => p.id === pid);
                if (!prog) return null;
                return (
                  <button
                    key={prog.id}
                    type="button"
                    onClick={() => onSelectProgramme(prog.id)}
                    className="flex items-center justify-between gap-4 rounded-md border border-slate-200 bg-slate-50 p-4 text-left transition-colors hover:border-teal-600 hover:bg-white"
                  >
                    <div>
                      <div className="text-xs font-mono text-teal-700">{prog.category}</div>
                      <div className="mt-1 text-sm font-semibold text-[#0B1F3A]">{prog.title}</div>
                      <div className="mt-0.5 text-xs text-slate-500">
                        {prog.awardOrCredential} · {prog.duration}
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Searchable Skills Directory */}
      <section className="mx-auto mt-12 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-xl font-bold text-[#0B1F3A]">
              4. Normalized Skills Directory ({skillList.length} Mapped Skills)
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Search mapped skills across all demonstration records to inspect matching programmes.
            </p>
          </div>
          <div className="relative w-full sm:w-72">
            <label htmlFor="skills-directory-search" className="sr-only">
              Search mapped skills
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="skills-directory-search"
              type="search"
              value={skillSearch}
              onChange={(e) => setSkillSearch(e.target.value)}
              placeholder="Filter skills or domains..."
              className="h-10 w-full rounded-md border border-slate-300 bg-white pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-500 focus:border-teal-600 focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-5 overflow-hidden rounded-lg border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
              <tr>
                <th className="px-4 py-3">Skill</th>
                <th className="px-4 py-3">Domain</th>
                <th className="px-4 py-3">Mapped Programmes</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {allSkillsIndex.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <div className="font-medium text-[#0B1F3A]">{item.name}</div>
                    <div className="mt-0.5 text-xs text-slate-500">{item.description}</div>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">{item.domain}</td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-700 tabular-nums">
                    {item.programmeCount} programme{item.programmeCount === 1 ? '' : 's'}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedSkillId(item.id);
                        window.scrollTo({ top: 320, behavior: 'smooth' });
                      }}
                      className="text-xs font-semibold text-teal-700 hover:underline whitespace-nowrap"
                    >
                      Inspect skill
                    </button>
                  </td>
                </tr>
              ))}
              {allSkillsIndex.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-sm text-slate-500">
                    No skills matched “{skillSearch}”.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
