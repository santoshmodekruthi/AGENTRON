import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { soundEngine } from '../utils/soundEngine';

export const HeroMascotRobot: React.FC = () => {
  const [hovered, setHovered] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, x: -30 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.75 }}
      onMouseEnter={() => {
        setHovered(true);
        soundEngine.playUiHover();
      }}
      onMouseLeave={() => setHovered(false)}
      onClick={() => soundEngine.playEnergyCharge()}
      style={{
        position: 'relative',
        width: '100%',
        maxWidth: '280px',
        marginInline: 'auto',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        cursor: 'pointer',
      }}
      aria-label="AGENTRON Futuristic AI Robot Mascot"
    >
      {/* Volumetric Glow Behind Robot */}
      <div
        style={{
          position: 'absolute',
          inset: '12% 8%',
          borderRadius: '50%',
          background: hovered
            ? 'radial-gradient(circle, rgba(0, 229, 255, 0.44) 0%, rgba(168, 85, 247, 0.22) 55%, transparent 76%)'
            : 'radial-gradient(circle, rgba(0, 229, 255, 0.28) 0%, rgba(0, 102, 255, 0.14) 55%, transparent 75%)',
          filter: 'blur(26px)',
          transition: 'all 0.35s ease',
          pointerEvents: 'none',
        }}
      />

      <motion.div
        animate={{ y: [0, -11, 0] }}
        transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
        style={{ width: '100%', position: 'relative' }}
      >
        <svg
          viewBox="0 0 260 320"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{
            width: '100%',
            height: 'auto',
            filter: hovered
              ? 'drop-shadow(0 0 26px rgba(0, 229, 255, 0.65))'
              : 'drop-shadow(0 12px 26px rgba(2, 11, 36, 0.55))',
            transition: 'filter 0.3s ease',
          }}
        >
          <defs>
            <linearGradient id="botShell" x1="60" y1="30" x2="200" y2="270" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="48%" stopColor="#E0F2FE" />
              <stop offset="100%" stopColor="#94A3B8" />
            </linearGradient>
            <linearGradient id="botBlue" x1="70" y1="60" x2="190" y2="250" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#00E5FF" />
              <stop offset="55%" stopColor="#0077FF" />
              <stop offset="100%" stopColor="#1E3A8A" />
            </linearGradient>
            <radialGradient id="botThruster" cx="50%" cy="20%" r="75%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="35%" stopColor="#00E5FF" />
              <stop offset="100%" stopColor="#0066FF" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Orbiting Floating Tech Ring */}
          <ellipse
            cx="130"
            cy="284"
            rx="72"
            ry="14"
            stroke="#00E5FF"
            strokeWidth="1.5"
            strokeDasharray="10 6"
            opacity="0.7"
          />
          <ellipse cx="130" cy="272" rx="34" ry="20" fill="url(#botThruster)" opacity="0.82" />

          {/* Antenna & Beacon */}
          <line x1="130" y1="22" x2="130" y2="44" stroke="#CBD5E1" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="130" cy="18" r="7" fill="#00E5FF" />
          <circle cx="130" cy="18" r="13" stroke="#00E5FF" strokeWidth="1.2" opacity="0.55" />

          {/* Sleek Rounded Helmet Head */}
          <rect x="74" y="42" width="112" height="82" rx="32" fill="url(#botShell)" stroke="#00E5FF" strokeWidth="2" />
          {/* Side Ear Pods */}
          <rect x="62" y="68" width="14" height="32" rx="6" fill="url(#botBlue)" />
          <rect x="184" y="68" width="14" height="32" rx="6" fill="url(#botBlue)" />
          {/* Visor Screen */}
          <rect x="86" y="58" width="88" height="48" rx="18" fill="#03122E" stroke="#38BDF8" strokeWidth="1.6" />
          {/* Luminous Cyan Eyes */}
          <ellipse cx="110" cy="82" rx="9" ry="11" fill="#00E5FF" />
          <ellipse cx="150" cy="82" rx="9" ry="11" fill="#00E5FF" />
          <circle cx="112" cy="79" r="3" fill="#FFFFFF" />
          <circle cx="152" cy="79" r="3" fill="#FFFFFF" />
          {/* Friendly Subtle Mouth Wave */}
          <path d="M121 96Q130 101 139 96" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" />

          {/* Neck & Armored Torso */}
          <rect x="114" y="122" width="32" height="12" rx="4" fill="#334155" />
          <path
            d="M78 138C78 132 84 128 92 128H168C176 128 182 132 182 138L170 226C168 236 158 242 146 242H114C102 242 92 236 90 226L78 138Z"
            fill="url(#botShell)"
            stroke="#38BDF8"
            strokeWidth="2"
          />
          <path d="M96 140H164L156 172H104L96 140Z" fill="url(#botBlue)" opacity="0.92" />

          {/* Glowing Chest AI Core */}
          <circle cx="130" cy="192" r="20" fill="#03122E" stroke="#00E5FF" strokeWidth="2.4" />
          <circle cx="130" cy="192" r="11" fill="#00E5FF" opacity={hovered ? 1 : 0.85} />
          <circle cx="130" cy="192" r="5" fill="#FFFFFF" />

          {/* Left Arm Holding Floating Holographic Tablet */}
          <path d="M74 142L44 176L56 206L82 180Z" fill="url(#botShell)" stroke="#38BDF8" strokeWidth="1.6" />
          <g transform="translate(14, 152)">
            <rect x="0" y="0" width="44" height="32" rx="5" fill="rgba(0, 229, 255, 0.2)" stroke="#00E5FF" strokeWidth="1.5" />
            <line x1="8" y1="11" x2="36" y2="11" stroke="#FFFFFF" strokeWidth="2" />
            <line x1="8" y1="19" x2="28" y2="19" stroke="#00E5FF" strokeWidth="2" />
          </g>

          {/* Right Greeting Arm */}
          <path d="M186 142L218 112L232 126L200 166Z" fill="url(#botShell)" stroke="#38BDF8" strokeWidth="1.6" />
          <circle cx="226" cy="116" r="11" fill="url(#botBlue)" stroke="#00E5FF" strokeWidth="1.5" />

          {/* Lower Hover Jet Base */}
          <path d="M104 242H156L146 262H114L104 242Z" fill="url(#botBlue)" stroke="#00E5FF" strokeWidth="1.5" />
        </svg>
      </motion.div>

      {/* Floating Status Pill */}
      <div
        className="font-mono"
        style={{
          marginTop: '-0.35rem',
          padding: '0.32rem 0.85rem',
          background: 'rgba(8, 12, 18, 0.92)',
          border: '1px solid rgba(0, 229, 255, 0.5)',
          color: '#00E5FF',
          fontSize: '0.68rem',
          letterSpacing: '0.14em',
        }}
      >
        AGENTIC AI MASCOT // READY
      </div>
    </motion.div>
  );
};
