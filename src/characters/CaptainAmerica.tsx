import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { soundEngine } from '../utils/soundEngine';

interface CharacterProps {
  compact?: boolean;
  triggerKey?: number;
  interactive?: boolean;
  className?: string;
}

export const CaptainAmerica: React.FC<CharacterProps> = ({
  compact = false,
  triggerKey = 0,
  interactive = true,
  className = '',
}) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<SVGGElement>(null);
  const shieldRef = useRef<SVGGElement>(null);
  const ringRef = useRef<SVGCircleElement>(null);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        bodyRef.current,
        { y: 18, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.55, ease: 'power3.out' }
      );
      gsap.fromTo(
        shieldRef.current,
        { scale: 0.65, rotate: -35, transformOrigin: 'center center' },
        { scale: 1, rotate: 0, duration: 0.65, ease: 'back.out(1.6)', delay: 0.1 }
      );
      gsap.to(bodyRef.current, {
        y: -5,
        duration: 2.2,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        delay: 0.75,
      });
      gsap.to(shieldRef.current, {
        rotate: 6,
        transformOrigin: 'center center',
        duration: 2.6,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        delay: 0.75,
      });
    }, rootRef);

    return () => ctx.revert();
  }, [triggerKey]);

  const handleShieldFlash = () => {
    if (!interactive) return;
    soundEngine.playMechanicalAssembly();
    if (shieldRef.current) {
      gsap.fromTo(
        shieldRef.current,
        { rotate: 0, scale: 1 },
        { rotate: 360, scale: 1.12, duration: 0.55, ease: 'power2.out', transformOrigin: 'center center' }
      );
    }
    if (ringRef.current) {
      gsap.fromTo(
        ringRef.current,
        { opacity: 0.95, scale: 0.4, transformOrigin: 'center center' },
        { opacity: 0, scale: 2.1, duration: 0.55, ease: 'expo.out' }
      );
    }
  };

  return (
    <div
      ref={rootRef}
      className={`character-rig character-cap ${className}`}
      onMouseEnter={() => {
        setHovered(true);
        soundEngine.playUiHover();
      }}
      onMouseLeave={() => setHovered(false)}
      onClick={handleShieldFlash}
      style={{
        position: 'relative',
        width: '100%',
        height: compact ? '100%' : '360px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: '8% 12%',
          borderRadius: '50%',
          background: hovered
            ? 'radial-gradient(circle, rgba(59, 130, 246, 0.42) 0%, rgba(239, 68, 68, 0.2) 52%, transparent 76%)'
            : 'radial-gradient(circle, rgba(59, 130, 246, 0.22) 0%, transparent 72%)',
          filter: 'blur(20px)',
          transition: 'all 0.35s ease',
          pointerEvents: 'none',
        }}
      />

      <svg
        viewBox="0 0 300 340"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{
          width: '100%',
          height: '100%',
          maxHeight: compact ? '250px' : '360px',
          filter: hovered
            ? 'drop-shadow(0 0 22px rgba(56, 189, 248, 0.6))'
            : 'drop-shadow(0 0 10px rgba(29, 78, 216, 0.38))',
          transition: 'filter 0.3s ease',
        }}
        aria-label="Captain America inspired squad leader unit"
      >
        <defs>
          <linearGradient id="capNavy" x1="80" y1="40" x2="220" y2="290" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2563EB" />
            <stop offset="52%" stopColor="#1E3A8A" />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>
          <linearGradient id="capRed" x1="100" y1="120" x2="200" y2="250" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#EF4444" />
            <stop offset="100%" stopColor="#991B1B" />
          </linearGradient>
          <linearGradient id="capSteel" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F8FAFC" />
            <stop offset="50%" stopColor="#CBD5E1" />
            <stop offset="100%" stopColor="#94A3B8" />
          </linearGradient>
        </defs>

        {/* Tactical ring on hover */}
        <g
          className="animate-orbit-slow"
          style={{
            opacity: hovered ? 0.85 : 0.3,
            transition: 'opacity 0.3s ease',
            transformOrigin: '150px 160px',
          }}
        >
          <circle cx="150" cy="160" r="106" stroke="#38BDF8" strokeWidth="1.2" strokeDasharray="16 10" />
        </g>

        <g ref={bodyRef}>
          {/* Legs / Tactical Belt */}
          <path d="M112 204H188L198 286H102L112 204Z" fill="#0F172A" stroke="#3B82F6" strokeWidth="1.4" />
          <rect x="108" y="198" width="84" height="18" rx="3" fill="#78350F" stroke="#F59E0B" strokeWidth="1.2" />
          <rect x="138" y="196" width="24" height="22" rx="2" fill="#92400E" stroke="#FDE047" strokeWidth="1.4" />

          {/* Armored Chest */}
          <path
            d="M84 120L122 102H178L216 120L192 202H108L84 120Z"
            fill="url(#capNavy)"
            stroke="#60A5FA"
            strokeWidth="1.6"
          />
          {/* Red & white waist stripes */}
          <rect x="112" y="168" width="16" height="30" fill="url(#capRed)" />
          <rect x="128" y="168" width="14" height="30" fill="#F8FAFC" />
          <rect x="142" y="168" width="16" height="30" fill="url(#capRed)" />
          <rect x="158" y="168" width="14" height="30" fill="#F8FAFC" />
          <rect x="172" y="168" width="16" height="30" fill="url(#capRed)" />

          {/* Chest silver star */}
          <polygon
            points="150,118 156,133 172,133 159,143 164,158 150,149 136,158 141,143 128,133 144,133"
            fill="url(#capSteel)"
            stroke="#0F172A"
            strokeWidth="1.5"
          />

          {/* Shoulders & Left Arm */}
          <path d="M62 124L92 106L106 138L84 218L58 208L62 124Z" fill="url(#capNavy)" stroke="#60A5FA" strokeWidth="1.3" />
          <path d="M58 176L88 182L84 218L56 210Z" fill="#7F1D1D" stroke="#FCA5A5" strokeWidth="1" />
          <path d="M238 124L208 106L194 138L216 218L242 208L238 124Z" fill="url(#capNavy)" stroke="#60A5FA" strokeWidth="1.3" />

          {/* Helmet */}
          <path
            d="M124 52L150 36L176 52L178 96L164 112H136L122 96L124 52Z"
            fill="url(#capNavy)"
            stroke="#93C5FD"
            strokeWidth="1.5"
          />
          {/* Subtle wing crests */}
          <path d="M122 66L108 54L114 72L122 76Z" fill="#F8FAFC" stroke="#1E3A8A" strokeWidth="1" />
          <path d="M178 66L192 54L186 72L178 76Z" fill="#F8FAFC" stroke="#1E3A8A" strokeWidth="1" />
          {/* Jaw / Face cutout */}
          <path d="M132 82H168L164 108H136L132 82Z" fill="#FDE68A" fillOpacity="0.92" stroke="#1E293B" strokeWidth="1.2" />
          {/* Brow emblem A */}
          <path d="M150 45L158 64H153L151.5 60H148.5L147 64H142L150 45Z" fill="#FFFFFF" />
          {/* Eyes */}
          <polygon points="134,74 146,76 144,81 134,79" fill="#E0F2FE" stroke="#0F172A" strokeWidth="0.9" />
          <polygon points="166,74 154,76 156,81 166,79" fill="#E0F2FE" stroke="#0F172A" strokeWidth="0.9" />
        </g>

        {/* Vibranium Shield */}
        <g ref={shieldRef} style={{ transformOrigin: '216px 198px' }}>
          <circle cx="216" cy="198" r="56" fill="#C1121F" stroke="#0F172A" strokeWidth="4" />
          <circle cx="216" cy="198" r="42" fill="#F8FAFC" stroke="#0F172A" strokeWidth="2.5" />
          <circle cx="216" cy="198" r="29" fill="#C1121F" stroke="#0F172A" strokeWidth="2.5" />
          <circle cx="216" cy="198" r="17" fill="#1D4ED8" stroke="#0F172A" strokeWidth="2" />
          <polygon
            points="216,184 220,194 231,194 222,201 225,211 216,205 207,211 210,201 201,194 212,194"
            fill="#FFFFFF"
          />
          {/* Specular metallic glint */}
          <path d="M180 170 A48 48 0 0 1 236 156" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="5" strokeLinecap="round" fill="none" />
        </g>

        {/* Click shock ring */}
        <circle
          ref={ringRef}
          cx="216"
          cy="198"
          r="46"
          fill="none"
          stroke="#38BDF8"
          strokeWidth="3.5"
          opacity="0"
        />
      </svg>
    </div>
  );
};
