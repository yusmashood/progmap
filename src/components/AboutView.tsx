import React, { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { AppRoute } from '../types/programme';
import { Breadcrumb } from './Breadcrumb';
import { EditorialImage } from './EditorialImage';

interface AboutViewProps {
  focusSection?: string;
  onNavigate?: (route: AppRoute, sectionId?: string) => void;
}

const BENEFICIARY_GROUPS = [
  {
    title: 'Learners and families',
    points: [
      'Secondary school graduates exploring post-secondary options',
      'Current students seeking relevant paid industrial training or internships',
      'Working adults looking to upskill or earn professional credentials',
      'Parents and guidance counsellors supporting education decisions',
    ],
  },
  {
    title: 'Institutions and training providers',
    points: [
      'Universities, polytechnics, and colleges of education',
      'Technical colleges and vocational training centres',
      'Professional bodies and certifying organisations',
      'Independent digital and creative training providers',
    ],
  },
  {
    title: 'Employers and host organisations',
    points: [
      'Companies hosting paid SIWES attachments and internships',
      'Firms offering structured apprenticeships or graduate trainee tracks',
      'Research stations and project sponsors recruiting student contributors',
      'Hiring teams looking to understand what specific programmes teach',
    ],
  },
  {
    title: 'Education and workforce stakeholders',
    points: [
      'Quality assurance and curriculum development teams',
      'Sector associations aligning training with workplace skills',
      'Policy, research, and workforce development partners',
      'Career services offices tracking practical placement pathways',
    ],
  },
];

export const AboutView: React.FC<AboutViewProps> = ({ focusSection, onNavigate }) => {
  const [orgName, setOrgName] = useState('');
  const [contactName, setContactName] = useState('');
  const [email, setEmail] = useState('');
  const [stakeholderType, setStakeholderType] = useState('University / Polytechnic');
  const [message, setMessage] = useState('');
  const [formError, setFormError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (focusSection) {
      const el = document.getElementById(focusSection);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }, [focusSection]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orgName.trim() || !contactName.trim() || !email.trim() || !email.includes('@')) {
      setFormError(
        'Please provide your name, institution or organisation, and a valid email address.'
      );
      return;
    }
    setFormError('');
    setSubmitted(true);
  };

  return (
    <div className="bg-white pb-16">
      {/* What ProgMap Is (Header) */}
      <section id="mission" className="border-b border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <Breadcrumb
            items={[
              ...(onNavigate
                ? [{ label: 'Home', onClick: () => onNavigate('home') }]
                : [{ label: 'Home' }]),
              { label: 'About ProgMap' },
            ]}
            className="mb-5"
          />

          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <p className="text-sm font-medium text-teal-700">About ProgMap</p>
              <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0B1F3A] sm:text-4xl text-balance">
                Helping learners make informed education and career decisions
              </h1>
              <p className="mt-4 text-base leading-relaxed text-slate-700">
                ProgMap is a discovery and comparison platform that brings together educational
                programmes and paid external experiential learning opportunities in one clear,
                reliable place.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Built initially for Nigeria&apos;s post-secondary education and training
                landscape—spanning universities, polytechnics, colleges of education, technical and
                vocational centres, and professional bodies—ProgMap helps people see how a
                programme connects to real qualifications, skills, occupations, and workplace
                experience.
              </p>
            </div>
            <div className="lg:col-span-6">
              <EditorialImage
                src="/src/assets/images/institutional_lecture_hall_1794847621189.jpg"
                alt="Modern university library and collaborative study atrium"
                caption="Post-secondary academic learning environment"
                aspectClassName="aspect-[16/10]"
                loading="eager"
              />
            </div>
          </div>
        </div>
      </section>

      {/* The Problem, Mission & Vision */}
      <section
        id="problem-solution"
        className="border-b border-slate-200 bg-white py-14 lg:py-16"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#0B1F3A] sm:text-3xl text-balance">
              The problem ProgMap addresses
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-600">
              Choosing what and where to study is one of the most consequential decisions a learner
              or family makes. Yet reliable details about entry requirements, qualifications,
              duration, practical placements, skills developed, and real career pathways are often
              scattered across separate prospectuses, outdated web pages, or informal sources.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              At the same time, students looking for workplace experience such as SIWES attachments,
              internships, or apprenticeships struggle to find trustworthy external opportunities
              with clear expectations and transparent pay. ProgMap resolves both gaps by presenting
              consistent, comparable records with plain explanations.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-6 sm:p-7">
              <p className="text-xs font-semibold text-teal-700">Our mission</p>
              <h3 className="mt-2 font-display text-xl font-bold text-[#0B1F3A]">
                Make education pathways transparent and comparable
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                Give every learner straightforward access to accurate programme information,
                side-by-side comparison tools, and verified paid external experiential learning
                opportunities—free from marketing hype or guesswork.
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-6 sm:p-7">
              <p className="text-xs font-semibold text-teal-700">Our vision</p>
              <h3 className="mt-2 font-display text-xl font-bold text-[#0B1F3A]">
                A connected bridge between education and the world of work
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                An education and training ecosystem where institutions describe their programmes
                clearly, employers reward learners fairly for practical workplace placements, and
                individuals can chart confident paths from study to meaningful work.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How Programme Discovery & Opportunity Discovery Work */}
      <section className="border-b border-slate-200 bg-slate-50 py-14 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#0B1F3A] sm:text-3xl text-balance">
              How ProgMap&apos;s two core services work
            </h2>
            <p className="mt-2.5 text-base leading-relaxed text-slate-600">
              Both discovery services work independently and together, so you can start with a
              course of study or start with a practical career opportunity.
            </p>
          </div>

          <div className="mt-10 grid gap-8 lg:grid-cols-2">
            <div className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-7">
              <div>
                <p className="font-mono text-xs font-medium text-teal-700">01. Programmes</p>
                <h3 className="mt-2 font-display text-xl font-bold text-[#0B1F3A]">
                  How programme discovery works
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  Every programme is presented in a consistent profile covering the offering
                  institution, institution type, qualification awarded, study mode, location,
                  duration, core subjects, skills developed, related occupations, and any required
                  practical component.
                </p>
                <ul className="mt-5 space-y-2.5 text-sm text-slate-700">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
                    <span>Search by programme title, institution, skill, occupation, or qualification.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
                    <span>Filter by institution grouping, category, study mode, location, and duration.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
                    <span>Compare up to four programmes side by side before applying.</span>
                  </li>
                </ul>
              </div>
              {onNavigate && (
                <div className="mt-7 border-t border-slate-100 pt-5">
                  <button
                    type="button"
                    onClick={() => onNavigate('explore')}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-md bg-[#0B1F3A] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#132E53]"
                  >
                    <span>Explore Programmes</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>

            <div className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-7">
              <div>
                <p className="font-mono text-xs font-medium text-teal-700">02. Opportunities</p>
                <h3 className="mt-2 font-display text-xl font-bold text-[#0B1F3A]">
                  How opportunity discovery works
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  ProgMap&apos;s public Opportunities listing focuses exclusively on externally
                  hosted experiential learning opportunities that offer confirmed direct monetary
                  compensation—such as monthly stipends, wages, salaries, or fixed project
                  payments.
                </p>
                <ul className="mt-5 space-y-2.5 text-sm text-slate-700">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
                    <span>Browse by category, including SIWES, internships, apprenticeships, and paid projects.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
                    <span>Inspect compensation amount, payment frequency, host organisation, eligibility, and deadlines upfront.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
                    <span>Unpaid, reimbursement-only, or in-kind arrangements are never shown in public opportunity listings.</span>
                  </li>
                </ul>
              </div>
              {onNavigate && (
                <div className="mt-7 border-t border-slate-100 pt-5">
                  <button
                    type="button"
                    onClick={() => onNavigate('experiential')}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-md bg-teal-700 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-800"
                  >
                    <span>Discover Opportunities</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Who Benefits from ProgMap */}
      <section
        id="market-context"
        className="border-b border-slate-200 bg-white py-14 lg:py-16"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#0B1F3A] sm:text-3xl text-balance">
              Who benefits from ProgMap
            </h2>
            <p className="mt-2.5 text-base leading-relaxed text-slate-600">
              ProgMap serves learners first, while giving educational institutions, employers, and
              sector partners a shared, consistent way to communicate learning opportunities.
            </p>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {BENEFICIARY_GROUPS.map((group) => (
              <div
                key={group.title}
                className="rounded-lg border border-slate-200 bg-slate-50/70 p-6"
              >
                <h3 className="font-display text-base font-semibold text-[#0B1F3A]">
                  {group.title}
                </h3>
                <ul className="mt-3.5 space-y-2 text-sm leading-relaxed text-slate-600">
                  {group.points.map((pt) => (
                    <li key={pt} className="border-t border-slate-200/70 pt-2 first:border-t-0 first:pt-0">
                      {pt}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How Institutions & Providers Relate + Trust & Governance */}
      <section
        id="trust-governance"
        className="border-b border-slate-200 bg-slate-50 py-14 lg:py-16"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#0B1F3A] sm:text-3xl text-balance">
              How institutions and opportunity providers relate to ProgMap
            </h2>
            <p className="mt-2.5 text-base leading-relaxed text-slate-600">
              ProgMap is an independent information platform—not a university, accrediting body, or
              recruitment agency. We keep institutional roles and external host roles clearly
              distinct so learners always know who awards a qualification and who hosts a
              placement.
            </p>
          </div>

          <div className="mt-10 grid gap-8 md:grid-cols-3">
            <div className="rounded-lg border border-slate-200 bg-white p-6">
              <h3 className="font-display text-base font-semibold text-[#0B1F3A]">
                01. Programme Providers
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                Universities, polytechnics, colleges of education, TVET centres, and professional
                bodies own and teach their programmes. A programme may require practical training
                (such as SIWES or clinical practice) without guaranteeing an external vacancy.
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-6">
              <h3 className="font-display text-base font-semibold text-[#0B1F3A]">
                02. External Host Organisations
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                Employers and host organisations publish and supervise external experiential
                learning placements. To appear publicly in Opportunities, the host must confirm
                direct monetary compensation, duration, supervision, and eligibility details.
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-6">
              <h3 className="font-display text-base font-semibold text-[#0B1F3A]">
                03. Transparent Sources &amp; Verification
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                Every record shows its source and review status clearly—separating verified
                information from provider-declared details or illustrative demonstration records,
                and showing honest empty states when no verified listings exist.
              </p>
            </div>
          </div>

          <p className="mt-6 text-xs leading-relaxed text-slate-600">
            Note on current coverage: National institutional onboarding is planned in phases and is
            not yet live in this preview. All current records are clearly marked demonstration data.
          </p>
        </div>
      </section>

      {/* Institutional Participation & Contact Form */}
      <section
        id="institutional-participation"
        className="border-b border-slate-200 bg-white py-14 lg:py-16"
      >
        <div id="contact" className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <h2 className="font-display text-2xl font-bold text-[#0B1F3A]">
              Institutional participation and contact
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Universities, polytechnics, technical colleges, vocational and private training
              providers, professional bodies, and employers offering paid placements can register
              interest in contributing verified information to ProgMap.
            </p>

            <dl className="mt-6 space-y-4 border-t border-slate-200 pt-6 text-sm">
              <div>
                <dt className="text-xs font-semibold text-slate-500">Educational institutions</dt>
                <dd className="mt-1 text-slate-800">
                  Share accurate programme profiles, entry criteria, qualifications, and practical
                  learning requirements.
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-slate-500">Employers and host partners</dt>
                <dd className="mt-1 text-slate-800">
                  List paid SIWES placements, internships, apprenticeships, and project roles with
                  transparent compensation terms.
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-slate-500">General enquiries</dt>
                <dd className="mt-1 font-mono text-xs text-teal-700">
                  partnerships@progmap.example (Demo contact)
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-6 sm:p-8 lg:col-span-7">
            {submitted ? (
              <div className="py-6">
                <div className="flex items-center gap-2 text-teal-700">
                  <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                  <h3 className="font-display text-lg font-semibold text-[#0B1F3A]">
                    Participation request recorded (Demo)
                  </h3>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Thank you, <span className="font-medium text-slate-900">{contactName}</span>. Your
                  demonstration enquiry for{' '}
                  <span className="font-medium text-slate-900">{orgName}</span> ({stakeholderType})
                  has been recorded locally in this browser session.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setOrgName('');
                    setContactName('');
                    setEmail('');
                    setMessage('');
                  }}
                  className="mt-5 inline-flex min-h-[42px] items-center rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                >
                  Submit Another Request
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <h3 className="font-display text-lg font-semibold text-[#0B1F3A]">
                  Submit an institutional or partner enquiry
                </h3>

                {formError && (
                  <div
                    role="alert"
                    className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800"
                  >
                    {formError}
                  </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Your name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder="e.g. Dr. Amina Bello"
                      className="mt-1.5 h-11 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-teal-700"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Work email
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@institution.edu.ng"
                      className="mt-1.5 h-11 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-teal-700"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="org-name"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Institution or organisation
                    </label>
                    <input
                      id="org-name"
                      type="text"
                      value={orgName}
                      onChange={(e) => setOrgName(e.target.value)}
                      placeholder="Organisation name"
                      className="mt-1.5 h-11 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-teal-700"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="stakeholder-type"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Organisation type
                    </label>
                    <select
                      id="stakeholder-type"
                      value={stakeholderType}
                      onChange={(e) => setStakeholderType(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-teal-700"
                    >
                      <option value="University / Polytechnic">University / Polytechnic</option>
                      <option value="College of Education">College of Education</option>
                      <option value="TVET / Occupational Training Provider">
                        TVET / Occupational Training Provider
                      </option>
                      <option value="Professional Body / Certifying Organisation">
                        Professional Body / Certifying Organisation
                      </option>
                      <option value="Employer / Paid Placement Host">
                        Employer / Paid Placement Host
                      </option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="inquiry-message"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Programmes or placement scope
                  </label>
                  <textarea
                    id="inquiry-message"
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Briefly describe your programmes, paid placements, or enquiry..."
                    className="mt-1.5 w-full rounded-md border border-slate-300 bg-white p-3 text-sm text-slate-900 focus:border-teal-700"
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-[#0B1F3A] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#132E53]"
                >
                  Submit Participation Enquiry
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Privacy & Terms Summary */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2">
          <div id="privacy">
            <h2 className="font-display text-lg font-semibold text-[#0B1F3A]">Privacy Notice</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              This ProgMap preview runs entirely in your browser using structured demonstration
              records. No personal learner accounts are required, and form submissions stay local
              to your current browser session.
            </p>
          </div>
          <div id="terms">
            <h2 className="font-display text-lg font-semibold text-[#0B1F3A]">
              Terms &amp; Data Attribution
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Programme records, fee ranges, accreditation references, opportunity listings, and
              cohort outcomes shown in this preview are clearly labelled demonstration records.
              Prospective applicants should always verify official entry criteria and regulatory
              status directly with the relevant institution or statutory body.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
