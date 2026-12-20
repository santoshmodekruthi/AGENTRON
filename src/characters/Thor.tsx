import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { soundEngine } from '../utils/soundEngine';

interface CharacterProps {
  compact?: boolean;
  triggerKey?: number;
  interactive?: boolean;
  className?: string;
}

export const Thor: React.FC<CharacterProps> = ({
  compact = false,
  triggerKey = 0,
  interactive = true,
  className = '',
}) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<SVGGElement>(null);
  const hammerRef = useRef<SVGGElement>(null);
  const boltRef = useRef<SVGGElement>(null);
  const flashRef = useRef<SVGCircleElement>(null);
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
      gsap.to(bodyRef.current, {
        y: -5,
        duration: 2.3,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        delay: 0.65,
      });
      gsap.to(boltRef.current, {
        opacity: 0.35,
        duration: 0.18,
        repeat: -1,
        yoyo: true,
        repeatDelay: 0.85,
        ease: 'steps(2)',
      });
    }, rootRef);

    return () => ctx.revert();
  }, [triggerKey]);

  const handleThunderStrike = () => {
    if (!interactive) return;
    soundEngine.playEnergyCharge();
    if (hammerRef.current) {
      gsap.fromTo(
        hammerRef.current,
        { y: -14, rotate: -14, transformOrigin: 'center center' },
        { y: 0, rotate: 0, duration: 0.35, ease: 'back.out(2)' }
      );
    }
    if (flashRef.current) {
      gsap.fromTo(
        flashRef.current,
        { opacity: 0.95, scale: 0.25, transformOrigin: 'center center' },
        { opacity: 0, scale: 2.4, duration: 0.55, ease: 'expo.out' }
      );
    }
  };

  return (
    <div
      ref={rootRef}
      className={`character-rig character-thor ${className}`}
      onMouseEnter={() => {
        setHovered(true);
        soundEngine.playUiHover();
      }}
      onMouseLeave={() => setHovered(false)}
      onClick={handleThunderStrike}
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
            ? 'radial-gradient(circle, rgba(56, 189, 248, 0.45) 0%, rgba(125, 211, 252, 0.22) 48%, transparent 76%)'
            : 'radial-gradient(circle, rgba(56, 189, 248, 0.24) 0%, transparent 72%)',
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
            ? 'drop-shadow(0 0 24px rgba(125, 211, 252, 0.72))'
            : 'drop-shadow(0 0 12px rgba(56, 189, 248, 0.42))',
          transition: 'filter 0.3s ease',
        }}
        aria-label="Thor inspired thunder compute hero unit"
      >
        <defs>
          <linearGradient id="thCape" x1="60" y1="100" x2="240" y2="300" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#EF4444" />
            <stop offset="60%" stopColor="#B91C1C" />
            <stop offset="100%" stopColor="#7F1D1D" />
          </linearGradient>
          <linearGradient id="thArmor" x1="90" y1="100" x2="210" y2="260" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#475569" />
            <stop offset="50%" stopColor="#1E293B" />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>
          <linearGradient id="thSteel" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F8FAFC" />
            <stop offset="50%" stopColor="#94A3B8" />
            <stop offset="100%" stopColor="#475569" />
          </linearGradient>
        </defs>

        {/* Crackling Lightning Bolts */}
        <g ref={boltRef}>
          <path d="M46 28L76 82L58 94L92 148" stroke="#7DD3FC" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M254 34L224 92L242 104L214 156" stroke="#38BDF8" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M226 112L258 144L242 162L272 198" stroke="#E0F2FE" strokeWidth="2.2" strokeLinecap="round" />
        </g>

        <g ref={bodyRef}>
          {/* Flowing Crimson Cape */}
          <path
            d="M84 114L44 294L118 268L150 296L182 268L256 294L216 114Z"
            fill="url(#thCape)"
            stroke="#111111"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />

          {/* Armored Torso */}
          <path
            d="M88 118L122 100H178L212 118L192 222H108L88 118Z"
            fill="url(#thArmor)"
            stroke="#94A3B8"
            strokeWidth="1.6"
          />
          <path d="M114 218H186L194 282H106L114 218Z" fill="#0F172A" stroke="#475569" strokeWidth="1.4" />

          {/* Six Iconic Asgardian Armor Discs */}
          {[
            [122, 134], [178, 134],
            [124, 162], [176, 162],
            [126, 190], [174, 190],
          ].map(([cx, cy], i) => (
            <g key={i}>
              <circle cx={cx} cy={cy} r="10.5" fill="url(#thSteel)" stroke="#0F172A" strokeWidth="1.6" />
              <circle cx={cx} cy={cy} r="5.5" fill={hovered ? '#7DD3FC' : '#38BDF8'} opacity="0.88" />
            </g>
          ))}

          {/* Red Cape Clasp Trim */}
          <path d="M108 108L150 124L192 108L186 122L150 136L114 122Z" fill="#DC2626" stroke="#FDE047" strokeWidth="1" />

          {/* Left Arm */}
          <path d="M64 128L92 108L104 140L82 214L56 206L64 128Z" fill="#334155" stroke="#94A3B8" strokeWidth="1.4" />
          {/* Right Hammer Arm */}
          <path d="M236 128L208 108L196 140L218 206L244 198L236 128Z" fill="#334155" stroke="#94A3B8" strokeWidth="1.4" />

          {/* Head + Golden Hair + Winged Helm */}
          <path d="M114 66L106 108L130 118H170L194 108L186 66Z" fill="#F59E0B" stroke="#78350F" strokeWidth="1.4" />
          <path d="M128 54L150 40L172 54L174 96L150 112L126 96L128 54Z" fill="#FDE68A" stroke="#78350F" strokeWidth="1.2" />
          {/* Beard shadow */}
          <path d="M128 88L150 110L172 88L166 104L150 112L134 104Z" fill="#D97706" opacity="0.65" />
          {/* Silver Winged Helmet Band */}
          <path d="M124 62L150 46L176 62L174 72H126Z" fill="url(#thSteel)" stroke="#0F172A" strokeWidth="1.5" />
          <path d="M124 60L100 32L116 64Z" fill="#F8FAFC" stroke="#0F172A" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M176 60L200 32L184 64Z" fill="#F8FAFC" stroke="#0F172A" strokeWidth="1.6" strokeLinejoin="round" />
          {/* Electric Eyes */}
          <polygon points="134,76 146,79 144,84 134,81" fill={hovered ? '#FFFFFF' : '#38BDF8'} />
          <polygon points="166,76 154,79 156,84 166,81" fill={hovered ? '#FFFFFF' : '#38BDF8'} />
        </g>

        {/* Mjolnir War Hammer */}
        <g ref={hammerRef} style={{ transformOrigin: '238px 180px' }}>
          {/* Handle */}
          <rect x="234" y="156" width="12" height="58" rx="3" fill="#78350F" stroke="#111111" strokeWidth="2.2" />
          <line x1="234" y1="170" x2="246" y2="170" stroke="#F59E0B" strokeWidth="2" />
          <line x1="234" y1="184" x2="246" y2="184" stroke="#F59E0B" strokeWidth="2" />
          <line x1="234" y1="198" x2="246" y2="198" stroke="#F59E0B" strokeWidth="2" />
          {/* Hammer head */}
          <rect x="208" y="116" width="64" height="44" rx="5" fill="url(#thSteel)" stroke="#111111" strokeWidth="3" />
          <rect x="218" y="124" width="44" height="28" rx="2" fill="none" stroke={hovered ? '#FFFFFF' : '#38BDF8'} strokeWidth="2" />
          <circle cx="240" cy="138" r="6" fill="#E0F2FE" opacity={hovered ? 1 : 0.75} />
        </g>

        {/* Click thunder burst */}
        <circle
          ref={flashRef}
          cx="240"
          cy="138"
          r="32"
          fill="none"
          stroke="#7DD3FC"
          strokeWidth="4"
          opacity="0"
        />
      </svg>
    </div>
  );
};
