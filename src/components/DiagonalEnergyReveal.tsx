import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { playEnergyRevealTimeline } from '../animations/energyReveal';
import { soundEngine } from '../utils/soundEngine';

interface DiagonalEnergyRevealProps {
  active: boolean;
  onComplete: () => void;
}

const SPARK_COLORS = ['56, 189, 248', '255, 212, 0', '239, 68, 68', '255, 255, 255'];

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
    soundEngine.playReactorActivation();

    // Stark cyan, comic gold & crimson spark particles along the diagonal repulsor slash
    const canvas = canvasRef.current;
    let rafId = 0;
    if (canvas && !prefersReduced) {
      const ctx = canvas.getContext('2d');
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      if (ctx) {
        const sparks = Array.from({ length: 64 }, () => {
          const t = Math.random();
          const color = SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)];
          return {
            x: t * canvas.width,
            y: (1 - t) * canvas.height + (Math.random() - 0.5) * 44,
            vx: (Math.random() - 0.5) * 8.5,
            vy: (Math.random() - 0.5) * 8.5,
            size: Math.random() * 4.5 + 1.8,
            life: 1,
            color,
          };
        });

        const draw = () => {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          sparks.forEach((s) => {
            s.x += s.vx;
            s.y += s.vy;
            s.life *= 0.962;
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${s.color}, ${s.life})`;
            ctx.shadowColor = `rgb(${s.color})`;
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
      {/* Top-Left Twilight Comic Shutter */}
      <div
        ref={splitLeftRef}
        style={{
          position: 'absolute',
          inset: 0,
          backgroundColor: '#0F2544',
          backgroundImage:
            'radial-gradient(rgba(255, 212, 0, 0.14) 1.5px, transparent 1.7px), linear-gradient(135deg, #09172E 0%, #1E3A8A 65%, #7F1D1D 100%)',
          backgroundSize: '14px 14px, auto',
          clipPath: 'polygon(0 0, 100% 0, 0 100%)',
        }}
      />

      {/* Bottom-Right Twilight Comic Shutter */}
      <div
        ref={splitRightRef}
        style={{
          position: 'absolute',
          inset: 0,
          backgroundColor: '#0F2544',
          backgroundImage:
            'radial-gradient(rgba(56, 189, 248, 0.14) 1.5px, transparent 1.7px), linear-gradient(315deg, #09172E 0%, #0F2544 60%, #B45339 100%)',
          backgroundSize: '14px 14px, auto',
          clipPath: 'polygon(100% 0, 100% 100%, 0 100%)',
        }}
      />

      {/* Particle Sparks Canvas */}
      <canvas
        ref={canvasRef}
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      />

      {/* Diagonal Cyan-Gold Repulsor Slash Beam */}
      <div
        ref={crackRef}
        style={{
          position: 'absolute',
          top: '50%',
          left: '-20%',
          width: '140%',
          height: '8px',
          background:
            'linear-gradient(90deg, transparent, #FFD400, #38BDF8, #FFFFFF, #38BDF8, #FFD400, transparent)',
          boxShadow: '0 0 28px #38BDF8, 0 0 64px #FFD400',
          borderTop: '1px solid #111111',
          borderBottom: '1px solid #111111',
          transform: 'translateY(-50%) rotate(-32deg)',
          transformOrigin: 'center center',
        }}
      />

      {/* Wide Repulsor Glow */}
      <div
        ref={slashRef}
        style={{
          position: 'absolute',
          top: '50%',
          left: '-20%',
          width: '140%',
          height: '104px',
          background:
            'linear-gradient(180deg, transparent 0%, rgba(56, 189, 248, 0.42) 45%, rgba(255, 212, 0, 0.35) 55%, transparent 100%)',
          filter: 'blur(16px)',
          transform: 'translateY(-50%) rotate(-32deg)',
        }}
      />

      {/* Emerging Stark Arc Reactor Burst */}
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
            'radial-gradient(circle, rgba(125, 211, 252, 0.6) 0%, rgba(255, 212, 0, 0.25) 48%, transparent 72%)',
          filter: 'blur(22px)',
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
          height: '210px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <svg viewBox="0 0 200 200" width="210" height="210" fill="none">
          <circle cx="100" cy="100" r="88" fill="#0B1834" stroke="#111111" strokeWidth="8" />
          <circle cx="100" cy="100" r="78" stroke="#FFD400" strokeWidth="5" strokeDasharray="18 10" />
          <circle cx="100" cy="100" r="62" stroke="#38BDF8" strokeWidth="6" />
          <polygon
            points="100,44 152,134 48,134"
            fill="#0284C7"
            stroke="#111111"
            strokeWidth="6"
            strokeLinejoin="round"
          />
          <polygon
            points="100,56 140,126 60,126"
            fill="#7DD3FC"
            stroke="#FFFFFF"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <circle cx="100" cy="104" r="18" fill="#FFFFFF" stroke="#38BDF8" strokeWidth="5" />
        </svg>
      </div>
    </div>
  );
};
