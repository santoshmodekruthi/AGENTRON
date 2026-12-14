import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Brain, Cpu, GitBranch, Layers, Sparkles, Users } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

const THEME_PILLARS = [
  {
    id: 'autonomous',
    title: 'Autonomous AI',
    desc: 'Goal-driven systems that perceive context, reason over state, and act with measurable autonomy.',
    icon: Brain,
    color: '#00E5FF',
    node: { x: 180, y: 85 },
  },
  {
    id: 'multi-agent',
    title: 'Multi-Agent Systems',
    desc: 'Specialized agents collaborating via structured protocols, delegation, and shared memory.',
    icon: GitBranch,
    color: '#38BDF8',
    node: { x: 265, y: 125 },
  },
  {
    id: 'automation',
    title: 'Intelligent Automation',
    desc: 'Self-healing pipelines that trigger tools, validate outputs, and adapt to live telemetry.',
    icon: Cpu,
    color: '#00BFFF',
    node: { x: 255, y: 215 },
  },
  {
    id: 'orchestration',
    title: 'AI Orchestration',
    desc: 'Deterministic routing across models, APIs, vector stores, and verification sandboxes.',
    icon: Layers,
    color: '#00E5FF',
    node: { x: 180, y: 255 },
  },
  {
    id: 'generative',
    title: 'Generative AI',
    desc: 'Multimodal synthesis anchored by grounded retrieval, structured schemas, and constraints.',
    icon: Sparkles,
    color: '#FF1744',
    node: { x: 105, y: 215 },
  },
  {
    id: 'human-ai',
    title: 'Human-AI Collaboration',
    desc: 'Transparent approval gates, inspectable reasoning traces, and high-trust operator interfaces.',
    icon: Users,
    color: '#38BDF8',
    node: { x: 95, y: 125 },
  },
];

export const Theme: React.FC = () => {
  const [activeId, setActiveId] = useState<string>('autonomous');
  const activePillar = THEME_PILLARS.find((p) => p.id === activeId) || THEME_PILLARS[0];

  return (
    <section
      id="theme"
      className="section-shell"
      style={{
        background:
          'radial-gradient(circle at 20% 25%, rgba(0, 229, 255, 0.18) 0%, transparent 45%), radial-gradient(circle at 82% 75%, rgba(255, 23, 68, 0.1) 0%, transparent 42%), linear-gradient(155deg, #04122B 0%, #071D46 55%, #0B2A63 100%)',
        color: '#FFFFFF',
      }}
    >
      <div className="container">
        <div className="section-header">
          <div
            className="section-eyebrow"
            style={{
              background: 'rgba(2, 12, 34, 0.72)',
              borderColor: 'rgba(0, 229, 255, 0.45)',
              color: '#00E5FF',
            }}
          >
            <span className="section-eyebrow-dot" />
            <span>THEME // AGENTIC AI</span>
          </div>
          <h2 className="section-title" style={{ color: '#FFFFFF' }}>
            THE FUTURE IS <span style={{ color: '#00E5FF' }}>AGENTIC</span>
          </h2>
          <p className="section-subtitle" style={{ color: '#CBD5E1' }}>
            Build the Future of Autonomous Intelligence — design systems capable of reasoning,
            planning, collaborating, and executing real-world tasks.
          </p>
        </div>

        <div className="theme-grid">
          <div className="holo-viewport" style={{ padding: '1.65rem' }}>
            <div
              className="font-mono"
              style={{
                width: '100%',
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '0.7rem',
                letterSpacing: '0.14em',
                color: '#00E5FF',
                marginBottom: '0.5rem',
              }}
            >
              <span>NEURAL TOPOLOGY // INTERACTIVE</span>
              <span style={{ color: '#FF1744' }}>{activePillar.title.toUpperCase()}</span>
            </div>

            <svg
              viewBox="0 0 360 330"
              style={{ width: '100%', maxWidth: '390px', height: 'auto', marginInline: 'auto' }}
              aria-label="Interactive Agentic AI Brain Visualization"
            >
              <defs>
                <radialGradient id="brainCoreGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#00E5FF" stopOpacity="0.48" />
                  <stop offset="100%" stopColor="#061838" stopOpacity="0" />
                </radialGradient>
              </defs>

              <circle cx="180" cy="170" r="125" fill="url(#brainCoreGlow)" />
              <circle cx="180" cy="170" r="118" stroke="rgba(0, 229, 255, 0.28)" strokeDasharray="6 8" fill="none" />
              <circle cx="180" cy="170" r="82" stroke="#FF1744" strokeOpacity="0.4" strokeDasharray="14 6" fill="none" />

              {THEME_PILLARS.map((pillar) => {
                const isSelected = pillar.id === activeId;
                return (
                  <line
                    key={`link-${pillar.id}`}
                    x1="180"
                    y1="170"
                    x2={pillar.node.x}
                    y2={pillar.node.y}
                    stroke={isSelected ? '#FF1744' : 'rgba(0, 229, 255, 0.34)'}
                    strokeWidth={isSelected ? 2.6 : 1.1}
                    strokeDasharray={isSelected ? 'none' : '4 4'}
                  />
                );
              })}

              <path
                d="M148 145C138 145 130 155 132 168C128 182 138 196 154 196H206C222 196 232 182 228 168C230 155 222 145 212 145C205 132 192 128 180 132C168 128 155 132 148 145Z"
                fill="rgba(6, 24, 56, 0.92)"
                stroke="#00E5FF"
                strokeWidth="2.2"
              />
              <line x1="180" y1="133" x2="180" y2="195" stroke="#00E5FF" strokeWidth="1.2" opacity="0.7" />
              <circle cx="164" cy="166" r="4" fill="#00E5FF" />
              <circle cx="196" cy="166" r="4" fill="#FF1744" />

              {THEME_PILLARS.map((pillar) => {
                const isSelected = pillar.id === activeId;
                return (
                  <g
                    key={pillar.id}
                    onClick={() => {
                      soundEngine.playUiClick();
                      setActiveId(pillar.id);
                    }}
                    onMouseEnter={() => {
                      soundEngine.playUiHover();
                      setActiveId(pillar.id);
                    }}
                    style={{ cursor: 'pointer' }}
                  >
                    <circle
                      cx={pillar.node.x}
                      cy={pillar.node.y}
                      r={isSelected ? 20 : 14}
                      fill="#061838"
                      stroke={isSelected ? '#FF1744' : '#00E5FF'}
                      strokeWidth={isSelected ? 2.5 : 1.3}
                    />
                    <circle
                      cx={pillar.node.x}
                      cy={pillar.node.y}
                      r={isSelected ? 6.5 : 4.5}
                      fill={isSelected ? '#FF1744' : '#00E5FF'}
                    />
                  </g>
                );
              })}
            </svg>

            <div
              style={{
                width: '100%',
                marginTop: '0.75rem',
                padding: '0.9rem 1rem',
                background: 'rgba(4, 18, 43, 0.85)',
                borderLeft: '3px solid #FF1744',
              }}
            >
              <div className="font-display" style={{ fontSize: '0.96rem', color: '#00E5FF', fontWeight: 700 }}>
                {activePillar.title}
              </div>
              <p style={{ fontSize: '0.88rem', color: '#E2E8F0', marginTop: '0.25rem' }}>
                {activePillar.desc}
              </p>
            </div>
          </div>

          <div className="theme-pillars-grid">
            {THEME_PILLARS.map((pillar, idx) => {
              const Icon = pillar.icon;
              const isSelected = pillar.id === activeId;
              return (
                <motion.button
                  key={pillar.id}
                  type="button"
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.4, delay: idx * 0.05 }}
                  onClick={() => {
                    soundEngine.playUiClick();
                    setActiveId(pillar.id);
                  }}
                  onMouseEnter={() => {
                    soundEngine.playUiHover();
                    setActiveId(pillar.id);
                  }}
                  style={{
                    padding: '1.25rem',
                    textAlign: 'left',
                    background: isSelected ? 'rgba(0, 191, 255, 0.16)' : 'rgba(4, 18, 46, 0.72)',
                    border: `1px solid ${isSelected ? pillar.color : 'rgba(0, 229, 255, 0.25)'}`,
                    clipPath:
                      'polygon(14px 0, 100% 0, 100% calc(100% - 14px), calc(100% - 14px) 100%, 0 100%, 0 14px)',
                    transition: 'all 0.22s ease',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.55rem' }}>
                    <span
                      style={{
                        width: '36px',
                        height: '36px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: `${pillar.color}22`,
                        border: `1px solid ${pillar.color}77`,
                        color: pillar.color,
                      }}
                    >
                      <Icon size={18} />
                    </span>
                    <h3 className="font-display" style={{ fontSize: '0.96rem', fontWeight: 700, color: '#FFFFFF' }}>
                      {pillar.title}
                    </h3>
                  </div>
                  <p style={{ fontSize: '0.86rem', color: '#CBD5E1', lineHeight: 1.5 }}>{pillar.desc}</p>
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
