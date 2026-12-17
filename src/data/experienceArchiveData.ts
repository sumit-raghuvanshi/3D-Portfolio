export type CareerArtKey =
  | 'noc_cloud'
  | 'ai_rag'
  | 'data_pipeline'
  | 'backend_code'
  | 'studio_3d'
  | 'network_sec';

export type BookCoverVariant = 'framed' | 'duotone-cobalt' | 'split-band';

export interface ExperienceArchiveChapter {
  id: string;
  volCode: string;
  artKey: CareerArtKey;
  coverVariant: BookCoverVariant;
  coverTitleLines: [string, string?];
  spineTitle: string;
  spineBg: string;
  spineInk: string;
  spineAccent: string;
  title: string;
  romaji: string;
  kanji: string;
  year: number;
  yearValue: number;
  category: string;
  durationLabel: string;
  organization: string;
  synopsis: string;
  highlights: string[];
  stack: string[];
  creditLine: string;
  actionLabel: string;
  actionUrl: string;
}

export const TIMELINE_MIN_YEAR = 2021;
export const TIMELINE_MAX_YEAR = 2027;
export const DEFAULT_EXPERIENCE_CHAPTER_INDEX = 10; // Jan 2026 NOC & Cloud Operations

export const EXPERIENCE_ARCHIVE_CHAPTERS: ExperienceArchiveChapter[] = [
  {
    id: 'studio-foundations-2021',
    volCode: 'VOL. 01',
    artKey: 'studio_3d',
    coverVariant: 'framed',
    coverTitleLines: ['3D STUDIO', 'FOUNDATIONS'],
    spineTitle: '3D STUDIO FOUNDATIONS',
    spineBg: '#EAE3D5',
    spineInk: '#141414',
    spineAccent: '#C93B2B',
    title: '3D Studio Foundations',
    romaji: 'SANJIGEN KOBO',
    kanji: '三次元工房',
    year: 2021,
    yearValue: 2021.6,
    category: '3D CRAFT',
    durationLabel: 'Aug 2021 – Mar 2026',
    organization: 'Self-Employed Studio & Client Commissions',
    synopsis:
      'Launched freelance 3D artist practice delivering photorealistic modeling, UV mapping, and precision client deliverables.',
    highlights: [
      'Built clean sub-d and hard-surface meshes with production-grade UVs in Blender, Maya, and 3ds Max.',
      'Managed client scopes, revision cycles, delivery schedules, and version-controlled scene archives.',
    ],
    stack: ['Blender', 'Autodesk Maya', '3ds Max', 'UV Mapping'],
    creditLine: 'Freelance 3D Artist · Sumit Raghuvanshi. 制作実績',
    actionLabel: 'VIEW RESUME / 経歴を見る',
    actionUrl: `${import.meta.env.BASE_URL}assets/aistudio/Sumit_Raghuvanshi_265f8979.pdf`,
  },
  {
    id: 'pbr-lookdev-2022',
    volCode: 'VOL. 02',
    artKey: 'studio_3d',
    coverVariant: 'duotone-cobalt',
    coverTitleLines: ['PBR MATERIALS', '& LOOKDEV'],
    spineTitle: 'PBR MATERIALS LOOKDEV',
    spineBg: '#1E2433',
    spineInk: '#ECE8E0',
    spineAccent: '#D1432E',
    title: 'PBR Materials & Lookdev',
    romaji: 'SHITSUGAN KENKYU',
    kanji: '質感研究',
    year: 2022,
    yearValue: 2022.4,
    category: 'SURFACING',
    durationLabel: '4+ Yrs Span',
    organization: 'Substance Painter & Studio Lighting',
    synopsis:
      'Authored calibrated PBR metalness-roughness texture sets, multi-rig studio HDRI lighting, and repeatable documentation.',
    highlights: [
      'Painted photoreal PBR material libraries and wear maps using Adobe Substance Painter.',
      'Combined multi-point studio lighting with structured technical documentation for client handoffs.',
    ],
    stack: ['Substance Painter', 'PBR Workflows', 'Studio Lighting', 'HTML/CSS/JS Cert'],
    creditLine: 'Lookdev & HTML, CSS & JavaScript Web Cert · Sumit Raghuvanshi. 質感設計',
    actionLabel: 'VIEW GITHUB / 作品を見る',
    actionUrl: 'https://github.com/sumit-raghuvanshi',
  },
  {
    id: 'realtime-engines-2023',
    volCode: 'VOL. 03',
    artKey: 'studio_3d',
    coverVariant: 'split-band',
    coverTitleLines: ['UNREAL & UNITY', 'REAL-TIME 3D'],
    spineTitle: 'UNREAL & UNITY SCENES',
    spineBg: '#1F3FB0',
    spineInk: '#ECE8E0',
    spineAccent: '#F3F0EA',
    title: 'Unreal & Unity Scenes',
    romaji: 'KUKAN KOCHIKU',
    kanji: '空間構築',
    year: 2023,
    yearValue: 2023.2,
    category: 'REAL-TIME 3D',
    durationLabel: 'Game-Ready Assets',
    organization: 'Unreal Engine & Unity',
    synopsis:
      'Packaged game-ready assets with clean LOD chains, baked lighting, and real-time lookdev across Unreal Engine and Unity.',
    highlights: [
      'Optimized high-to-low poly bakes and PBR shaders for real-time frame budgets.',
      'Maintained clean scene hierarchies and versioned asset repositories across commissions.',
    ],
    stack: ['Unreal Engine', 'Unity', 'PBR Assets', 'Blender'],
    creditLine: 'Real-time asset production · Sumit Raghuvanshi. 実時間描画',
    actionLabel: 'VIEW RESUME / 経歴を見る',
    actionUrl: `${import.meta.env.BASE_URL}assets/aistudio/Sumit_Raghuvanshi_265f8979.pdf`,
  },
  {
    id: 'ccna-networking-2023',
    volCode: 'VOL. 04',
    artKey: 'network_sec',
    coverVariant: 'framed',
    coverTitleLines: ['CCNA', 'NETWORK CORE'],
    spineTitle: 'CCNA NETWORK CORE',
    spineBg: '#EAE3D5',
    spineInk: '#1F3FB0',
    spineAccent: '#141414',
    title: 'CCNA Network Core',
    romaji: 'MOUMOU KIBAN',
    kanji: '網膜基盤',
    year: 2023,
    yearValue: 2023.8,
    category: 'NETWORKING',
    durationLabel: 'CCNA Certified',
    organization: 'Routing, Switching & TCP/IP',
    synopsis:
      'Completed CCNA networking fundamentals spanning subnetting, VLANs, DNS/DHCP fault tracing, and HTTP/HTTPS inspection.',
    highlights: [
      'Certified in CCNA — The Complete Networking Fundamentals Course (Routing & Switching).',
      'Applied TCP/IP, DNS/DHCP, and Linux diagnostics to isolate real-time service degradation.',
    ],
    stack: ['CCNA', 'TCP/IP', 'DNS / DHCP', 'HTTP / HTTPS', 'Linux'],
    creditLine: 'CCNA Networking Certification · Sumit Raghuvanshi. 基盤技術',
    actionLabel: 'OPEN NOC PULSE / 監視を見る',
    actionUrl: 'https://github.com/sumit-raghuvanshi/noc-pulse-sentinel',
  },
  {
    id: 'bca-degree-2024',
    volCode: 'VOL. 05',
    artKey: 'backend_code',
    coverVariant: 'duotone-cobalt',
    coverTitleLines: ['BCA COMPUTER', 'SCIENCE'],
    spineTitle: 'BCA COMPUTER SCIENCE',
    spineBg: '#C93B2B',
    spineInk: '#F3F0EA',
    spineAccent: '#141414',
    title: 'BCA Computer Science',
    romaji: 'GAKUGYO SHURYO',
    kanji: '学業修了',
    year: 2024,
    yearValue: 2024.3,
    category: 'EDUCATION',
    durationLabel: '2021 – 2024',
    organization: 'Graphic Era Hill University',
    synopsis:
      'Graduated Bachelor of Computer Applications in Dehradun—anchoring core expertise in C++, OS, networking, and SQL databases.',
    highlights: [
      'Earned Bachelor of Computer Applications (BCA, 2024) at Graphic Era Hill University, Dehradun.',
      'Completed HTML, CSS & JavaScript for Web Developers certification alongside core CS coursework.',
    ],
    stack: ['BCA 2024', 'C++', 'SQL', 'OS & DBMS', 'HTML / CSS / JS'],
    creditLine: 'Graphic Era Hill University, Dehradun. 基礎課程',
    actionLabel: 'VIEW RESUME / 経歴を見る',
    actionUrl: `${import.meta.env.BASE_URL}assets/aistudio/Sumit_Raghuvanshi_265f8979.pdf`,
  },
  {
    id: 'verzeo-java-intern-2024',
    volCode: 'VOL. 06',
    artKey: 'backend_code',
    coverVariant: 'framed',
    coverTitleLines: ['VERZEO JAVA', 'BACKEND'],
    spineTitle: 'VERZEO JAVA BACKEND',
    spineBg: '#161922',
    spineInk: '#F3F0EA',
    spineAccent: '#1F3FB0',
    title: 'Verzeo Java Backend',
    romaji: 'KIKAN SHISUTEMU',
    kanji: '基幹開発',
    year: 2024,
    yearValue: 2024.75,
    category: 'INTERNSHIP',
    durationLabel: '2 Mos · Remote',
    organization: 'VERZEO (Verified Certificate)',
    synopsis:
      'Developed, integrated, and tested Java & Spring Boot backend modules backed by MySQL to power REST APIs and transactional SQL.',
    highlights: [
      'Investigated application and API defects through structured log analysis, reproduction, and Git RCA docs.',
      'Collaborated across iterative agile sprints to clarify requirements and deliver timely defect fixes.',
    ],
    stack: ['Java', 'Spring Boot', 'MySQL', 'REST APIs', 'Git RCA'],
    creditLine: 'Java Backend Development Intern · VERZEO. 実務研修',
    actionLabel: 'VIEW RESUME / 経歴を見る',
    actionUrl: `${import.meta.env.BASE_URL}assets/aistudio/Sumit_Raghuvanshi_265f8979.pdf`,
  },
  {
    id: 'opengl-renderer-2025',
    volCode: 'VOL. 07',
    artKey: 'studio_3d',
    coverVariant: 'split-band',
    coverTitleLines: ['OPENGL C++', 'GRAPHICS'],
    spineTitle: 'OPENGL C++ GRAPHICS',
    spineBg: '#EAE3D5',
    spineInk: '#141414',
    spineAccent: '#1F3FB0',
    title: 'OpenGL C++ Graphics',
    romaji: 'BYOGA ENJIN',
    kanji: '描画機構',
    year: 2025,
    yearValue: 2025.2,
    category: 'SYSTEMS C++',
    durationLabel: 'OpenGL · GLSL',
    organization: 'C++ / CMake Shader Pipeline',
    synopsis:
      'Developed programmable GLSL shader pipelines and C++ / OpenGL rendering architectures managed with CMake.',
    highlights: [
      'Implemented programmable vertex/fragment GLSL shaders and camera transforms in modern C++.',
      'Structured cross-platform builds with CMake connecting GPU math with 3D studio lighting.',
    ],
    stack: ['C++', 'OpenGL', 'GLSL', 'CMake'],
    creditLine: 'Graphics systems & shaders · Sumit Raghuvanshi. 描画設計',
    actionLabel: 'VIEW GITHUB / 作品を見る',
    actionUrl: 'https://github.com/sumit-raghuvanshi',
  },
  {
    id: 'cllmsp-dsa-2025',
    volCode: 'VOL. 08',
    artKey: 'network_sec',
    coverVariant: 'duotone-cobalt',
    coverTitleLines: ['SECURITY &', '260+ DSA'],
    spineTitle: 'SECURITY & 260+ DSA',
    spineBg: '#1F3FB0',
    spineInk: '#F3F0EA',
    spineAccent: '#C93B2B',
    title: 'Security & 260+ DSA',
    romaji: 'ANZEN SEKKEI',
    kanji: '安全設計',
    year: 2025,
    yearValue: 2025.5,
    category: 'CLLMSP · LEETCODE',
    durationLabel: '4 Badges',
    organization: 'C++ · SQL · LLM Security',
    synopsis:
      'Earned Certified LLM Security Professional (CLLMSP) and solved 260+ LeetCode C++ and SQL challenges with 4 badges.',
    highlights: [
      'Earned LeetCode 75 and Top SQL 50 badges among 260+ verified algorithmic and database solutions.',
      'Certified LLM Security Professional (CLLMSP) focusing on prompt safety and fail-closed verification.',
    ],
    stack: ['CLLMSP', 'C++ DSA', 'SQL', 'LeetCode 75', 'Top SQL 50'],
    creditLine: 'Algorithmic & LLM safety track · Sumit Raghuvanshi. 解析実績',
    actionLabel: 'VIEW LEETCODE / 解法を見る',
    actionUrl: 'https://leetcode.com/u/Sumit_Raghuvanshi/',
  },
  {
    id: 'sentinellake-etl-2025',
    volCode: 'VOL. 09',
    artKey: 'data_pipeline',
    coverVariant: 'framed',
    coverTitleLines: ['SENTINELLAKE', 'DATA OPS'],
    spineTitle: 'SENTINELLAKE DATA OPS',
    spineBg: '#211F1C',
    spineInk: '#ECE8E0',
    spineAccent: '#C93B2B',
    title: 'SentinelLake Data Ops',
    romaji: 'RYUSUI KANSOKU',
    kanji: '流水観測',
    year: 2025,
    yearValue: 2025.8,
    category: 'DATA PIPELINE',
    durationLabel: '4 Mos · Docker',
    organization: 'Airflow · Kafka · PySpark · S3',
    synopsis:
      'Built automated cyber-threat ETL/ELT workflows uniting Apache Kafka streaming, Airflow DAGs, PySpark transforms, and AWS S3.',
    highlights: [
      'Persisted normalized threat datasets into AWS S3 & PostgreSQL with schema observability checks.',
      'Implemented self-healing containerized recovery patterns in Docker with failure runbooks.',
    ],
    stack: ['Python', 'PySpark', 'Apache Airflow', 'Apache Kafka', 'AWS S3', 'PostgreSQL', 'Docker'],
    creditLine: 'Distributed ETL architecture · Sumit Raghuvanshi. 分散処理',
    actionLabel: 'OPEN SENTINELLAKE / 監視基盤',
    actionUrl: 'https://github.com/sumit-raghuvanshi/SentinelLake',
  },
  {
    id: 'sangeet-realtime-2025',
    volCode: 'VOL. 10',
    artKey: 'backend_code',
    coverVariant: 'split-band',
    coverTitleLines: ['SANGEET', 'SOCKET ROOMS'],
    spineTitle: 'SANGEET SOCKET ROOMS',
    spineBg: '#B83324',
    spineInk: '#F3F0EA',
    spineAccent: '#ECE8E0',
    title: 'Sangeet Socket Rooms',
    romaji: 'DOUKI ONKYO',
    kanji: '同期音響',
    year: 2025,
    yearValue: 2025.95,
    category: 'FULL-STACK',
    durationLabel: '2 Mos · Monorepo',
    organization: 'Next.js · Fastify · Socket.io',
    synopsis:
      'Architected a real-time synchronized listening platform powered by Next.js, Fastify Node API, Socket.io, Redis Pub/Sub, and Prisma.',
    highlights: [
      'Managed Next.js frontend + Fastify backend cleanly inside a Turborepo TypeScript monorepo.',
      'Coordinated low-latency playback state with Socket.io, Redis, and Prisma Postgres persistence.',
    ],
    stack: ['TypeScript', 'Next.js', 'Fastify', 'Node.js', 'Socket.io', 'Redis', 'Prisma'],
    creditLine: 'Full-stack WebSocket engineering · Sumit Raghuvanshi. 実時間同期',
    actionLabel: 'OPEN SANGEET / 音楽基盤',
    actionUrl: 'https://github.com/sumit-raghuvanshi/sangeet-OnWorking',
  },
  {
    id: 'noc-cloud-ops-2026',
    volCode: 'VOL. 11',
    artKey: 'noc_cloud',
    coverVariant: 'framed',
    coverTitleLines: ['NOC & CLOUD', 'OPERATIONS'],
    spineTitle: 'NOC & CLOUD OPS',
    spineBg: '#141926',
    spineInk: '#ECE8E0',
    spineAccent: '#1F3FB0',
    title: 'NOC & Cloud Operations',
    romaji: 'UNYO KANSHI',
    kanji: '運用監視',
    year: 2026,
    yearValue: 2026.25,
    category: 'CLOUD & ITIL',
    durationLabel: 'Jan 2026 – Present',
    organization: 'Independent Cloud & Linux Infrastructure Ops',
    synopsis:
      'Monitored network, Linux, and AWS health in real time—categorizing P1–P4 incidents aligned with ITIL/ITSM SLA workflows.',
    highlights: [
      'Architected a serverless incident ticketing platform with automated priority routing and L1-to-L2 escalation.',
      'Configured AWS Security Groups & least-privilege IAM, executing Auto Scaling Group & RDS failover drills.',
    ],
    stack: ['AWS (EC2/S3/ASG/RDS/IAM)', 'Linux', 'ITIL V4 / ITSM', 'Incident Triage & RCA'],
    creditLine: 'Live NOC & Cloud Operations · Sumit Raghuvanshi. 運用統括',
    actionLabel: 'OPEN NOC PULSE / 監視デモ',
    actionUrl: 'https://sumit-raghuvanshi.github.io/noc-pulse-sentinel/',
  },
  {
    id: 'mca-praman-rag-2026',
    volCode: 'VOL. 12',
    artKey: 'ai_rag',
    coverVariant: 'framed',
    coverTitleLines: ['MCA &', 'PRAMAN-RAG'],
    spineTitle: 'MCA & PRAMAN-RAG',
    spineBg: '#EAE3D5',
    spineInk: '#1F3FB0',
    spineAccent: '#C93B2B',
    title: 'MCA & Praman-RAG',
    romaji: 'CHISHIKI KENSAKU',
    kanji: '知識検索',
    year: 2026,
    yearValue: 2026.7,
    category: 'MCA 2026 · AI',
    durationLabel: '1.0000 Recall@5',
    organization: 'Graphic Era · 15-Yr Track',
    synopsis:
      'Completing Master of Computer Applications (MCA 2026, 15-year full-time track) alongside Praman-RAG & Hybrid BM25 + Qdrant diagnostics.',
    highlights: [
      'Master of Computer Applications (MCA 2026) — Graphic Era Hill University, Dehradun.',
      'Built FastAPI Hybrid RAG (BM25 + Qdrant + RRF) achieving 1.0000 Recall@5 and 1.0000 MRR across 36 cases.',
    ],
    stack: ['MCA 2026', 'Python', 'FastAPI', 'Qdrant', 'BM25', 'Gemini API'],
    creditLine: 'MCA 2026 & Hybrid RAG Engine · Sumit Raghuvanshi. 修士研究',
    actionLabel: 'OPEN PRAMAN-RAG / 検索基盤',
    actionUrl: 'https://github.com/sumit-raghuvanshi/praman-rag',
  },
];

export function computeRelativeIndex(virtualIndex: number, shelfPos: number, total: number): number {
  let r = (((virtualIndex - shelfPos) % total) + total) % total;
  if (r >= total / 2) {
    r -= total;
  }
  return r;
}

export function smoothstep01(value: number): number {
  const c = Math.min(1, Math.max(0, value));
  return c * c * (3 - 2 * c);
}

export function computeArcLengthU(
  rel: number,
  spineWidth: number,
  coverDepth: number,
  gap: number
): number {
  const absR = Math.abs(rel);
  const b = absR < 1 ? (rel + Math.sin(Math.PI * rel) / Math.PI) / 2 : Math.sign(rel) * 0.5;
  return rel * (spineWidth + gap) + (coverDepth - spineWidth + 1.4 * gap) * b;
}

export function computeDepthScale(absU: number, falloffU: number): number {
  const ratio = absU / Math.max(1, falloffU);
  return 1 / (1 + Math.pow(ratio, 1.6));
}

export function buildScreenXTable(falloffU: number): Float64Array {
  const maxStep = Math.ceil((falloffU * 3) / 2) + 2;
  const xs = new Float64Array(maxStep);
  let acc = 0;
  for (let i = 1; i < maxStep; i += 1) {
    const u = i * 2;
    acc += 2 * computeDepthScale(u, falloffU);
    xs[i] = acc;
  }
  return xs;
}

export function lookupScreenX(u: number, xsTable: Float64Array): number {
  const idx = Math.min(xsTable.length - 1, Math.round(Math.abs(u) / 2));
  return Math.sign(u) * xsTable[idx];
}

export function getTimelineFraction(yearValue: number): number {
  const span = TIMELINE_MAX_YEAR - TIMELINE_MIN_YEAR;
  return Math.min(1, Math.max(0, (yearValue - TIMELINE_MIN_YEAR) / span));
}
