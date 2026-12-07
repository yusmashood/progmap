import React from 'react';
import { ArrowRight, Info } from 'lucide-react';
import {
  Credential,
  Programme,
  ProgrammeCredentialRelationship,
} from '../../types/programme';

interface CredentialsSectionProps {
  programme: Programme;
  credentialRelationships: {
    relationship: ProgrammeCredentialRelationship;
    credential: Credential;
  }[];
  onExploreCredential: (credentialName: string) => void;
  onExploreProvider: (providerName: string) => void;
}

export const CredentialsSection: React.FC<CredentialsSectionProps> = ({
  programme,
  credentialRelationships,
  onExploreCredential,
  onExploreProvider,
}) => {
  const isEducationalCategory = programme.category === 'Educational Programmes';
  const additionalCredentials = credentialRelationships.filter(
    (item) => item.credential && item.credential.category !== 'Educational Qualification'
  );

  return (
    <div id="section-credentials" className="space-y-8">
      {/* Section C: Educational Qualification */}
      <section className="rounded-lg border border-slate-200 bg-white p-6 sm:p-8">
        <div className="border-b border-slate-100 pb-4">
          <p className="text-xs font-medium text-teal-700">Section C · Academic Award</p>
          <h2 className="mt-1 font-display text-xl font-semibold text-[#0B1F3A]">
            Educational Qualification
          </h2>
        </div>

        {isEducationalCategory ? (
          <dl className="mt-5 grid gap-5 sm:grid-cols-2 text-sm">
            <div>
              <dt className="text-xs font-medium text-slate-500">Expected Educational Award</dt>
              <dd className="mt-1 font-semibold text-[#0B1F3A]">{programme.awardOrCredential}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">Awarding Institution (Demo)</dt>
              <dd className="mt-1">
                <button
                  type="button"
                  onClick={() => onExploreProvider(programme.providerName)}
                  className="text-left font-semibold text-teal-700 hover:underline"
                >
                  {programme.providerName}
                </button>
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">Qualification Level</dt>
              <dd className="mt-1 font-medium text-slate-900">
                {programme.qualificationLevel ?? 'Not specified'}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">Completion Requirements</dt>
              <dd className="mt-1 leading-relaxed text-slate-700">
                {programme.educationalCompletionRequirements ??
                  'Satisfactory completion of required academic credits and assessments (Illustrative).'}
              </dd>
            </div>
            {programme.academicProgressionOptions &&
              programme.academicProgressionOptions.length > 0 && (
                <div className="sm:col-span-2 border-t border-slate-100 pt-4">
                  <dt className="text-xs font-medium text-slate-500">
                    Applicable Academic Progression Opportunities
                  </dt>
                  <dd className="mt-1.5 text-slate-700">
                    {programme.academicProgressionOptions.join(' · ')}
                  </dd>
                </div>
              )}
          </dl>
        ) : (
          <div className="mt-5 flex items-start gap-3 rounded-md border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
            <div>
              <p className="font-semibold text-[#0B1F3A]">
                Not an Academic Degree / Formal Educational Qualification Track
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                This programme is classified under{' '}
                <strong className="text-slate-800">{programme.category}</strong> rather than{' '}
                <strong className="text-slate-800">Educational Programmes</strong>. Its primary
                credential outcomes are occupational, professional, or skills-based certifications
                detailed below.
              </p>
            </div>
          </div>
        )}
      </section>

      {/* Section D: Additional Certifications and Professional Credentials */}
      <section className="rounded-lg border border-slate-200 bg-white p-6 sm:p-8">
        <div className="border-b border-slate-100 pb-4">
          <p className="text-xs font-medium text-teal-700">
            Section D · Multi-Credential Pathways
          </p>
          <h2 className="mt-1 font-display text-xl font-semibold text-[#0B1F3A]">
            Additional Certifications and Professional Credentials
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            A single programme may connect to multiple credentials—including NSQ/NSQF-aligned
            awards, industry certifications, and professional body recognition. ProgMap clearly
            distinguishes official programme requirements from ProgMap illustrative policy designs
            and optional pathways.
          </p>
        </div>

        {additionalCredentials.length > 0 ? (
          <div className="mt-6 space-y-4">
            {additionalCredentials.map(({ relationship, credential }) => (
              <article
                key={relationship.id}
                className="rounded-md border border-slate-200 bg-slate-50/50 p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-mono font-medium text-teal-800">
                    {credential.category}
                  </span>
                  <span className="font-medium text-[#0B1F3A]">
                    {relationship.obligation} · {relationship.mandateOrigin}
                  </span>
                </div>

                <h3 className="mt-2 font-display text-base font-semibold text-[#0B1F3A]">
                  {credential.name}
                </h3>

                <dl className="mt-4 grid gap-4 border-t border-slate-200/80 pt-4 text-xs sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <dt className="text-slate-500">Issuing / Awarding Organisation</dt>
                    <dd className="mt-0.5 font-medium text-slate-900">
                      {credential.awardingOrganisation}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Awarding Arrangement</dt>
                    <dd className="mt-0.5 font-medium text-slate-900">{relationship.awardedBy}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Qualification / Certification Level</dt>
                    <dd className="mt-0.5 font-medium text-slate-900">
                      {credential.level ?? 'Not specified'}
                    </dd>
                  </div>
                  <div className="sm:col-span-2 lg:col-span-3">
                    <dt className="text-slate-500">Completion / Assessment Requirements</dt>
                    <dd className="mt-0.5 text-slate-700">{relationship.assessmentRequirement}</dd>
                  </div>
                  <div className="sm:col-span-2 lg:col-span-3">
                    <dt className="text-slate-500">Relationship to Programme</dt>
                    <dd className="mt-0.5 text-slate-700">{relationship.relationshipSummary}</dd>
                  </div>
                </dl>

                <div className="mt-4 border-t border-slate-200/80 pt-3">
                  <button
                    type="button"
                    onClick={() => onExploreCredential(credential.name)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 hover:underline"
                  >
                    <span>Explore programmes connected to this credential</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="mt-5 text-sm text-slate-600">
            No additional external skills-based or professional certifications are currently linked
            to this demonstration record beyond its primary qualification.
          </p>
        )}
      </section>
    </div>
  );
};
