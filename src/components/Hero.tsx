import React, { Suspense, lazy, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Cpu, Sparkles } from 'lucide-react';
import { EVENT_CONFIG } from '../data/eventConfig';
import { SQUAD_AGENTS, SquadAgent } from '../data/squad';
import { AgentronLogo } from './AgentronLogo';
import { HeroAtmosphere } from './HeroAtmosphere';
import { HeroMascotRobot } from './HeroMascotRobot';
import { Countdown } from './Countdown';
import { AnimatedCounter } from './AnimatedCounter';
import { CharacterCard } from './CharacterCard';
import { soundEngine } from '../utils/soundEngine';

const HolographicEarth = lazy(() =>
  import('./HolographicEarth').then((m) => ({ default: m.HolographicEarth }))
);

export const Hero: React.FC = () => {
  const [isCompactDevice, setIsCompactDevice] = useState(false);
  const [heroTriggers, setHeroTriggers] = useState<Record<SquadAgent['id'], number>>({
    ironman: 0,
    hulk: 0,
    vision: 0,
    ultron: 0,
  });

  const handleSelectAgent = (agent: SquadAgent) => {
    if (agent.id === 'ironman') soundEngine.playEnergyCharge();
    if (agent.id === 'hulk') soundEngine.playGreenShockwave();
    if (agent.id === 'vision') soundEngine.playReactorActivation();
    if (agent.id === 'ultron') soundEngine.playRoboticAwakening();

    setHeroTriggers((prev) => ({
      ...prev,
      [agent.id]: prev[agent.id] + 1,
    }));
  };

  useEffect(() => {
    const check = () => setIsCompactDevice(window.innerWidth < 900);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const scrollTo = (id: string) => {
    soundEngine.playUiClick();
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="home"
      style={{
        position: 'relative',
        minHeight: 'calc(100vh - var(--nav-height))',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        paddingBlock: '2.25rem 3rem',
        overflow: 'hidden',
      }}
    >
      <HeroAtmosphere />

      <div className="container">
        <div className="hero-poster-grid">
          {/* LEFT: Futuristic AI Robot Mascot */}
          <div>
            <HeroMascotRobot />
          </div>

          {/* CENTER: AGENTRON Poster Title, Countdown & CTA */}
          <motion.div
            className="hero-poster-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            style={{
              position: 'relative',
              zIndex: 4,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
            }}
          >
            {/* Soft Dark Radial Contrast Shield Behind Hero Text Block */}
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                inset: '-1.5rem -2.5rem',
                zIndex: -1,
                pointerEvents: 'none',
                background:
                  'radial-gradient(circle, rgba(3, 6, 16, 0.85) 0%, rgba(3, 6, 16, 0.45) 55%, transparent 100%)',
              }}
            />

            <div className="section-eyebrow" style={{ marginBottom: '0.65rem' }}>
              <span className="section-eyebrow-dot" />
              <span>{EVENT_CONFIG.institution}</span>
            </div>

            <p
              className="font-mono"
              style={{
                fontSize: '0.84rem',
                color: '#CBD5E1',
                letterSpacing: '0.06em',
                marginBottom: '0.5rem',
              }}
            >
              {EVENT_CONFIG.department}
            </p>

            {/* Giant High-Contrast AGENTRON Headline */}
            <h1
              className="font-display hero-title-agentron"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.6rem',
                fontSize: 'clamp(2.7rem, 5.5vw, 4.9rem)',
                fontWeight: 900,
                lineHeight: 1.02,
                letterSpacing: '0.04em',
                marginBottom: '0.35rem',
              }}
            >
              <AgentronLogo size="lg" showWordmark={false} />
              <span className="hero-title-agentron">AGENTRON</span>
            </h1>

            <h2
              className="font-display"
              style={{
                fontSize: 'clamp(1.22rem, 2.3vw, 1.85rem)',
                fontWeight: 800,
                letterSpacing: '0.16em',
                color: '#FFFFFF',
                textShadow: '0 0 22px rgba(0, 229, 255, 0.4)',
                marginBottom: '0.75rem',
              }}
            >
              {EVENT_CONFIG.eventType}
            </h2>

            <div
              className="font-mono"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
                fontSize: '0.86rem',
                fontWeight: 700,
                letterSpacing: '0.16em',
                color: '#FDE047',
                padding: '0.36rem 0.95rem',
                background: 'rgba(10, 15, 22, 0.88)',
                border: '1px solid rgba(255, 196, 0, 0.45)',
                marginBottom: '0.85rem',
              }}
            >
              <Sparkles size={14} color="#FFC400" />
              <span>Build. Innovate. Create.</span>
            </div>

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'center',
                gap: '0.6rem',
                marginBottom: '1.1rem',
              }}
            >
              <div
                className="font-mono"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  color: '#E2E8F0',
                  padding: '0.4rem 0.85rem',
                  background: 'rgba(10, 15, 22, 0.88)',
                  border: '1px solid rgba(0, 229, 255, 0.42)',
                }}
              >
                <Cpu size={14} color="#00E5FF" />
                <span>Theme: {EVENT_CONFIG.themeDisplay}</span>
              </div>

              <div
                className="font-mono"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  color: '#E2E8F0',
                  padding: '0.4rem 0.85rem',
                  background: 'rgba(10, 15, 22, 0.88)',
                  border: '1px solid rgba(20, 241, 217, 0.45)',
                }}
              >
                <Calendar size={14} color="#14F1D9" />
                <span>{EVENT_CONFIG.eventDatesDisplay}</span>
              </div>
            </div>

            {/* Live Event Countdown Timer */}
            {EVENT_CONFIG.showCountdown && (
              <div style={{ width: '100%', maxWidth: '460px', marginBottom: '1.2rem' }}>
                <Countdown />
              </div>
            )}

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'center',
                gap: '0.9rem',
                marginBottom: '1.25rem',
              }}
            >
              <button
                type="button"
                onClick={() => scrollTo('about')}
                className="btn-cyber btn-cyber-primary"
              >
                <span>Explore Details</span>
              </button>
            </div>

            {/* Event Statistics */}
            <div
              style={{
                width: '100%',
                display: 'grid',
                gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
                gap: '0.55rem',
              }}
            >
              {[
                { label: 'HOURS', node: <AnimatedCounter target={24} suffix="H" /> },
                { label: 'TEAM SIZE', node: '2–4' },
                { label: 'FEE / TEAM', node: <AnimatedCounter target={1000} prefix="₹" /> },
                { label: 'CLUBS', node: <AnimatedCounter target={EVENT_CONFIG.organizingClubs.length} /> },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="hud-panel"
                  style={{
                    padding: '0.58rem 0.4rem',
                    textAlign: 'center',
                  }}
                >
                  <div className="font-display" style={{ fontSize: '1.04rem', fontWeight: 800, color: '#FFFFFF' }}>
                    {stat.node}
                  </div>
                  <div className="font-mono" style={{ fontSize: '0.58rem', color: '#14F1D9', letterSpacing: '0.09em' }}>
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* RIGHT: Glowing Holographic AI Sphere */}
          <motion.div
            initial={{ opacity: 0, x: 26 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.75, delay: 0.1 }}
            style={{
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            <div
              className="holo-viewport"
              style={{
                width: '100%',
                padding: '1rem',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
              }}
            >
              <div
                className="font-mono"
                style={{
                  width: '100%',
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '0.66rem',
                  letterSpacing: '0.14em',
                  color: '#00E5FF',
                  marginBottom: '0.2rem',
                }}
              >
                <span>HOLOGRAPHIC AI SPHERE</span>
                <span style={{ color: '#14F1D9' }}>ONLINE</span>
              </div>

              <Suspense
                fallback={
                  <div
                    className="font-mono"
                    style={{
                      height: '240px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#00E5FF',
                      fontSize: '0.78rem',
                    }}
                  >
                    INITIALIZING AI SPHERE...
                  </div>
                }
              >
                <HolographicEarth reducedComplexity={isCompactDevice} />
              </Suspense>

              <div
                className="font-mono"
                style={{
                  fontSize: '0.66rem',
                  color: '#CBD5E1',
                  letterSpacing: '0.1em',
                  marginTop: '0.2rem',
                }}
              >
                AGENTIC AI // AUTONOMOUS CORE
              </div>
            </div>
          </motion.div>
        </div>

        {/* 4 Avengers Character Showcase with Lifelike Animations, 3D Tilt & Depth Parallax */}
        <div
          className="hero-squad-panels"
          style={{ marginTop: '2.1rem' }}
        >
          {SQUAD_AGENTS.map((agent, idx) => (
            <CharacterCard
              key={agent.id}
              agent={agent}
              index={idx}
              triggerKey={heroTriggers[agent.id]}
              onSelect={handleSelectAgent}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
