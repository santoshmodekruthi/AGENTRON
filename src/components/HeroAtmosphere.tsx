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
      {/* Subtle low-opacity accent glow so the z-index: 0 3D scene remains clearly visible */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(circle at 82% 52%, rgba(0, 229, 255, 0.06) 0%, transparent 45%)',
        }}
      />

      {/* Faint receding perspective cyber horizon grid */}
      <div
        className="animate-cyber-grid"
        style={{
          position: 'absolute',
          left: '-12%',
          right: '-12%',
          bottom: '-18%',
          height: '38%',
          backgroundImage:
            'linear-gradient(rgba(0, 229, 255, 0.09) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 229, 255, 0.09) 1px, transparent 1px)',
          backgroundSize: '46px 46px',
          transform: 'perspective(540px) rotateX(68deg)',
          maskImage: 'linear-gradient(to top, rgba(0, 0, 0, 0.75) 18%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to top, rgba(0, 0, 0, 0.75) 18%, transparent 100%)',
        }}
      />

      {/* Subtly pulsing futuristic holographic platform glow at the bottom of the Hero section */}
      <div
        className="animate-platform-pulse"
        style={{
          position: 'absolute',
          left: '50%',
          bottom: '-28px',
          transform: 'translateX(-50%)',
          width: 'min(920px, 92vw)',
          height: '110px',
          borderRadius: '50%',
          background:
            'radial-gradient(ellipse at center, rgba(0, 229, 255, 0.22) 0%, rgba(20, 241, 217, 0.09) 45%, transparent 74%)',
          borderTop: '1px solid rgba(0, 229, 255, 0.24)',
          filter: 'blur(10px)',
        }}
      />
    </div>
  );
};
