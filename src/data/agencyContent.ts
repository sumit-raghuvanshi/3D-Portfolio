export type AgencyPanelId =
  | 'labs'
  | 'studio'
  | 'openings'
  | 'shop'
  | 'contact'
  | 'pitch'
  | 'careers'
  | 'hello'
  | 'operate';

export interface PortfolioNavItem {
  id: 'about' | 'projects' | 'experience' | 'skills';
  label: string;
  href: string;
}

export const NAV_ITEMS: PortfolioNavItem[] = [
  { id: 'projects', label: 'Projects', href: '#projects' },
  { id: 'experience', label: 'Experience', href: '#experience' },
  { id: 'skills', label: 'Skills', href: '#skills' },
  { id: 'about', label: 'About', href: '#about' },
];

export interface ActionPillItem {
  id: Extract<AgencyPanelId, 'pitch' | 'careers' | 'hello' | 'operate'>;
  label: string;
}

export const ACTION_PILLS: ActionPillItem[] = [
  { id: 'pitch', label: 'Pitch us an idea' },
  { id: 'careers', label: 'Come work here' },
  { id: 'hello', label: 'Send a brief hello' },
  { id: 'operate', label: 'See how we operate' },
];

export interface PanelContent {
  id: AgencyPanelId;
  title: string;
  subtitle: string;
  summary: string;
  items?: { label: string; detail: string }[];
  formPrompt?: {
    placeholderName: string;
    placeholderEmail: string;
    placeholderMessage: string;
    submitLabel: string;
  };
}

export const PANEL_CONTENT: Record<AgencyPanelId, PanelContent> = {
  labs: {
    id: 'labs',
    title: 'AI & Systems Lab',
    subtitle: 'Applied RAG pipelines, cloud automation, and graphics R&D.',
    summary:
      'Experimental builds pairing runbook-grounded diagnostics, distributed threat data ingestion, and custom C++/OpenGL shaders.',
    items: [
      { label: '01. Praman-RAG', detail: 'BM25 + Qdrant hybrid retrieval achieving 1.0000 Recall@5.' },
      { label: '02. SentinelLake', detail: 'Self-healing Airflow, Kafka, and PySpark data platform on AWS S3.' },
      { label: '03. NOC Pulse Sentinel', detail: 'Python + SQLite NOC health monitor with 3-fail flap guard & ServiceNow export.' },
    ],
  },
  studio: {
    id: 'studio',
    title: '3D & Interactive Studio',
    subtitle: 'Photorealistic PBR visualization and real-time software craft.',
    summary:
      'Four-plus years delivering hard-surface modeling, studio rim lighting, and game-ready assets alongside full-stack web engineering.',
    items: [
      { label: '01. 3D Visualization', detail: 'Blender, Maya, Substance Painter, Unreal Engine & Unity.' },
      { label: '02. Full-Stack Systems', detail: 'Next.js, Fastify, Spring Boot, PostgreSQL & Socket.io.' },
      { label: '03. NOC & Cloud Ops', detail: 'ITIL/ITSM incident triage, AWS failover, and Linux reliability.' },
    ],
  },
  openings: {
    id: 'openings',
    title: 'Availability & Roles',
    subtitle: 'MCA Graduate (2026) · Immediate Joiner.',
    summary:
      'Open to Software Engineering, Cloud / NOC Operations, Data Engineering, and Technical Support roles across India or remote.',
    items: [
      { label: 'Software & Backend Engineer', detail: 'Java/Spring Boot, Python/FastAPI, Node.js, TypeScript, SQL.' },
      { label: 'Cloud / NOC & Support Engineer', detail: 'AWS, Linux, CCNA networking, ITIL/ITSM & RCA.' },
      { label: 'Data & AI Systems Engineer', detail: 'PySpark, Airflow, Kafka, Qdrant & Hybrid RAG.' },
    ],
    formPrompt: {
      placeholderName: 'Your name',
      placeholderEmail: 'you@company.com',
      placeholderMessage: 'Share the role, team, or interview details...',
      submitLabel: 'Send note',
    },
  },
  shop: {
    id: 'shop',
    title: '3D Assets & Repositories',
    subtitle: 'Open-source repositories and 3D look-development.',
    summary:
      'Explore public codebases on GitHub and photorealistic PBR rendering studies.',
    items: [
      { label: 'GitHub Portfolio', detail: 'github.com/sumit-raghuvanshi · Public engineering repositories' },
      { label: 'Web Archive', detail: 'sumit-raghuvanshi.github.io · Interactive showcase & 3D renders' },
    ],
  },
  contact: {
    id: 'contact',
    title: 'Get in touch',
    subtitle: 'Hiring inquiries, engineering collaborations, and 3D commissions.',
    summary:
      'Reach Sumit Raghuvanshi directly for software engineering, cloud operations, or 3D visualization work.',
    formPrompt: {
      placeholderName: 'Your name',
      placeholderEmail: 'you@company.com',
      placeholderMessage: 'Role, project scope, or timeline...',
      submitLabel: 'Send inquiry',
    },
  },
  pitch: {
    id: 'pitch',
    title: 'Pitch an idea',
    subtitle: 'Direct line to Sumit Raghuvanshi.',
    summary:
      'Have a backend platform, AI/RAG diagnostic workflow, or 3D product showcase in mind? Share the thesis below.',
    formPrompt: {
      placeholderName: 'Your name',
      placeholderEmail: 'you@company.com',
      placeholderMessage: 'Describe what you want to build...',
      submitLabel: 'Submit pitch',
    },
  },
  careers: {
    id: 'careers',
    title: 'Collaborate or Hire',
    subtitle: 'Ready to contribute from day one.',
    summary:
      'MCA (2026) graduate with 260+ LeetCode solutions, CCNA networking certification, and production backend & NOC experience.',
    formPrompt: {
      placeholderName: 'Your name',
      placeholderEmail: 'you@company.com',
      placeholderMessage: 'Share team details, role location, or next steps...',
      submitLabel: 'Connect with Sumit',
    },
  },
  hello: {
    id: 'hello',
    title: 'Send a brief hello',
    subtitle: 'No deck required.',
    summary:
      'Say hi, ask a question about any project, or request a walkthrough.',
    formPrompt: {
      placeholderName: 'Your name',
      placeholderEmail: 'you@domain.com',
      placeholderMessage: 'What is on your mind?',
      submitLabel: 'Send hello',
    },
  },
  operate: {
    id: 'operate',
    title: 'How I operate',
    subtitle: 'Systematic triage, clean architecture, measurable outcomes.',
    summary:
      'From 24/7 incident root-cause analysis and ACID SQL data integrity to deterministic Hybrid RAG evaluation and PBR studio look-dev.',
    items: [
      { label: '01. Reliability First', detail: 'Strict RCA, failover drills, and fail-closed verification.' },
      { label: '02. Full-Stack Ownership', detail: 'End-to-end delivery from UI and APIs to Docker & AWS.' },
      { label: '03. Visual Craft', detail: 'Precision 3D modeling, shaders, and interactive motion.' },
    ],
  },
};

export interface InquiryFormInput {
  name: string;
  email: string;
  message: string;
}

export interface InquiryValidationErrors {
  name?: string;
  email?: string;
  message?: string;
}

export function validateInquiryForm(input: InquiryFormInput): InquiryValidationErrors {
  const errors: InquiryValidationErrors = {};
  if (!input.name.trim()) {
    errors.name = 'Please enter your name.';
  }
  const email = input.email.trim();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }
  if (input.message.trim().length < 6) {
    errors.message = 'Please add a short note (at least 6 characters).';
  }
  return errors;
}
