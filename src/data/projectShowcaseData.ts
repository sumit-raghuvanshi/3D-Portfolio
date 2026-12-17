import type { ProjectId } from './portfolioData';

export type ProjectBgTheme = 'radar' | 'streams' | 'waves' | 'wireframe' | 'ledger' | 'aperture';

export type FloaterShape = 'pill' | 'cube' | 'disc' | 'prism' | 'ring';

export interface ProjectFloaterSpec {
  id: string;
  label: string;
  sublabel?: string;
  shape: FloaterShape;
  x: number;
  y: number;
  w: number;
  h: number;
  rotation: number;
  mirror?: boolean;
  layer: 'fruit' | 'corner';
  durationSec: number;
  delaySec: number;
}

export interface ProjectSlideTheme {
  projectId: ProjectId;
  tabLabel: string;
  giantWord: string;
  backdropColor: string;
  accentTint: string;
  bgTheme: ProjectBgTheme;
  bottleBox: { x: number; y: number; w: number; h: number };
  floaters: ProjectFloaterSpec[];
}

export const FLOOR_SHADOWS = [
  { id: 'left-fruit', cx: 310, cy: 645, w: 170, h: 24 },
  { id: 'bottle', cx: 720, cy: 716, w: 340, h: 30 },
  { id: 'right-fruit', cx: 1170, cy: 632, w: 160, h: 22 },
  { id: 'bottom-right-fruit', cx: 1030, cy: 752, w: 150, h: 22 },
] as const;

export const PROJECT_SLIDE_THEMES: Record<ProjectId, ProjectSlideTheme> = {
  'praman-rag': {
    projectId: 'praman-rag',
    tabLabel: 'Praman-RAG',
    giantWord: 'Praman',
    backdropColor: '#9f120a',
    accentTint: '#6e0b05',
    bgTheme: 'radar',
    bottleBox: { x: 527, y: 150, w: 386, h: 552 },
    floaters: [
      { id: 'p-1', label: 'BM25', sublabel: 'Lexical', shape: 'pill', x: 300, y: 185, w: 124, h: 68, rotation: -6, layer: 'fruit', durationSec: 3.6, delaySec: -1.1 },
      { id: 'p-2', label: 'Qdrant', sublabel: 'Vector DB', shape: 'cube', x: 968, y: 215, w: 126, h: 116, rotation: 8, layer: 'fruit', durationSec: 4.3, delaySec: -2.4 },
      { id: 'p-3', label: 'RRF', sublabel: 'Fusion', shape: 'disc', x: 240, y: 472, w: 126, h: 126, rotation: -8, layer: 'fruit', durationSec: 3.9, delaySec: -0.6 },
      { id: 'p-4', label: 'SERVFAIL', sublabel: 'Verify', shape: 'pill', x: 1098, y: 446, w: 138, h: 72, rotation: 10, layer: 'fruit', durationSec: 4.7, delaySec: -3.1 },
      { id: 'p-5', label: '1.00 MRR', sublabel: '36 Cases', shape: 'prism', x: 966, y: 582, w: 128, h: 112, rotation: 14, layer: 'fruit', durationSec: 3.4, delaySec: -1.8 },
    ],
  },
  sentinellake: {
    projectId: 'sentinellake',
    tabLabel: 'SentinelLake',
    giantWord: 'Sentinel',
    backdropColor: '#9f120a',
    accentTint: '#6e0b05',
    bgTheme: 'streams',
    bottleBox: { x: 527, y: 150, w: 386, h: 552 },
    floaters: [
      { id: 'sl-1', label: 'Kafka', sublabel: 'Streams', shape: 'cube', x: 292, y: 180, w: 130, h: 116, rotation: -9, layer: 'fruit', durationSec: 4.1, delaySec: -1.4 },
      { id: 'sl-2', label: 'Airflow', sublabel: 'DAGs', shape: 'disc', x: 974, y: 205, w: 136, h: 136, rotation: 6, layer: 'fruit', durationSec: 3.5, delaySec: -2.9 },
      { id: 'sl-3', label: 'PySpark', sublabel: 'ETL Core', shape: 'pill', x: 236, y: 472, w: 148, h: 74, rotation: -5, layer: 'fruit', durationSec: 4.8, delaySec: -0.7 },
      { id: 'sl-4', label: 'AWS S3', sublabel: 'Lake', shape: 'prism', x: 1094, y: 438, w: 140, h: 124, rotation: -10, layer: 'fruit', durationSec: 3.8, delaySec: -2.2 },
      { id: 'sl-5', label: 'Docker', sublabel: 'Isolated', shape: 'cube', x: 966, y: 586, w: 136, h: 116, rotation: 8, layer: 'fruit', durationSec: 4.4, delaySec: -3.5 },
    ],
  },
  'noc-pulse-sentinel': {
    projectId: 'noc-pulse-sentinel',
    tabLabel: 'NOC Sentinel',
    giantWord: 'PulseNOC',
    backdropColor: '#a6140c',
    accentTint: '#6e0b05',
    bgTheme: 'ledger',
    bottleBox: { x: 527, y: 150, w: 386, h: 552 },
    floaters: [
      { id: 'np-1', label: 'TCP/DNS', sublabel: 'Probes', shape: 'cube', x: 298, y: 176, w: 128, h: 112, rotation: -8, layer: 'fruit', durationSec: 4.2, delaySec: -1.7 },
      { id: 'np-2', label: '3-Fail', sublabel: 'Flap Guard', shape: 'pill', x: 968, y: 218, w: 144, h: 72, rotation: 9, layer: 'fruit', durationSec: 3.6, delaySec: -2.5 },
      { id: 'np-3', label: 'ITIL L1', sublabel: 'Runbooks', shape: 'disc', x: 242, y: 468, w: 126, h: 126, rotation: -10, layer: 'fruit', durationSec: 4.4, delaySec: -0.4 },
      { id: 'np-4', label: 'ServiceNow', sublabel: 'JSON', shape: 'prism', x: 1094, y: 440, w: 144, h: 122, rotation: 11, layer: 'fruit', durationSec: 3.7, delaySec: -3.0 },
      { id: 'np-5', label: 'SQLite', sublabel: 'IST Live', shape: 'cube', x: 966, y: 582, w: 128, h: 116, rotation: -8, layer: 'fruit', durationSec: 4.8, delaySec: -1.3 },
    ],
  },
  'neural-network-visualizer': {
    projectId: 'neural-network-visualizer',
    tabLabel: 'Neural Net',
    giantWord: 'Neural',
    backdropColor: '#b8190f',
    accentTint: '#6e0b05',
    bgTheme: 'wireframe',
    bottleBox: { x: 527, y: 150, w: 386, h: 552 },
    floaters: [
      { id: 'nn-1', label: 'Pure JS', sublabel: '0 ML Libs', shape: 'prism', x: 296, y: 170, w: 128, h: 120, rotation: -4, layer: 'fruit', durationSec: 3.8, delaySec: -1.5 },
      { id: 'nn-2', label: '8x8 Grid', sublabel: 'Tensor', shape: 'cube', x: 968, y: 218, w: 122, h: 112, rotation: 12, layer: 'fruit', durationSec: 4.5, delaySec: -2.8 },
      { id: 'nn-3', label: '0–9 / A–Z', sublabel: 'MLP Nets', shape: 'disc', x: 238, y: 462, w: 132, h: 132, rotation: -8, layer: 'fruit', durationSec: 3.3, delaySec: -0.8 },
      { id: 'nn-4', label: 'Adam', sublabel: 'Replay', shape: 'pill', x: 1102, y: 446, w: 134, h: 72, rotation: 10, layer: 'fruit', durationSec: 4.7, delaySec: -3.4 },
      { id: 'nn-5', label: 'Backprop', sublabel: 'Fine-Tune', shape: 'prism', x: 966, y: 576, w: 138, h: 120, rotation: -10, layer: 'fruit', durationSec: 4.0, delaySec: -1.9 },
    ],
  },
  sangeet: {
    projectId: 'sangeet',
    tabLabel: 'Sangeet',
    giantWord: 'Sangeet',
    backdropColor: '#cf2215',
    accentTint: '#6e0b05',
    bgTheme: 'waves',
    bottleBox: { x: 527, y: 150, w: 386, h: 552 },
    floaters: [
      { id: 'sg-1', label: 'Socket.io', sublabel: 'Sync', shape: 'disc', x: 300, y: 172, w: 124, h: 124, rotation: -4, layer: 'fruit', durationSec: 3.4, delaySec: -0.9 },
      { id: 'sg-2', label: 'Next.js', sublabel: 'App UI', shape: 'pill', x: 968, y: 214, w: 132, h: 70, rotation: -8, layer: 'fruit', durationSec: 4.2, delaySec: -2.6 },
      { id: 'sg-3', label: 'Fastify', sublabel: 'Node API', shape: 'cube', x: 244, y: 472, w: 128, h: 118, rotation: 10, layer: 'fruit', durationSec: 4.6, delaySec: -1.2 },
      { id: 'sg-4', label: 'Redis', sublabel: 'Pub/Sub', shape: 'prism', x: 1100, y: 452, w: 136, h: 124, rotation: 12, layer: 'fruit', durationSec: 3.7, delaySec: -3.2 },
      { id: 'sg-5', label: 'Prisma', sublabel: 'Postgres', shape: 'disc', x: 964, y: 584, w: 126, h: 126, rotation: -10, layer: 'fruit', durationSec: 4.9, delaySec: -2.0 },
    ],
  },
};
