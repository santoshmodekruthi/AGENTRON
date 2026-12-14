import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Cpu, Play, Sparkles, X, Zap } from 'lucide-react';
import { SQUAD_AGENTS, SquadAgent } from '../data/squad';
import { IronMan } from '../characters/IronMan';
import { Hulk } from '../characters/Hulk';
import { Vision } from '../characters/Vision';
import { Ultron } from '../characters/Ultron';
import { soundEngine } from '../utils/soundEngine';

interface AISquadProps {
  selectedAgentId?: SquadAgent['id'];
}

export const AISquad: React.FC<AISquadProps> = ({ selectedAgentId }) => {
  const [activeId, setActiveId] = useState<SquadAgent['id']>(selectedAgentId || 'ironman');
  const [replayCounter, setReplayCounter] = useState(1);
  const [dossierOpen, setDossierOpen] = useState(false);

  useEffect(() => {
    if (selectedAgentId) {
      setActiveId(selectedAgentId);
      setReplayCounter((c) => c + 1);
    }
  }, [selectedAgentId]);

  const activeAgent = SQUAD_AGENTS.find((a) => a.id === activeId) || SQUAD_AGENTS[0];

  const handleSelectUnit = (id: SquadAgent['id'], openModal = false) => {
    const agent = SQUAD_AGENTS.find((a) => a.id === id);
    if (agent?.id === 'ironman') soundEngine.playEnergyCharge();
    if (agent?.id === 'hulk') soundEngine.playGreenShockwave();
    if (agent?.id === 'vision') soundEngine.playReactorActivation();
    if (agent?.id === 'ultron') soundEngine.playRoboticAwakening();

    setActiveId(id);
    setReplayCounter((c) => c + 1);
    if (openModal) setDossierOpen(true);
  };

  const renderLargeCharacterStage = (id: SquadAgent['id'], keyVal: number) => {
    switch (id) {
      case 'ironman':
        return <IronMan triggerKey={keyVal} />;
      case 'hulk':
        return <Hulk triggerKey={keyVal} />;
      case 'vision':
        return <Vision triggerKey={keyVal} />;
      case 'ultron':
        return <Ultron triggerKey={keyVal} />;
    }
  };

  return (
    <section id="ai-squad" className="section-shell">
      <div className="container">
        <div className="section-header">
          <div className="section-eyebrow">
            <span className="section-eyebrow-dot" />
            <span>AI SQUAD // COMMAND UNITS</span>
          </div>
          <h2 className="section-title metallic-text">MEET THE AI COMMANDERS</h2>
          <p className="section-subtitle">
            Four animated intelligence units powering Agentic AI — click any commander to trigger
            its entrance animation or launch its Holographic Command Dossier.
          </p>
        </div>

        {/* Large 4-Character Visual Showcase */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
            gap: '1.4rem',
            marginBottom: '2.25rem',
          }}
        >
          {SQUAD_AGENTS.map((agent, idx) => {
            const isActive = agent.id === activeAgent.id;
            return (
              <motion.article
                key={agent.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                whileHover={{ y: -6 }}
                onMouseEnter={() => soundEngine.playUiHover()}
                className="holo-viewport"
                style={{
                  padding: '1.4rem',
                  borderColor: isActive ? agent.primaryColor : `${agent.primaryColor}66`,
                  boxShadow: isActive
                    ? `0 22px 48px ${agent.primaryColor}33, inset 0 0 32px ${agent.primaryColor}22`
                    : undefined,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '0.9rem',
                }}
              >
                <div
                  className="font-mono"
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontSize: '0.7rem',
                    letterSpacing: '0.14em',
                    color: agent.primaryColor,
                  }}
                >
                  <span>{agent.code}</span>
                  <span>{agent.role.toUpperCase()}</span>
                </div>

                <div
                  style={{
                    position: 'relative',
                    minHeight: '330px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: `radial-gradient(circle at 50% 50%, ${agent.primaryColor}24 0%, transparent 72%)`,
                  }}
                >
                  {renderLargeCharacterStage(agent.id, isActive ? replayCounter : 0)}
                </div>

                <div>
                  <h3 className="font-display" style={{ fontSize: '1.28rem', fontWeight: 800, color: '#FFFFFF' }}>
                    {agent.name} – <span style={{ color: agent.secondaryColor }}>{agent.role}</span>
                  </h3>
                  <p style={{ fontSize: '0.88rem', color: '#CBD5E1', marginTop: '0.35rem' }}>
                    {agent.description}
                  </p>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', marginTop: '1rem' }}>
                    <button
                      type="button"
                      onClick={() => handleSelectUnit(agent.id, true)}
                      className="btn-cyber btn-cyber-primary"
                      style={{ padding: '0.52rem 1rem', fontSize: '0.72rem' }}
                    >
                      <Cpu size={14} />
                      <span>Inspect Dossier</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSelectUnit(agent.id, false)}
                      className="btn-cyber btn-cyber-cyan"
                      style={{ padding: '0.52rem 0.95rem', fontSize: '0.72rem' }}
                    >
                      <Play size={14} />
                      <span>Replay Entrance</span>
                    </button>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>

        {/* Interactive Command Spotlight */}
        <motion.div
          key={activeAgent.id}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="hud-panel"
          style={{
            padding: 'clamp(1.25rem, 3vw, 2.2rem)',
            borderColor: `${activeAgent.primaryColor}66`,
          }}
        >
          <div className="squad-showcase-grid">
            <div
              className="holo-viewport"
              style={{
                padding: '1.15rem',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                borderColor: `${activeAgent.primaryColor}77`,
              }}
            >
              <div
                className="font-mono"
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '0.7rem',
                  color: '#00E5FF',
                  letterSpacing: '0.14em',
                }}
              >
                <span>COMMAND SPOTLIGHT // {activeAgent.codename}</span>
                <span style={{ color: activeAgent.primaryColor }}>CLICK TO TRIGGER</span>
              </div>

              {renderLargeCharacterStage(activeAgent.id, replayCounter)}
            </div>

            <div>
              <div className="font-mono" style={{ fontSize: '0.76rem', letterSpacing: '0.18em', color: activeAgent.primaryColor, fontWeight: 700, marginBottom: '0.35rem' }}>
                ACTIVE COMMANDER // {activeAgent.role.toUpperCase()}
              </div>
              <h3 className="font-display" style={{ fontSize: 'clamp(1.6rem, 2.8vw, 2.2rem)', fontWeight: 800, color: '#FFFFFF' }}>
                {activeAgent.name}
              </h3>
              <p className="font-display" style={{ fontSize: '0.96rem', color: '#00E5FF', fontWeight: 700, marginTop: '0.25rem', marginBottom: '0.85rem' }}>
                {activeAgent.headline}
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '0.7rem', marginBottom: '1.2rem' }}>
                {activeAgent.architectureMetric.map((m) => (
                  <div
                    key={m.label}
                    style={{
                      background: 'rgba(2, 11, 36, 0.72)',
                      border: `1px solid ${activeAgent.primaryColor}44`,
                      padding: '0.65rem 0.75rem',
                    }}
                  >
                    <div className="font-mono" style={{ fontSize: '0.62rem', color: '#94A3B8' }}>{m.label}</div>
                    <div className="font-display" style={{ fontSize: '0.78rem', fontWeight: 700, color: activeAgent.primaryColor, marginTop: '0.18rem' }}>
                      {m.value}
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ marginBottom: '1.2rem' }}>
                <div className="font-mono" style={{ fontSize: '0.72rem', color: '#94A3B8', letterSpacing: '0.14em', marginBottom: '0.55rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Zap size={14} color={activeAgent.primaryColor} />
                  <span>CORE AI CAPABILITIES</span>
                </div>
                <div style={{ display: 'grid', gap: '0.45rem' }}>
                  {activeAgent.capabilities.map((cap) => (
                    <div key={cap} style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', fontSize: '0.9rem', color: '#E2E8F0' }}>
                      <CheckCircle2 size={15} color={activeAgent.primaryColor} />
                      <span>{cap}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ padding: '0.85rem 1rem', background: 'rgba(2, 11, 36, 0.74)', borderLeft: `3px solid ${activeAgent.primaryColor}` }}>
                <div className="font-mono" style={{ fontSize: '0.68rem', color: activeAgent.primaryColor, fontWeight: 700, marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <Sparkles size={13} />
                  <span>CINEMATIC REVEAL SEQUENCE</span>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                  {activeAgent.entranceSteps.map((step, i) => (
                    <span key={step} className="font-mono" style={{ fontSize: '0.68rem', padding: '0.25rem 0.5rem', border: `1px solid ${activeAgent.primaryColor}44`, background: 'rgba(6, 24, 58, 0.8)', color: '#CBD5E1' }}>
                      {i + 1}. {step}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Holographic Information Interface Modal */}
      <AnimatePresence>
        {dossierOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-label={`${activeAgent.name} Holographic Interface`}
            onClick={() => setDossierOpen(false)}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 950,
              background: 'rgba(2, 8, 23, 0.82)',
              backdropFilter: 'blur(12px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '1.25rem',
            }}
          >
            <motion.div
              initial={{ scale: 0.92, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.94, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="holo-viewport"
              style={{
                width: 'min(760px, 100%)',
                padding: 'clamp(1.25rem, 3vw, 2rem)',
                borderColor: activeAgent.primaryColor,
                color: '#F8FAFC',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid rgba(0, 229, 255, 0.25)', paddingBottom: '0.75rem' }}>
                <div>
                  <div className="font-mono" style={{ fontSize: '0.7rem', color: '#00E5FF' }}>
                    HOLOGRAPHIC COMMAND DOSSIER // {activeAgent.code}
                  </div>
                  <h4 className="font-display" style={{ fontSize: '1.4rem', color: '#FFFFFF' }}>
                    {activeAgent.name} — {activeAgent.role}
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => setDossierOpen(false)}
                  aria-label="Close holographic dossier"
                  style={{
                    background: 'rgba(255, 255, 255, 0.1)',
                    border: '1px solid rgba(0, 229, 255, 0.45)',
                    color: '#FFFFFF',
                    width: '36px',
                    height: '36px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <X size={18} />
                </button>
              </div>

              <p style={{ color: '#CBD5E1', marginBottom: '1.25rem', lineHeight: 1.6 }}>
                {activeAgent.description}
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '0.75rem', marginBottom: '1.25rem' }}>
                {activeAgent.architectureMetric.map((m) => (
                  <div key={m.label} style={{ background: 'rgba(2, 10, 28, 0.78)', border: `1px solid ${activeAgent.primaryColor}66`, padding: '0.75rem' }}>
                    <div className="font-mono" style={{ fontSize: '0.64rem', color: '#94A3B8' }}>{m.label}</div>
                    <div className="font-display" style={{ fontSize: '0.9rem', color: '#00E5FF', marginTop: '0.2rem' }}>{m.value}</div>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  onClick={() => {
                    setDossierOpen(false);
                    document.getElementById('registration')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="btn-cyber btn-cyber-red"
                >
                  Register Squad Now
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
