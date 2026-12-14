import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { playEnergyRevealTimeline } from '../animations/energyReveal';
import { soundEngine } from '../utils/soundEngine';

interface DiagonalEnergyRevealProps {
  active: boolean;
  onComplete: () => void;
}

export const DiagonalEnergyReveal: React.FC<DiagonalEnergyRevealProps> = ({
  active,
  onComplete,
}) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const crackRef = useRef<HTMLDivElement>(null);
  const slashRef = useRef<HTMLDivElement>(null);
  const splitLeftRef = useRef<HTMLDivElement>(null);
  const splitRightRef = useRef<HTMLDivElement>(null);
  const silhouetteRef = useRef<HTMLDivElement>(null);
  const auraRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!active) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    soundEngine.playGreenShockwave();

    // Green energy spark & smoke particles along the diagonal fracture
    const canvas = canvasRef.current;
    let rafId = 0;
    if (canvas && !prefersReduced) {
      const ctx = canvas.getContext('2d');
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      if (ctx) {
        const sparks = Array.from({ length: 56 }, () => {
          const t = Math.random();
          return {
            x: t * canvas.width,
            y: (1 - t) * canvas.height + (Math.random() - 0.5) * 40,
            vx: (Math.random() - 0.5) * 7,
            vy: (Math.random() - 0.5) * 7,
            size: Math.random() * 4 + 1.5,
            life: 1,
          };
        });

        const draw = () => {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          sparks.forEach((s) => {
            s.x += s.vx;
            s.y += s.vy;
            s.life *= 0.965;
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(57, 255, 20, ${s.life})`;
            ctx.shadowColor = '#39FF14';
            ctx.shadowBlur = 14;
            ctx.fill();
          });
          rafId = requestAnimationFrame(draw);
        };
        draw();
      }
    }

    const ctx = gsap.context(() => {
      playEnergyRevealTimeline(
        {
          root: rootRef.current,
          crackLine: crackRef.current,
          slashGlow: slashRef.current,
          splitLeft: splitLeftRef.current,
          splitRight: splitRightRef.current,
          silhouette: silhouetteRef.current,
          aura: auraRef.current,
        },
        prefersReduced,
        onComplete
      );
    }, rootRef);

    return () => {
      cancelAnimationFrame(rafId);
      ctx.revert();
    };
  }, [active, onComplete]);

  if (!active) return null;

  return (
    <div
      ref={rootRef}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 900,
        pointerEvents: 'none',
        overflow: 'hidden',
      }}
      aria-hidden="true"
    >
      {/* Top-Left Diagonal Fracture Half */}
      <div
        ref={splitLeftRef}
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(circle at 35% 35%, #071b24 0%, #020817 75%)',
          clipPath: 'polygon(0 0, 100% 0, 0 100%)',
        }}
      />

      {/* Bottom-Right Diagonal Fracture Half */}
      <div
        ref={splitRightRef}
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(circle at 65% 65%, #061c22 0%, #020817 75%)',
          clipPath: 'polygon(100% 0, 100% 100%, 0 100%)',
        }}
      />

      {/* Particle & Smoke Canvas */}
      <canvas
        ref={canvasRef}
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      />

      {/* Diagonal Green Lightning Crack */}
      <div
        ref={crackRef}
        style={{
          position: 'absolute',
          top: '50%',
          left: '-20%',
          width: '140%',
          height: '4px',
          background: 'linear-gradient(90deg, transparent, #39FF14, #FFFFFF, #39FF14, transparent)',
          boxShadow: '0 0 28px #39FF14, 0 0 64px #39FF14',
          transform: 'translateY(-50%) rotate(-32deg)',
          transformOrigin: 'center center',
        }}
      />

      {/* Wide Glowing Slash */}
      <div
        ref={slashRef}
        style={{
          position: 'absolute',
          top: '50%',
          left: '-20%',
          width: '140%',
          height: '92px',
          background:
            'linear-gradient(180deg, transparent 0%, rgba(57, 255, 20, 0.35) 50%, transparent 100%)',
          filter: 'blur(14px)',
          transform: 'translateY(-50%) rotate(-32deg)',
        }}
      />

      {/* Emerging AI Silhouette & Gamma Aura */}
      <div
        ref={auraRef}
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          width: '320px',
          height: '320px',
          transform: 'translate(-50%, -50%)',
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(57, 255, 20, 0.45) 0%, rgba(0, 229, 255, 0.14) 50%, transparent 72%)',
          filter: 'blur(24px)',
        }}
      />
      <div
        ref={silhouetteRef}
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '210px',
          height: '260px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <svg viewBox="0 0 180 220" width="210" height="260" fill="none">
          <path
            d="M90 18L114 34L118 68L148 92L134 156L114 150L108 202H72L66 150L46 156L32 92L62 68L66 34L90 18Z"
            fill="#020817"
            stroke="#39FF14"
            strokeWidth="2.4"
          />
          <polygon points="75,46 86,50 84,54 75,51" fill="#39FF14" />
          <polygon points="105,46 94,50 96,54 105,51" fill="#39FF14" />
          <circle cx="90" cy="100" r="11" fill="#39FF14" opacity="0.85" />
        </svg>
      </div>
    </div>
  );
};
