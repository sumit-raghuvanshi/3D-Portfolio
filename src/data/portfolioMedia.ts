import pramanRagImg from '../assets/images/portfolio_praman_rag_1797509886725.jpg';
import sentinellakeImg from '../assets/images/portfolio_sentinellake_1797509887208.jpg';
import nocPulseImg from '../assets/images/noc_pulse_sentinel_1797516464025.jpg';
import neuralVizImg from '../assets/images/neural_network_viz_1797516466189.jpg';
import sangeetImg from '../assets/images/portfolio_sangeet_1797509888220.jpg';
import type { ProjectId } from './portfolioData';

export const PROJECT_MEDIA: Record<ProjectId, { src: string; alt: string }> = {
  'praman-rag': {
    src: pramanRagImg,
    alt: 'Dark studio visualization of a network rack and glass diagnostic telemetry prism for Praman-RAG',
  },
  sentinellake: {
    src: sentinellakeImg,
    alt: 'Layered obsidian glass nodes and ruby data streams representing SentinelLake threat ETL architecture',
  },
  'noc-pulse-sentinel': {
    src: nocPulseImg,
    alt: 'Dark obsidian server rack monolith with glowing crimson and emerald pulse waveforms representing NOC Pulse Sentinel',
  },
  'neural-network-visualizer': {
    src: neuralVizImg,
    alt: 'Obsidian glass synaptic neural network filaments surrounding a glowing 8x8 tensor prism for Neural Network Visualizer',
  },
  sangeet: {
    src: sangeetImg,
    alt: 'Anodized rotary audio control dial and glowing crimson ring representing Sangeet real-time platform',
  },
};
