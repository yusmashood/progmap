import {
  Competency,
  Credential,
  Industry,
  Occupation,
  ProgrammeProvider,
  Skill,
} from '../types/programme';

export const PROVIDERS: Record<string, ProgrammeProvider> = {
  'prov-lmut-01': {
    id: 'prov-lmut-01',
    name: 'Lagos Metropolitan University of Technology (Demo Institution)',
    providerType: 'University (Illustrative Demo)',
    location: { city: 'Yaba', state: 'Lagos', country: 'Nigeria' },
    overview:
      'Illustrative urban technological university model offering undergraduate and postgraduate computing and engineering degrees.',
    isDemonstrationData: true,
  },
  'prov-yap-02': {
    id: 'prov-yap-02',
    name: 'Yaba Applied Polytechnic (Demo Institution)',
    providerType: 'Polytechnic (Illustrative Demo)',
    location: { city: 'Sabo-Yaba', state: 'Lagos', country: 'Nigeria' },
    overview:
      'Illustrative polytechnic model delivering National Diploma and Higher National Diploma engineering technology programmes.',
    isDemonstrationData: true,
  },
  'prov-kpc-03': {
    id: 'prov-kpc-03',
    name: 'Kaduna Polytechnic of Commerce (Demo Institution)',
    providerType: 'Polytechnic (Illustrative Demo)',
    location: { city: 'Tudun Wada', state: 'Kaduna', country: 'Nigeria' },
    overview:
      'Illustrative commercial polytechnic focused on business administration, accounting foundations, and enterprise operations.',
    isDemonstrationData: true,
  },
  'prov-kfce-04': {
    id: 'prov-kfce-04',
    name: 'Kano College of Teacher Education (Demo Institution)',
    providerType: 'College of Education (Illustrative Demo)',
    location: { city: 'Gwale', state: 'Kano', country: 'Nigeria' },
    overview:
      'Illustrative teacher education college preparing STEM and digital literacy educators.',
    isDemonstrationData: true,
  },
  'prov-ehsu-05': {
    id: 'prov-ehsu-05',
    name: 'Enugu Health Sciences University (Demo Institution)',
    providerType: 'University (Illustrative Demo)',
    location: { city: 'Independence Layout', state: 'Enugu', country: 'Nigeria' },
    overview:
      'Illustrative health sciences university supporting postgraduate public health and epidemiology training.',
    isDemonstrationData: true,
  },
  'prov-asbe-06': {
    id: 'prov-asbe-06',
    name: 'Abuja School of Built Environment (Demo Institution)',
    providerType: 'University Faculty (Illustrative Demo)',
    location: { city: 'Garki', state: 'FCT Abuja', country: 'Nigeria' },
    overview:
      'Illustrative built environment school offering digital construction management and BIM postgraduate programmes.',
    isDemonstrationData: true,
  },
  'prov-iuaf-07': {
    id: 'prov-iuaf-07',
    name: 'Ibadan University of Agriculture & Food Systems (Demo Institution)',
    providerType: 'Research University (Illustrative Demo)',
    location: { city: 'Ibadan', state: 'Oyo', country: 'Nigeria' },
    overview:
      'Illustrative agricultural research university conducting doctoral work in climate-resilient agronomy and food systems.',
    isDemonstrationData: true,
  },
  'prov-irsa-08': {
    id: 'prov-irsa-08',
    name: 'Ikeja Renewable Skills Academy (Demo Provider)',
    providerType: 'Occupational & Technical Training Centre (Illustrative Demo)',
    location: { city: 'Ikeja', state: 'Lagos', country: 'Nigeria' },
    overview:
      'Illustrative occupational training provider delivering hands-on solar PV and microgrid installation training.',
    isDemonstrationData: true,
  },
  'prov-lcmg-09': {
    id: 'prov-lcmg-09',
    name: 'Lekki Creative & Media Guild (Demo Provider)',
    providerType: 'Creative & Digital Training Studio (Illustrative Demo)',
    location: { city: 'Lekki', state: 'Lagos', country: 'Nigeria' },
    overview:
      'Illustrative digital marketing and creative production academy serving Nigeria’s creative industries.',
    isDemonstrationData: true,
  },
  'prov-iaih-10': {
    id: 'prov-iaih-10',
    name: 'Ibadan Agricultural Innovation Hub (Demo Provider)',
    providerType: 'Agri-Tech Skills Centre (Illustrative Demo)',
    location: { city: 'Ibadan', state: 'Oyo', country: 'Nigeria' },
    overview:
      'Illustrative practical agricultural hub running demonstration greenhouse and solar drip irrigation cohorts.',
    isDemonstrationData: true,
  },
  'prov-nifp-11': {
    id: 'prov-nifp-11',
    name: 'Nigerian Institute of Financial Practice Academy (Demo Body)',
    providerType: 'Professional Body Tuition & Pathway Provider (Illustrative Demo)',
    location: { city: 'Wuse II', state: 'FCT Abuja', country: 'Nigeria' },
    overview:
      'Illustrative professional accountancy tuition and audit simulation centre aligned with chartered pathways.',
    isDemonstrationData: true,
  },
  'prov-phep-12': {
    id: 'prov-phep-12',
    name: 'Port Harcourt Engineering Practice Centre (Demo Body)',
    providerType: 'Professional Engineering Mentorship Centre (Illustrative Demo)',
    location: { city: 'Port Harcourt', state: 'Rivers', country: 'Nigeria' },
    overview:
      'Illustrative mentorship centre helping graduate engineers compile technical logs for statutory registration.',
    isDemonstrationData: true,
  },
  'prov-eahn-13': {
    id: 'prov-eahn-13',
    name: 'Enugu Allied Health & Nursing Practice Centre (Demo Body)',
    providerType: 'Clinical Practice & Professional College (Illustrative Demo)',
    location: { city: 'Enugu', state: 'Enugu', country: 'Nigeria' },
    overview:
      'Illustrative clinical advancement centre focused on maternal, neonatal, and primary healthcare nursing practice.',
    isDemonstrationData: true,
  },
  'prov-vicc-14': {
    id: 'prov-vicc-14',
    name: 'Victoria Island Cloud Capability Studio (Demo Provider)',
    providerType: 'Industry Certification Academy (Illustrative Demo)',
    location: { city: 'Victoria Island', state: 'Lagos', country: 'Nigeria' },
    overview:
      'Illustrative digital certification academy preparing learners for cloud architecture, data analytics, and FinTech compliance.',
    isDemonstrationData: true,
  },
  'prov-oita-15': {
    id: 'prov-oita-15',
    name: 'Agbara Industrial Technical Assessment Centre (Demo Provider)',
    providerType: 'TVET & NSQ Assessment Centre (Illustrative Demo)',
    location: { city: 'Agbara', state: 'Ogun', country: 'Nigeria' },
    overview:
      'Illustrative industrial assessment centre preparing manufacturing technicians for NSQ mechatronics portfolios.',
    isDemonstrationData: true,
  },
};

export const SKILLS: Record<string, Skill> = {
  'skill-ts-api': {
    id: 'skill-ts-api',
    name: 'Programming & Backend API Architecture',
    domain: 'Software Engineering',
    description: 'Writing maintainable server-side code, REST/JSON APIs, and modular application logic.',
  },
  'skill-sql-data': {
    id: 'skill-sql-data',
    name: 'Data Analysis & SQL Modelling',
    domain: 'Data & Analytics',
    description: 'Querying relational databases, structuring schemas, and analysing transactional datasets.',
  },
  'skill-cloud-cicd': {
    id: 'skill-cloud-cicd',
    name: 'Cloud Infrastructure & CI/CD',
    domain: 'Cloud Operations',
    description: 'Provisioning cloud compute/networking resources and automating build-test deployment pipelines.',
  },
  'skill-qa-testing': {
    id: 'skill-qa-testing',
    name: 'Automated Software Testing',
    domain: 'Quality Assurance',
    description: 'Writing unit, integration, and regression tests to validate software behaviour.',
  },
  'skill-power-dist': {
    id: 'skill-power-dist',
    name: 'Electrical Installation & Power Distribution',
    domain: 'Power Systems',
    description: 'Wiring distribution panels, switchgear protection, earthing, and load balancing.',
  },
  'skill-plc-diag': {
    id: 'skill-plc-diag',
    name: 'Industrial PLC Diagnostics',
    domain: 'Automation Systems',
    description: 'Programming ladder logic and tracing I/O sensor faults on automated factory lines.',
  },
  'skill-solar-sizing': {
    id: 'skill-solar-sizing',
    name: 'Solar PV Sizing & Load Auditing',
    domain: 'Renewable Energy',
    description: 'Measuring site energy demand and sizing solar arrays, MPPT controllers, and battery storage.',
  },
  'skill-inverter-comm': {
    id: 'skill-inverter-comm',
    name: 'Hybrid Inverter & LiFePO4 Commissioning',
    domain: 'Power Electronics',
    description: 'Installing, configuring, and testing commercial hybrid inverters and lithium battery banks.',
  },
  'skill-bookkeeping': {
    id: 'skill-bookkeeping',
    name: 'Operational Budgeting & Bookkeeping',
    domain: 'Business Finance',
    description: 'Recording cash-flow ledgers, petty cash reconciliations, and departmental budgets.',
  },
  'skill-procurement': {
    id: 'skill-procurement',
    name: 'Office Administration & Procurement',
    domain: 'Operations',
    description: 'Coordinating vendor quotations, inventory logs, and administrative workflows.',
  },
  'skill-math-pedagogy': {
    id: 'skill-math-pedagogy',
    name: 'Mathematics Pedagogy & Curriculum Design',
    domain: 'Education',
    description: 'Structuring quantitative lesson plans and diagnostic numeracy exercises.',
  },
  'skill-epidemiology': {
    id: 'skill-epidemiology',
    name: 'Epidemiological Surveillance & Study Design',
    domain: 'Public Health',
    description: 'Designing community health surveys and interpreting disease incidence indicators.',
  },
  'skill-biostats': {
    id: 'skill-biostats',
    name: 'Biostatistics (R / SPSS)',
    domain: 'Quantitative Health',
    description: 'Running statistical regressions and survival/coverage analyses on health data.',
  },
  'skill-bim-3d': {
    id: 'skill-bim-3d',
    name: 'BIM 3D Coordination & Clash Detection',
    domain: 'Digital Construction',
    description: 'Integrating architectural, structural, and MEP 3D models to detect pre-build clashes.',
  },
  'skill-proj-mgmt': {
    id: 'skill-proj-mgmt',
    name: 'Project Management & Cost Control',
    domain: 'Project Controls',
    description: 'Managing schedules, quantity take-offs, interim certificates, and variation claims.',
  },
  'skill-agronomy': {
    id: 'skill-agronomy',
    name: 'Agronomic Experimental Design',
    domain: 'Agricultural Science',
    description: 'Designing multi-season replicated field trials for soil and crop resilience.',
  },
  'skill-irrigation': {
    id: 'skill-irrigation',
    name: 'Solar Drip Irrigation Design & Maintenance',
    domain: 'Agri-Engineering',
    description: 'Sizing solar pumps, emitters, filtration units, and fertigation schedules.',
  },
  'skill-digital-mkt': {
    id: 'skill-digital-mkt',
    name: 'Digital Marketing & Paid Media',
    domain: 'Digital Growth',
    description: 'Planning search, social, and retention campaigns with measurable conversion attribution.',
  },
  'skill-ipsas-ifrs': {
    id: 'skill-ipsas-ifrs',
    name: 'IPSAS & IFRS Financial Reporting',
    domain: 'Accounting & Governance',
    description: 'Preparing statutory public sector and corporate financial statements.',
  },
  'skill-internal-audit': {
    id: 'skill-internal-audit',
    name: 'Risk-Based Internal Audit Execution',
    domain: 'Assurance',
    description: 'Testing internal controls, sampling transactions, and documenting audit findings.',
  },
  'skill-hse-ptw': {
    id: 'skill-hse-ptw',
    name: 'HSE & Permit-to-Work Governance',
    domain: 'Industrial Safety',
    description: 'Executing lockout-tagout, hazard analysis, and site safety compliance checks.',
  },
  'skill-clinical-triage': {
    id: 'skill-clinical-triage',
    name: 'Clinical Triage & Maternal Care',
    domain: 'Clinical Nursing',
    description: 'Conducting rapid patient triage, antenatal assessment, and emergency escalation.',
  },
  'skill-aml-kyc': {
    id: 'skill-aml-kyc',
    name: 'Transaction Fraud & AML Detection',
    domain: 'FinTech Risk',
    description: 'Applying KYC/AML thresholds to identify suspicious payment patterns.',
  },
};

export const COMPETENCIES: Record<string, Competency> = {
  'comp-sys-design': {
    id: 'comp-sys-design',
    name: 'Production Software Delivery & Technical Judgement',
    domain: 'Software Engineering',
    standardDescription:
      'Integrated ability to translate ambiguous business requirements into secure, tested, and maintainable production software systems.',
  },
  'comp-power-safety': {
    id: 'comp-power-safety',
    name: 'Safe High/Low-Voltage Commissioning & Fault Recovery',
    domain: 'Electrical & Energy Practice',
    standardDescription:
      'Consistent application of electrical codes, earthing standards, and diagnostic judgement under live commercial or industrial site conditions.',
  },
  'comp-audit-ethics': {
    id: 'comp-audit-ethics',
    name: 'Independent Statutory Assurance & Ethical Judgement',
    domain: 'Financial Governance',
    standardDescription:
      'Applying accounting standards and professional scepticism to verify financial records and escalate control weaknesses.',
  },
  'comp-ops-coord': {
    id: 'comp-ops-coord',
    name: 'Operational Workflow & Stakeholder Coordination',
    domain: 'Business Operations',
    standardDescription:
      'Coordinating budgets, inventory records, vendors, and team deliverables reliably against organisational timelines.',
  },
  'comp-inclusive-teach': {
    id: 'comp-inclusive-teach',
    name: 'Diagnostic Classroom Instruction & Learner Support',
    domain: 'Education Practice',
    standardDescription:
      'Adapting STEM instruction to mixed-ability classrooms while maintaining rigorous formative assessment records.',
  },
  'comp-health-evidence': {
    id: 'comp-health-evidence',
    name: 'Evidence-Based Public Health Decision-Making',
    domain: 'Public Health Practice',
    standardDescription:
      'Synthesising epidemiological data, ethical protocols, and resource constraints into actionable community health interventions.',
  },
  'comp-clinical-safety': {
    id: 'comp-clinical-safety',
    name: 'Patient-Centred Clinical Escalation & Infection Control',
    domain: 'Clinical Nursing',
    standardDescription:
      'Exercising calm clinical judgement during maternal and acute triage while enforcing sterile ward governance.',
  },
  'comp-built-governance': {
    id: 'comp-built-governance',
    name: 'Multi-Discipline Construction Governance & Cost Discipline',
    domain: 'Built Environment',
    standardDescription:
      'Balancing structural tolerances, BIM coordination, contractual fairness, and site safety across complex builds.',
  },
  'comp-agri-steward': {
    id: 'comp-agri-steward',
    name: 'Climate-Resilient Production & Post-Harvest Stewardship',
    domain: 'Food Systems',
    standardDescription:
      'Managing water, soil fertility, and harvest cold-chain constraints to protect both crop yield and commercial margin.',
  },
  'comp-cloud-reliability': {
    id: 'comp-cloud-reliability',
    name: 'Resilient Cloud Architecture & Cost Governance',
    domain: 'Cloud Operations',
    standardDescription:
      'Designing fault-tolerant infrastructure while weighing security boundaries, latency, and recurring cloud spend.',
  },
  'comp-growth-strategy': {
    id: 'comp-growth-strategy',
    name: 'Data-Driven Campaign Execution & Brand Stewardship',
    domain: 'Digital Marketing',
    standardDescription:
      'Balancing creative messaging quality with disciplined budget allocation and attribution testing.',
  },
  'comp-risk-reporting': {
    id: 'comp-risk-reporting',
    name: 'Reproducible Data Auditing & Regulatory Escalation',
    domain: 'FinTech & Data Compliance',
    standardDescription:
      'Validating data integrity and translating technical anomaly signals into clear compliance decisions.',
  },
};

export const CREDENTIALS: Record<string, Credential> = {
  'cred-bsc-cs': {
    id: 'cred-bsc-cs',
    name: 'Bachelor of Science (B.Sc.) Honours in Computer Science',
    category: 'Educational Qualification',
    awardingOrganisation: 'Lagos Metropolitan University of Technology (Demo Institution)',
    level: "Bachelor's Degree (Undergraduate)",
    overview: 'Four-year undergraduate honours degree in computing and software systems (Illustrative).',
    isDemonstrationData: true,
  },
  'cred-hnd-ee': {
    id: 'cred-hnd-ee',
    name: 'Higher National Diploma (HND) in Electrical Engineering',
    category: 'Educational Qualification',
    awardingOrganisation: 'Yaba Applied Polytechnic (Demo Institution)',
    level: 'Higher National Diploma',
    overview: 'Two-year post-ND polytechnic qualification in electrical power and automation (Illustrative).',
    isDemonstrationData: true,
  },
  'cred-nd-bus': {
    id: 'cred-nd-bus',
    name: 'National Diploma (ND) in Business Administration',
    category: 'Educational Qualification',
    awardingOrganisation: 'Kaduna Polytechnic of Commerce (Demo Institution)',
    level: 'National Diploma',
    overview: 'Two-year foundational polytechnic diploma in business and operations (Illustrative).',
    isDemonstrationData: true,
  },
  'cred-nce-math': {
    id: 'cred-nce-math',
    name: 'Nigeria Certificate in Education (NCE) — Mathematics & Computer Education',
    category: 'Educational Qualification',
    awardingOrganisation: 'Kano College of Teacher Education (Demo Institution)',
    level: 'Diploma (NCE)',
    overview: 'Three-year specialist teaching qualification for basic and secondary STEM education (Illustrative).',
    isDemonstrationData: true,
  },
  'cred-msc-ph': {
    id: 'cred-msc-ph',
    name: 'Master of Science (M.Sc.) in Public Health',
    category: 'Educational Qualification',
    awardingOrganisation: 'Enugu Health Sciences University (Demo Institution)',
    level: "Master's Degree",
    overview: 'Postgraduate degree in epidemiology, biostatistics, and community health systems (Illustrative).',
    isDemonstrationData: true,
  },
  'cred-pgd-bim': {
    id: 'cred-pgd-bim',
    name: 'Postgraduate Diploma (PGD) in Construction & BIM Management',
    category: 'Educational Qualification',
    awardingOrganisation: 'Abuja School of Built Environment (Demo Institution)',
    level: 'Postgraduate Diploma',
    overview: 'Postgraduate diploma in digital construction coordination and contract management (Illustrative).',
    isDemonstrationData: true,
  },
  'cred-phd-agri': {
    id: 'cred-phd-agri',
    name: 'Doctor of Philosophy (Ph.D.) in Sustainable Agricultural Systems',
    category: 'Educational Qualification',
    awardingOrganisation: 'Ibadan University of Agriculture & Food Systems (Demo Institution)',
    level: 'Doctoral Degree',
    overview: 'Doctoral research qualification in sustainable agronomy and food value chains (Illustrative).',
    isDemonstrationData: true,
  },
  'cred-nsq-solar-3': {
    id: 'cred-nsq-solar-3',
    name: 'Nigerian Skills Qualification (NSQ) — Solar PV Installation Level 3',
    category: 'NSQ / NSQF-Aligned Award',
    awardingOrganisation: 'Recognised Sector Awarding Body (Illustrative NSQF Context)',
    level: 'NSQF Level 3',
    overview:
      'Competency-based occupational qualification validating safe installation and commissioning of solar PV systems.',
    isDemonstrationData: true,
  },
  'cred-nsq-mecha-3': {
    id: 'cred-nsq-mecha-3',
    name: 'Nigerian Skills Qualification (NSQ) — Industrial Mechatronics Level 3',
    category: 'NSQ / NSQF-Aligned Award',
    awardingOrganisation: 'Manufacturing Sector Awarding Body (Illustrative NSQF Context)',
    level: 'NSQF Level 3',
    overview:
      'NSQF-aligned occupational portfolio qualification for PLC diagnostics and pneumatic maintenance.',
    isDemonstrationData: true,
  },
  'cred-nsq-hort-2': {
    id: 'cred-nsq-hort-2',
    name: 'NSQ-Aligned Precision Horticulture & Irrigation Unit Award',
    category: 'NSQ / NSQF-Aligned Award',
    awardingOrganisation: 'Agricultural Sector Skills Council Context (Illustrative)',
    level: 'NSQF Level 2–3',
    overview: 'Occupational skills award covering solar drip irrigation installation and crop-cycle monitoring.',
    isDemonstrationData: true,
  },
  'cred-aws-sa': {
    id: 'cred-aws-sa',
    name: 'Cloud Solutions Architect Associate Certification',
    category: 'International Skills-Based Certification',
    awardingOrganisation: 'Global Cloud Vendor Examination Body (External)',
    level: 'Associate Industry Certification',
    overview: 'External examination validating cloud networking, IAM security, and resilient architecture.',
    isDemonstrationData: true,
  },
  'cred-comp-sec': {
    id: 'cred-comp-sec',
    name: 'Foundational Cybersecurity & Secure Coding Credential',
    category: 'International Skills-Based Certification',
    awardingOrganisation: 'International Computing Certification Body (External)',
    level: 'Foundational Certification',
    overview: 'External vendor-neutral credential covering application security, threat hygiene, and access controls.',
    isDemonstrationData: true,
  },
  'cred-ican-acca': {
    id: 'cred-ican-acca',
    name: 'Chartered Accountant Professional Qualifying Examinations & Membership',
    category: 'Professional Certification',
    awardingOrganisation: 'Statutory / Chartered Accountancy Body (External Reference)',
    level: 'Professional Qualifying Stage',
    overview: 'Multi-stage professional accountancy examinations and supervised practical experience membership.',
    isDemonstrationData: true,
  },
  'cred-coren-reg': {
    id: 'cred-coren-reg',
    name: 'Registered Engineering Practice / Technologist Recognition',
    category: 'Professional Membership / Recognition',
    awardingOrganisation: 'Engineering Regulatory Council Context (External Reference)',
    level: 'Statutory Practice Registration',
    overview: 'Professional registration following accredited qualification and verified supervised engineering practice.',
    isDemonstrationData: true,
  },
  'cred-trcn-reg': {
    id: 'cred-trcn-reg',
    name: 'Professional Teaching Registration & Licence Pathway',
    category: 'Professional Membership / Recognition',
    awardingOrganisation: 'Teaching Regulatory Council Context (External Reference)',
    level: 'Professional Educator Registration',
    overview: 'Professional registration pathway for qualified NCE and education graduates.',
    isDemonstrationData: true,
  },
  'cred-powerbi-da': {
    id: 'cred-powerbi-da',
    name: 'Enterprise BI & Data Analytics Associate Certification',
    category: 'Industry Certification',
    awardingOrganisation: 'International Analytics Vendor Body (External)',
    level: 'Associate Certification',
    overview: 'External exam validating SQL data preparation, DAX/BI modelling, and executive dashboards.',
    isDemonstrationData: true,
  },
  'cred-cams-found': {
    id: 'cred-cams-found',
    name: 'FinTech AML & Payment Compliance Specialist Certificate',
    category: 'Industry Certification',
    awardingOrganisation: 'Global Anti-Financial Crime Association Context (External)',
    level: 'Specialist Industry Credential',
    overview: 'Industry-recognised credential in KYC screening, AML transaction monitoring, and regulatory reporting.',
    isDemonstrationData: true,
  },
  'cred-revit-bim': {
    id: 'cred-revit-bim',
    name: 'Certified BIM / Revit Architecture & Coordination Professional',
    category: 'Industry Certification',
    awardingOrganisation: 'Global CAD/BIM Software Certification Body (External)',
    level: 'Professional Tool Certification',
    overview: 'Practical exam validating multi-discipline BIM coordination and clash resolution workflows.',
    isDemonstrationData: true,
  },
  'cred-meta-google': {
    id: 'cred-meta-google',
    name: 'Digital Analytics & Performance Media Buying Certificate',
    category: 'International Skills-Based Certification',
    awardingOrganisation: 'Digital Advertising Platform Academies (External)',
    level: 'Practitioner Certificate',
    overview: 'Industry assessments covering search/social attribution, pixel tracking, and campaign reporting.',
    isDemonstrationData: true,
  },
  'cred-occ-solar-cert': {
    id: 'cred-occ-solar-cert',
    name: 'Occupational Completion Certificate — Solar PV Installation Technician',
    category: 'Industry Certification',
    awardingOrganisation: 'Ikeja Renewable Skills Academy (Demo Provider)',
    level: 'Provider Occupational Certificate',
    overview: 'Provider-issued certificate upon passing workshop wiring practicals and site safety sign-offs.',
    isDemonstrationData: true,
  },
  'cred-occ-mkt-cert': {
    id: 'cred-occ-mkt-cert',
    name: 'Occupational Specialist Certificate in Digital Marketing',
    category: 'Industry Certification',
    awardingOrganisation: 'Lekki Creative & Media Guild (Demo Provider)',
    level: 'Provider Occupational Certificate',
    overview: 'Provider certificate awarded upon completing live campaign sprints and conversion audits.',
    isDemonstrationData: true,
  },
  'cred-occ-agri-cert': {
    id: 'cred-occ-agri-cert',
    name: 'Occupational Certificate in Irrigation & Greenhouse Operations',
    category: 'Industry Certification',
    awardingOrganisation: 'Ibadan Agricultural Innovation Hub (Demo Provider)',
    level: 'Provider Occupational Certificate',
    overview: 'Provider certificate awarded after completing crop-cycle irrigation installation and harvest grading.',
    isDemonstrationData: true,
  },
  'cred-postbasic-mch': {
    id: 'cred-postbasic-mch',
    name: 'Post-Basic Clinical Practice Certificate — Maternal & Community Health',
    category: 'Professional Certification',
    awardingOrganisation: 'Enugu Allied Health & Nursing Practice Centre (Demo Body)',
    level: 'Post-Basic Clinical Specialty',
    overview: 'Clinical specialty credential documenting supervised maternal triage and community health postings.',
    isDemonstrationData: true,
  },
};

export const OCCUPATIONS: Record<string, Occupation> = {
  'occ-swe': {
    id: 'occ-swe',
    title: 'Software Engineer',
    roleDescription:
      'Designs, builds, tests, and maintains web applications, backend APIs, and database-driven software services.',
    typicalProgression: 'Junior Software Engineer → Mid-Level Engineer → Senior / Systems Architect',
  },
  'occ-cloud': {
    id: 'occ-cloud',
    title: 'Cloud & DevOps Associate',
    roleDescription:
      'Configures cloud infrastructure, deployment automation, security access controls, and system observability.',
    typicalProgression: 'Cloud Support Associate → DevOps Engineer → Site Reliability Lead',
  },
  'occ-solar-tech': {
    id: 'occ-solar-tech',
    title: 'Solar PV Installation Technician',
    roleDescription:
      'Performs load audits, mounts solar arrays, wires hybrid inverters/batteries, and executes site commissioning.',
    typicalProgression: 'Site Installer → Lead Commissioning Technician → Renewable EPC Supervisor',
  },
  'occ-elec-tech': {
    id: 'occ-elec-tech',
    title: 'Electrical & Automation Technologist',
    roleDescription:
      'Maintains industrial switchgear, motor drives, and PLC-controlled manufacturing lines.',
    typicalProgression: 'Plant Maintenance Technologist → Automation Lead → Chief Plant Engineer',
  },
  'occ-ops-admin': {
    id: 'occ-ops-admin',
    title: 'Administrative & Operations Officer',
    roleDescription:
      'Coordinates branch budgets, vendor procurement, inventory reconciliation, and office administration.',
    typicalProgression: 'Operations Assistant → Operations Officer → Branch / Operations Manager',
  },
  'occ-stem-teacher': {
    id: 'occ-stem-teacher',
    title: 'Mathematics & ICT Teacher',
    roleDescription:
      'Teaches quantitative reasoning and computing fundamentals while managing school ICT lab assessments.',
    typicalProgression: 'Classroom Educator → Head of STEM Department → Curriculum Specialist',
  },
  'occ-epi': {
    id: 'occ-epi',
    title: 'Public Health Epidemiologist / M&E Specialist',
    roleDescription:
      'Tracks community disease patterns, evaluates vaccination/maternal health programmes, and guides policy.',
    typicalProgression: 'Health M&E Officer → Regional Epidemiologist → Public Health Programme Director',
  },
  'occ-bim': {
    id: 'occ-bim',
    title: 'BIM Coordinator & Construction Project Manager',
    roleDescription:
      'Coordinates digital 3D building models, manages construction schedules, and oversees site cost controls.',
    typicalProgression: 'Assistant Site Engineer → BIM Coordinator → Senior Construction Project Manager',
  },
  'occ-agri-res': {
    id: 'occ-agri-res',
    title: 'Agricultural Research Scientist',
    roleDescription:
      'Leads agronomic trials, soil-water resilience research, and value-chain innovation projects.',
    typicalProgression: 'Research Fellow → Principal Investigator → Food Systems Policy Advisor',
  },
  'occ-irrig-sup': {
    id: 'occ-irrig-sup',
    title: 'Irrigation & Commercial Greenhouse Supervisor',
    roleDescription:
      'Installs solar drip networks, manages fertigation schedules, and oversees commercial harvest grading.',
    typicalProgression: 'Irrigation Technician → Greenhouse Supervisor → Commercial Farm Manager',
  },
  'occ-dig-mkt': {
    id: 'occ-dig-mkt',
    title: 'Digital Marketing Specialist',
    roleDescription:
      'Plans paid acquisition campaigns, search visibility, brand storytelling, and funnel analytics.',
    typicalProgression: 'Digital Marketing Associate → Performance Growth Lead → Head of Growth',
  },
  'occ-auditor': {
    id: 'occ-auditor',
    title: 'Financial & Statutory Auditor',
    roleDescription:
      'Audits corporate and public-sector financial statements, tests internal controls, and advises on compliance.',
    typicalProgression: 'Audit Trainee → Senior Auditor → Audit Manager / Partner',
  },
  'occ-proj-eng': {
    id: 'occ-proj-eng',
    title: 'Registered Project Engineer',
    roleDescription:
      'Oversees engineering design verification, industrial safety governance, and statutory project delivery.',
    typicalProgression: 'Graduate Engineer → Registered Project Engineer → Principal Engineering Lead',
  },
  'occ-mch-nurse': {
    id: 'occ-mch-nurse',
    title: 'Community & Maternal Health Nurse',
    roleDescription:
      'Delivers antenatal assessment, emergency obstetric triage, immunization cold-chain care, and clinic governance.',
    typicalProgression: 'Ward Nurse → Post-Basic Specialist Nurse → Primary Health Facility Matron',
  },
  'occ-data-fintech': {
    id: 'occ-data-fintech',
    title: 'Data & FinTech Compliance Analyst',
    roleDescription:
      'Queries payment ledgers with SQL/Python, builds BI risk dashboards, and escalates AML anomalies.',
    typicalProgression: 'Junior Data Analyst → FinTech Risk & BI Analyst → Head of Risk Intelligence',
  },
};

export const INDUSTRIES: Record<string, Industry> = {
  'ind-computing': {
    id: 'ind-computing',
    name: 'Computing & Information Technology',
    sectorContext: 'Software engineering, cloud infrastructure, data platforms, and cybersecurity services.',
  },
  'ind-fintech': {
    id: 'ind-fintech',
    name: 'Financial Services & FinTech',
    sectorContext: 'Commercial banking, payment switches, digital lending, audit, and regulatory compliance.',
  },
  'ind-energy': {
    id: 'ind-energy',
    name: 'Engineering & Renewable Energy',
    sectorContext: 'Commercial solar PV, mini-grids, power distribution, and industrial energy engineering.',
  },
  'ind-mfg': {
    id: 'ind-mfg',
    name: 'Manufacturing & Industrial Automation',
    sectorContext: 'FMCG bottling, pharmaceutical packaging, agro-processing, and factory maintenance.',
  },
  'ind-business': {
    id: 'ind-business',
    name: 'Business, Trade & Public Governance',
    sectorContext: 'SME enterprise management, wholesale distribution, public accounting, and civil administration.',
  },
  'ind-education': {
    id: 'ind-education',
    name: 'Education & EdTech',
    sectorContext: 'Basic and secondary schools, STEM academies, and digital learning providers.',
  },
  'ind-health': {
    id: 'ind-health',
    name: 'Health-Related Education & Clinical Services',
    sectorContext: 'Teaching hospitals, primary healthcare boards, maternal clinics, and public health NGOs.',
  },
  'ind-construction': {
    id: 'ind-construction',
    name: 'Construction & Built Environment',
    sectorContext: 'Civil infrastructure contractors, quantity surveying consultancies, and urban housing.',
  },
  'ind-agri': {
    id: 'ind-agri',
    name: 'Agriculture & Food Systems',
    sectorContext: 'Commercial irrigated farms, packhouse hubs, agronomic R&D, and agro-processing.',
  },
  'ind-creative': {
    id: 'ind-creative',
    name: 'Creative & Digital Industries',
    sectorContext: 'Digital marketing agencies, media studios, consumer e-commerce brands, and content platforms.',
  },
};
