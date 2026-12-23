// One vocabulary shared by the editor, the build and the search filter.
export const TAGS = [
  'legal operations',
  'automation',
  'no-code',
  'product',
  'ai',
  'data and apis',
  'productivity',
  'career',
  'community',
  'tutorial',
] as const;

export type Tag = (typeof TAGS)[number];

export const TAG_LABELS: Record<string, string> = {
  'legal operations': 'Legal operations',
  automation: 'Automation',
  'no-code': 'No-code',
  product: 'Product',
  ai: 'AI',
  'data and apis': 'Data and APIs',
  productivity: 'Productivity',
  career: 'Career',
  community: 'Community',
  tutorial: 'Tutorial',
};

export const TAG_GROUPS = [
  {
    label: 'Topics',
    tags: [
      'legal operations',
      'automation',
      'no-code',
      'product',
      'ai',
      'data and apis',
      'productivity',
      'career',
      'community',
    ],
  },
  { label: 'Formats', tags: ['tutorial'] },
] as const;

export const TAG_OPTIONS = TAGS.map((value) => ({
  label: TAG_LABELS[value],
  value,
}));
