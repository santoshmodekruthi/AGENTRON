import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { SkipForward, Volume2, VolumeX } from 'lucide-react';
import { buildIntroTimeline } from '../animations/introAnimation';
import { IronMan } from '../characters/IronMan';
import { CaptainAmerica } from '../characters/CaptainAmerica';
import { Thor } from '../characters/Thor';
import { Hulk } from '../characters/Hulk';
import { Vision } from '../characters/Vision';
import { Ultron } from '../characters/Ultron';
import { CornerArc, ROUND_ARC_RADAR } from './SpiderWeb';
import { soundEngine } from '../utils/soundEngine';

interface CinematicIntroProps {
  onFinish: () => void;
}

const SCENE_LABELS: Record<number, string> = {
  1: 'BOOTING J.A.R.V.I.S.',
  2: 'ARC REACTOR ONLINE',
  3: 'AGENTRON 2K26',
  4: 'ASSEMBLING AVENGERS',
  5: 'READY TO LAUNCH!',
};

const INTRO_HEROES = [
  {
    id: 'ironman',
    name: 'IRON MAN',
    role: 'ARCHITECT',
    accent: '#C1121F',
    bg: 'radial-gradient(circle at 50% 42%, #7F1D1D 0%, #1F0911 100%)',
    Comp: IronMan,
  },
  {
    id: 'cap',
    name: 'CAPTAIN',
    role: 'LEADER',
    accent: '#1D4ED8',
    bg: 'radial-gradient(circle at 50% 42%, #1E3A8A 0%, #0A142D 100%)',
    Comp: CaptainAmerica,
  },
  {
    id: 'thor',
    name: 'THOR',
    role: 'THUNDER',
    accent: '#0284C7',
    bg: 'radial-gradient(circle at 50% 42%, #0C4A6E 0%, #081A2E 100%)',
    Comp: Thor,
  },
  {
    id: 'hulk',
    name: 'HULK',
    role: 'ENGINE',
    accent: '#15803D',
    bg: 'radial-gradient(circle at 50% 42%, #14532D 0%, #061A10 100%)',
    Comp: Hulk,
  },
  {
    id: 'vision',
    name: 'VISION',
    role: 'MIND',
    accent: '#7C3AED',
    bg: 'radial-gradient(circle at 50% 42%, #4C1D95 0%, #170B2B 100%)',
    Comp: Vision,
  },
  {
    id: 'ultron',
    name: 'ULTRON',
    role: 'ADVERSARY',
    accent: '#B91C1C',
    bg: 'radial-gradient(circle at 50% 42%, #450A0A 0%, #11080E 100%)',
    Comp: Ultron,
  },
] as const;

export const CinematicIntro: React.FC<CinematicIntroProps> = ({ onFinish }) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const coreRef = useRef<HTMLDivElement>(null);
  const ring1Ref = useRef<HTMLDivElement>(null);
  const ring2Ref = useRef<HTMLDivElement>(null);
  const arcsRef = useRef<SVGSVGElement>(null);
  const flashRef = useRef<HTMLDivElement>(null);
  const emblemRef = useRef<HTMLDivElement>(null);
  const titleSubRef = useRef<HTMLDivElement>(null);
  const squadStageRef = useRef<HTMLDivElement>(null);
  const letterRefs = useRef<HTMLSpanElement[]>([]);
  const squadRefs = useRef<HTMLDivElement[]>([]);
  const finalBannerRef = useRef<HTMLDivElement>(null);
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
            if (idx === 0) soundEngine.playEnergyCharge();
            if (idx === 1) soundEngine.playMechanicalAssembly();
            if (idx === 2) soundEngine.playEnergyCharge();
            if (idx === 3) soundEngine.playGreenShockwave();
            if (idx === 4) soundEngine.playReactorActivation();
            if (idx === 5) soundEngine.playRoboticAwakening();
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

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-label="AGENTRON Avengers Comic Opening Sequence"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1000,
        background: 'linear-gradient(180deg, #09172E 0%, #0F2544 46%, #312553 76%, #B45339 100%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      <style>{`
        .intro-comic-btn {
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
          padding: 0.45rem 0.95rem;
          border: 3px solid var(--comic-ink);
          box-shadow: 3px 3px 0 var(--comic-ink);
          font-family: var(--font-comic);
          font-size: 1rem;
          letter-spacing: 0.06em;
          cursor: pointer;
          transition: transform 0.14s ease, box-shadow 0.14s ease;
        }
        .intro-comic-btn:hover {
          transform: translate(-2px, -2px);
          box-shadow: 5px 5px 0 var(--comic-ink);
        }
        .intro-hero-grid {
          width: 100%;
          display: grid;
          grid-template-columns: repeat(6, minmax(0, 1fr));
          gap: 0.75rem;
          margin-top: 0.35rem;
        }
        @media (max-width: 900px) {
          .intro-hero-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
            gap: 0.55rem;
          }
          .intro-hero-card {
            height: 138px !important;
          }
          .intro-hero-svg {
            height: 92px !important;
          }
        }
        @media (max-width: 480px) {
          .intro-hero-card {
            height: 120px !important;
          }
          .intro-hero-svg {
            height: 76px !important;
          }
        }
      `}</style>

      {/* Comic Sunburst + Halftone Ben-Day Dot Backdrop */}
      <div
        ref={gridRef}
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: '-30%',
          backgroundImage:
            'repeating-conic-gradient(from 0deg at 50% 50%, rgba(255, 212, 0, 0.11) 0deg 8deg, transparent 8deg 20deg), radial-gradient(rgba(17, 17, 17, 0.22) 1.5px, transparent 1.7px)',
          backgroundSize: 'auto, 12px 12px',
          maskImage: 'radial-gradient(circle at center, black 22%, transparent 78%)',
          pointerEvents: 'none',
        }}
      />

      {/* Corner Stark HUD Reticles */}
      <CornerArc corner="top-left" size="clamp(90px, 14vw, 170px)" color="rgba(255, 212, 0, 0.45)" strokeWidth={1.6} />
      <CornerArc corner="bottom-right" size="clamp(90px, 14vw, 170px)" color="rgba(56, 189, 248, 0.45)" strokeWidth={1.6} />

      {/* Top Comic HUD Controls */}
      <div
        style={{
          position: 'absolute',
          top: '1.1rem',
          left: '1.25rem',
          right: '1.25rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          zIndex: 14,
          gap: '0.75rem',
          flexWrap: 'wrap',
        }}
      >
        <span
          className="comic-sticker font-comic"
          style={{
            background: 'var(--comic-yellow)',
            color: 'var(--comic-ink)',
            fontSize: 'clamp(0.95rem, 1.5vw, 1.15rem)',
            boxShadow: '3px 3px 0 var(--comic-ink)',
          }}
        >
          {SCENE_LABELS[scene] || SCENE_LABELS[1]}
        </span>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <button
            type="button"
            onClick={() => soundEngine.toggleMute()}
            className="intro-comic-btn"
            style={{
              background: muted ? '#FFFFFF' : '#38BDF8',
              color: 'var(--comic-ink)',
            }}
            aria-label={muted ? 'Unmute intro sound' : 'Mute intro sound'}
          >
            {muted ? <VolumeX size={16} strokeWidth={2.6} /> : <Volume2 size={16} strokeWidth={2.6} />}
            <span>{muted ? 'SOUND: OFF' : 'SOUND: ON'}</span>
          </button>

          <button
            type="button"
            onClick={handleSkip}
            className="intro-comic-btn"
            style={{
              background: 'var(--comic-red)',
              color: '#FFFFFF',
            }}
          >
            <span>SKIP INTRO</span>
            <SkipForward size={16} strokeWidth={2.6} />
          </button>
        </div>
      </div>

      {/* Central Stark Arc-Reactor Core & Rings */}
      <div
        ref={coreRef}
        aria-hidden="true"
        style={{
          position: 'absolute',
          width: '150px',
          height: '150px',
          borderRadius: '50%',
          background:
            'radial-gradient(circle, #FFFFFF 0%, #7DD3FC 28%, #0284C7 58%, rgba(255, 212, 0, 0.25) 78%, transparent 100%)',
          boxShadow: '0 0 70px #38BDF8, 0 0 130px rgba(255, 212, 0, 0.55)',
          pointerEvents: 'none',
        }}
      />
      <div
        ref={ring1Ref}
        aria-hidden="true"
        style={{
          position: 'absolute',
          width: '300px',
          height: '300px',
          borderRadius: '50%',
          border: '4px dashed rgba(255, 212, 0, 0.72)',
          pointerEvents: 'none',
        }}
      />
      <div
        ref={ring2Ref}
        aria-hidden="true"
        style={{
          position: 'absolute',
          width: '430px',
          height: '430px',
          borderRadius: '50%',
          border: '3px solid rgba(56, 189, 248, 0.58)',
          pointerEvents: 'none',
        }}
      />
      <svg
        ref={arcsRef}
        viewBox="0 0 100 100"
        aria-hidden="true"
        style={{
          position: 'absolute',
          width: 'min(480px, 86vw)',
          opacity: 0.4,
          pointerEvents: 'none',
        }}
      >
        <path d={ROUND_ARC_RADAR} fill="none" stroke="#FFD400" strokeWidth="0.9" />
      </svg>

      {/* Main Comic Intro Stage */}
      <div
        style={{
          position: 'relative',
          zIndex: 6,
          width: 'min(1080px, 94vw)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '0.7rem',
        }}
      >
        {/* Top Kicker Sticker */}
        <div ref={emblemRef}>
          <span
            className="comic-sticker font-comic"
            style={{
              background: 'var(--comic-red)',
              color: '#FFFFFF',
              fontSize: 'clamp(1rem, 2vw, 1.35rem)',
              boxShadow: '4px 4px 0 var(--comic-ink)',
            }}
          >
            24 HOURS OF AGENTIC AI
          </span>
        </div>

        {/* Giant Comic AGENTRON Masthead (Matches Home Hero!) */}
        <div
          className="font-comic"
          style={{
            display: 'flex',
            gap: 'clamp(0.06rem, 0.5vw, 0.25rem)',
            fontSize: 'clamp(3.3rem, 10.5vw, 7.6rem)',
            lineHeight: 0.9,
            letterSpacing: '0.03em',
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
                color: 'var(--comic-yellow)',
                WebkitTextStroke: 'clamp(2px, 0.35vw, 4px) var(--comic-ink)',
                paintOrder: 'stroke fill',
                textShadow: '4px 4px 0 var(--comic-red), 8px 8px 0 var(--comic-ink)',
              }}
            >
              {char}
            </span>
          ))}
        </div>

        {/* Subtitle Badge Pair */}
        <div
          ref={titleSubRef}
          style={{
            opacity: 0,
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.65rem',
          }}
        >
          <span
            className="comic-sticker font-comic"
            style={{
              background: 'var(--comic-blue)',
              color: '#FFFFFF',
              fontSize: 'clamp(1rem, 1.9vw, 1.35rem)',
              boxShadow: '3px 3px 0 var(--comic-ink)',
              transform: 'rotate(1.5deg)',
            }}
          >
            HACKATHON 2K26
          </span>
          <span
            style={{
              fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
              fontSize: 'clamp(0.78rem, 1.3vw, 0.95rem)',
              fontWeight: 800,
              letterSpacing: '0.08em',
              color: '#FFFFFF',
              textShadow: '2px 2px 0 rgba(17,17,17,0.7)',
            }}
          >
            ASSEMBLE. BUILD. SAVE THE DAY.
          </span>
        </div>

        {/* All 6 Avengers Comic Card Lineup */}
        <div ref={squadStageRef} className="intro-hero-grid" style={{ opacity: 0 }}>
          {INTRO_HEROES.map((hero, idx) => {
            const Comp = hero.Comp;
            return (
              <div
                key={hero.id}
                ref={(el) => {
                  if (el) squadRefs.current[idx] = el;
                }}
                className="comic-panel intro-hero-card"
                style={{
                  opacity: 0,
                  background: '#FFFFFF',
                  padding: '0.42rem 0.42rem 0.55rem',
                  height: '196px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.32rem',
                }}
              >
                <div
                  style={{
                    position: 'relative',
                    flex: 1,
                    minHeight: 0,
                    border: '2.5px solid var(--comic-ink)',
                    backgroundImage: hero.bg,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      inset: 0,
                      backgroundImage: 'radial-gradient(rgba(255,255,255,0.12) 1.2px, transparent 1.3px)',
                      backgroundSize: '8px 8px',
                    }}
                  />
                  <div className="intro-hero-svg" style={{ width: '96%', height: '132px', position: 'relative', zIndex: 2 }}>
                    <Comp compact interactive={false} />
                  </div>
                  <span
                    className="comic-sticker font-comic"
                    style={{
                      position: 'absolute',
                      bottom: '4px',
                      left: '4px',
                      background: hero.accent,
                      color: '#FFFFFF',
                      fontSize: '0.72rem',
                      padding: '1px 5px',
                      borderWidth: '2px',
                      zIndex: 3,
                    }}
                  >
                    {hero.role}
                  </span>
                </div>
                <span
                  className="font-comic"
                  style={{
                    fontSize: '0.96rem',
                    lineHeight: 1,
                    color: 'var(--comic-ink)',
                    textAlign: 'center',
                    textShadow: 'none',
                  }}
                >
                  {hero.name}
                </span>
              </div>
            );
          })}
        </div>

        {/* Final Comic Action Sticker */}
        <div
          ref={finalBannerRef}
          style={{
            opacity: 0,
            marginTop: '0.35rem',
          }}
        >
          <span
            className="comic-sticker font-comic"
            style={{
              background: 'var(--comic-yellow)',
              color: 'var(--comic-ink)',
              fontSize: 'clamp(1.25rem, 2.5vw, 1.8rem)',
              padding: '0.28rem 1.15rem',
              boxShadow: '5px 5px 0 var(--comic-ink)',
            }}
          >
            AVENGERS, ASSEMBLE!
          </span>
        </div>
      </div>

      {/* Stark Repulsor Flash Overlay */}
      <div
        ref={flashRef}
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(circle, #FFFFFF 0%, #7DD3FC 35%, rgba(255, 212, 0, 0.35) 65%, transparent 80%)',
          opacity: 0,
          pointerEvents: 'none',
          zIndex: 10,
        }}
      />
    </div>
  );
};
