import React from 'react';
import { AlertTriangle, ArrowRight, Building2, Compass, Home } from 'lucide-react';
import { AppRoute } from '../types/programme';
import { InvalidRouteEntityKind, InvalidRouteReason } from '../utils/hashRouting';
import { Breadcrumb } from './Breadcrumb';

interface NotFoundViewProps {
  reason?: InvalidRouteReason;
  entityKind?: InvalidRouteEntityKind;
  onNavigate: (route: AppRoute) => void;
}

function getCopy(reason?: InvalidRouteReason, entityKind?: InvalidRouteEntityKind) {
  if (reason === 'malformed-encoding') {
    return {
      badge: 'Invalid Link Encoding',
      heading: 'This link appears to be malformed',
      description:
        'The web address contains invalid URL-encoded characters and cannot be read. This usually happens when a link is truncated or altered while being copied or shared.',
    };
  }
  if (reason === 'empty-parameter') {
    const label =
      entityKind === 'programme'
        ? 'programme identifier'
        : entityKind === 'opportunity'
        ? 'opportunity identifier'
        : entityKind === 'host'
        ? 'host organisation identifier'
        : entityKind === 'provider'
        ? 'provider identifier'
        : 'category slug';
    return {
      badge: 'Incomplete Link',
      heading: 'This link is missing required details',
      description: `The address did not include a valid ${label}. Use one of the verified directories below to locate the record you need.`,
    };
  }
  if (reason === 'invalid-category') {
    return {
      badge: 'Category Not Found',
      heading: 'We could not find that category',
      description:
        'The requested category does not match an active ProgMap programme or opportunity category. Browse the available categories below instead.',
    };
  }
  if (reason === 'record-not-found') {
    if (entityKind === 'programme') {
      return {
        badge: 'Programme Not Found',
        heading: 'This programme record could not be found',
        description:
          'No programme in the ProgMap registry matches the identifier in this link. It may have been mistyped or is no longer listed.',
      };
    }
    if (entityKind === 'opportunity') {
      return {
        badge: 'Opportunity Not Found',
        heading: 'This opportunity record could not be found',
        description:
          'No opportunity in the ProgMap registry matches the identifier in this link. Note that the public marketplace lists only verified, published paid external opportunities.',
      };
    }
    if (entityKind === 'host') {
      return {
        badge: 'Host Not Found',
        heading: 'This host organisation could not be found',
        description:
          'No host organisation in the ProgMap directory matches the identifier in this link.',
      };
    }
  }
  return {
    badge: 'Page Not Found',
    heading: 'We could not find the page you requested',
    description:
      'The link may be outdated, incomplete, or mistyped. Return to the homepage or explore ProgMap’s verified directories below.',
  };
}

export const NotFoundView: React.FC<NotFoundViewProps> = ({
  reason = 'unknown-route',
  entityKind,
  onNavigate,
}) => {
  const copy = getCopy(reason, entityKind);

  return (
    <div className="min-h-[70vh] bg-slate-50 pb-16">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
          <Breadcrumb
            items={[
              { label: 'Home', onClick: () => onNavigate('home') },
              { label: copy.badge },
            ]}
          />

          <div
            role="status"
            className="mt-6 rounded-lg border border-slate-200 bg-slate-50/70 p-6 sm:p-8"
          >
            <div className="flex items-start gap-3.5">
              <AlertTriangle
                className="mt-0.5 h-6 w-6 shrink-0 text-amber-700"
                aria-hidden="true"
              />
              <div>
                <p className="font-mono text-xs font-semibold text-amber-900">{copy.badge}</p>
                <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#0B1F3A] sm:text-3xl">
                  {copy.heading}
                </h1>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-700">
                  {copy.description}
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigate('home')}
                    className="inline-flex items-center gap-1.5 rounded-md bg-teal-700 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-teal-800"
                  >
                    <Home className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Return to Homepage</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('explore')}
                    className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-[#0B1F3A] transition-colors hover:border-teal-700 hover:text-teal-800"
                  >
                    <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Explore Programmes</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('experiential')}
                    className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-[#0B1F3A] transition-colors hover:border-teal-700 hover:text-teal-800"
                  >
                    <span>Browse Paid Opportunities</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('institutions')}
                    className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-[#0B1F3A] transition-colors hover:border-teal-700 hover:text-teal-800"
                  >
                    <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Institutions &amp; Hosts</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
