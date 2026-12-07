import React, { useMemo, useState } from 'react';
import { ArrowRight, Award, Info, Search } from 'lucide-react';
import { CREDENTIALS } from '../data/entities';
import { PROGRAMME_CREDENTIAL_RELATIONSHIPS } from '../data/programmeDetails';
import { DEMO_PROGRAMMES } from '../data/programmes';
import { CredentialCategory } from '../types/programme';
import {
  computeCredentialRelevanceScore,
  normalizeSearchQuery,
} from '../utils/searchHelpers';
import { ProgrammeCategoryLabel } from './discovery/ProgrammeCategoryLabel';

interface CredentialsViewProps {
  onSelectProgramme: (programmeId: string) => void;
  onExploreWithQuery: (query: string) => void;
}

const CREDENTIAL_CATEGORIES: CredentialCategory[] = [
  'Educational Qualification',
  'NSQ / NSQF-Aligned Award',
  'International Skills-Based Certification',
  'Industry Certification',
  'Professional Certification',
  'Professional Membership / Recognition',
];

export const CredentialsView: React.FC<CredentialsViewProps> = ({
  onSelectProgramme,
  onExploreWithQuery,
}) => {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'' | CredentialCategory>('');

  const allCredentials = useMemo(() => Object.values(CREDENTIALS), []);

  const filteredCredentials = useMemo(() => {
    const q = normalizeSearchQuery(query);
    const categoryFiltered = allCredentials.filter(
      (cred) => !selectedCategory || cred.category === selectedCategory
    );
    if (!q) return categoryFiltered;

    return categoryFiltered
      .map((cred) => ({ cred, score: computeCredentialRelevanceScore(cred, q) }))
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score || a.cred.name.localeCompare(b.cred.name))
      .map((entry) => entry.cred);
  }, [allCredentials, query, selectedCategory]);

  return (
    <div className="min-h-[75vh] bg-slate-50 pb-16">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <p className="text-xs font-medium tracking-wide text-teal-700">
            Qualifications, Certifications &amp; Professional Recognition
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0B1F3A] sm:text-4xl">
            Qualifications &amp; Credentials
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600">
            Inspect academic qualifications, NSQ awards, industry certifications, and professional
            body credentials, together with the programmes that lead to or support them.
          </p>

          <div
            role="note"
            className="mt-5 flex items-start gap-2.5 rounded-md border border-slate-200 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-700"
          >
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
            <p>
              <span className="font-semibold text-[#0B1F3A]">Credential Separation: </span>
              ProgMap distinguishes official programme awards from optional or complementary
              skills-based certifications and post-completion professional registration pathways.
              All records shown are illustrative demonstration data.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto mt-8 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <label htmlFor="cred-search" className="block text-xs font-semibold text-slate-700">
                Search credential name, awarding body, level, or overview
              </label>
              <div className="relative mt-1">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  id="cred-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search B.Sc., HND, NSQ, Cloud, Accountancy, Nursing..."
                  className="h-10 w-full rounded-md border border-slate-300 bg-slate-50 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="cred-category" className="block text-xs font-semibold text-slate-700">
                Credential Category
              </label>
              <select
                id="cred-category"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value as '' | CredentialCategory)}
                className="mt-1 h-10 w-full rounded-md border border-slate-300 bg-white px-2.5 text-xs text-slate-800 focus:border-teal-600 focus:outline-none"
              >
                <option value="">All credential categories ({allCredentials.length})</option>
                {CREDENTIAL_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-600">
            <span className="tabular-nums">
              Showing <strong className="text-[#0B1F3A]">{filteredCredentials.length}</strong> of{' '}
              {allCredentials.length} credentials
            </span>
            {(query || selectedCategory) && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setSelectedCategory('');
                }}
                className="font-semibold text-teal-700 hover:underline"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>

        {filteredCredentials.length === 0 ? (
          <div className="mt-6 rounded-lg border border-slate-200 bg-white p-10 text-center">
            <h2 className="font-display text-lg font-semibold text-[#0B1F3A]">
              No credentials matched your filters
            </h2>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSelectedCategory('');
              }}
              className="mt-4 rounded-md bg-[#0B1F3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#132E53]"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {filteredCredentials.map((cred) => {
              const rels = PROGRAMME_CREDENTIAL_RELATIONSHIPS.filter(
                (r) => r.credentialId === cred.id
              );
              const linkedProgrammes = rels
                .map((rel) => ({
                  rel,
                  programme: DEMO_PROGRAMMES.find((p) => p.id === rel.programmeId),
                }))
                .filter(
                  (item): item is { rel: (typeof rels)[number]; programme: NonNullable<typeof item.programme> } =>
                    Boolean(item.programme)
                );

              return (
                <article
                  key={cred.id}
                  className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-6"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                      <span className="font-medium text-teal-800">{cred.category}</span>
                      <span className="font-mono text-slate-500 tabular-nums">
                        {linkedProgrammes.length} connected{' '}
                        {linkedProgrammes.length === 1 ? 'programme' : 'programmes'}
                      </span>
                    </div>

                    <h2 className="mt-2 flex items-start gap-2 font-display text-lg font-semibold text-[#0B1F3A]">
                      <Award
                        className="mt-0.5 h-4 w-4 shrink-0 text-teal-700"
                        aria-hidden="true"
                      />
                      <span>{cred.name}</span>
                    </h2>

                    <div className="mt-1.5 text-xs text-slate-600">
                      <span className="font-medium text-slate-800">Awarding Body: </span>
                      <span>{cred.awardingOrganisation}</span>
                      {cred.level && (
                        <>
                          <span aria-hidden="true"> · </span>
                          <span>{cred.level}</span>
                        </>
                      )}
                    </div>

                    <p className="mt-3 text-xs leading-relaxed text-slate-600">{cred.overview}</p>

                    {linkedProgrammes.length > 0 && (
                      <div className="mt-4 border-t border-slate-100 pt-3">
                        <div className="text-[11px] font-semibold text-slate-500">
                          Connected Programmes &amp; Mandate Origin
                        </div>
                        <ul className="mt-2 space-y-2">
                          {linkedProgrammes.map(({ rel, programme }) => (
                            <li key={`${cred.id}-${programme.id}`} className="text-xs">
                              <button
                                type="button"
                                onClick={() => onSelectProgramme(programme.id)}
                                className="font-semibold text-teal-700 hover:underline text-left"
                              >
                                {programme.title}
                              </button>
                              <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
                                <ProgrammeCategoryLabel category={programme.category} />
                                <span aria-hidden="true">·</span>
                                <span>{rel.mandateOrigin}</span>
                              </div>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs">
                    <span className="text-slate-500">Illustrative credential record</span>
                    <button
                      type="button"
                      onClick={() => onExploreWithQuery(cred.name)}
                      className="inline-flex items-center gap-1 font-semibold text-[#0B1F3A] hover:text-teal-700"
                    >
                      <span>Search Programmes</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
