type NavKey = 'work' | 'about' | 'resources';

export interface PageCase {
  path: string;
  title: string;
  heading: string;
  description: string;
  current: NavKey | null;
  images: number;
}

export const pages: PageCase[] = [
  { path: '/', title: 'Juliet Edjere A. · Operations, data and legal technology',
    heading: 'Juliet Edjere A.',
    description:
      'Juliet Edjere A. is a non-practising lawyer working in operations, data and legal technology. She maps how work moves, improves the data and tools behind it, and hands over something the team can run.',
    current: null,
    images: 5,
  },
  { path: '/about/', title: 'About · Juliet Edjere A.',
    heading: 'Non-practising lawyer, operator by trade.',
    description:
      'Juliet Edjere A. is a non-practising lawyer who helps teams improve how they work, from redesigning processes and data to implementing tools and training the people who use them.',
    current: 'about',
    images: 1,
  },
  { path: '/work/', title: 'Work · Juliet Edjere A.',
    heading: 'Work',
    description:
      'Selected consulting, product and technical work across legal operations, data and law, with eight case studies.',
    current: 'work',
    images: 3,
  },
  { path: '/resources/', title: 'Resources · Juliet Edjere A.',
    heading: 'Resources',
    description:
      'Playbooks, checklists and frameworks for operations, data and legal technology. Use them to review your tools, assess a vendor or design a better workflow.',
    current: 'resources',
    images: 3,
  },
  { path: '/consulting/', title: 'Consulting · Juliet Edjere A.',
    heading: 'Consulting',
    description:
      'Consulting on operations, data governance and systems implementation. Bring one workflow or dataset, get a plan, a build and a handover the team can run.',
    current: null,
    images: 2,
  },
  { path: '/case-helplines/', title: 'Helplines Partnership: operational database rebuild · Juliet Edjere A.',
    heading: 'Helplines Partnership',
    description:
      'External consulting for Helplines Partnership: leading discovery, redesigning and building its operational database, and documenting it for the teams using it.',
    current: 'work',
    images: 0,
  },
  { path: '/case-alpodo/', title: 'Alpodo: evidence for matter economics · Juliet Edjere A.',
    heading: 'Alpodo',
    description:
      'A matter-level view of what AI changed in delivery, time and billing, built by Juliet Edjere A.',
    current: 'work',
    images: 1,
  },
  { path: '/case-baserow/', title: 'Baserow: integrations, implementation and adoption · Juliet Edjere A.',
    heading: 'Baserow',
    description:
      'Product documentation, solutions architecture and integration work at Baserow, including a reusable Power Automate connector.',
    current: 'work',
    images: 1,
  },
  { path: '/case-nine/', title: 'Nine: positioning an AI coworker · Juliet Edjere A.',
    heading: 'Nine',
    description:
      'A positioning review for Nine, an AI coworker for Slack and Microsoft Teams, covering messaging and competitive positioning.',
    current: 'work',
    images: 1,
  },
  { path: '/case-trymaze/', title: 'TryMaze: building a relocation platform · Juliet Edjere A.',
    heading: 'TryMaze',
    description:
      'How a relocation platform for people moving to the UK was researched, built and shipped on both app stores.',
    current: 'work',
    images: 2,
  },
  { path: '/case-waveclerk/', title: 'Waveclerk: a finance product proof of concept · Juliet Edjere A.',
    heading: 'Waveclerk',
    description:
      'A solopreneur finance platform taken from idea to a funded proof of concept, with the regulatory boundary mapped.',
    current: 'work',
    images: 1,
  },
  { path: '/case-bannerbear/', title: 'Bannerbear: tutorials and API guides · Juliet Edjere A.',
    heading: 'Bannerbear',
    description:
      'Technical tutorials and content strategy for Bannerbear, written for people who do not write code.',
    current: 'work',
    images: 1,
  },
  { path: '/case-scrapingbee/', title: 'ScrapingBee: no-code data tutorials · Juliet Edjere A.',
    heading: 'ScrapingBee',
    description:
      'No-code scraping tutorials for ScrapingBee that move data into Sheets, Airtable, Slack and alerts.',
    current: 'work',
    images: 1,
  },
];

export const routes = new Set([
  ...pages.map((pageCase) => pageCase.path),
  '/blog/',
  '/blog/build-a-baserow-custom-connector-in-power-automate/',
]);
