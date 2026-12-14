import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { SquadAgent } from '../data/squad';
import { IronMan } from '../characters/IronMan';
import { Hulk } from '../characters/Hulk';
import { Vision } from '../characters/Vision';
import { Ultron } from '../characters/Ultron';
import { soundEngine } from '../utils/soundEngine';

interface CharacterCardProps {
  agent: SquadAgent;
  onSelect: (agent: SquadAgent) => void;
}

export const CharacterCard: React.FC<CharacterCardProps> = ({ agent, onSelect }) => {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [hovered, setHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -py * 11, ry: px * 11 });
  };

  const renderRig = () => {
    switch (agent.id) {
      case 'ironman':
        return <IronMan compact interactive={false} />;
      case 'hulk':
        return <Hulk compact interactive={false} />;
      case 'vision':
        return <Vision compact interactive={false} />;
      case 'ultron':
        return <Ultron compact interactive={false} />;
    }
  };

  return (
    <motion.button
      type="button"
      data-interactive="true"
      onClick={() => {
        soundEngine.playUiClick();
        onSelect(agent);
      }}
      onMouseEnter={() => {
        setHovered(true);
        soundEngine.playUiHover();
      }}
      onMouseLeave={() => {
        setHovered(false);
        setTilt({ rx: 0, ry: 0 });
      }}
      onMouseMove={handleMouseMove}
      whileTap={{ scale: 0.98 }}
      style={{
        position: 'relative',
        width: '100%',
        minHeight: '325px',
        padding: '0.85rem 0.65rem 1rem',
        background: `linear-gradient(175deg, rgba(6, 22, 46, 0.85) 0%, rgba(2, 8, 23, 0.95) 65%, ${agent.primaryColor}22 100%)`,
        border: `1px solid ${hovered ? agent.primaryColor : `${agent.primaryColor}66`}`,
        boxShadow: hovered
          ? `0 0 28px ${agent.primaryColor}55, inset 0 0 22px ${agent.primaryColor}22`
          : `0 12px 30px rgba(0, 0, 0, 0.55), inset 0 0 14px ${agent.primaryColor}14`,
        clipPath: 'polygon(14px 0, 100% 0, 100% calc(100% - 14px), calc(100% - 14px) 100%, 0 100%, 0 14px)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
        textAlign: 'center',
        transform: `perspective(800px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateY(${hovered ? -6 : 0}px)`,
        transition: 'transform 0.2s ease, border-color 0.25s ease, box-shadow 0.25s ease',
        overflow: 'hidden',
      }}
      aria-label={`Inspect ${agent.name} — ${agent.role}`}
    >
      {/* Top Unit Code Telemetry */}
      <div
        className="font-mono"
        style={{
          width: '100%',
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: '0.62rem',
          letterSpacing: '0.12em',
          color: agent.primaryColor,
          opacity: 0.9,
        }}
      >
        <span>{agent.code}</span>
        <span>ONLINE</span>
      </div>

      {/* Animated Character Rig */}
      <div style={{ width: '100%', height: '205px', position: 'relative' }}>{renderRig()}</div>

      {/* Bottom Unit Emblem + Name + Role */}
      <div style={{ width: '100%', paddingTop: '0.35rem' }}>
        <div
          style={{
            width: '32px',
            height: '3px',
            margin: '0 auto 0.5rem',
            background: agent.primaryColor,
            boxShadow: `0 0 10px ${agent.primaryColor}`,
          }}
        />
        <div
          className="font-display"
          style={{
            fontSize: '0.96rem',
            fontWeight: 700,
            letterSpacing: '0.08em',
            color: '#FFFFFF',
          }}
        >
          {agent.name}
        </div>
        <div
          className="font-mono"
          style={{
            fontSize: '0.68rem',
            color: agent.secondaryColor,
            marginTop: '0.2rem',
            letterSpacing: '0.06em',
          }}
        >
          {agent.role}
        </div>
      </div>
    </motion.button>
  );
};
