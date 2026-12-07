import React, { useMemo, useState } from 'react';
import { ArrowRight, Building2, Info, MapPin, Search } from 'lucide-react';
import { PROVIDERS } from '../data/entities';
import { EXPERIENTIAL_HOSTS } from '../data/experientialData';
import { DEMO_PROGRAMMES } from '../data/programmes';
import {
  ExperientialLearningOpportunity,
  ExperientialLearningQualityProfile,
  ExperientialLearningRemunerationProfile,
} from '../types/programme';
import { getEligiblePublicOpportunitiesForHost } from '../utils/discoveryFilters';
import {
  computeHostRelevanceScore,
  computeProviderRelevanceScore,
  normalizeSearchQuery,
} from '../utils/searchHelpers';
import { ProgrammeCategoryLabel } from './discovery/ProgrammeCategoryLabel';

interface InstitutionsViewProps {
  customOpportunities?: ExperientialLearningOpportunity[];
  customRemunerations?: Record<string, ExperientialLearningRemunerationProfile>;
  customQualities?: Record<string, ExperientialLearningQualityProfile>;
  onSelectProgramme: (programmeId: string) => void;
  onExploreByProvider: (providerId: string) => void;
  onSelectHost: (hostId: string) => void;
}

type InstitutionDirectoryTab = 'programme-providers' | 'experiential-hosts';

export const InstitutionsView: React.FC<InstitutionsViewProps> = ({
  customOpportunities = [],
  customRemunerations = {},
  customQualities = {},
  onSelectProgramme,
  onExploreByProvider,
  onSelectHost,
}) => {
  const [activeTab, setActiveTab] = useState<InstitutionDirectoryTab>('programme-providers');
  const [query, setQuery] = useState('');
  const [stateFilter, setStateFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

  const providerList = useMemo(() => Object.values(PROVIDERS), []);
  const hostList = useMemo(() => Object.values(EXPERIENTIAL_HOSTS), []);

  const availableStates = useMemo(() => {
    const items = activeTab === 'programme-providers' ? providerList : hostList;
    return Array.from(new Set(items.map((item) => item.location.state))).sort();
  }, [activeTab, providerList, hostList]);

  const availableTypes = useMemo(() => {
    if (activeTab === 'programme-providers') {
      return Array.from(new Set(providerList.map((p) => p.providerType))).sort();
    }
    return Array.from(new Set(hostList.map((h) => h.organisationType))).sort();
  }, [activeTab, providerList, hostList]);

  const filteredProviders = useMemo(() => {
    const q = normalizeSearchQuery(query);
    const facetFiltered = providerList.filter((prov) => {
      const matchesState = !stateFilter || prov.location.state === stateFilter;
      const matchesType = !typeFilter || prov.providerType === typeFilter;
      return matchesState && matchesType;
    });
    if (!q) return facetFiltered;

    return facetFiltered
      .map((prov) => ({ prov, score: computeProviderRelevanceScore(prov, q) }))
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score || a.prov.name.localeCompare(b.prov.name))
      .map((entry) => entry.prov);
  }, [providerList, query, stateFilter, typeFilter]);

  const filteredHosts = useMemo(() => {
    const q = normalizeSearchQuery(query);
    const facetFiltered = hostList.filter((host) => {
      const matchesState = !stateFilter || host.location.state === stateFilter;
      const matchesType = !typeFilter || host.organisationType === typeFilter;
      return matchesState && matchesType;
    });
    if (!q) return facetFiltered;

    return facetFiltered
      .map((host) => ({ host, score: computeHostRelevanceScore(host, q) }))
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score || a.host.name.localeCompare(b.host.name))
      .map((entry) => entry.host);
  }, [hostList, query, stateFilter, typeFilter]);

  const handleTabSwitch = (next: InstitutionDirectoryTab) => {
    setActiveTab(next);
    setStateFilter('');
    setTypeFilter('');
  };

  const handleReset = () => {
    setQuery('');
    setStateFilter('');
    setTypeFilter('');
  };

  return (
    <div className="min-h-[75vh] bg-slate-50 pb-16">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <p className="text-xs font-medium tracking-wide text-teal-700">
            Programme Providers &amp; Experiential Learning Providers
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0B1F3A] sm:text-4xl">
            Institutions &amp; Learning Providers
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600">
            Explore universities, polytechnics, colleges of education, vocational academies,
            professional bodies, and experiential learning host organisations across Nigeria.
          </p>

          <div
            role="note"
            className="mt-5 flex items-start gap-2.5 rounded-md border border-slate-200 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-700"
          >
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
            <p>
              <span className="font-semibold text-[#0B1F3A]">Model Distinction: </span>
              ProgMap distinguishes <span className="font-semibold">Programme Providers</span>{' '}
              (awarding and delivering formal or training programmes) from{' '}
              <span className="font-semibold">Experiential Learning Providers &amp; Hosts</span>{' '}
              (workplaces, laboratories, hospitals, research stations, and studios hosting
              practical learning). All records below are illustrative demonstration entries.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-2">
            <div
              role="tablist"
              aria-label="Institution directory sections"
              className="inline-flex flex-wrap gap-1 rounded-md border border-slate-300 bg-slate-50 p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'programme-providers'}
                onClick={() => handleTabSwitch('programme-providers')}
                className={`rounded px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  activeTab === 'programme-providers'
                    ? 'bg-[#0B1F3A] text-white'
                    : 'text-slate-700 hover:text-[#0B1F3A]'
                }`}
              >
                Programme Providers ({providerList.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'experiential-hosts'}
                onClick={() => handleTabSwitch('experiential-hosts')}
                className={`rounded px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  activeTab === 'experiential-hosts'
                    ? 'bg-[#0B1F3A] text-white'
                    : 'text-slate-700 hover:text-[#0B1F3A]'
                }`}
              >
                Experiential Learning Hosts ({hostList.length})
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto mt-8 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="sm:col-span-2">
              <label htmlFor="inst-search" className="block text-xs font-semibold text-slate-700">
                Search institution, provider type, city, or focus
              </label>
              <div className="relative mt-1">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  id="inst-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search Lagos, University, Polytechnic, Renewable, Clinical..."
                  className="h-10 w-full rounded-md border border-slate-300 bg-slate-50 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="inst-type" className="block text-xs font-semibold text-slate-700">
                Organisation Type
              </label>
              <select
                id="inst-type"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="mt-1 h-10 w-full rounded-md border border-slate-300 bg-white px-2.5 text-xs text-slate-800 focus:border-teal-600 focus:outline-none"
              >
                <option value="">All organisation types</option>
                {availableTypes.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="inst-state" className="block text-xs font-semibold text-slate-700">
                State
              </label>
              <select
                id="inst-state"
                value={stateFilter}
                onChange={(e) => setStateFilter(e.target.value)}
                className="mt-1 h-10 w-full rounded-md border border-slate-300 bg-white px-2.5 text-xs text-slate-800 focus:border-teal-600 focus:outline-none"
              >
                <option value="">All states</option>
                {availableStates.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {(query || stateFilter || typeFilter) && (
            <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-600">
              <span>
                Showing{' '}
                <strong className="text-[#0B1F3A]">
                  {activeTab === 'programme-providers'
                    ? filteredProviders.length
                    : filteredHosts.length}
                </strong>{' '}
                matching entries
              </span>
              <button
                type="button"
                onClick={handleReset}
                className="font-semibold text-teal-700 hover:underline"
              >
                Clear filters
              </button>
            </div>
          )}
        </div>

        {activeTab === 'programme-providers' ? (
          filteredProviders.length === 0 ? (
            <div className="mt-6 rounded-lg border border-slate-200 bg-white p-10 text-center">
              <h2 className="font-display text-lg font-semibold text-[#0B1F3A]">
                No programme providers matched your filters
              </h2>
              <button
                type="button"
                onClick={handleReset}
                className="mt-4 rounded-md bg-[#0B1F3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#132E53]"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {filteredProviders.map((prov) => {
                const offered = DEMO_PROGRAMMES.filter((p) => p.providerId === prov.id);
                return (
                  <article
                    key={prov.id}
                    className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-6"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                        <span className="truncate">{prov.providerType}</span>
                        <span className="font-mono text-teal-700 tabular-nums shrink-0">
                          {offered.length} {offered.length === 1 ? 'programme' : 'programmes'}
                        </span>
                      </div>

                      <h2 className="mt-2.5 flex items-start gap-2 font-display text-base font-semibold text-[#0B1F3A]">
                        <Building2
                          className="mt-0.5 h-4 w-4 shrink-0 text-teal-700"
                          aria-hidden="true"
                        />
                        <span>{prov.name}</span>
                      </h2>

                      <div className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-600">
                        <MapPin className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                        <span>
                          {prov.location.city}, {prov.location.state}, {prov.location.country}
                        </span>
                      </div>

                      <p className="mt-3 text-xs leading-relaxed text-slate-600">
                        {prov.overview}
                      </p>

                      {offered.length > 0 && (
                        <div className="mt-4 border-t border-slate-100 pt-3">
                          <div className="text-[11px] font-semibold text-slate-500">
                            Connected Programmes
                          </div>
                          <ul className="mt-1.5 space-y-2">
                            {offered.map((prog) => (
                              <li key={prog.id} className="text-xs">
                                <button
                                  type="button"
                                  onClick={() => onSelectProgramme(prog.id)}
                                  className="font-medium text-teal-700 hover:underline text-left"
                                >
                                  {prog.title}
                                </button>
                                <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-500">
                                  <ProgrammeCategoryLabel category={prog.category} />
                                  <span aria-hidden="true">·</span>
                                  <span>{prog.duration}</span>
                                </div>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs">
                      <span className="text-slate-500">Illustrative demonstration provider</span>
                      <button
                        type="button"
                        onClick={() => onExploreByProvider(prov.id)}
                        className="inline-flex items-center gap-1 font-semibold text-[#0B1F3A] hover:text-teal-700"
                      >
                        <span>Filter Programmes</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )
        ) : filteredHosts.length === 0 ? (
          <div className="mt-6 rounded-lg border border-slate-200 bg-white p-10 text-center">
            <h2 className="font-display text-lg font-semibold text-[#0B1F3A]">
              No experiential learning hosts matched your filters
            </h2>
            <button
              type="button"
              onClick={handleReset}
              className="mt-4 rounded-md bg-[#0B1F3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#132E53]"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredHosts.map((host) => {
              const oppCount = getEligiblePublicOpportunitiesForHost(
                host.id,
                customOpportunities,
                customRemunerations,
                customQualities
              ).length;
              return (
                <article
                  key={host.id}
                  className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-6"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span className="truncate">{host.organisationType}</span>
                      <span className="font-mono text-teal-700 tabular-nums shrink-0">
                        {oppCount} {oppCount === 1 ? 'paid opportunity' : 'paid opportunities'}
                      </span>
                    </div>

                    <h2 className="mt-2.5 flex items-start gap-2 font-display text-base font-semibold text-[#0B1F3A]">
                      <Building2
                        className="mt-0.5 h-4 w-4 shrink-0 text-teal-700"
                        aria-hidden="true"
                      />
                      <span>{host.name}</span>
                    </h2>

                    <p className="mt-1.5 text-xs font-medium text-slate-600">
                      {host.industry} · {host.location.city}, {host.location.state}
                    </p>

                    <p className="mt-3 text-xs leading-relaxed text-slate-600">
                      {host.description}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs">
                    <span className="text-slate-500">{host.evidence.verificationStatus}</span>
                    <button
                      type="button"
                      onClick={() => onSelectHost(host.id)}
                      className="inline-flex items-center gap-1 font-semibold text-teal-700 hover:underline"
                    >
                      <span>Open Host Profile</span>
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
