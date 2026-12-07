import React from 'react';
import { AppRoute } from '../types/programme';

interface FooterProps {
  onNavigate: (route: AppRoute, sectionId?: string) => void;
  hasFloatingTray?: boolean;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, hasFloatingTray = false }) => {
  return (
    <footer
      className={`border-t border-slate-200 bg-slate-50 text-slate-700 ${
        hasFloatingTray ? 'pb-20 sm:pb-16' : ''
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="font-display text-lg font-bold tracking-tight text-[#0B1F3A]">
              ProgMap
            </div>
            <p className="mt-1 text-xs font-medium text-teal-700">
              Educational Programmes and Learning Opportunities Data Platform
            </p>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-600">
              ProgMap is a connected educational programmes and learning opportunities information
              platform designed to improve the discovery, understanding, comparison and
              interoperability of educational programmes, experiential learning opportunities,
              skills, occupations, credentials and learner outcomes.
            </p>
            <p className="mt-4 text-xs leading-relaxed text-slate-500">
              Demonstration Notice: Programme listings, fee ranges, accreditation references, and
              cohort outcomes shown in this interactive demonstration are clearly labelled
              illustrative demonstration records and do not represent live institutional
              endorsements.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            <div>
              <h2 className="font-display text-sm font-semibold text-[#0B1F3A]">Platform</h2>
              <ul className="mt-3 space-y-2.5 text-sm">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('explore')}
                    className="text-slate-600 hover:text-[#0B1F3A] transition-colors"
                  >
                    Programmes
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('institutions')}
                    className="text-slate-600 hover:text-[#0B1F3A] transition-colors"
                  >
                    Institutions
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('experiential')}
                    className="text-slate-600 hover:text-[#0B1F3A] transition-colors"
                  >
                    Opportunities
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('skills')}
                    className="text-slate-600 hover:text-[#0B1F3A] transition-colors"
                  >
                    Skills &amp; Occupations
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('credentials')}
                    className="text-slate-600 hover:text-[#0B1F3A] transition-colors"
                  >
                    Credentials
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('compare')}
                    className="text-slate-600 hover:text-[#0B1F3A] transition-colors"
                  >
                    Compare Programmes
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('outcomes')}
                    className="text-slate-600 hover:text-[#0B1F3A] transition-colors"
                  >
                    Programme Outcomes
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="font-display text-sm font-semibold text-[#0B1F3A]">Organisation</h2>
              <ul className="mt-3 space-y-2.5 text-sm">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('about', 'mission')}
                    className="text-slate-600 hover:text-[#0B1F3A] transition-colors"
                  >
                    About ProgMap
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('investor-demo')}
                    className="text-slate-600 hover:text-[#0B1F3A] transition-colors"
                  >
                    Investor Demo
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('about', 'institutional-participation')}
                    className="text-slate-600 hover:text-[#0B1F3A] transition-colors"
                  >
                    Institutional Participation
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('about', 'contact')}
                    className="text-slate-600 hover:text-[#0B1F3A] transition-colors"
                  >
                    Contact
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="font-display text-sm font-semibold text-[#0B1F3A]">Governance</h2>
              <ul className="mt-3 space-y-2.5 text-sm">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('about', 'trust-governance')}
                    className="text-slate-600 hover:text-[#0B1F3A] transition-colors"
                  >
                    Trust &amp; Verification
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('about', 'privacy')}
                    className="text-slate-600 hover:text-[#0B1F3A] transition-colors"
                  >
                    Privacy
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('about', 'terms')}
                    className="text-slate-600 hover:text-[#0B1F3A] transition-colors"
                  >
                    Terms
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} ProgMap. All rights reserved.</p>
          <p>Educational Programmes &amp; Learning Opportunities Data Platform · Nigeria &amp; International Pathways</p>
        </div>
      </div>
    </footer>
  );
};
