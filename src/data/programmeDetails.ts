import {
  CourseOrModule,
  EvidenceRecord,
  ExperientialLearningOpportunity,
  ExperientialLearningProvision,
  ExperientialLearningRequirement,
  LearnerAchievementSummary,
  ProgrammeCredentialRelationship,
  ProgrammeIndustryRelationship,
  ProgrammeLearningOutcome,
  ProgrammeOccupationRelationship,
  ProgrammeOutcome,
  VerificationRecord,
} from '../types/programme';
import {
  COMPETENCIES,
  CREDENTIALS,
  INDUSTRIES,
  OCCUPATIONS,
  PROVIDERS,
  SKILLS,
} from './entities';
import {
  EXPERIENTIAL_OPPORTUNITIES_EXTENDED,
  getAssociationsForProgramme,
  getCourseAssociationsForProgramme,
  getOpportunitiesForProgramme,
} from './experientialData';
import { getExperientialSummariesForProgramme } from './outcomesData';

export const PROGRAMME_LEARNING_OUTCOMES: ProgrammeLearningOutcome[] = [
  // pc-edu-bsc-cs
  {
    id: 'lo-cs-1',
    programmeId: 'pc-edu-bsc-cs',
    knowledgeArea: 'Software Engineering & Distributed APIs',
    statement: 'Design, implement, and document modular backend services and RESTful APIs using TypeScript and relational schemas.',
    skillIds: ['skill-ts-api', 'skill-sql-data'],
    competencyIds: ['comp-sys-design'],
  },
  {
    id: 'lo-cs-2',
    programmeId: 'pc-edu-bsc-cs',
    knowledgeArea: 'Quality Assurance & Cloud Delivery',
    statement: 'Automate regression test suites and deploy containerised applications reliably through CI/CD pipelines.',
    skillIds: ['skill-qa-testing', 'skill-cloud-cicd'],
    competencyIds: ['comp-sys-design', 'comp-cloud-reliability'],
  },
  // pc-edu-hnd-ee
  {
    id: 'lo-ee-1',
    programmeId: 'pc-edu-hnd-ee',
    knowledgeArea: 'Industrial Power Distribution',
    statement: 'Inspect, balance, and maintain low- and medium-voltage industrial switchgear and protection relays safely.',
    skillIds: ['skill-power-dist', 'skill-hse-ptw'],
    competencyIds: ['comp-power-safety'],
  },
  {
    id: 'lo-ee-2',
    programmeId: 'pc-edu-hnd-ee',
    knowledgeArea: 'Automation & PLC Control',
    statement: 'Program ladder logic sequences and diagnose sensor/actuator faults on automated factory lines.',
    skillIds: ['skill-plc-diag'],
    competencyIds: ['comp-power-safety'],
  },
  // pc-edu-nd-bus
  {
    id: 'lo-bus-1',
    programmeId: 'pc-edu-nd-bus',
    knowledgeArea: 'Operations Finance & Bookkeeping',
    statement: 'Prepare departmental operational budgets, petty-cash reconciliations, and monthly ledger summaries.',
    skillIds: ['skill-bookkeeping'],
    competencyIds: ['comp-ops-coord'],
  },
  {
    id: 'lo-bus-2',
    programmeId: 'pc-edu-nd-bus',
    knowledgeArea: 'Procurement & Office Coordination',
    statement: 'Manage vendor quotations, inventory stock cards, and compliant branch administrative records.',
    skillIds: ['skill-procurement'],
    competencyIds: ['comp-ops-coord'],
  },
  // pc-edu-nce-math
  {
    id: 'lo-nce-1',
    programmeId: 'pc-edu-nce-math',
    knowledgeArea: 'Mathematics Pedagogy & Digital Literacy',
    statement: 'Deliver structured algebra, statistics, and introductory computing lessons adapted to mixed-ability classrooms.',
    skillIds: ['skill-math-pedagogy'],
    competencyIds: ['comp-inclusive-teach'],
  },
  // pc-edu-msc-ph
  {
    id: 'lo-ph-1',
    programmeId: 'pc-edu-msc-ph',
    knowledgeArea: 'Epidemiology & Biostatistics',
    statement: 'Design community health surveys and analyse disease surveillance datasets using R or SPSS.',
    skillIds: ['skill-epidemiology', 'skill-biostats'],
    competencyIds: ['comp-health-evidence'],
  },
  // pc-edu-pgd-bim
  {
    id: 'lo-bim-1',
    programmeId: 'pc-edu-pgd-bim',
    knowledgeArea: 'Digital BIM Coordination & Cost Control',
    statement: 'Coordinate multi-discipline 3D BIM models to resolve spatial clashes and manage construction schedules and costs.',
    skillIds: ['skill-bim-3d', 'skill-proj-mgmt'],
    competencyIds: ['comp-built-governance'],
  },
  // pc-edu-phd-agri
  {
    id: 'lo-phd-1',
    programmeId: 'pc-edu-phd-agri',
    knowledgeArea: 'Agronomic Research & Soil-Water Systems',
    statement: 'Design and publish multi-season field experiments addressing climate-resilient yields and post-harvest losses.',
    skillIds: ['skill-agronomy', 'skill-irrigation'],
    competencyIds: ['comp-agri-steward'],
  },
  // pc-occ-solar-pv
  {
    id: 'lo-sol-1',
    programmeId: 'pc-occ-solar-pv',
    knowledgeArea: 'PV Load Auditing & Sizing',
    statement: 'Audit commercial site loads and size solar PV arrays, MPPT controllers, and lithium battery banks accurately.',
    skillIds: ['skill-solar-sizing'],
    competencyIds: ['comp-power-safety'],
  },
  {
    id: 'lo-sol-2',
    programmeId: 'pc-occ-solar-pv',
    knowledgeArea: 'Commissioning & DC/AC Safety',
    statement: 'Wire, earth, and commission hybrid solar inverters under lockout-tagout safety checklists.',
    skillIds: ['skill-inverter-comm', 'skill-hse-ptw'],
    competencyIds: ['comp-power-safety'],
  },
  // pc-occ-digital-mkt
  {
    id: 'lo-mkt-1',
    programmeId: 'pc-occ-digital-mkt',
    knowledgeArea: 'Paid Media & Funnel Attribution',
    statement: 'Launch search and social acquisition campaigns and evaluate CAC and ROAS across landing-page funnels.',
    skillIds: ['skill-digital-mkt', 'skill-sql-data'],
    competencyIds: ['comp-growth-strategy'],
  },
  // pc-occ-agri-irrig
  {
    id: 'lo-irr-1',
    programmeId: 'pc-occ-agri-irrig',
    knowledgeArea: 'Solar Drip Irrigation & Harvest Handling',
    statement: 'Install solar drip networks, calibrate fertigation pumps, and grade perishable horticulture harvests.',
    skillIds: ['skill-irrigation'],
    competencyIds: ['comp-agri-steward'],
  },
  // pc-pro-accountancy
  {
    id: 'lo-acc-1',
    programmeId: 'pc-pro-accountancy',
    knowledgeArea: 'IFRS, IPSAS & Statutory Audit',
    statement: 'Prepare compliant corporate and public-sector financial statements and execute risk-based internal audit sampling.',
    skillIds: ['skill-ipsas-ifrs', 'skill-internal-audit'],
    competencyIds: ['comp-audit-ethics'],
  },
  // pc-pro-eng-practice
  {
    id: 'lo-eng-1',
    programmeId: 'pc-pro-eng-practice',
    knowledgeArea: 'Registered Engineering Accountability',
    statement: 'Compile registration-grade technical design logs and enforce Permit-to-Work safety controls across live projects.',
    skillIds: ['skill-proj-mgmt', 'skill-hse-ptw'],
    competencyIds: ['comp-power-safety', 'comp-built-governance'],
  },
  // pc-pro-nursing
  {
    id: 'lo-nrs-1',
    programmeId: 'pc-pro-nursing',
    knowledgeArea: 'Maternal Triage & Facility Governance',
    statement: 'Perform emergency obstetric triage, neonatal assessment, and vaccine cold-chain supervision.',
    skillIds: ['skill-clinical-triage'],
    competencyIds: ['comp-clinical-safety'],
  },
  // pc-cert-cloud-aws
  {
    id: 'lo-cld-1',
    programmeId: 'pc-cert-cloud-aws',
    knowledgeArea: 'Resilient Cloud Networking & Automation',
    statement: 'Configure multi-AZ VPC networks, least-privilege IAM roles, and automated Terraform deployments.',
    skillIds: ['skill-cloud-cicd'],
    competencyIds: ['comp-cloud-reliability'],
  },
  // pc-cert-nsq-mfg
  {
    id: 'lo-nsq-1',
    programmeId: 'pc-cert-nsq-mfg',
    knowledgeArea: 'PLC & Pneumatic Fault Isolation',
    statement: 'Trace sensor faults, test pneumatic actuators, and compile NSQ portfolio evidence under lockout-tagout rules.',
    skillIds: ['skill-plc-diag', 'skill-hse-ptw'],
    competencyIds: ['comp-power-safety'],
  },
  // pc-cert-data-fintech
  {
    id: 'lo-fin-1',
    programmeId: 'pc-cert-data-fintech',
    knowledgeArea: 'Payment Ledger Analytics & AML',
    statement: 'Query transaction ledgers in SQL/Python to build BI dashboards and escalate KYC/AML anomalies.',
    skillIds: ['skill-sql-data', 'skill-aml-kyc'],
    competencyIds: ['comp-risk-reporting'],
  },
];

export const PROGRAMME_MODULES: CourseOrModule[] = [
  // pc-edu-bsc-cs
  {
    id: 'mod-cs-101',
    programmeId: 'pc-edu-bsc-cs',
    code: 'CSC 204',
    title: 'Data Structures, Algorithms & Relational Databases',
    description: 'Core algorithmic complexity, SQL schema normalisation, indexing, and transaction integrity.',
    knowledgeArea: 'Computer Science Foundations',
    periodLabel: 'Year 2 · Semester 1–2',
    credits: '4 Credit Units',
    learningOutcomeIds: ['lo-cs-1'],
    skillIds: ['skill-sql-data'],
    competencyIds: ['comp-sys-design'],
  },
  {
    id: 'mod-cs-302',
    programmeId: 'pc-edu-bsc-cs',
    code: 'CSC 308',
    title: 'Distributed Backend Engineering & Automated Testing',
    description: 'Building RESTful TypeScript APIs, authentication boundaries, integration test suites, and CI pipelines.',
    knowledgeArea: 'Software Engineering',
    periodLabel: 'Year 3 · Semester 1',
    credits: '4 Credit Units',
    learningOutcomeIds: ['lo-cs-1', 'lo-cs-2'],
    skillIds: ['skill-ts-api', 'skill-qa-testing', 'skill-cloud-cicd'],
    competencyIds: ['comp-sys-design', 'comp-cloud-reliability'],
  },
  // pc-edu-hnd-ee
  {
    id: 'mod-ee-301',
    programmeId: 'pc-edu-hnd-ee',
    code: 'EEC 311',
    title: 'Industrial Power Distribution & Protection Switchgear',
    description: 'Transformer sizing, circuit breaker coordination, earthing grids, and fault calculation.',
    knowledgeArea: 'Power Systems',
    periodLabel: 'HND I · Semester 1–2',
    credits: '4 Credit Units',
    learningOutcomeIds: ['lo-ee-1'],
    skillIds: ['skill-power-dist', 'skill-hse-ptw'],
    competencyIds: ['comp-power-safety'],
  },
  {
    id: 'mod-ee-402',
    programmeId: 'pc-edu-hnd-ee',
    code: 'EEC 414',
    title: 'PLC Control Systems & Variable Frequency Drives',
    description: 'Ladder-logic programming, industrial motor drives, and sensor fault isolation on automated rigs.',
    knowledgeArea: 'Industrial Automation',
    periodLabel: 'HND II · Semester 1',
    credits: '3 Credit Units',
    learningOutcomeIds: ['lo-ee-2'],
    skillIds: ['skill-plc-diag'],
    competencyIds: ['comp-power-safety'],
  },
  // pc-edu-nd-bus
  {
    id: 'mod-bus-101',
    programmeId: 'pc-edu-nd-bus',
    code: 'BAM 112',
    title: 'Business Accounting & Operational Budgeting',
    description: 'Double-entry ledgers, cash-book reconciliation, and SME working-capital planning.',
    knowledgeArea: 'Business Finance',
    periodLabel: 'ND I · Semester 2',
    credits: '3 Credit Units',
    learningOutcomeIds: ['lo-bus-1'],
    skillIds: ['skill-bookkeeping'],
    competencyIds: ['comp-ops-coord'],
  },
  {
    id: 'mod-bus-204',
    programmeId: 'pc-edu-nd-bus',
    code: 'BAM 215',
    title: 'Procurement, Inventory Control & Commercial Law',
    description: 'Vendor bidding checks, stock-card management, and Nigerian commercial contract principles.',
    knowledgeArea: 'Operations & Governance',
    periodLabel: 'ND II · Semester 1',
    credits: '3 Credit Units',
    learningOutcomeIds: ['lo-bus-2'],
    skillIds: ['skill-procurement'],
    competencyIds: ['comp-ops-coord'],
  },
  // pc-edu-nce-math
  {
    id: 'mod-nce-201',
    programmeId: 'pc-edu-nce-math',
    code: 'MAT 211',
    title: 'Quantitative Methods & Secondary STEM Pedagogy',
    description: 'Lesson structuring, formative diagnostic rubrics, and interactive computing demonstrations.',
    knowledgeArea: 'STEM Pedagogy',
    periodLabel: 'Year 2 · Semester 1–2',
    credits: '4 Credit Units',
    learningOutcomeIds: ['lo-nce-1'],
    skillIds: ['skill-math-pedagogy'],
    competencyIds: ['comp-inclusive-teach'],
  },
  // pc-edu-msc-ph
  {
    id: 'mod-ph-801',
    programmeId: 'pc-edu-msc-ph',
    code: 'MPH 803',
    title: 'Field Epidemiology & Applied Biostatistics',
    description: 'Cohort/case-control designs, DHIS2 data auditing, and statistical inference in R/SPSS.',
    knowledgeArea: 'Epidemiology',
    periodLabel: 'Semester 1–2',
    credits: '4 Credit Units',
    learningOutcomeIds: ['lo-ph-1'],
    skillIds: ['skill-epidemiology', 'skill-biostats'],
    competencyIds: ['comp-health-evidence'],
  },
  // pc-edu-pgd-bim
  {
    id: 'mod-bim-701',
    programmeId: 'pc-edu-pgd-bim',
    code: 'CPM 702',
    title: 'BIM 3D Coordination, Clash Detection & FIDIC Controls',
    description: 'Federated Revit modelling, 4D schedule linking, quantity take-off, and variation administration.',
    knowledgeArea: 'Digital Construction',
    periodLabel: 'Term 1–2',
    credits: '4 Credit Units',
    learningOutcomeIds: ['lo-bim-1'],
    skillIds: ['skill-bim-3d', 'skill-proj-mgmt'],
    competencyIds: ['comp-built-governance'],
  },
  // pc-edu-phd-agri
  {
    id: 'mod-phd-901',
    programmeId: 'pc-edu-phd-agri',
    code: 'AGR 901',
    title: 'Climate-Resilient Agronomy & Value-Chain Research Seminar',
    description: 'Multi-location trial design, soil-water modelling, and peer-reviewed doctoral colloquium.',
    knowledgeArea: 'Agricultural R&D',
    periodLabel: 'Year 1',
    credits: '6 Credit Units',
    learningOutcomeIds: ['lo-phd-1'],
    skillIds: ['skill-agronomy', 'skill-irrigation'],
    competencyIds: ['comp-agri-steward'],
  },
  // pc-occ-solar-pv
  {
    id: 'mod-sol-1',
    programmeId: 'pc-occ-solar-pv',
    code: 'SOL-MOD-01',
    title: 'Energy Load Auditing & Solar PV System Sizing',
    description: 'Appliance watt-hour audits, insolation estimation, cable sizing, and LiFePO4 battery bank selection.',
    knowledgeArea: 'Renewable Design',
    periodLabel: 'Weeks 1–5',
    credits: '120 Workshop Hours',
    learningOutcomeIds: ['lo-sol-1'],
    skillIds: ['skill-solar-sizing'],
    competencyIds: ['comp-power-safety'],
  },
  {
    id: 'mod-sol-2',
    programmeId: 'pc-occ-solar-pv',
    code: 'SOL-MOD-02',
    title: 'Hybrid Inverter Wiring, Earthing & Commissioning Lab',
    description: 'DC combiners, surge protection, AC changeover boards, and live commissioning checklists.',
    knowledgeArea: 'Installation & Safety',
    periodLabel: 'Weeks 6–10',
    credits: '140 Lab & Safety Hours',
    learningOutcomeIds: ['lo-sol-2'],
    skillIds: ['skill-inverter-comm', 'skill-hse-ptw'],
    competencyIds: ['comp-power-safety'],
  },
  // pc-occ-digital-mkt
  {
    id: 'mod-mkt-1',
    programmeId: 'pc-occ-digital-mkt',
    code: 'DMK-MOD-01',
    title: 'Search Visibility, Paid Acquisition & Funnel Analytics',
    description: 'Keyword architecture, Meta/Google campaign structuring, pixel tracking, and ROAS reporting.',
    knowledgeArea: 'Digital Growth',
    periodLabel: 'Weeks 1–8',
    credits: '90 Guided Hours',
    learningOutcomeIds: ['lo-mkt-1'],
    skillIds: ['skill-digital-mkt', 'skill-sql-data'],
    competencyIds: ['comp-growth-strategy'],
  },
  // pc-occ-agri-irrig
  {
    id: 'mod-irr-1',
    programmeId: 'pc-occ-agri-irrig',
    code: 'IRR-MOD-01',
    title: 'Solar Pump Hydraulics, Drip Installation & Fertigation',
    description: 'Manifold pressure balancing, emitter spacing, EC/pH dosing, and post-harvest cold-chain prep.',
    knowledgeArea: 'Irrigation Operations',
    periodLabel: 'Months 1–3',
    credits: '180 Field Hours',
    learningOutcomeIds: ['lo-irr-1'],
    skillIds: ['skill-irrigation'],
    competencyIds: ['comp-agri-steward'],
  },
  // pc-pro-accountancy
  {
    id: 'mod-acc-1',
    programmeId: 'pc-pro-accountancy',
    code: 'PRO-ACC-01',
    title: 'Corporate IFRS Consolidation & Public Sector IPSAS',
    description: 'Group financial reporting, treasury single account disclosures, and statutory tax schedules.',
    knowledgeArea: 'Financial Reporting',
    periodLabel: 'Months 1–6',
    learningOutcomeIds: ['lo-acc-1'],
    skillIds: ['skill-ipsas-ifrs'],
    competencyIds: ['comp-audit-ethics'],
  },
  {
    id: 'mod-acc-2',
    programmeId: 'pc-pro-accountancy',
    code: 'PRO-ACC-02',
    title: 'Risk-Based Internal Audit & Professional Ethics Clinic',
    description: 'Control walkthroughs, audit sampling, working-paper review, and ethical conflict panels.',
    knowledgeArea: 'Assurance & Governance',
    periodLabel: 'Months 7–12',
    learningOutcomeIds: ['lo-acc-1'],
    skillIds: ['skill-internal-audit'],
    competencyIds: ['comp-audit-ethics'],
  },
  // pc-pro-eng-practice
  {
    id: 'mod-eng-1',
    programmeId: 'pc-pro-eng-practice',
    code: 'PRO-ENG-01',
    title: 'Technical Portfolio Structuring & HSE Accountability',
    description: 'Documenting project calculations, HAZOP reviews, and engineering ethics for panel defence.',
    knowledgeArea: 'Engineering Practice',
    periodLabel: 'Months 1–12',
    learningOutcomeIds: ['lo-eng-1'],
    skillIds: ['skill-proj-mgmt', 'skill-hse-ptw'],
    competencyIds: ['comp-power-safety', 'comp-built-governance'],
  },
  // pc-pro-nursing
  {
    id: 'mod-nrs-1',
    programmeId: 'pc-pro-nursing',
    code: 'PRO-MCH-01',
    title: 'Emergency Obstetric Triage & Cold-Chain Governance',
    description: 'Partograph interpretation, neonatal resuscitation drills, and primary clinic infection control.',
    knowledgeArea: 'Maternal & Community Nursing',
    periodLabel: 'Months 1–5',
    learningOutcomeIds: ['lo-nrs-1'],
    skillIds: ['skill-clinical-triage'],
    competencyIds: ['comp-clinical-safety'],
  },
  // pc-cert-cloud-aws
  {
    id: 'mod-cld-1',
    programmeId: 'pc-cert-cloud-aws',
    code: 'CRT-CLD-01',
    title: 'VPC Networking, IAM Security & Terraform Automation',
    description: 'Multi-AZ subnets, least-privilege policies, container orchestration, and mock exam labs.',
    knowledgeArea: 'Cloud Infrastructure',
    periodLabel: 'Weeks 1–10',
    credits: '100 Lab Hours',
    learningOutcomeIds: ['lo-cld-1'],
    skillIds: ['skill-cloud-cicd'],
    competencyIds: ['comp-cloud-reliability'],
  },
  // pc-cert-nsq-mfg
  {
    id: 'mod-nsq-1',
    programmeId: 'pc-cert-nsq-mfg',
    code: 'CRT-NSQ-01',
    title: 'PLC Fault Diagnostics & Electro-Pneumatic Bench Prep',
    description: 'Sensor wiring checks, pneumatic valve troubleshooting, lockout-tagout, and NSQ evidence portfolios.',
    knowledgeArea: 'Mechatronics Assessment',
    periodLabel: 'Months 1–3',
    credits: '140 Practical Hours',
    learningOutcomeIds: ['lo-nsq-1'],
    skillIds: ['skill-plc-diag', 'skill-hse-ptw'],
    competencyIds: ['comp-power-safety'],
  },
  // pc-cert-data-fintech
  {
    id: 'mod-fin-1',
    programmeId: 'pc-cert-data-fintech',
    code: 'CRT-FIN-01',
    title: 'SQL Payment Reconciliation, Python & AML Anomaly Detection',
    description: 'Querying settlement tables, Power BI KPI design, and KYC/AML suspicious-flow escalation.',
    knowledgeArea: 'Data & Payment Compliance',
    periodLabel: 'Weeks 1–10',
    credits: '110 Lab Hours',
    learningOutcomeIds: ['lo-fin-1'],
    skillIds: ['skill-sql-data', 'skill-aml-kyc'],
    competencyIds: ['comp-risk-reporting'],
  },
];

export const PROGRAMME_CREDENTIAL_RELATIONSHIPS: ProgrammeCredentialRelationship[] = [
  // pc-edu-bsc-cs: Educational + ProgMap illustrative dual-credential design + Optional Cloud/Sec
  {
    id: 'pcr-cs-1',
    programmeId: 'pc-edu-bsc-cs',
    credentialId: 'cred-bsc-cs',
    obligation: 'Mandatory',
    mandateOrigin: 'Official Programme Requirement',
    awardedBy: 'Awarded directly by programme provider',
    assessmentRequirement: 'Completion of 8 semesters, project thesis, and 24-week SIWES assessment.',
    relationshipSummary: 'Primary academic degree awarded upon programme completion.',
  },
  {
    id: 'pcr-cs-2',
    programmeId: 'pc-edu-bsc-cs',
    credentialId: 'cred-aws-sa',
    obligation: 'Optional',
    mandateOrigin: 'ProgMap Illustrative Policy Design',
    awardedBy: 'Awarded by external organisation',
    assessmentRequirement: 'External proctored vendor examination (separate registration).',
    relationshipSummary:
      'Illustrative ProgMap dual-capability design showing how cloud certification pairs with a CS degree; not a statutory university mandate.',
  },
  {
    id: 'pcr-cs-3',
    programmeId: 'pc-edu-bsc-cs',
    credentialId: 'cred-comp-sec',
    obligation: 'Optional',
    mandateOrigin: 'Optional Pathway',
    awardedBy: 'Awarded by external organisation',
    assessmentRequirement: 'External certification exam following Year 3 security electives.',
    relationshipSummary: 'Optional cybersecurity credential supporting FinTech backend readiness.',
  },
  // pc-edu-hnd-ee
  {
    id: 'pcr-ee-1',
    programmeId: 'pc-edu-hnd-ee',
    credentialId: 'cred-hnd-ee',
    obligation: 'Mandatory',
    mandateOrigin: 'Official Programme Requirement',
    awardedBy: 'Awarded directly by programme provider',
    assessmentRequirement: 'Pass all coursework, lab practicals, and HND II technical design project.',
    relationshipSummary: 'Primary polytechnic educational credential.',
  },
  {
    id: 'pcr-ee-2',
    programmeId: 'pc-edu-hnd-ee',
    credentialId: 'cred-nsq-mecha-3',
    obligation: 'Recommended',
    mandateOrigin: 'ProgMap Illustrative Policy Design',
    awardedBy: 'Awarded by external organisation',
    assessmentRequirement: 'NSQ portfolio verification by an accredited sector assessor.',
    relationshipSummary:
      'Illustrative ProgMap policy recommendation linking polytechnic automation labs to NSQF competency recognition.',
  },
  {
    id: 'pcr-ee-3',
    programmeId: 'pc-edu-hnd-ee',
    credentialId: 'cred-coren-reg',
    obligation: 'Progression Route',
    mandateOrigin: 'Post-Completion Progression Route',
    awardedBy: 'Awarded by external organisation',
    assessmentRequirement: 'Post-graduation supervised practice logbook and statutory council registration.',
    relationshipSummary: 'Eligible progression route after completing accredited HND requirements.',
  },
  // pc-edu-nd-bus
  {
    id: 'pcr-bus-1',
    programmeId: 'pc-edu-nd-bus',
    credentialId: 'cred-nd-bus',
    obligation: 'Mandatory',
    mandateOrigin: 'Official Programme Requirement',
    awardedBy: 'Awarded directly by programme provider',
    assessmentRequirement: 'Pass 4 semesters of coursework and 16-week SIWES office placement.',
    relationshipSummary: 'Primary National Diploma qualification.',
  },
  // pc-edu-nce-math
  {
    id: 'pcr-nce-1',
    programmeId: 'pc-edu-nce-math',
    credentialId: 'cred-nce-math',
    obligation: 'Mandatory',
    mandateOrigin: 'Official Programme Requirement',
    awardedBy: 'Awarded directly by programme provider',
    assessmentRequirement: 'Pass 6 semesters including assessed 12-week Teaching Practice.',
    relationshipSummary: 'Primary teacher education qualification.',
  },
  {
    id: 'pcr-nce-2',
    programmeId: 'pc-edu-nce-math',
    credentialId: 'cred-trcn-reg',
    obligation: 'Progression Route',
    mandateOrigin: 'Post-Completion Progression Route',
    awardedBy: 'Awarded by external organisation',
    assessmentRequirement: 'Professional qualifying examination and registration after graduation.',
    relationshipSummary: 'Standard professional teaching licence progression pathway.',
  },
  // pc-edu-msc-ph
  {
    id: 'pcr-ph-1',
    programmeId: 'pc-edu-msc-ph',
    credentialId: 'cred-msc-ph',
    obligation: 'Mandatory',
    mandateOrigin: 'Official Programme Requirement',
    awardedBy: 'Awarded directly by programme provider',
    assessmentRequirement: 'Pass modular coursework, community health practicum, and M.Sc. dissertation.',
    relationshipSummary: 'Primary postgraduate academic degree.',
  },
  // pc-edu-pgd-bim
  {
    id: 'pcr-bim-1',
    programmeId: 'pc-edu-pgd-bim',
    credentialId: 'cred-pgd-bim',
    obligation: 'Mandatory',
    mandateOrigin: 'Official Programme Requirement',
    awardedBy: 'Awarded directly by programme provider',
    assessmentRequirement: 'Complete BIM studio modules and live site coordination practicum.',
    relationshipSummary: 'Primary postgraduate diploma qualification.',
  },
  {
    id: 'pcr-bim-2',
    programmeId: 'pc-edu-pgd-bim',
    credentialId: 'cred-revit-bim',
    obligation: 'Optional',
    mandateOrigin: 'Optional Pathway',
    awardedBy: 'Awarded by external organisation',
    assessmentRequirement: 'External software proficiency exam (optional separate fee).',
    relationshipSummary: 'Optional vendor BIM certification aligned with Term 1 studio labs.',
  },
  // pc-edu-phd-agri
  {
    id: 'pcr-phd-1',
    programmeId: 'pc-edu-phd-agri',
    credentialId: 'cred-phd-agri',
    obligation: 'Mandatory',
    mandateOrigin: 'Official Programme Requirement',
    awardedBy: 'Awarded directly by programme provider',
    assessmentRequirement: 'Original multi-season doctoral research, seminar papers, and oral viva defence.',
    relationshipSummary: 'Primary doctoral research degree.',
  },
  // pc-occ-solar-pv
  {
    id: 'pcr-sol-1',
    programmeId: 'pc-occ-solar-pv',
    credentialId: 'cred-occ-solar-cert',
    obligation: 'Mandatory',
    mandateOrigin: 'Official Programme Requirement',
    awardedBy: 'Awarded directly by programme provider',
    assessmentRequirement: 'Pass workshop wiring assessments and supervised site safety sign-offs.',
    relationshipSummary: 'Primary provider occupational completion certificate.',
  },
  {
    id: 'pcr-sol-2',
    programmeId: 'pc-occ-solar-pv',
    credentialId: 'cred-nsq-solar-3',
    obligation: 'Recommended',
    mandateOrigin: 'ProgMap Illustrative Policy Design',
    awardedBy: 'Awarded by external organisation',
    assessmentRequirement: 'External NSQ assessor verification of practical logbook and oral questioning.',
    relationshipSummary:
      'Illustrative dual-credential design pairing provider occupational training with NSQ Level 3 national recognition.',
  },
  // pc-occ-digital-mkt
  {
    id: 'pcr-mkt-1',
    programmeId: 'pc-occ-digital-mkt',
    credentialId: 'cred-occ-mkt-cert',
    obligation: 'Mandatory',
    mandateOrigin: 'Official Programme Requirement',
    awardedBy: 'Awarded directly by programme provider',
    assessmentRequirement: 'Complete campaign sprints and final conversion analytics audit.',
    relationshipSummary: 'Primary occupational certificate issued by the studio.',
  },
  {
    id: 'pcr-mkt-2',
    programmeId: 'pc-occ-digital-mkt',
    credentialId: 'cred-meta-google',
    obligation: 'Optional',
    mandateOrigin: 'Optional Pathway',
    awardedBy: 'Awarded by external organisation',
    assessmentRequirement: 'Online platform certification assessments.',
    relationshipSummary: 'Optional external platform certifications covered by Weeks 4–8 curriculum.',
  },
  // pc-occ-agri-irrig
  {
    id: 'pcr-irr-1',
    programmeId: 'pc-occ-agri-irrig',
    credentialId: 'cred-occ-agri-cert',
    obligation: 'Mandatory',
    mandateOrigin: 'Official Programme Requirement',
    awardedBy: 'Awarded directly by programme provider',
    assessmentRequirement: 'Complete crop-cycle drip irrigation installation and harvest grading test.',
    relationshipSummary: 'Primary occupational training certificate.',
  },
  {
    id: 'pcr-irr-2',
    programmeId: 'pc-occ-agri-irrig',
    credentialId: 'cred-nsq-hort-2',
    obligation: 'Optional',
    mandateOrigin: 'Optional Pathway',
    awardedBy: 'Awarded by external organisation',
    assessmentRequirement: 'Competency portfolio review with sector assessor.',
    relationshipSummary: 'Optional NSQF-aligned unit recognition.',
  },
  // pc-pro-accountancy
  {
    id: 'pcr-acc-1',
    programmeId: 'pc-pro-accountancy',
    credentialId: 'cred-ican-acca',
    obligation: 'Progression Route',
    mandateOrigin: 'Official Programme Requirement',
    awardedBy: 'Awarded by external organisation',
    assessmentRequirement: 'Pass external professional body qualifying papers and log supervised audit experience.',
    relationshipSummary: 'Core purpose of this professional preparation pathway.',
  },
  // pc-pro-eng-practice
  {
    id: 'pcr-eng-1',
    programmeId: 'pc-pro-eng-practice',
    credentialId: 'cred-coren-reg',
    obligation: 'Progression Route',
    mandateOrigin: 'Official Programme Requirement',
    awardedBy: 'Awarded by external organisation',
    assessmentRequirement: 'Submit signed technical experience reports and pass statutory oral interview.',
    relationshipSummary: 'Mentorship pathway specifically structured toward engineering registration.',
  },
  // pc-pro-nursing
  {
    id: 'pcr-nrs-1',
    programmeId: 'pc-pro-nursing',
    credentialId: 'cred-postbasic-mch',
    obligation: 'Mandatory',
    mandateOrigin: 'Official Programme Requirement',
    awardedBy: 'Awarded directly by programme provider',
    assessmentRequirement: 'Pass clinical ward logbooks, OSCE practicals, and final written examination.',
    relationshipSummary: 'Primary post-basic clinical practice certificate.',
  },
  // pc-cert-cloud-aws
  {
    id: 'pcr-cld-1',
    programmeId: 'pc-cert-cloud-aws',
    credentialId: 'cred-aws-sa',
    obligation: 'Progression Route',
    mandateOrigin: 'Official Programme Requirement',
    awardedBy: 'Awarded by external organisation',
    assessmentRequirement: 'External proctored certification exam (voucher separate).',
    relationshipSummary: 'Target industry certification prepared for by this 10-week bootcamp.',
  },
  // pc-cert-nsq-mfg
  {
    id: 'pcr-nsq-1',
    programmeId: 'pc-cert-nsq-mfg',
    credentialId: 'cred-nsq-mecha-3',
    obligation: 'Progression Route',
    mandateOrigin: 'Official Programme Requirement',
    awardedBy: 'Awarded by external organisation',
    assessmentRequirement: 'External NSQ assessor verification of practical bench tests and factory portfolio.',
    relationshipSummary: 'Target Nigerian Skills Qualification Level 3 award.',
  },
  // pc-cert-data-fintech
  {
    id: 'pcr-fin-1',
    programmeId: 'pc-cert-data-fintech',
    credentialId: 'cred-powerbi-da',
    obligation: 'Optional',
    mandateOrigin: 'Optional Pathway',
    awardedBy: 'Awarded by external organisation',
    assessmentRequirement: 'External BI vendor examination.',
    relationshipSummary: 'Aligned BI certification supported by Weeks 5–8 dashboarding labs.',
  },
  {
    id: 'pcr-fin-2',
    programmeId: 'pc-cert-data-fintech',
    credentialId: 'cred-cams-found',
    obligation: 'Optional',
    mandateOrigin: 'ProgMap Illustrative Policy Design',
    awardedBy: 'Awarded by external organisation',
    assessmentRequirement: 'External FinTech AML assessment.',
    relationshipSummary: 'Illustrative compliance credential pairing analytics with regulatory risk.',
  },
];

export const EXPERIENTIAL_REQUIREMENTS: ExperientialLearningRequirement[] = [
  {
    id: 'exp-req-cs',
    programmeId: 'pc-edu-bsc-cs',
    experienceType: 'Industrial Attachment (SIWES)',
    learningEnvironment: 'Workplace',
    title: '6-Month Software Engineering Industrial Placement',
    description:
      'Mandatory supervised industrial attachment in a software engineering, FinTech, or enterprise IT team.',
    obligation: 'Mandatory',
    expectedDuration: '24 weeks',
    requiredDuration: '24 weeks',
    timing: 'Year 3 Semester 2 – Long Vacation',
    minParticipationExpectations: 'Full-time weekday schedule (~40 hrs/week) across 24 consecutive weeks.',
    requiredLearningOutcomes: [
      'Deliver tested backend or full-stack features inside a collaborative engineering workflow.',
      'Document system architecture decisions and database schema migrations.',
    ],
    skillIds: ['skill-ts-api', 'skill-sql-data', 'skill-qa-testing'],
    competencyIds: ['comp-sys-design'],
    assessmentRequirement: 'Stamped workplace logbook, supervisor evaluation, and campus technical defence.',
    completionConditions: 'Minimum 90% workplace attendance and passing score on oral technical defence.',
    evidenceRequirements: 'Signed ITF/SIWES Form 8, weekly logbook entries, and employer evaluation rubric.',
    registryPropertyRefs: ['PGM-PROP-B-005', 'PGM-PROP-B-006', 'PGM-PROP-B-007', 'PGM-PROP-A-061'],
  },
  {
    id: 'exp-req-cs-cap',
    programmeId: 'pc-edu-bsc-cs',
    experienceType: 'Capstone / Industry Project',
    learningEnvironment: 'Virtual / Cloud sandbox',
    title: 'Final-Year Industry-Reviewed Software Capstone',
    description:
      'Optional industry-paired final-year software engineering build complementing the core thesis.',
    obligation: 'Recommended',
    expectedDuration: '12 weeks',
    requiredDuration: '12 weeks',
    timing: 'Year 4 Semester 2',
    minParticipationExpectations: 'Weekly sprint demos and code-review milestones.',
    requiredLearningOutcomes: [
      'Deploy a containerised, automated-tested software system addressing a Nigerian sector brief.',
    ],
    skillIds: ['skill-ts-api', 'skill-cloud-cicd'],
    competencyIds: ['comp-sys-design', 'comp-cloud-reliability'],
    assessmentRequirement: 'Live system demonstration and architectural code walkthrough.',
    completionConditions: 'Passing external/faculty engineering panel rubric.',
    evidenceRequirements: 'Source repository audit, test coverage report, and final project brief.',
    registryPropertyRefs: ['PGM-PROP-B-005', 'PGM-PROP-B-006', 'PGM-PROP-B-007', 'PGM-PROP-A-061'],
  },
  {
    id: 'exp-req-ee',
    programmeId: 'pc-edu-hnd-ee',
    experienceType: 'Work-Integrated Learning',
    learningEnvironment: 'Laboratory',
    title: 'Industrial Power & Automation Plant Audit',
    description:
      'Practical switchgear, variable frequency drive, and PLC diagnostic block embedded in HND II.',
    obligation: 'Mandatory',
    expectedDuration: '16 weeks (part-time block)',
    requiredDuration: '16 weeks (part-time block)',
    timing: 'HND II Semesters 3–4',
    minParticipationExpectations: 'Minimum 16 weekly plant/workshop sessions with safety sign-off.',
    requiredLearningOutcomes: [
      'Trace automated factory I/O sensor faults and document protective relay coordination.',
    ],
    skillIds: ['skill-power-dist', 'skill-plc-diag'],
    competencyIds: ['comp-power-safety'],
    assessmentRequirement: 'Plant troubleshooting log and capstone control panel demonstration.',
    completionConditions: 'Pass live fault-isolation bench exam and submit signed safety audit log.',
    evidenceRequirements: 'Workshop technologist sign-off sheet and Permit-to-Work checklist.',
    registryPropertyRefs: ['PGM-PROP-B-005', 'PGM-PROP-B-006', 'PGM-PROP-B-007', 'PGM-PROP-A-061'],
  },
  {
    id: 'exp-req-bus',
    programmeId: 'pc-edu-nd-bus',
    experienceType: 'Industrial Attachment (SIWES)',
    learningEnvironment: 'Workplace',
    title: 'Commercial Office Administration SIWES Attachment',
    description:
      'Four-month supervised placement in an accounting, procurement, or commercial operations unit.',
    obligation: 'Mandatory',
    expectedDuration: '16 weeks',
    requiredDuration: '16 weeks',
    timing: 'Post-ND Year 1 Break',
    minParticipationExpectations: 'Continuous 16-week weekday office attachment.',
    requiredLearningOutcomes: [
      'Prepare departmental petty-cash reconciliations, stock cards, and vendor quotation summaries.',
    ],
    skillIds: ['skill-bookkeeping', 'skill-procurement'],
    competencyIds: ['comp-ops-coord'],
    assessmentRequirement: 'Signed employer logbook and departmental operations report.',
    completionConditions: 'Verified employer supervisor sign-off and passing departmental presentation.',
    evidenceRequirements: 'Completed SIWES logbook and post-attachment operations report.',
    registryPropertyRefs: ['PGM-PROP-B-005', 'PGM-PROP-B-006', 'PGM-PROP-B-007', 'PGM-PROP-A-061'],
  },
  {
    id: 'exp-req-nce',
    programmeId: 'pc-edu-nce-math',
    experienceType: 'Teaching Practice',
    learningEnvironment: 'Workplace',
    title: 'Supervised Secondary School STEM Teaching Practice',
    description:
      'Pre-service classroom instruction placement in cooperating basic and secondary schools.',
    obligation: 'Mandatory',
    expectedDuration: '12 weeks',
    requiredDuration: '12 weeks',
    timing: 'Year 3 Semester 1',
    minParticipationExpectations: 'Full school-term timetable teaching under cooperating mentor.',
    requiredLearningOutcomes: [
      'Plan and deliver mixed-ability algebra, statistics, and basic computing lessons.',
    ],
    skillIds: ['skill-math-pedagogy'],
    competencyIds: ['comp-inclusive-teach'],
    assessmentRequirement: 'Minimum 4 observed classroom lesson evaluations by college supervisors.',
    completionConditions: 'Satisfactory ratings across all 4 supervisor lesson observations.',
    evidenceRequirements: 'Lesson plan portfolio, attendance register, and supervisor observation forms.',
    registryPropertyRefs: ['PGM-PROP-B-005', 'PGM-PROP-B-006', 'PGM-PROP-B-007', 'PGM-PROP-A-061'],
  },
  {
    id: 'exp-req-ph',
    programmeId: 'pc-edu-msc-ph',
    experienceType: 'Fieldwork',
    learningEnvironment: 'Field environment',
    title: 'Community Health Epidemiological Field Survey',
    description:
      'Ethics-cleared field epidemiology data collection and surveillance audit across community health districts.',
    obligation: 'Mandatory',
    expectedDuration: '12 weeks',
    requiredDuration: '12 weeks',
    timing: 'Semester 3',
    minParticipationExpectations: 'Field survey execution and statistical dataset cleaning.',
    requiredLearningOutcomes: [
      'Execute community health sampling protocols and analyse incidence datasets in R or SPSS.',
    ],
    skillIds: ['skill-epidemiology', 'skill-biostats'],
    competencyIds: ['comp-health-evidence'],
    assessmentRequirement: 'Ethics-approved field survey report and statistical briefing.',
    completionConditions: 'Ethics sign-off and passing statistical briefing defence.',
    evidenceRequirements: 'Cleaned survey dataset, ethics clearance ref, and field briefing report.',
    registryPropertyRefs: ['PGM-PROP-B-005', 'PGM-PROP-B-006', 'PGM-PROP-B-007', 'PGM-PROP-A-061'],
  },
  {
    id: 'exp-req-bim',
    programmeId: 'pc-edu-pgd-bim',
    experienceType: 'Capstone / Industry Project',
    learningEnvironment: 'Studio / Workshop',
    title: 'Live Construction Site & BIM Clash Audit Practicum',
    description:
      'Applied 3D BIM federation and construction project controls audit on an active civil/building brief.',
    obligation: 'Mandatory',
    expectedDuration: '12 weeks',
    requiredDuration: '12 weeks',
    timing: 'Term 3',
    minParticipationExpectations: 'Bi-weekly site inspections plus federated model milestone submissions.',
    requiredLearningOutcomes: [
      'Detect structural/MEP clashes and quantify schedule/cost variance impacts.',
    ],
    skillIds: ['skill-bim-3d', 'skill-proj-mgmt'],
    competencyIds: ['comp-built-governance'],
    assessmentRequirement: 'Federated clash detection report and cost-schedule variance defence.',
    completionConditions: 'Passing critique by visiting BIM coordinator and faculty lead.',
    evidenceRequirements: 'Federated IFC/Revit clash log and schedule-variance dossier.',
    registryPropertyRefs: ['PGM-PROP-B-005', 'PGM-PROP-B-006', 'PGM-PROP-B-007', 'PGM-PROP-A-061'],
  },
  {
    id: 'exp-req-phd-agri',
    programmeId: 'pc-edu-phd-agri',
    experienceType: 'Applied Research Project',
    learningEnvironment: 'Research environment',
    title: 'Multi-Season Climate-Resilient Agronomy Field Trial',
    description:
      'Doctoral field experimentation investigating soil-water retention and post-harvest loss reduction.',
    obligation: 'Mandatory',
    expectedDuration: '2 cropping seasons (approx. 36 weeks)',
    requiredDuration: '36 weeks across 2 cropping seasons',
    timing: 'Years 2–3 Research Phase',
    minParticipationExpectations: 'Replicated field plot data collection across two wet/dry cycles.',
    requiredLearningOutcomes: [
      'Design and defend statistically valid multi-season agronomic field trials.',
    ],
    skillIds: ['skill-agronomy', 'skill-irrigation'],
    competencyIds: ['comp-agri-steward'],
    assessmentRequirement: 'Doctoral field progress seminar and oral viva defence.',
    completionConditions: 'Verified multi-season trial datasets and successful doctoral thesis defence.',
    evidenceRequirements: 'Field trial logs, statistical notebooks, and thesis chapters.',
    registryPropertyRefs: ['PGM-PROP-B-005', 'PGM-PROP-B-006', 'PGM-PROP-B-007', 'PGM-PROP-A-061'],
  },
  {
    id: 'exp-req-sol',
    programmeId: 'pc-occ-solar-pv',
    experienceType: 'Apprenticeship',
    learningEnvironment: 'Field environment',
    title: 'Live Commercial Rooftop Solar Installation Rotation',
    description:
      'Supervised field crew rotation installing commercial solar PV arrays and hybrid battery banks.',
    obligation: 'Mandatory',
    expectedDuration: '6 weeks',
    requiredDuration: '6 weeks',
    timing: 'Weeks 11–16',
    minParticipationExpectations: 'Participate in at least 2 live commercial rooftop or mini-grid installs.',
    requiredLearningOutcomes: [
      'Wire, earth, and test hybrid solar inverters safely under Permit-to-Work checklists.',
    ],
    skillIds: ['skill-solar-sizing', 'skill-inverter-comm', 'skill-hse-ptw'],
    competencyIds: ['comp-power-safety'],
    assessmentRequirement: 'Signed commissioning sheet across at least 2 live installations.',
    completionConditions: 'Zero safety breaches and lead commissioning engineer sign-off.',
    evidenceRequirements: 'Commissioning test sheets and PPE/lockout-tagout inspection log.',
    registryPropertyRefs: ['PGM-PROP-B-005', 'PGM-PROP-B-006', 'PGM-PROP-B-007', 'PGM-PROP-A-061'],
  },
  {
    id: 'exp-req-mkt',
    programmeId: 'pc-occ-digital-mkt',
    experienceType: 'Enterprise Project',
    learningEnvironment: 'Virtual / Cloud sandbox',
    title: 'SME Digital Brand Campaign Sprint',
    description:
      'Applied 4-week growth sprint executing search, social, and funnel attribution for a Nigerian MSME.',
    obligation: 'Recommended',
    expectedDuration: '4 weeks',
    requiredDuration: '4 weeks',
    timing: 'Weeks 9–12',
    minParticipationExpectations: 'Weekly sprint stand-ups and campaign optimisation review.',
    requiredLearningOutcomes: [
      'Evaluate paid-acquisition CAC and ROAS across live landing-page funnels.',
    ],
    skillIds: ['skill-digital-mkt'],
    competencyIds: ['comp-growth-strategy'],
    assessmentRequirement: 'Presented campaign attribution deck reviewed by mentor panel.',
    completionConditions: 'Mentor panel sign-off on attribution accuracy and creative audit.',
    evidenceRequirements: 'Attribution dashboard export and final campaign deck.',
    registryPropertyRefs: ['PGM-PROP-B-005', 'PGM-PROP-B-006', 'PGM-PROP-B-007', 'PGM-PROP-A-061'],
  },
  {
    id: 'exp-req-irr',
    programmeId: 'pc-occ-agri-irrig',
    experienceType: 'Agricultural Field Practice',
    learningEnvironment: 'Field environment',
    title: 'Demonstration Farm Crop-Cycle Residency',
    description:
      'Hands-on crop-cycle management operating solar drip networks and post-harvest cold-chain prep.',
    obligation: 'Mandatory',
    expectedDuration: '10 weeks',
    requiredDuration: '10 weeks',
    timing: 'Months 3–5',
    minParticipationExpectations: 'Daily morning greenhouse monitoring and weekly fertigation calibration.',
    requiredLearningOutcomes: [
      'Maintain optimal soil-moisture curves and grade perishable horticulture harvests.',
    ],
    skillIds: ['skill-irrigation'],
    competencyIds: ['comp-agri-steward'],
    assessmentRequirement: 'Field moisture/yield logbook and harvest grading pass.',
    completionConditions: 'Passing practical evaluation on drip commissioning and harvest grading.',
    evidenceRequirements: 'Irrigation calibration logs and graded harvest batch record.',
    registryPropertyRefs: ['PGM-PROP-B-005', 'PGM-PROP-B-006', 'PGM-PROP-B-007', 'PGM-PROP-A-061'],
  },
  {
    id: 'exp-req-acc',
    programmeId: 'pc-pro-accountancy',
    experienceType: 'Simulation-Based Practical Learning',
    learningEnvironment: 'Simulation environment',
    title: 'Audit Working Papers & Ethics Simulation Clinic',
    description:
      'Optional evening clinic simulating statutory IFRS/IPSAS audit sampling and ethical conflict panels.',
    obligation: 'Optional',
    expectedDuration: '10 weeks',
    requiredDuration: '10 weeks (evenings)',
    timing: 'Months 9–12',
    minParticipationExpectations: 'Completion of 4 simulated audit working-paper exercises.',
    requiredLearningOutcomes: [
      'Compile risk-based audit sampling files and defend materiality thresholds.',
    ],
    skillIds: ['skill-ipsas-ifrs', 'skill-internal-audit'],
    competencyIds: ['comp-audit-ethics'],
    assessmentRequirement: 'Peer-reviewed mock audit file and committee presentation.',
    completionConditions: 'Facilitator sign-off on working-paper completeness.',
    evidenceRequirements: 'Simulated audit file and ethics panel review notes.',
    registryPropertyRefs: ['PGM-PROP-B-005', 'PGM-PROP-B-006', 'PGM-PROP-B-007', 'PGM-PROP-A-061'],
  },
  {
    id: 'exp-req-eng',
    programmeId: 'pc-pro-eng-practice',
    experienceType: 'Cooperative Education',
    learningEnvironment: 'Workplace',
    title: 'Supervised Workplace Engineering Practice Logbook',
    description:
      'Concurrent workplace engineering logbook structured toward statutory registration requirements.',
    obligation: 'Mandatory',
    expectedDuration: '18 months (concurrent employment)',
    requiredDuration: '18 months (concurrent employment)',
    timing: 'Continuous throughout programme',
    minParticipationExpectations: 'Quarterly technical report submissions from active engineering employment.',
    requiredLearningOutcomes: [
      'Document independent engineering design calculations and site HSE accountability.',
    ],
    skillIds: ['skill-proj-mgmt', 'skill-hse-ptw'],
    competencyIds: ['comp-power-safety', 'comp-built-governance'],
    assessmentRequirement: 'Quarterly mentor sign-off and final registration portfolio defence.',
    completionConditions: 'Six consecutive quarterly sign-offs and mock panel readiness.',
    evidenceRequirements: 'Signed engineering experience logbook and HAZOP/calculation dossier.',
    registryPropertyRefs: ['PGM-PROP-B-005', 'PGM-PROP-B-006', 'PGM-PROP-B-007', 'PGM-PROP-A-061'],
  },
  {
    id: 'exp-req-nrs',
    programmeId: 'pc-pro-nursing',
    experienceType: 'Clinical Placement',
    learningEnvironment: 'Clinical environment',
    title: 'Maternity Ward & Primary Health Centre Clinical Posting',
    description:
      'Supervised clinical rotations across antenatal clinics, labour wards, and community cold-chain units.',
    obligation: 'Mandatory',
    expectedDuration: '28 weeks',
    requiredDuration: '28 weeks',
    timing: 'Months 6–12',
    minParticipationExpectations: 'Scheduled clinical shifts across maternal and primary health stations.',
    requiredLearningOutcomes: [
      'Perform emergency obstetric triage, partograph charting, and vaccine cold-chain governance.',
    ],
    skillIds: ['skill-clinical-triage'],
    competencyIds: ['comp-clinical-safety'],
    assessmentRequirement: 'Clinical procedure sign-offs and OSCE practical exam.',
    completionConditions: 'All mandatory clinical procedures signed off by ward preceptors + OSCE pass.',
    evidenceRequirements: 'Clinical procedure logbook and OSCE examiner sheets.',
    registryPropertyRefs: ['PGM-PROP-B-005', 'PGM-PROP-B-006', 'PGM-PROP-B-007', 'PGM-PROP-A-061'],
  },
  {
    id: 'exp-req-nsq',
    programmeId: 'pc-cert-nsq-mfg',
    experienceType: 'Work-Integrated Learning',
    learningEnvironment: 'Workplace',
    title: 'Factory Maintenance Portfolio & Practical Verification',
    description:
      'NSQF Level 3 portfolio compilation combining plant maintenance logs and observed bench diagnostics.',
    obligation: 'Mandatory',
    expectedDuration: '8 weeks',
    requiredDuration: '8 weeks',
    timing: 'Months 4–5',
    minParticipationExpectations: 'Observed bench diagnostics plus verified workplace task evidence.',
    requiredLearningOutcomes: [
      'Isolate PLC/pneumatic faults safely and compile NSQ-compliant portfolio evidence.',
    ],
    skillIds: ['skill-plc-diag', 'skill-hse-ptw'],
    competencyIds: ['comp-power-safety'],
    assessmentRequirement: 'Assessor observation of live bench diagnostics and workplace logbook.',
    completionConditions: 'Competency sign-off across all mandatory NSQ Level 3 performance units.',
    evidenceRequirements: 'NSQ portfolio dossier, assessor observation checklist, and oral questioning log.',
    registryPropertyRefs: ['PGM-PROP-B-005', 'PGM-PROP-B-006', 'PGM-PROP-B-007', 'PGM-PROP-A-061'],
  },
  {
    id: 'exp-req-fin',
    programmeId: 'pc-cert-data-fintech',
    experienceType: 'Industry-Sponsored Project',
    learningEnvironment: 'Virtual / Cloud sandbox',
    title: 'Synthetic Payment Switch Anomaly Capstone',
    description:
      'Applied 6-week capstone analysing synthetic payment ledger data for settlement gaps and AML flags.',
    obligation: 'Mandatory',
    expectedDuration: '6 weeks',
    requiredDuration: '6 weeks',
    timing: 'Weeks 11–16',
    minParticipationExpectations: 'Weekly mentor code reviews and final compliance briefing.',
    requiredLearningOutcomes: [
      'Write reproducible SQL/Python reconciliation scripts and flag KYC/AML threshold breaches.',
    ],
    skillIds: ['skill-sql-data', 'skill-aml-kyc'],
    competencyIds: ['comp-risk-reporting'],
    assessmentRequirement: 'Reproducible SQL/Python notebook and compliance brief.',
    completionConditions: 'Passing rubric on SQL accuracy, dashboard clarity, and AML escalation logic.',
    evidenceRequirements: 'Reproducible analytics notebook, BI export, and risk brief.',
    registryPropertyRefs: ['PGM-PROP-B-005', 'PGM-PROP-B-006', 'PGM-PROP-B-007', 'PGM-PROP-A-061'],
  },
];

export const EXPERIENTIAL_PROVISIONS: ExperientialLearningProvision[] = [
  {
    id: 'exp-prov-cs',
    programmeId: 'pc-edu-bsc-cs',
    requirementId: 'exp-req-cs',
    providerId: 'prov-lmut-01',
    providerName: 'Lagos Metropolitan University of Technology (Demo Institution)',
    title: 'University SIWES & Tech Placement Coordination (Demo Model)',
    description:
      'Dual-track placement coordination combining university-circulated vetted openings with student-sourced placements.',
    experienceType: 'Industrial Attachment (SIWES)',
    deliveryArrangement: 'Workplace-embedded with monthly faculty check-ins',
    providerOrganisesOrFacilitates: true,
    learnerSourcesIndependently: true,
    partnerHostId: 'host-paygrid-ng',
    expectedCapacity: 'Approx. 40 vetted cohort slots circulated; remaining cohort sources independently (Illustrative)',
    facilitationSummary:
      'The university Career & SIWES Unit issues placement letters and circulates vetted tech openings, while learners may also secure approved placements independently.',
    supervisionModel: 'Assigned workplace engineering lead + monthly academic faculty check-in.',
    assessmentArrangements: 'Workplace supervisor evaluation + campus departmental defence panel.',
    fundingOrSupport: 'Statutory SIWES administrative clearance (stipend varies by host — Demo).',
    provisionStatus: 'Active (Demo Model)',
  },
  {
    id: 'exp-prov-cs-cap',
    programmeId: 'pc-edu-bsc-cs',
    requirementId: 'exp-req-cs-cap',
    providerId: 'prov-lmut-01',
    providerName: 'Lagos Metropolitan University of Technology (Demo Institution)',
    title: 'Campus-Industry Capstone Project Clinic (Demo Model)',
    description:
      'Structured final-year software engineering sprint clinics supervised jointly by faculty and visiting reviewers.',
    experienceType: 'Capstone / Industry Project',
    deliveryArrangement: 'Campus & online hybrid sprint reviews',
    providerOrganisesOrFacilitates: true,
    learnerSourcesIndependently: false,
    expectedCapacity: '120 final-year students per session (Illustrative)',
    facilitationSummary:
      'Department pairs final-year student teams with scoped industry-style technical briefs and bi-weekly code clinics.',
    supervisionModel: 'Academic project supervisor + visiting alumni engineering reviewer.',
    assessmentArrangements: 'Live demo day rubric and repository code quality check.',
    fundingOrSupport: 'Cloud sandbox credits provided within demo curriculum model.',
    provisionStatus: 'Cohort-Scheduled (Demo)',
  },
  {
    id: 'exp-prov-ee',
    programmeId: 'pc-edu-hnd-ee',
    requirementId: 'exp-req-ee',
    providerId: 'prov-yap-02',
    providerName: 'Yaba Applied Polytechnic (Demo Institution)',
    title: 'Departmental Plant Audit & Rig Simulation Facilitation',
    description:
      'Department-managed factory diagnostic visits and high-voltage/PLC rig blocks.',
    experienceType: 'Work-Integrated Learning',
    deliveryArrangement: 'Scheduled industrial plant blocks + polytechnic automation lab',
    providerOrganisesOrFacilitates: true,
    learnerSourcesIndependently: false,
    partnerHostId: 'host-agbara-bottling',
    expectedCapacity: '85 HND II learners across rotated lab & plant groups (Illustrative)',
    facilitationSummary:
      'Polytechnic department schedules guided group factory diagnostic visits and studio rig simulations.',
    supervisionModel: 'Departmental workshop technologists + plant maintenance engineers.',
    assessmentArrangements: 'Bench troubleshooting test + signed plant inspection report.',
    fundingOrSupport: 'Lab equipment and scheduled group transport provided by department (Demo).',
    provisionStatus: 'Active (Demo Model)',
  },
  {
    id: 'exp-prov-bus',
    programmeId: 'pc-edu-nd-bus',
    requirementId: 'exp-req-bus',
    providerId: 'prov-kpc-03',
    providerName: 'Kaduna Polytechnic of Commerce (Demo Institution)',
    title: 'Independent Student SIWES Sourcing with Official Letters',
    description:
      'Polytechnic issues statutory SIWES introduction letters; students secure their own commercial placements.',
    experienceType: 'Industrial Attachment (SIWES)',
    deliveryArrangement: 'Learner-sourced external office attachment',
    providerOrganisesOrFacilitates: false,
    learnerSourcesIndependently: true,
    expectedCapacity: 'Not centrally capped (depends on student-sourced hosts)',
    facilitationSummary:
      'Learners are expected to source their own 16-week commercial office SIWES placement using official introduction letters issued by the polytechnic.',
    supervisionModel: 'Employer supervisor logbook verification + post-placement presentation.',
    assessmentArrangements: 'Logbook review and oral presentation upon return to campus.',
    fundingOrSupport: 'No institutional placement stipend; introduction letters issued free of charge (Demo).',
    provisionStatus: 'Active (Demo Model)',
  },
  {
    id: 'exp-prov-nce',
    programmeId: 'pc-edu-nce-math',
    requirementId: 'exp-req-nce',
    providerId: 'prov-kfce-04',
    providerName: 'Kano College of Teacher Education (Demo Institution)',
    title: 'Teaching Practice Unit School Placement Assignment',
    description:
      'Centralised placement of NCE Year 3 trainees into cooperating public and private schools.',
    experienceType: 'Teaching Practice',
    deliveryArrangement: 'In-school classroom posting across Kano cluster',
    providerOrganisesOrFacilitates: true,
    learnerSourcesIndependently: false,
    partnerHostId: 'host-kano-stem',
    expectedCapacity: '96 Year 3 trainees per academic term (Illustrative)',
    facilitationSummary:
      'Teaching Practice Coordinator assigns trainees directly to cooperating basic and secondary schools across Kano.',
    supervisionModel: 'School mentor teacher + visiting college lecturer observations.',
    assessmentArrangements: 'Four graded classroom teaching observations per trainee.',
    fundingOrSupport: 'Included in standard programme schedule (Demo).',
    provisionStatus: 'Cohort-Scheduled (Demo)',
  },
  {
    id: 'exp-prov-ph',
    programmeId: 'pc-edu-msc-ph',
    requirementId: 'exp-req-ph',
    providerId: 'prov-ehsu-05',
    providerName: 'Enugu Health Sciences University (Demo Institution)',
    title: 'Ethics & Health Facility Survey Facilitation',
    description:
      'Faculty provides ethics clearance and NGO/clinic introductions for Semester 3 fieldwork.',
    experienceType: 'Fieldwork',
    deliveryArrangement: 'Community health field enumeration + thesis supervision',
    providerOrganisesOrFacilitates: true,
    learnerSourcesIndependently: true,
    partnerHostId: 'host-civic-health-ngo',
    expectedCapacity: '35 postgraduate students per cohort (Illustrative)',
    facilitationSummary:
      'Faculty provides ethics clearance templates and local primary health facility introductions; employed students may use their host health agency.',
    supervisionModel: 'Academic thesis supervisor + facility public health officer.',
    assessmentArrangements: 'Field methodology evaluation and statistical briefing defence.',
    fundingOrSupport: 'Research ethics review support; field travel self-funded unless grant-supported (Demo).',
    provisionStatus: 'Active (Demo Model)',
  },
  {
    id: 'exp-prov-bim',
    programmeId: 'pc-edu-pgd-bim',
    requirementId: 'exp-req-bim',
    providerId: 'prov-asbe-06',
    providerName: 'Abuja School of Built Environment (Demo Institution)',
    title: 'BIM Studio Infrastructure Brief & Site Audit Track',
    description:
      'Provides federated BIM datasets and site walkthrough access for non-practising and practising engineers.',
    experienceType: 'Capstone / Industry Project',
    deliveryArrangement: 'Hybrid studio labs + scheduled Abuja site visits',
    providerOrganisesOrFacilitates: true,
    learnerSourcesIndependently: true,
    partnerHostId: 'host-abuja-civicbuild',
    expectedCapacity: '30 postgraduate learners per cohort (Illustrative)',
    facilitationSummary:
      'Studio provides sample infrastructure drawing sets; practising engineers may audit their own active construction site.',
    supervisionModel: 'Visiting BIM coordinator + faculty project controls lead.',
    assessmentArrangements: 'Live clash-resolution demonstration and cost-variance defence.',
    fundingOrSupport: 'Educational BIM software lab licences included (Demo).',
    provisionStatus: 'Cohort-Scheduled (Demo)',
  },
  {
    id: 'exp-prov-sol',
    programmeId: 'pc-occ-solar-pv',
    requirementId: 'exp-req-sol',
    providerId: 'prov-irsa-08',
    providerName: 'Ikeja Renewable Skills Academy (Demo Provider)',
    title: 'Academy-Assigned Solar Installation Crew Rotation',
    description:
      'Academy directly assigns trainees to live commercial rooftop installation crews during Weeks 11–16.',
    experienceType: 'Apprenticeship',
    deliveryArrangement: 'Full-time site rotation with commissioning crews',
    providerOrganisesOrFacilitates: true,
    learnerSourcesIndependently: false,
    partnerHostId: 'host-sunbridge-epc',
    expectedCapacity: '24 trainees per cohort (Illustrative)',
    facilitationSummary:
      'Academy assigns every trainee to a 6-week commercial solar installation crew through its demo contractor network.',
    supervisionModel: 'Lead field commissioning engineer on site daily.',
    assessmentArrangements: 'Practical commissioning checklists + safety observation.',
    fundingOrSupport: 'PPE kit and local site transport allowance included in demo model.',
    provisionStatus: 'Active (Demo Model)',
  },
  {
    id: 'exp-prov-mkt',
    programmeId: 'pc-occ-digital-mkt',
    requirementId: 'exp-req-mkt',
    providerId: 'prov-lcmg-09',
    providerName: 'Lekki Creative & Media Guild (Demo Provider)',
    title: 'Guild SME Campaign Brief Matching',
    description:
      'Guild pairs learner squads with volunteer MSME briefs for the 4-week growth sprint.',
    experienceType: 'Enterprise Project',
    deliveryArrangement: 'Online team sprints + weekly agency director critique',
    providerOrganisesOrFacilitates: true,
    learnerSourcesIndependently: false,
    partnerHostId: 'host-lagos-sme-growth',
    expectedCapacity: '40 learners per sprint cycle (Illustrative)',
    facilitationSummary:
      'Guild matches small cohorts with volunteer SME business briefs for the 4-week campaign sprint.',
    supervisionModel: 'Weekly remote agency creative director critique.',
    assessmentArrangements: 'Attribution deck presentation and conversion tracking review.',
    fundingOrSupport: 'Sandbox campaign test budget provided in demo curriculum.',
    provisionStatus: 'Cohort-Scheduled (Demo)',
  },
  {
    id: 'exp-prov-irr',
    programmeId: 'pc-occ-agri-irrig',
    requirementId: 'exp-req-irr',
    providerId: 'prov-iaih-10',
    providerName: 'Ibadan Agricultural Innovation Hub (Demo Provider)',
    title: 'On-Hub Demonstration Greenhouse Residency',
    description:
      'Direct access to hub-owned solar-irrigated greenhouse bays and cold-chain packhouse.',
    experienceType: 'Agricultural Field Practice',
    deliveryArrangement: 'On-site agricultural residency at Ibadan hub',
    providerOrganisesOrFacilitates: true,
    learnerSourcesIndependently: false,
    partnerHostId: 'host-oyo-agrohub',
    expectedCapacity: '20 trainees per crop cycle (Illustrative)',
    facilitationSummary:
      'On-site access to irrigated greenhouse bays at the Ibadan hub is included directly in the programme schedule.',
    supervisionModel: 'Resident agronomist and irrigation engineer.',
    assessmentArrangements: 'Practical irrigation calibration + harvest quality grading test.',
    fundingOrSupport: 'Farm tools, greenhouse inputs, and fertigation meters supplied on site (Demo).',
    provisionStatus: 'Active (Demo Model)',
  },
  {
    id: 'exp-prov-acc',
    programmeId: 'pc-pro-accountancy',
    requirementId: 'exp-req-acc',
    providerId: 'prov-nifp-11',
    providerName: 'Nigerian Institute of Financial Practice Academy (Demo Body)',
    title: 'Simulated Audit Clinic Provision (Optional)',
    description:
      'Evening simulated audit clinic; candidates remain responsible for securing statutory workplace training separately.',
    experienceType: 'Simulation-Based Practical Learning',
    deliveryArrangement: 'Evening hybrid case clinics',
    providerOrganisesOrFacilitates: true,
    learnerSourcesIndependently: false,
    expectedCapacity: '50 candidates per evening clinic cohort (Illustrative)',
    facilitationSummary:
      'Provider runs evening simulated audit clinics using anonymised public/corporate case files; statutory work-experience logs remain the candidate’s employment responsibility.',
    supervisionModel: 'Practising audit fellow clinic facilitators.',
    assessmentArrangements: 'Mock working-paper review and committee feedback.',
    fundingOrSupport: 'Optional add-on within tuition package (Demo).',
    provisionStatus: 'Cohort-Scheduled (Demo)',
  },
  {
    id: 'exp-prov-eng',
    programmeId: 'pc-pro-eng-practice',
    requirementId: 'exp-req-eng',
    providerId: 'prov-phep-12',
    providerName: 'Port Harcourt Engineering Practice Centre (Demo Body)',
    title: 'Mentor Pairing & Portfolio Review (Employment Self-Sourced)',
    description:
      'Centre pairs already-employed graduate engineers with senior mentors; does not place unemployed candidates.',
    experienceType: 'Cooperative Education',
    deliveryArrangement: 'Quarterly portfolio clinics alongside existing employment',
    providerOrganisesOrFacilitates: false,
    learnerSourcesIndependently: true,
    expectedCapacity: '60 mentees per annual intake (Illustrative)',
    facilitationSummary:
      'Candidates must already hold engineering employment independently; the centre provides structured mentor pairing and quarterly portfolio reviews.',
    supervisionModel: 'Assigned registered senior engineer mentor.',
    assessmentArrangements: 'Quarterly logbook audits and final mock registration interview.',
    fundingOrSupport: 'Mentorship coordination only; employer salary governs workplace phase (Demo).',
    provisionStatus: 'Active (Demo Model)',
  },
  {
    id: 'exp-prov-nrs',
    programmeId: 'pc-pro-nursing',
    requirementId: 'exp-req-nrs',
    providerId: 'prov-eahn-13',
    providerName: 'Enugu Allied Health & Nursing Practice Centre (Demo Body)',
    title: 'Centralised Clinical Ward Posting Office',
    description:
      'Clinical office assigns and rotates trainees directly across cooperating Enugu maternity and primary health facilities.',
    experienceType: 'Clinical Placement',
    deliveryArrangement: 'Scheduled clinical rotations in Enugu facilities',
    providerOrganisesOrFacilitates: true,
    learnerSourcesIndependently: false,
    partnerHostId: 'host-enugu-mch',
    expectedCapacity: '52 trainees per clinical cycle (Illustrative)',
    facilitationSummary:
      'Clinical Placement Office rotates trainees directly across partner maternity wards and primary health centres.',
    supervisionModel: 'Ward preceptor nurse-midwives + clinical instructors.',
    assessmentArrangements: 'Signed ward procedure logbooks and OSCE stations.',
    fundingOrSupport: 'Clinical scheduling managed by provider; sponsored nurses retain employer stipends (Demo).',
    provisionStatus: 'Active (Demo Model)',
  },
  {
    id: 'exp-prov-nsq',
    programmeId: 'pc-cert-nsq-mfg',
    requirementId: 'exp-req-nsq',
    providerId: 'prov-oita-15',
    providerName: 'Agbara Industrial Technical Assessment Centre (Demo Provider)',
    title: 'PLC Bench Assessment & Workplace Portfolio Verification',
    description:
      'Assessment centre delivers hands-on PLC benches while employed technicians log plant maintenance tasks.',
    experienceType: 'Work-Integrated Learning',
    deliveryArrangement: 'Assessment centre practical benches + plant evidence collection',
    providerOrganisesOrFacilitates: true,
    learnerSourcesIndependently: true,
    partnerHostId: 'host-agbara-bottling',
    expectedCapacity: '25 assessment candidates per quarter (Illustrative)',
    facilitationSummary:
      'Assessment centre provides PLC/pneumatic bench sessions; employed technicians log live maintenance tasks from their own plants.',
    supervisionModel: 'Accredited NSQ assessor + plant maintenance supervisor.',
    assessmentArrangements: 'Direct assessor observation + NSQ portfolio verification.',
    fundingOrSupport: 'Bench consumables included; employer release arranged by candidate (Demo).',
    provisionStatus: 'Active (Demo Model)',
  },
  {
    id: 'exp-prov-fin',
    programmeId: 'pc-cert-data-fintech',
    requirementId: 'exp-req-fin',
    providerId: 'prov-vicc-14',
    providerName: 'Victoria Island Cloud Capability Studio (Demo Provider)',
    title: 'Synthetic Payment Switch Capstone Workspace',
    description:
      'Studio provisions cloud SQL/Python sandboxes and industry mentor code reviews for the 6-week capstone.',
    experienceType: 'Industry-Sponsored Project',
    deliveryArrangement: 'Online cloud workspace + weekly live mentor clinics',
    providerOrganisesOrFacilitates: true,
    learnerSourcesIndependently: false,
    partnerHostId: 'host-paygrid-ng',
    expectedCapacity: '70 learners per cohort (Illustrative)',
    facilitationSummary:
      'Academy supplies synthetic Nigerian payment switch datasets and cloud SQL workspaces for the 6-week capstone.',
    supervisionModel: 'Practising FinTech risk/data mentors.',
    assessmentArrangements: 'Notebook reproducibility audit and compliance brief review.',
    fundingOrSupport: 'Cloud analytics sandbox included in programme fee (Demo).',
    provisionStatus: 'Cohort-Scheduled (Demo)',
  },
];

// Notice: Not every programme with a requirement has an active external opportunity listed!
// Exported directly from experientialData.ts so Programme Profile, Discovery, Comparison, and Experiential Hub stay synchronized.
export const EXPERIENTIAL_OPPORTUNITIES: ExperientialLearningOpportunity[] =
  EXPERIENTIAL_OPPORTUNITIES_EXTENDED;

export const PROGRAMME_OCCUPATION_RELATIONSHIPS: ProgrammeOccupationRelationship[] = [
  { programmeId: 'pc-edu-bsc-cs', occupationId: 'occ-swe', pathwayRelevance: 'Primary Target Role', notes: 'Core degree preparation for backend and full-stack roles.' },
  { programmeId: 'pc-edu-bsc-cs', occupationId: 'occ-cloud', pathwayRelevance: 'Related Progression Role', notes: 'Supported via cloud deployment electives and optional certifications.' },
  { programmeId: 'pc-edu-hnd-ee', occupationId: 'occ-elec-tech', pathwayRelevance: 'Primary Target Role', notes: 'Direct preparation for industrial power and automation maintenance.' },
  { programmeId: 'pc-edu-hnd-ee', occupationId: 'occ-proj-eng', pathwayRelevance: 'Related Progression Role', notes: 'Requires subsequent PGD/B.Eng. or statutory progression.' },
  { programmeId: 'pc-edu-nd-bus', occupationId: 'occ-ops-admin', pathwayRelevance: 'Primary Target Role', notes: 'Prepares entry-level branch and operations coordinators.' },
  { programmeId: 'pc-edu-nce-math', occupationId: 'occ-stem-teacher', pathwayRelevance: 'Primary Target Role', notes: 'Primary preparation for basic and secondary STEM teaching.' },
  { programmeId: 'pc-edu-msc-ph', occupationId: 'occ-epi', pathwayRelevance: 'Primary Target Role', notes: 'Equips practitioners for epidemiology and M&E roles.' },
  { programmeId: 'pc-edu-pgd-bim', occupationId: 'occ-bim', pathwayRelevance: 'Primary Target Role', notes: 'Bridges engineering graduates into digital BIM project controls.' },
  { programmeId: 'pc-edu-phd-agri', occupationId: 'occ-agri-res', pathwayRelevance: 'Primary Target Role', notes: 'Prepares principal investigators and food policy advisors.' },
  { programmeId: 'pc-occ-solar-pv', occupationId: 'occ-solar-tech', pathwayRelevance: 'Primary Target Role', notes: 'Direct trade preparation for solar PV installation crews.' },
  { programmeId: 'pc-occ-digital-mkt', occupationId: 'occ-dig-mkt', pathwayRelevance: 'Primary Target Role', notes: 'Prepares performance campaign and content specialists.' },
  { programmeId: 'pc-occ-agri-irrig', occupationId: 'occ-irrig-sup', pathwayRelevance: 'Primary Target Role', notes: 'Direct preparation for greenhouse and drip irrigation management.' },
  { programmeId: 'pc-pro-accountancy', occupationId: 'occ-auditor', pathwayRelevance: 'Primary Target Role', notes: 'Prepares candidates for statutory audit and public finance.' },
  { programmeId: 'pc-pro-eng-practice', occupationId: 'occ-proj-eng', pathwayRelevance: 'Primary Target Role', notes: 'Structures technical logs toward registered engineering practice.' },
  { programmeId: 'pc-pro-nursing', occupationId: 'occ-mch-nurse', pathwayRelevance: 'Primary Target Role', notes: 'Advances clinical nurses in maternal and primary healthcare.' },
  { programmeId: 'pc-cert-cloud-aws', occupationId: 'occ-cloud', pathwayRelevance: 'Primary Target Role', notes: 'Targeted preparation for cloud operations and DevOps roles.' },
  { programmeId: 'pc-cert-nsq-mfg', occupationId: 'occ-elec-tech', pathwayRelevance: 'Primary Target Role', notes: 'Validates factory PLC and pneumatic maintenance competencies.' },
  { programmeId: 'pc-cert-data-fintech', occupationId: 'occ-data-fintech', pathwayRelevance: 'Primary Target Role', notes: 'Direct preparation for payment analytics and AML risk roles.' },
];

export const PROGRAMME_INDUSTRY_RELATIONSHIPS: ProgrammeIndustryRelationship[] = [
  { programmeId: 'pc-edu-bsc-cs', industryId: 'ind-computing', relevanceNote: 'Primary software and cloud technology sector.' },
  { programmeId: 'pc-edu-bsc-cs', industryId: 'ind-fintech', relevanceNote: 'Major graduate destination for Nigerian banking and FinTech engineering.' },
  { programmeId: 'pc-edu-hnd-ee', industryId: 'ind-energy', relevanceNote: 'Utility distribution and commercial energy contractors.' },
  { programmeId: 'pc-edu-hnd-ee', industryId: 'ind-mfg', relevanceNote: 'Factory automation and bottling plant maintenance.' },
  { programmeId: 'pc-edu-nd-bus', industryId: 'ind-business', relevanceNote: 'SME operations, retail trade, and commercial administration.' },
  { programmeId: 'pc-edu-nce-math', industryId: 'ind-education', relevanceNote: 'Secondary schools, STEM academies, and EdTech centres.' },
  { programmeId: 'pc-edu-msc-ph', industryId: 'ind-health', relevanceNote: 'Public health ministries, hospitals, and health NGOs.' },
  { programmeId: 'pc-edu-pgd-bim', industryId: 'ind-construction', relevanceNote: 'Civil contracting, QS consultancies, and urban infrastructure.' },
  { programmeId: 'pc-edu-phd-agri', industryId: 'ind-agri', relevanceNote: 'Agronomic R&D institutes and food value chains.' },
  { programmeId: 'pc-occ-solar-pv', industryId: 'ind-energy', relevanceNote: 'Commercial solar EPCs and rural mini-grid operators.' },
  { programmeId: 'pc-occ-digital-mkt', industryId: 'ind-creative', relevanceNote: 'Digital agencies, consumer D2C brands, and media studios.' },
  { programmeId: 'pc-occ-agri-irrig', industryId: 'ind-agri', relevanceNote: 'Commercial horticulture farms and cold-chain aggregators.' },
  { programmeId: 'pc-pro-accountancy', industryId: 'ind-fintech', relevanceNote: 'Audit practices, corporate treasury, and financial services.' },
  { programmeId: 'pc-pro-accountancy', industryId: 'ind-business', relevanceNote: 'Public sector ministries and regulatory governance.' },
  { programmeId: 'pc-pro-eng-practice', industryId: 'ind-energy', relevanceNote: 'Energy services and industrial plant operations.' },
  { programmeId: 'pc-pro-nursing', industryId: 'ind-health', relevanceNote: 'Maternity hospitals and primary health centres.' },
  { programmeId: 'pc-cert-cloud-aws', industryId: 'ind-computing', relevanceNote: 'Managed cloud services and enterprise SaaS.' },
  { programmeId: 'pc-cert-nsq-mfg', industryId: 'ind-mfg', relevanceNote: 'Industrial packaging, beverage, and processing factories.' },
  { programmeId: 'pc-cert-data-fintech', industryId: 'ind-fintech', relevanceNote: 'Payment processors, digital banks, and compliance teams.' },
];

export function buildLearnerAchievements(
  programmeId: string,
  completionRatePct: number,
  transitionRatePct: number,
  category: string,
  hasExperiential: boolean
): LearnerAchievementSummary[] {
  return [
    {
      id: `ach-${programmeId}-1`,
      programmeId,
      category: 'Educational credential attainment',
      programmeExpectation:
        category === 'Educational Programmes'
          ? 'Expected upon passing all credit units and final project/thesis.'
          : 'Not applicable as a formal academic degree track.',
      reportedIllustrativeResult:
        category === 'Educational Programmes'
          ? `${Math.max(completionRatePct - 3, 70)}% illustrative cohort award rate`
          : 'N/A (Non-academic category)',
      cohortContext: 'Illustrative demo sample',
      verificationStatus: 'Illustrative demonstration data',
    },
    {
      id: `ach-${programmeId}-2`,
      programmeId,
      category: 'Skills-based credential attainment',
      programmeExpectation: 'Optional or aligned skills-based/NSQ competency assessment where pursued.',
      reportedIllustrativeResult: '54% illustrative candidate pass/uptake rate',
      cohortContext: 'Illustrative subset taking external/NSQ assessment',
      verificationStatus: 'Illustrative demonstration data',
    },
    {
      id: `ach-${programmeId}-3`,
      programmeId,
      category: 'Professional credential attainment',
      programmeExpectation:
        category === 'Professional Programmes'
          ? 'Candidates sit external professional body examinations or registration panels.'
          : 'Available as post-completion progression route where applicable.',
      reportedIllustrativeResult:
        category === 'Professional Programmes'
          ? '68% illustrative stage progression rate'
          : 'Not tracked as a primary programme KPI (Demo)',
      cohortContext: 'Illustrative demo sample',
      verificationStatus: 'Illustrative demonstration data',
    },
    {
      id: `ach-${programmeId}-4`,
      programmeId,
      category: 'Experiential learning participation',
      programmeExpectation: hasExperiential
        ? 'Mandatory or recommended practical placement/capstone requirement.'
        : 'Not required for this programme.',
      reportedIllustrativeResult: hasExperiential
        ? '92% illustrative eligible learner participation'
        : 'N/A',
      cohortContext: 'Illustrative demo sample',
      verificationStatus: 'Illustrative demonstration data',
    },
    {
      id: `ach-${programmeId}-5`,
      programmeId,
      category: 'Experiential learning completion',
      programmeExpectation: hasExperiential
        ? 'Supervisor sign-off and completion of required practical hours.'
        : 'Not required for this programme.',
      reportedIllustrativeResult: hasExperiential
        ? '88% illustrative logbook/capstone completion'
        : 'N/A',
      cohortContext: 'Illustrative demo sample',
      verificationStatus: 'Illustrative demonstration data',
    },
    {
      id: `ach-${programmeId}-6`,
      programmeId,
      category: 'Programme completion',
      programmeExpectation: 'Fulfilment of all curriculum, assessment, and residency obligations.',
      reportedIllustrativeResult: `${completionRatePct}% illustrative cohort completion`,
      cohortContext: 'Illustrative demo cohort',
      verificationStatus: 'Illustrative demonstration data',
    },
    {
      id: `ach-${programmeId}-7`,
      programmeId,
      category: 'Graduate progression and employment outcomes',
      programmeExpectation: 'Potential career or further-study transition (not guaranteed).',
      reportedIllustrativeResult: `${transitionRatePct}% illustrative 6-month role/pathway transition`,
      cohortContext: 'Illustrative post-completion follow-up sample',
      verificationStatus: 'Illustrative demonstration data',
    },
  ];
}

export function buildEvidenceAndVerification(programmeId: string, providerName: string): {
  evidence: EvidenceRecord[];
  verifications: Record<string, VerificationRecord>;
} {
  const ev1: EvidenceRecord = {
    id: `ev-${programmeId}-1`,
    programmeId,
    informationItem: 'Programme overview, duration & curriculum modules',
    sourceOrganisation: providerName,
    sourceReference: 'Not published (Illustrative demonstration record)',
    dateOfSource: '2026-10-01',
    responsibleContributor: 'ProgMap Demo Curation Team',
  };
  const ev2: EvidenceRecord = {
    id: `ev-${programmeId}-2`,
    programmeId,
    informationItem: 'Credential relationships & occupational alignment',
    sourceOrganisation: 'ProgMap Taxonomy Working Model',
    sourceReference: 'Internal schema mapping (Demo — no external endorsement claimed)',
    dateOfSource: '2026-10-10',
    responsibleContributor: 'ProgMap Curriculum Analyst',
  };
  const ev3: EvidenceRecord = {
    id: `ev-${programmeId}-3`,
    programmeId,
    informationItem: 'Illustrative learner achievements & graduate transition figures',
    sourceOrganisation: 'ProgMap Synthetic Outcomes Model',
    sourceReference: 'Simulated demonstration figures (unverified)',
    dateOfSource: '2026-10-15',
    responsibleContributor: 'ProgMap Outcomes Demo Dataset',
  };

  return {
    evidence: [ev1, ev2, ev3],
    verifications: {
      [ev1.id]: {
        id: `ver-${programmeId}-1`,
        evidenceRecordId: ev1.id,
        lastCheckedDate: '2026-10-15',
        status: 'Illustrative demonstration data',
        reviewerNote: 'Sample institutional structure awaiting live provider submission.',
      },
      [ev2.id]: {
        id: `ver-${programmeId}-2`,
        evidenceRecordId: ev2.id,
        lastCheckedDate: '2026-10-15',
        status: 'Pending review',
        reviewerNote: 'Mapped to illustrative Nigerian occupational clusters for MVP testing.',
      },
      [ev3.id]: {
        id: `ver-${programmeId}-3`,
        evidenceRecordId: ev3.id,
        lastCheckedDate: '2026-10-15',
        status: 'Illustrative demonstration data',
        reviewerNote: 'Figures are synthetic placeholders; not audited institutional statistics.',
      },
    },
  };
}

export function getProgrammeProfileBundle(programmeId: string, baseOutcomes?: {
  cohortSizeSample: number;
  reportingWindow: string;
  completionRatePct: number;
  employmentOrTransitionRatePct: number;
  furtherStudyRatePct: number;
  medianTimeToPlacementMonths: number;
  primaryDestinations: string[];
  methodologyNote: string;
}, category = 'Educational Programmes', providerId = 'prov-lmut-01', hasExperiential = true) {
  const provider = PROVIDERS[providerId];
  const learningOutcomes = PROGRAMME_LEARNING_OUTCOMES.filter(
    (lo) => lo.programmeId === programmeId
  );
  const modules = PROGRAMME_MODULES.filter((m) => m.programmeId === programmeId);
  const credentialRelationships = PROGRAMME_CREDENTIAL_RELATIONSHIPS.filter(
    (r) => r.programmeId === programmeId
  ).map((rel) => ({
    relationship: rel,
    credential: CREDENTIALS[rel.credentialId],
  }));

  const experientialRequirements = EXPERIENTIAL_REQUIREMENTS.filter(
    (req) => req.programmeId === programmeId
  );
  const experientialProvisions = EXPERIENTIAL_PROVISIONS.filter(
    (prov) => prov.programmeId === programmeId
  );
  const experientialAssociations = getAssociationsForProgramme(programmeId);
  const courseLearningAssociations = getCourseAssociationsForProgramme(programmeId);
  const experientialOpportunities = getOpportunitiesForProgramme(programmeId);
  const experientialSummaries = getExperientialSummariesForProgramme(programmeId);

  const occupations = PROGRAMME_OCCUPATION_RELATIONSHIPS.filter(
    (r) => r.programmeId === programmeId
  ).map((rel) => ({
    relationship: rel,
    occupation: OCCUPATIONS[rel.occupationId],
  }));

  const industries = PROGRAMME_INDUSTRY_RELATIONSHIPS.filter(
    (r) => r.programmeId === programmeId
  ).map((rel) => ({
    relationship: rel,
    industry: INDUSTRIES[rel.industryId],
  }));

  const completionPct = baseOutcomes?.completionRatePct ?? 85;
  const transitionPct = baseOutcomes?.employmentOrTransitionRatePct ?? 76;

  const achievements = buildLearnerAchievements(
    programmeId,
    completionPct,
    transitionPct,
    category,
    hasExperiential
  );

  const outcomeSummary: ProgrammeOutcome | undefined = baseOutcomes
    ? {
        id: `out-${programmeId}`,
        programmeId,
        ...baseOutcomes,
        verificationStatus: 'Illustrative demonstration data',
      }
    : undefined;

  const { evidence, verifications } = buildEvidenceAndVerification(
    programmeId,
    provider?.name ?? 'Illustrative Provider'
  );

  return {
    provider,
    learningOutcomes,
    modules,
    credentialRelationships,
    experientialRequirements,
    experientialProvisions,
    experientialAssociations,
    courseLearningAssociations,
    experientialOpportunities,
    experientialSummaries,
    occupations,
    industries,
    achievements,
    outcomeSummary,
    evidence,
    verifications,
    skillsLookup: SKILLS,
    competenciesLookup: COMPETENCIES,
  };
}
