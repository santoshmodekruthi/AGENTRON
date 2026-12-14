import React from 'react';

export const HeroAtmosphere: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        pointerEvents: 'none',
        zIndex: 0,
      }}
    >
      {/* Layer 1: Pure Black & Dark Charcoal Futuristic Atmospheric Field */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(ellipse 75% 55% at 50% 22%, rgba(0, 229, 255, 0.16) 0%, rgba(20, 241, 217, 0.06) 42%, transparent 74%), radial-gradient(circle at 18% 72%, rgba(0, 229, 255, 0.12) 0%, transparent 44%), radial-gradient(circle at 82% 54%, rgba(20, 241, 217, 0.12) 0%, transparent 45%), linear-gradient(180deg, #000000 0%, #070B10 48%, #0A1016 78%, #000000 100%)',
        }}
      />

      {/* Layer 2: Drifting Neon Cyan & Turquoise Nebula Clouds */}
      <svg
        viewBox="0 0 1440 360"
        preserveAspectRatio="none"
        className="animate-cloud-slow"
        style={{
          position: 'absolute',
          top: '4%',
          left: '-6%',
          width: '112%',
          height: '240px',
          opacity: 0.35,
          filter: 'blur(22px)',
        }}
      >
        <path
          d="M0 240 C90 190 190 195 260 225 C320 155 460 150 530 215 C610 175 730 185 790 230 C870 165 1020 165 1090 225 C1180 185 1320 190 1440 235 L1440 360 L0 360 Z"
          fill="rgba(0, 229, 255, 0.22)"
        />
      </svg>
      <div
        className="animate-cloud-reverse"
        style={{
          position: 'absolute',
          top: '16%',
          right: '-12%',
          width: '620px',
          height: '180px',
          borderRadius: '50%',
          background:
            'radial-gradient(ellipse at center, rgba(20, 241, 217, 0.18) 0%, rgba(0, 229, 255, 0.07) 55%, transparent 76%)',
          filter: 'blur(38px)',
        }}
      />

      {/* Layer 3: Cinematic Diagonal Cyan Light Streaks */}
      <div
        style={{
          position: 'absolute',
          top: '-25%',
          left: '22%',
          width: '240px',
          height: '150%',
          background:
            'linear-gradient(180deg, rgba(0, 229, 255, 0.12) 0%, rgba(20, 241, 217, 0.03) 65%, transparent 100%)',
          transform: 'rotate(-24deg)',
          filter: 'blur(28px)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: '-20%',
          right: '24%',
          width: '200px',
          height: '150%',
          background:
            'linear-gradient(180deg, rgba(20, 241, 217, 0.1) 0%, rgba(0, 229, 255, 0.03) 65%, transparent 100%)',
          transform: 'rotate(22deg)',
          filter: 'blur(30px)',
        }}
      />

      {/* Layer 4: Glowing Futuristic Circuits & Energy Wave Arcs */}
      <svg
        viewBox="0 0 1440 760"
        preserveAspectRatio="none"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          opacity: 0.55,
        }}
      >
        <defs>
          <linearGradient id="circuitCyan" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#00E5FF" stopOpacity="0" />
            <stop offset="50%" stopColor="#00E5FF" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#14F1D9" stopOpacity="0" />
          </linearGradient>
        </defs>

        <path
          d="M0 170 H190 L240 220 H360"
          stroke="url(#circuitCyan)"
          strokeWidth="1.6"
          fill="none"
          className="animate-circuit-dash"
        />
        <path
          d="M0 580 H220 L270 530 H420"
          stroke="url(#circuitCyan)"
          strokeWidth="1.6"
          fill="none"
          className="animate-circuit-dash"
        />
        <circle cx="360" cy="220" r="4" fill="#00E5FF" />
        <circle cx="420" cy="530" r="4" fill="#14F1D9" />

        <path
          d="M1440 190 H1240 L1190 240 H1060"
          stroke="url(#circuitCyan)"
          strokeWidth="1.6"
          fill="none"
          className="animate-circuit-dash"
        />
        <path
          d="M1440 590 H1210 L1160 540 H1020"
          stroke="url(#circuitCyan)"
          strokeWidth="1.6"
          fill="none"
          className="animate-circuit-dash"
        />
        <circle cx="1060" cy="240" r="4" fill="#14F1D9" />
        <circle cx="1020" cy="540" r="4" fill="#00E5FF" />

        <path
          d="M0 695 Q360 635 720 690 T1440 675"
          stroke="#00E5FF"
          strokeWidth="1.4"
          strokeOpacity="0.48"
          fill="none"
        />
        <path
          d="M0 715 Q380 658 740 710 T1440 695"
          stroke="#14F1D9"
          strokeWidth="1.1"
          strokeOpacity="0.35"
          fill="none"
        />
      </svg>

      {/* Layer 5: Perspective Dark Charcoal Cyber Horizon Grid */}
      <div
        style={{
          position: 'absolute',
          left: '-10%',
          right: '-10%',
          bottom: '-18%',
          height: '42%',
          backgroundImage:
            'linear-gradient(rgba(0, 229, 255, 0.14) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 229, 255, 0.14) 1px, transparent 1px)',
          backgroundSize: '46px 46px',
          transform: 'perspective(540px) rotateX(68deg)',
          maskImage: 'linear-gradient(to top, rgba(0,0,0,0.85) 25%, transparent 100%)',
        }}
      />
    </div>
  );
};
