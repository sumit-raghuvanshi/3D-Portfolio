export type ProjectCategory = 'All' | 'AI & Data' | 'Full-Stack' | 'Cloud & NOC';

export const PROJECT_CATEGORIES: ProjectCategory[] = [
  'All',
  'AI & Data',
  'Full-Stack',
  'Cloud & NOC',
];

export type ProjectId =
  | 'praman-rag'
  | 'sentinellake'
  | 'noc-pulse-sentinel'
  | 'neural-network-visualizer'
  | 'sangeet';

export interface ProjectLink {
  label: string;
  url: string;
}

export interface PortfolioProject {
  id: ProjectId;
  title: string;
  subtitle: string;
  category: Exclude<ProjectCategory, 'All'>;
  period: string;
  metric: string;
  summary: string;
  highlights: string[];
  stack: string[];
  links: ProjectLink[];
  featured?: boolean;
}

export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  period: string;
  location: string;
  highlights: string[];
}

export interface SkillGroup {
  id: string;
  label: string;
  items: string[];
}

export interface EducationItem {
  degree: string;
  institution: string;
  year: string;
  note?: string;
}

export interface PortfolioProfile {
  name: string;
  roleLine: string;
  headline: string;
  summary: string;
  location: string;
  availability: string;
  email: string;
  phone: string;
  languages: string;
  links: {
    portfolio: string;
    github: string;
    linkedin: string;
    leetcode: string;
    resumePdf: string;
  };
  metrics: { value: string; label: string; detail: string }[];
  certifications: string[];
  achievements: string[];
}

export const PORTFOLIO_PROFILE: PortfolioProfile = {
  name: 'Sumit Raghuvanshi',
  roleLine: 'Software, Cloud / NOC & Data Engineer · 3D Artist',
  headline:
    'Engineering resilient cloud systems, grounded AI diagnostics, and real-time 3D craft.',
  summary:
    'Versatile MCA graduate (2026) with cross-functional experience spanning backend APIs (Java/Spring Boot, Python/FastAPI, Node.js), AWS & Linux NOC operations (ITIL/ITSM, incident triage, RCA), distributed data pipelines (PySpark, Airflow, Kafka), runbook-grounded Hybrid RAG systems, and photorealistic 3D asset production.',
  location: 'Chamba, Himachal Pradesh, India',
  availability: 'Immediate Joiner · Open to Relocation & Remote',
  email: '36sraghuvanshi@gmail.com',
  phone: '+91 9690054352',
  languages: 'English, Hindi',
  links: {
    portfolio: 'https://sumit-raghuvanshi.github.io',
    github: 'https://github.com/sumit-raghuvanshi',
    linkedin: 'https://www.linkedin.com/in/sumit-raghuvanshi-75a3253a7/',
    leetcode: 'https://leetcode.com/u/Sumit_Raghuvanshi/',
    resumePdf: `${import.meta.env.BASE_URL}assets/aistudio/Sumit_Raghuvanshi_265f8979.pdf`,
  },
  metrics: [
    {
      value: '260+',
      label: 'LeetCode Solved',
      detail: 'C++ & SQL · 4 Badges',
    },
    {
      value: '1.0000',
      label: 'Recall@5 & MRR',
      detail: '36-Case RAG Eval',
    },
    {
      value: '2026',
      label: 'MCA Graduate',
      detail: '15 Yrs Full-Time CS',
    },
    {
      value: '4+ Yrs',
      label: '3D & Visual Craft',
      detail: 'Blender · Maya · Unreal',
    },
  ],
  certifications: [
    'CCNA — The Complete Networking Fundamentals Course',
    'Certified LLM Security Professional (CLLMSP)',
    'HTML, CSS & JavaScript for Web Developers',
  ],
  achievements: [
    'Solved 260+ LeetCode algorithmic & database problems in C++ and SQL, earning 4 badges including LeetCode 75 and Top SQL 50.',
    'Maintains public technical repositories on GitHub covering Hybrid RAG diagnostics, distributed ETL platforms, real-time NOC monitoring, zero-dependency neural networks, and WebSocket apps.',
  ],
};

export const PORTFOLIO_PROJECTS: PortfolioProject[] = [
  {
    id: 'praman-rag',
    title: 'Praman-RAG',
    subtitle: 'Runbook-Grounded NOC Diagnostic Engine',
    category: 'AI & Data',
    period: '2026',
    metric: '1.0000 Recall@5 · 1.0000 MRR',
    summary:
      'Hybrid retrieval diagnostic service built for L1/NOC engineers to resolve exact Linux and network faults (DHCP-NAK-04, SERVFAIL) with fail-closed verbatim citation checks.',
    highlights: [
      'Engineered hybrid retrieval combining BM25 lexical matching and Qdrant dense embeddings via Reciprocal Rank Fusion.',
      'Built a FastAPI diagnostic service enforcing fail-closed verbatim citation verification to eliminate hallucinated CLI guidance.',
      'Validated accuracy on a 36-case golden evaluation benchmark, achieving 1.0000 Recall@5 and 1.0000 Mean Reciprocal Rank.',
    ],
    stack: ['Python', 'FastAPI', 'Qdrant', 'BM25', 'Gemini API', 'Docker'],
    links: [
      { label: 'GitHub Repository', url: 'https://github.com/sumit-raghuvanshi/praman-rag' },
      { label: 'GitHub Profile', url: 'https://github.com/sumit-raghuvanshi' },
    ],
    featured: true,
  },
  {
    id: 'sentinellake',
    title: 'SentinelLake',
    subtitle: 'Cyber Threat Intelligence Data Platform',
    category: 'AI & Data',
    period: '4 Months',
    metric: 'Airflow · Kafka · PySpark · AWS S3',
    summary:
      'Automated streaming and batch ETL/ELT platform handling cyber threat ingestion, normalization, enrichment, deduplication, and self-healing pipeline recovery.',
    highlights: [
      'Orchestrated batch pipelines in Apache Airflow alongside streaming ingestion via Apache Kafka and PySpark.',
      'Persisted normalized threat datasets into AWS S3 and PostgreSQL with automated schema and data-quality observability checks.',
      'Implemented self-healing recovery patterns, containerized services with Docker, and documented storage/compute failure runbooks.',
    ],
    stack: [
      'Python',
      'PySpark',
      'Apache Airflow',
      'Apache Kafka',
      'Docker',
      'AWS S3',
      'PostgreSQL',
    ],
    links: [
      { label: 'GitHub Repository', url: 'https://github.com/sumit-raghuvanshi/SentinelLake' },
      { label: 'GitHub Profile', url: 'https://github.com/sumit-raghuvanshi' },
    ],
    featured: true,
  },
  {
    id: 'noc-pulse-sentinel',
    title: 'NOC Pulse Sentinel',
    subtitle: 'ITIL L1 Network Health Monitor & Incident Triage',
    category: 'Cloud & NOC',
    period: '2026',
    metric: '3-Fail Flap Guard · ServiceNow JSON',
    summary:
      'Lightweight Python + SQLite network health monitor featuring TCP/DNS probes, 3-fail flap protection, ITIL L1 runbook mapping, IST wallboard views, and ServiceNow ticket export.',
    highlights: [
      'Built TCP port and DNS resolution health probes with round-trip latency capture and 3-fail flap protection (recovery_threshold = 2) to eliminate alert fatigue.',
      'Mapped SQLite incidents directly to ServiceNow-compatible JSON payloads alongside L1 runbooks (RB-DNS-01, RB-NET-02, RB-APP-03) and IST timestamps.',
      'Published an interactive browser demo uniting live Auto-Poll, Fault Injection, Auto-Heal, and SentinelLake IOC telemetry on GitHub Pages.',
    ],
    stack: [
      'Python',
      'SQLite',
      'ITIL / ITSM',
      'TCP & DNS Probes',
      'ServiceNow JSON',
      'GitHub Pages',
    ],
    links: [
      { label: 'GitHub Repository', url: 'https://github.com/sumit-raghuvanshi/noc-pulse-sentinel' },
      { label: 'Live Demo', url: 'https://sumit-raghuvanshi.github.io/noc-pulse-sentinel/' },
    ],
    featured: true,
  },
  {
    id: 'neural-network-visualizer',
    title: 'Neural Network Visualizer',
    subtitle: 'Zero-Dependency Deep Learning Playground in Pure JS',
    category: 'AI & Data',
    period: '2026',
    metric: 'Pure JS · Digits & Words · Adam Replay',
    summary:
      'Interactive neural network built from scratch in pure JavaScript (no ML libraries)—draw handwritten digits (0–9) or words (A–Z), inspect live neuron activations, fine-tune weights, and replay Adam optimization epochs.',
    highlights: [
      'Engineered dual MLP architectures from scratch in vanilla JS (64->32->16->10 for digits 0–9; 64->48->32->26 for segmented A–Z handwritten words).',
      'Built a high-DPI HTML5 canvas drawing studio with bounding-box auto-cropping, live 8x8 grayscale tensor inspector, and real-time synaptic activation heatmaps.',
      'Implemented online handwriting fine-tuning ("Teach Model") and epoch-by-epoch Adam optimizer weight replay in the browser.',
    ],
    stack: [
      'JavaScript',
      'HTML5 Canvas',
      'MLP From Scratch',
      'Adam Optimizer',
      'Backpropagation',
      'GitHub Pages',
    ],
    links: [
      {
        label: 'GitHub Repository',
        url: 'https://github.com/sumit-raghuvanshi/neural-network-visualizer',
      },
      { label: 'Live Demo', url: 'https://sumit-raghuvanshi.github.io/neural-network-visualizer/' },
    ],
    featured: true,
  },
  {
    id: 'sangeet',
    title: 'Sangeet',
    subtitle: 'Real-Time Social Music Platform',
    category: 'Full-Stack',
    period: '2 Months',
    metric: 'Synchronized WebSockets · Monorepo',
    summary:
      'End-to-end social listening and creator showcase platform uniting synchronized multi-user playback, live vocal uploads, WebSocket rooms, and low-latency events.',
    highlights: [
      'Built a Next.js and React interface paired with a Fastify Node.js backend managed cleanly inside a Turborepo monorepo.',
      'Delivered synchronized audio playback and live WebSocket state coordination using Socket.io and Redis.',
      'Modeled relational user and room persistence with PostgreSQL, Prisma ORM, and Clerk authentication.',
    ],
    stack: [
      'Next.js',
      'React',
      'TypeScript',
      'Node.js / Fastify',
      'Socket.io',
      'PostgreSQL',
      'Prisma',
      'Redis',
      'Turborepo',
    ],
    links: [
      { label: 'GitHub Repository', url: 'https://github.com/sumit-raghuvanshi/sangeet-OnWorking' },
      { label: 'GitHub Profile', url: 'https://github.com/sumit-raghuvanshi' },
    ],
  },
];

export const EXPERIENCE_ITEMS: ExperienceItem[] = [
  {
    id: 'noc-engineer',
    role: 'NOC & Infrastructure Operations Engineer',
    organization: 'Independent Cloud & Linux Infrastructure Operations',
    period: 'Jan 2026 – Present',
    location: 'Remote',
    highlights: [
      'Monitored network, Linux server, and AWS infrastructure health in real time, categorizing and resolving P1–P4 incidents aligned with ITIL/ITSM SLA workflows.',
      'Architected a serverless incident management and ticketing platform enforcing ticket lifecycle tracking, automated priority routing, and L1-to-L2 escalation.',
      'Configured AWS Security Groups and least-privilege IAM policies while executing high-availability failover drills via Auto Scaling Groups and RDS snapshot restores.',
    ],
  },
  {
    id: 'verzeo-intern',
    role: 'Java Backend Development Intern',
    organization: 'VERZEO (Verified Certificate)',
    period: '2 Months',
    location: 'Remote, India',
    highlights: [
      'Developed, integrated, and tested Java and Spring Boot backend modules backed by MySQL to power REST API endpoints and transactional SQL workflows.',
      'Investigated application and API defects through structured log analysis, reproduced failures, validated fixes, and documented root-cause findings in Git.',
      'Collaborated with teammates across iterative agile sprints to clarify requirements and deliver timely defect-resolution updates.',
    ],
  },
  {
    id: 'freelance-3d',
    role: 'Freelance 3D Artist',
    organization: 'Self-Employed Studio & Client Commissions',
    period: 'Aug 2021 – Mar 2026',
    location: 'Remote',
    highlights: [
      'Delivered photorealistic 3D modeling, PBR texturing, studio lighting, UV mapping, and game-ready asset creation in Blender, Maya, 3ds Max, Substance Painter, Unreal Engine, and Unity.',
      'Managed client scopes, revision cycles, delivery schedules, and version-controlled scene archives with repeatable technical documentation.',
    ],
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: 'languages-backend',
    label: 'Languages & Backend',
    items: [
      'Java',
      'Python',
      'C++',
      'TypeScript',
      'JavaScript',
      'SQL',
      'Spring Boot',
      'FastAPI',
      'Node.js',
      'Fastify',
      'Next.js',
      'REST APIs',
      'Socket.io',
      'Prisma',
    ],
  },
  {
    id: 'cloud-noc-networking',
    label: 'Cloud, NOC & Networking',
    items: [
      'AWS (EC2, S3, Auto Scaling, RDS, IAM, Security Groups)',
      'Docker',
      'Linux',
      'ITIL V4 / ITSM',
      'Incident Triage & RCA',
      'TCP/IP',
      'DNS / DHCP',
      'HTTP / HTTPS',
      'CCNA Routing & Switching',
    ],
  },
  {
    id: 'data-ai',
    label: 'Data & AI Engineering',
    items: [
      'PostgreSQL',
      'MySQL',
      'Qdrant (Vector DB)',
      'Apache Kafka',
      'Apache Airflow',
      'PySpark',
      'Hybrid RAG (BM25 + Dense Embeddings)',
      'Gemini API',
      'ETL / ELT Pipelines',
    ],
  },
  {
    id: 'graphics-3d',
    label: 'Graphics & 3D Craft',
    items: [
      'OpenGL',
      'GLSL',
      'CMake',
      'Blender',
      'Autodesk Maya',
      '3ds Max',
      'Substance Painter',
      'Unreal Engine',
      'Unity',
      'PBR Workflows',
    ],
  },
];

export const EDUCATION_ITEMS: EducationItem[] = [
  {
    degree: 'Master of Computer Applications (MCA)',
    institution: 'Graphic Era Hill University, Dehradun',
    year: '2026',
    note: '15 years full-time education track',
  },
  {
    degree: 'Bachelor of Computer Applications (BCA)',
    institution: 'Graphic Era Hill University, Dehradun',
    year: '2024',
  },
];

export function filterProjectsByCategory(
  projects: PortfolioProject[],
  category: ProjectCategory
): PortfolioProject[] {
  if (category === 'All') {
    return projects;
  }
  return projects.filter((project) => project.category === category);
}

export function getAllSkills(): string[] {
  const seen = new Set<string>();
  const all: string[] = [];
  for (const group of SKILL_GROUPS) {
    for (const item of group.items) {
      if (!seen.has(item)) {
        seen.add(item);
        all.push(item);
      }
    }
  }
  return all;
}

export interface AboutWorkPillar {
  id: string;
  title: string;
  detail: string;
}

export interface AboutMeadowNavLink {
  label: string;
  href: string;
  external?: boolean;
}

export const ABOUT_MEADOW_SCENE = {
  plateUrl:
    'https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/3ca5d10d-ea2f-4907-876f-33bde169469e.jpg',
  videoUrl:
    'https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/d2cb5bef-f92b-4e91-ae93-8dc6555e56ac.mp4',
  brandTitle: 'About Me',
  kicker: 'SUMIT RAGHUVANSHI',
  headlineLines: ['BUILT TO', 'SOLVE & CRAFT'] as const,
  subline:
    "I'm an MCA graduate (2026) from Chamba, Himachal Pradesh focused on building resilient Java & Python backend systems, managing AWS cloud & 24/7 ITIL/NOC infrastructure, architecting grounded AI/RAG data pipelines, and shaping photorealistic 3D visuals.",
  primaryCtaLabel: 'Resume PDF',
  secondaryCtaLabel: 'Get in touch',
  hireMeLabel: 'Hire me',
} as const;

export const ABOUT_MEADOW_NAV_LINKS: AboutMeadowNavLink[] = [
  { label: 'GitHub', href: PORTFOLIO_PROFILE.links.github, external: true },
  { label: 'LinkedIn', href: PORTFOLIO_PROFILE.links.linkedin, external: true },
  { label: 'LeetCode', href: PORTFOLIO_PROFILE.links.leetcode, external: true },
];

export const ABOUT_WORK_PILLARS: AboutWorkPillar[] = [
  {
    id: 'engineering-cloud',
    title: 'Software & Cloud Ops',
    detail:
      'Java/Spring Boot & Python/FastAPI REST APIs, AWS failover, Linux health & ITIL/NOC incident triage.',
  },
  {
    id: 'data-ai',
    title: 'Data & Grounded AI',
    detail:
      'PySpark, Apache Airflow & Kafka ETL pipelines paired with Hybrid BM25 + Qdrant RAG diagnostics.',
  },
  {
    id: '3d-craft',
    title: '3D & Graphics Craft',
    detail:
      '4+ years delivering Blender, Maya & Unreal Engine PBR product visualizations and C++/OpenGL renderers.',
  },
];


