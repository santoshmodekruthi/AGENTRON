export interface TrackItem {
  id: string;
  code: string;
  title: string;
  description: string;
  accent: string;
  tags: string[];
  iconName:
    | 'BrainCircuit'
    | 'Sparkles'
    | 'Network'
    | 'Bot'
    | 'Eye'
    | 'HeartPulse'
    | 'GraduationCap'
    | 'ShieldAlert'
    | 'Compass';
}

export const TRACKS: TrackItem[] = [
  {
    id: 'ai-ml',
    code: 'TRK-01',
    title: 'Artificial Intelligence & Machine Learning',
    description:
      'Architect predictive models, reasoning pipelines, and adaptive inference systems engineered for real-world scale.',
    accent: '#00BFFF',
    tags: ['Deep Learning', 'Inference', 'Optimization'],
    iconName: 'BrainCircuit',
  },
  {
    id: 'genai-llm',
    code: 'TRK-02',
    title: 'Generative AI & LLM Applications',
    description:
      'Build grounded RAG engines, domain-tuned copilots, multimodal interfaces, and verifiable synthesis tools.',
    accent: '#00E5FF',
    tags: ['LLMs', 'Multimodal', 'RAG'],
    iconName: 'Sparkles',
  },
  {
    id: 'multi-agent',
    code: 'TRK-03',
    title: 'Multi-Agent Systems',
    description:
      'Orchestrate collaborative autonomous agents with tool-use, persistent memory, verification loops, and task delegation.',
    accent: '#A855F7',
    tags: ['Orchestration', 'Tool Use', 'Memory'],
    iconName: 'Network',
  },
  {
    id: 'robotics-automation',
    code: 'TRK-04',
    title: 'Robotics & Automation',
    description:
      'Bridge physical actuation with intelligent control, autonomous navigation, and real-time edge telemetry.',
    accent: '#FF1744',
    tags: ['Edge AI', 'Control Loops', 'IoT'],
    iconName: 'Bot',
  },
  {
    id: 'computer-vision',
    code: 'TRK-05',
    title: 'Computer Vision',
    description:
      'Deliver spatial awareness, object tracking, visual inspection, and real-time scene understanding pipelines.',
    accent: '#FFC400',
    tags: ['Detection', 'Spatial AI', 'Segmentation'],
    iconName: 'Eye',
  },
  {
    id: 'healthcare-tech',
    code: 'TRK-06',
    title: 'Healthcare Technology',
    description:
      'Create diagnostic assistance, clinical workflow intelligence, patient triage agents, and assistive health tools.',
    accent: '#39FF14',
    tags: ['Diagnostics', 'Clinical AI', 'Triage'],
    iconName: 'HeartPulse',
  },
  {
    id: 'smart-education',
    code: 'TRK-07',
    title: 'Smart Education',
    description:
      'Reimagine personalized tutoring, adaptive assessment engines, and interactive skill-building companions.',
    accent: '#00BFFF',
    tags: ['Adaptive Learning', 'Tutoring', 'Accessibility'],
    iconName: 'GraduationCap',
  },
  {
    id: 'cybersecurity',
    code: 'TRK-08',
    title: 'Cybersecurity',
    description:
      'Deploy autonomous threat hunting, anomaly detection, prompt-injection defense, and zero-trust verification.',
    accent: '#FF1744',
    tags: ['Threat Intel', 'Zero Trust', 'Defense'],
    iconName: 'ShieldAlert',
  },
  {
    id: 'open-innovation',
    code: 'TRK-09',
    title: 'Open Innovation',
    description:
      'Propose breakthrough cross-domain autonomous systems that redefine sustainability, civic tech, or developer tooling.',
    accent: '#FFC400',
    tags: ['Wildcard', 'Cross-Domain', 'Impact'],
    iconName: 'Compass',
  },
];
