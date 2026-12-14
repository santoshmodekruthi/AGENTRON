import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { SkipForward, Volume2, VolumeX } from 'lucide-react';
import { buildIntroTimeline } from '../animations/introAnimation';
import { AgentronLogo } from './AgentronLogo';
import { IronMan } from '../characters/IronMan';
import { Hulk } from '../characters/Hulk';
import { Vision } from '../characters/Vision';
import { Ultron } from '../characters/Ultron';
import { SQUAD_AGENTS } from '../data/squad';
import { soundEngine } from '../utils/soundEngine';

interface CinematicIntroProps {
  onFinish: () => void;
}

const SCENE_LABELS: Record<number, string> = {
  1: '01 // INITIALIZING DARK COMMAND GRID',
  2: '02 // OPENING QUANTUM ENERGY PORTAL',
  3: '03 // AGENTRON CORE ASSEMBLY',
  4: '04 // DEPLOYING AI COMMANDERS',
  5: '05 // SQUAD FORMATION LOCKED',
};

export const CinematicIntro: React.FC<CinematicIntroProps> = ({ onFinish }) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const coreRef = useRef<HTMLDivElement>(null);
  const ring1Ref = useRef<HTMLDivElement>(null);
  const ring2Ref = useRef<HTMLDivElement>(null);
  const arcsRef = useRef<SVGSVGElement>(null);
  const flashRef = useRef<HTMLDivElement>(null);
  const emblemRef = useRef<HTMLDivElement>(null);
  const titleSubRef = useRef<HTMLParagraphElement>(null);
  const squadStageRef = useRef<HTMLDivElement>(null);
  const letterRefs = useRef<HTMLSpanElement[]>([]);
  const squadRefs = useRef<HTMLDivElement[]>([]);
  const finalBannerRef = useRef<HTMLParagraphElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  const [scene, setScene] = useState(1);
  const [muted, setMuted] = useState(soundEngine.isMuted());

  useEffect(() => {
    const unsub = soundEngine.subscribe(setMuted);
    return unsub;
  }, []);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = gsap.context(() => {
      tlRef.current = buildIntroTimeline(
        {
          root: rootRef.current,
          grid: gridRef.current,
          core: coreRef.current,
          rings: [ring1Ref.current, ring2Ref.current].filter(Boolean) as HTMLElement[],
          arcs: arcsRef.current as unknown as HTMLElement,
          flash: flashRef.current,
          letters: letterRefs.current,
          emblem: emblemRef.current,
          titleSub: titleSubRef.current,
          squadStage: squadStageRef.current,
          squadSlots: squadRefs.current,
          finalBanner: finalBannerRef.current,
        },
        {
          onSceneChange: (next) => setScene(next),
          onReactorIgnite: () => soundEngine.playReactorActivation(),
          onSquadReveal: (idx) => {
            if (idx === 0) soundEngine.playMechanicalAssembly();
            if (idx === 1) soundEngine.playGreenShockwave();
            if (idx === 2) soundEngine.playEnergyCharge();
            if (idx === 3) soundEngine.playRoboticAwakening();
          },
          onComplete: onFinish,
        },
        prefersReduced
      );
    }, rootRef);

    return () => {
      ctx.revert();
    };
  }, [onFinish]);

  const handleSkip = () => {
    soundEngine.playUiClick();
    tlRef.current?.kill();
    onFinish();
  };

  const letters = 'AGENTRON'.split('');
  const rigs = [IronMan, Hulk, Vision, Ultron];

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-label="AGENTRON Cinematic Opening Sequence"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1000,
        background: '#000000',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      {/* Perspective Digital Grid */}
      <div
        ref={gridRef}
        style={{
          position: 'absolute',
          inset: '-25%',
          backgroundImage:
            'linear-gradient(rgba(0, 191, 255, 0.22) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 191, 255, 0.22) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
          transform: 'perspective(640px) rotateX(60deg)',
          maskImage: 'radial-gradient(circle at center, black 18%, transparent 72%)',
          pointerEvents: 'none',
        }}
      />

      {/* Top HUD Controls */}
      <div
        style={{
          position: 'absolute',
          top: '1.15rem',
          left: '1.25rem',
          right: '1.25rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          zIndex: 12,
          gap: '0.75rem',
          flexWrap: 'wrap',
        }}
      >
        <span
          className="font-mono"
          style={{
            fontSize: '0.72rem',
            letterSpacing: '0.18em',
            color: '#00E5FF',
            opacity: 0.9,
          }}
        >
          {SCENE_LABELS[scene] || SCENE_LABELS[1]}
        </span>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <button
            type="button"
            onClick={() => soundEngine.toggleMute()}
            className="btn-cyber btn-cyber-cyan"
            style={{
              padding: '0.48rem 0.9rem',
              fontSize: '0.7rem',
              background: 'rgba(4, 16, 40, 0.85)',
              color: '#00E5FF',
              borderColor: 'rgba(0, 229, 255, 0.55)',
            }}
            aria-label={muted ? 'Unmute intro sound' : 'Mute intro sound'}
          >
            {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
            <span>{muted ? 'SOUND: OFF' : 'SOUND: ON'}</span>
          </button>

          <button
            type="button"
            onClick={handleSkip}
            className="btn-cyber btn-cyber-red"
            style={{ padding: '0.48rem 1rem', fontSize: '0.7rem' }}
          >
            <span>SKIP INTRO</span>
            <SkipForward size={15} />
          </button>
        </div>
      </div>

      {/* Central Portal & Rings */}
      <div
        ref={coreRef}
        style={{
          position: 'absolute',
          width: '132px',
          height: '132px',
          borderRadius: '50%',
          background:
            'radial-gradient(circle, #ffffff 0%, #00E5FF 36%, rgba(0, 102, 255, 0.28) 70%, transparent 100%)',
          boxShadow: '0 0 65px #00E5FF, 0 0 130px #0066FF',
          pointerEvents: 'none',
        }}
      />
      <div
        ref={ring1Ref}
        style={{
          position: 'absolute',
          width: '280px',
          height: '280px',
          borderRadius: '50%',
          border: '2px dashed rgba(0, 229, 255, 0.72)',
          pointerEvents: 'none',
        }}
      />
      <div
        ref={ring2Ref}
        style={{
          position: 'absolute',
          width: '390px',
          height: '390px',
          borderRadius: '50%',
          border: '1px solid rgba(168, 85, 247, 0.5)',
          pointerEvents: 'none',
        }}
      />
      <svg
        ref={arcsRef}
        viewBox="0 0 800 400"
        style={{
          position: 'absolute',
          width: 'min(820px, 95vw)',
          pointerEvents: 'none',
        }}
      >
        <path d="M50 200 L220 175 L265 215 L400 200" stroke="#00E5FF" strokeWidth="2" fill="none" />
        <path d="M750 200 L580 225 L535 185 L400 200" stroke="#00BFFF" strokeWidth="2" fill="none" />
        <path d="M400 20 L385 110 L418 140 L400 200" stroke="#A855F7" strokeWidth="1.6" fill="none" />
      </svg>

      {/* Main Intro Content */}
      <div
        style={{
          position: 'relative',
          zIndex: 5,
          width: 'min(1020px, 94vw)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '0.85rem',
        }}
      >
        <div ref={emblemRef}>
          <AgentronLogo size="lg" showWordmark={false} />
        </div>

        <div
          className="font-display"
          style={{
            display: 'flex',
            gap: 'clamp(0.12rem, 0.7vw, 0.4rem)',
            fontSize: 'clamp(2.1rem, 6.2vw, 4.6rem)',
            fontWeight: 900,
            letterSpacing: '0.05em',
          }}
        >
          {letters.map((char, i) => (
            <span
              key={i}
              ref={(el) => {
                if (el) letterRefs.current[i] = el;
              }}
              style={{
                display: 'inline-block',
                color: i >= 4 ? '#00E5FF' : '#FFFFFF',
                textShadow:
                  i >= 4
                    ? '0 0 26px rgba(0, 229, 255, 0.85)'
                    : '0 0 22px rgba(0, 102, 255, 0.72)',
              }}
            >
              {char}
            </span>
          ))}
        </div>

        <p
          ref={titleSubRef}
          className="font-mono"
          style={{
            opacity: 0,
            textAlign: 'center',
            fontSize: 'clamp(0.7rem, 1.5vw, 0.95rem)',
            color: '#FFC400',
            letterSpacing: '0.2em',
          }}
        >
          THE FUTURE OF AUTONOMOUS INTELLIGENCE
        </p>

        {/* 4 Animated Commander Slots */}
        <div
          ref={squadStageRef}
          style={{
            width: '100%',
            display: 'grid',
            gridTemplateColumns: 'repeat(4, minmax(64px, 1fr))',
            gap: '0.75rem',
            marginTop: '0.4rem',
          }}
        >
          {SQUAD_AGENTS.map((agent, idx) => {
            const Comp = rigs[idx];
            return (
              <div
                key={agent.id}
                ref={(el) => {
                  if (el) squadRefs.current[idx] = el;
                }}
                style={{
                  opacity: 0,
                  border: `1px solid ${agent.primaryColor}77`,
                  background: 'rgba(6, 22, 46, 0.78)',
                  padding: '0.5rem 0.35rem',
                  height: '185px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  clipPath:
                    'polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px)',
                  boxShadow: `0 0 24px ${agent.primaryColor}33`,
                }}
              >
                <div style={{ width: '100%', height: '132px' }}>
                  <Comp compact interactive={false} />
                </div>
                <span
                  className="font-mono"
                  style={{
                    fontSize: '0.62rem',
                    letterSpacing: '0.08em',
                    color: '#F8FAFC',
                    textAlign: 'center',
                  }}
                >
                  {agent.name} – {agent.role}
                </span>
              </div>
            );
          })}
        </div>

        <p
          ref={finalBannerRef}
          className="font-mono"
          style={{
            opacity: 0,
            fontSize: '0.85rem',
            letterSpacing: '0.24em',
            color: '#39FF14',
            textShadow: '0 0 16px rgba(57, 255, 20, 0.7)',
            marginTop: '0.25rem',
          }}
        >
          COMMAND CENTER ONLINE • ENTERING AGENTRON
        </p>
      </div>

      {/* Energy Flash Overlay */}
      <div
        ref={flashRef}
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(circle, #ffffff 0%, #00E5FF 40%, transparent 75%)',
          opacity: 0,
          pointerEvents: 'none',
          zIndex: 8,
        }}
      />
    </div>
  );
};
