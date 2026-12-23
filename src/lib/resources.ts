export const resources = {
  'the-silent-realization-gap': {
    title: 'The Silent Realization Gap',
    description: 'A framework for examining where margin went when AI changed delivery time, and deciding what that means for pricing legal work.',
  },
  'generative-ai-due-diligence-framework': {
    title: 'Generative AI Due Diligence Framework',
    description: 'A vendor assessment worksheet covering input data, indemnity, accuracy and security, with space to record answers and their status.',
  },
  'contract-intake-and-metadata-pipeline': {
    title: 'Contract Intake & Metadata Pipeline',
    description: 'A blueprint for replacing email-based contract intake with a structured process, from the audit and data fields to the intake interface.',
  },
  'contract-ai-implementation-kit': {
    title: 'Contract AI Implementation Kit',
    description: 'A playbook for assessing where AI can help with contract work and planning its implementation.',
  },
  'questions-to-ask-any-ai-vendor': {
    title: 'Questions to Ask Any AI Vendor',
    description: 'A checklist for comparing AI vendors on data use, privacy, security and how their systems behave.',
  },
  'ai-agent-readiness-audit': {
    title: 'AI Agent Readiness Audit',
    description: 'An audit for checking whether your team can give an AI agent the information and context it needs before you deploy it.',
  },
  'tech-stack-audit-checklist': {
    title: 'Tech Stack Audit Checklist',
    description: 'A checklist for reviewing how your tools work together and where gaps may be costing your team time.',
  },
  'legal-automation-checklist-analysis': {
    title: 'Legal Automation Checklist Analysis',
    description: 'An audit for spotting manual work and wasted effort in a legal technology stack.',
  },
  'legal-tech-buying-acquisition-audit': {
    title: 'Legal Tech Buying: Acquisition Audit',
    description: 'Due diligence questions to use before buying legal technology, including what suppliers do with client data.',
  },
  'clm-tier-fit-assessment': {
    title: 'CLM Tier Fit Assessment',
    description: 'A decision aid for matching your team’s requirements to the right level of contract lifecycle management software.',
  },
  'migrate-to-clio-in-30-days': {
    title: 'Migrate to Clio in 30 Days',
    description: 'A 30-day protocol for planning the move to Clio, from preparing your records to managing the change.',
  },
  'e-discovery-vendor-evaluation-matrix': {
    title: 'E-Discovery Vendor Evaluation Matrix',
    description: 'A matrix for comparing e-discovery vendors and assessing their AI capabilities before you buy.',
  },
  'document-automation-architect-pack': {
    title: 'Document Automation Architect Pack',
    description: 'A guide to designing document automation that goes beyond merging fields into templates.',
  },
  'state-of-legal-tech-2025': {
    title: 'State of Legal Tech 2025',
    description: 'An archived strategic report on legal technology in 2025, kept for historical reference.',
  },
  'roi-of-legal-tech-investments-2026': {
    title: 'ROI of Legal Tech Investments 2026',
    description: 'A January 2026 report looking back at technology investment in 2025 and considering where firms can get value next.',
  },
} as const;

export type ResourceSlug = keyof typeof resources;
export type PublicResource = { title: string; description: string; held: boolean };

export type ResourceKind =
  | 'Framework'
  | 'Worksheet'
  | 'Blueprint'
  | 'Playbook'
  | 'Checklist'
  | 'Audit'
  | 'Assessment'
  | 'Protocol'
  | 'Matrix'
  | 'Guide'
  | 'Report';

type ResourceDetail = {
  kind: ResourceKind;
  audience: string;
  covers: readonly string[];
  related: readonly [ResourceSlug, ResourceSlug];
};

// Editorial detail lives in Git because the Baserow catalogue owns only the
// public title, description, attachment and release hold. Every point below
// stays within the catalogue description for that resource.
export const resourceDetails = {
  'the-silent-realization-gap': {
    kind: 'Framework',
    audience: 'For anyone deciding what AI-changed delivery time means for pricing legal work.',
    covers: [
      'Where delivery time changed after AI entered the work',
      'How that change moved margin',
      'What that means for pricing legal work',
    ],
    related: ['tech-stack-audit-checklist', 'legal-automation-checklist-analysis'],
  },
  'generative-ai-due-diligence-framework': {
    kind: 'Worksheet',
    audience: 'For teams assessing a generative AI vendor before they buy.',
    covers: [
      'Input data, and what the vendor does with it',
      'Indemnity and liability',
      'Accuracy, evaluation and known failure modes',
      'Security controls and incident handling',
    ],
    related: ['questions-to-ask-any-ai-vendor', 'ai-agent-readiness-audit'],
  },
  'contract-intake-and-metadata-pipeline': {
    kind: 'Blueprint',
    audience: 'For teams whose contract requests arrive by email.',
    covers: [
      'How contract requests arrive today',
      'The data fields a contract needs',
      'The intake interface',
      'The audit that comes before the build',
    ],
    related: ['document-automation-architect-pack', 'legal-automation-checklist-analysis'],
  },
  'contract-ai-implementation-kit': {
    kind: 'Playbook',
    audience: 'For legal teams assessing where AI can help with contract work.',
    covers: [
      'Where AI can help with contract work',
      'How to assess where it helps',
      'Planning the implementation',
    ],
    related: ['generative-ai-due-diligence-framework', 'questions-to-ask-any-ai-vendor'],
  },
  'questions-to-ask-any-ai-vendor': {
    kind: 'Checklist',
    audience: 'For anyone comparing AI vendors who needs the same questions asked every time.',
    covers: [
      'Data use and retention',
      'Privacy and security',
      'How the system behaves when it is wrong',
      'Answers you can compare across vendors',
    ],
    related: ['generative-ai-due-diligence-framework', 'ai-agent-readiness-audit'],
  },
  'ai-agent-readiness-audit': {
    kind: 'Audit',
    audience: 'For teams preparing to deploy an AI agent that depends on their information and context.',
    covers: [
      'The information an agent needs',
      'The context your team has to supply',
      'Readiness checks before deployment',
    ],
    related: ['questions-to-ask-any-ai-vendor', 'generative-ai-due-diligence-framework'],
  },
  'tech-stack-audit-checklist': {
    kind: 'Checklist',
    audience: 'For operations leads reviewing how their tools work together.',
    covers: [
      'How your tools connect',
      'Where the gaps are',
      'Which gaps cost the team time',
    ],
    related: ['legal-automation-checklist-analysis', 'legal-tech-buying-acquisition-audit'],
  },
  'legal-automation-checklist-analysis': {
    kind: 'Audit',
    audience: 'For teams reviewing manual work and wasted effort in a legal technology stack.',
    covers: [
      'Manual work in the current stack',
      'Wasted effort in the current stack',
      'The parts of the stack to review',
    ],
    related: ['tech-stack-audit-checklist', 'document-automation-architect-pack'],
  },
  'legal-tech-buying-acquisition-audit': {
    kind: 'Audit',
    audience: 'For anyone preparing to buy legal technology.',
    covers: [
      'Questions to ask before you buy',
      'What suppliers do with client data',
      'The answers to compare before you buy',
    ],
    related: ['clm-tier-fit-assessment', 'e-discovery-vendor-evaluation-matrix'],
  },
  'clm-tier-fit-assessment': {
    kind: 'Assessment',
    audience: 'For teams matching their requirements to a level of contract lifecycle management software.',
    covers: [
      'Your team’s requirements',
      'The level of contract lifecycle management that fits',
      'The trade-offs between levels',
    ],
    related: ['legal-tech-buying-acquisition-audit', 'migrate-to-clio-in-30-days'],
  },
  'migrate-to-clio-in-30-days': {
    kind: 'Protocol',
    audience: 'For firms planning a move to Clio and the change that comes with it.',
    covers: [
      'Preparing your records',
      'The 30-day sequence',
      'Managing the change with the team',
    ],
    related: ['tech-stack-audit-checklist', 'clm-tier-fit-assessment'],
  },
  'e-discovery-vendor-evaluation-matrix': {
    kind: 'Matrix',
    audience: 'For teams comparing e-discovery vendors before they buy.',
    covers: [
      'Vendor comparison',
      'AI capability assessment',
      'The questions to apply to each vendor',
    ],
    related: ['legal-tech-buying-acquisition-audit', 'generative-ai-due-diligence-framework'],
  },
  'document-automation-architect-pack': {
    kind: 'Guide',
    audience: 'For teams designing document automation beyond a single template.',
    covers: [
      'Designing the automation',
      'Where templates stop and design starts',
      'What the automation has to support',
    ],
    related: ['contract-intake-and-metadata-pipeline', 'legal-automation-checklist-analysis'],
  },
  'state-of-legal-tech-2025': {
    kind: 'Report',
    audience: 'For readers checking the 2025 view of legal technology.',
    covers: [
      'Legal technology in 2025',
      'The strategic view recorded at the time',
      'An archive for historical reference',
    ],
    related: ['the-silent-realization-gap', 'tech-stack-audit-checklist'],
  },
  'roi-of-legal-tech-investments-2026': {
    kind: 'Report',
    audience: 'For readers reviewing technology investment in 2025 and where firms can get value next.',
    covers: [
      'Technology investment in 2025',
      'Where firms can get value next',
      'A January 2026 view',
    ],
    related: ['state-of-legal-tech-2025', 'the-silent-realization-gap'],
  },
} as const satisfies Record<ResourceSlug, ResourceDetail>;

const resourceGuidance: Record<ResourceKind, string> = {
  Framework:
    'Use the framework to structure a conversation, not to produce a score. The value is in naming what changed and what it means for the decision in front of you.',
  Worksheet:
    'Fill it in with the vendor in the room. Record the answer and its status, and keep the evidence with the response.',
  Blueprint:
    'Read it before you build. Use the sequence to test the current process, agree the fields and design the intake around the work.',
  Playbook:
    'Start with the assessment, then choose one stage to test. Do not treat the plan as approval to roll out everywhere at once.',
  Checklist:
    'Work through it with the people who run the process. Tick what is true, note the evidence, and leave the rest open rather than guessing.',
  Audit:
    'Use it as a working audit. Bring the people who own the process, record what is true today, and give each gap an owner and a next step.',
  Assessment:
    'Bring your requirements first, then compare the options against them. The aim is the smallest fit for the work.',
  Protocol:
    'Treat the sequence as a plan, not a deadline. Prepare the records before the move and keep the team involved in the change.',
  Matrix:
    'Score each vendor against the same questions. Use the gaps in the answers as a reason to ask again.',
  Guide:
    'Use the guide at design time, before a template is built. Test each decision against the work the document has to support.',
  Report:
    'Read it for context, not as current advice. Check the date and use it alongside newer evidence.',
};

export function resourceUse(kind: ResourceKind) {
  return resourceGuidance[kind];
}

export const roiReportSlug = 'roi-of-legal-tech-investments-2026' as const satisfies ResourceSlug;
export const roiReportPath = `/resources/${roiReportSlug}/`;

export function isRoiReportReleased(value: string | undefined) {
  return value === 'true';
}

export function unavailableResourcePaths(
  catalogue: Record<ResourceSlug, Pick<PublicResource, 'held'>>,
  roiReleaseApproved: boolean,
) {
  return new Set(
    (Object.keys(catalogue) as ResourceSlug[])
      .filter((slug) => !canDownloadResource(slug, roiReleaseApproved, catalogue[slug].held))
      .map(resourcePath),
  );
}

export const resourceSourceSlugs: Record<ResourceSlug, string> = {
  'the-silent-realization-gap': 'the-silent-realization-gap',
  'generative-ai-due-diligence-framework': 'gen-ai-due-diligence-framework',
  'contract-intake-and-metadata-pipeline': 'contract-intake-metadata-pipeline',
  'contract-ai-implementation-kit': 'contract-ai-implementation-kit',
  'questions-to-ask-any-ai-vendor': 'questions-ai-vendor',
  'ai-agent-readiness-audit': 'ai-agent-readiness-audit',
  'tech-stack-audit-checklist': 'tech-stack-audit-checklist',
  'legal-automation-checklist-analysis': 'legal-automation-maturity-audit',
  'legal-tech-buying-acquisition-audit': 'legal-tech-due-diligence',
  'clm-tier-fit-assessment': 'clm-tier-fit-assessment',
  'migrate-to-clio-in-30-days': 'migrate-clio-30-days',
  'e-discovery-vendor-evaluation-matrix': 'agentic-ediscovery-matrix',
  'document-automation-architect-pack': 'document-automation-protocol',
  'state-of-legal-tech-2025': 'state-of-legal-tech-2025',
  'roi-of-legal-tech-investments-2026': 'roi-legal-tech-investments-2025',
};

export function resourcePath(slug: ResourceSlug) {
  return `/resources/${slug}/`;
}

export function canDownloadResource(slug: ResourceSlug, roiReleaseApproved: boolean, held: boolean) {
  return !held && (slug !== roiReportSlug || roiReleaseApproved);
}

export function isResourceSlug(value: string): value is ResourceSlug {
  return Object.hasOwn(resources, value);
}

export const portfolioUpdatesConsent = {
  field: 'portfolio-updates',
  version: 'v1',
  label: 'Email me new Field notes and resources',
} as const;
