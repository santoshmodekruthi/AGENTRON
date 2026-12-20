import React from 'react';

export const HeroAtmosphere: React.FC = () => (
  <div
    aria-hidden="true"
    style={{
      position: 'absolute',
      inset: 0,
      overflow: 'hidden',
      pointerEvents: 'none',
      zIndex: 0,
      background:
        'radial-gradient(ellipse at 50% 12%, rgba(108, 81, 151, 0.34), transparent 68%), repeating-conic-gradient(from 7deg at 50% 6%, rgba(134, 111, 174, 0.12) 0deg 1.4deg, transparent 1.4deg 14deg), linear-gradient(180deg, #1d1a31 0%, #171729 54%, #111522 100%)',
    }}
  >
    <div
      style={{
        position: 'absolute',
        inset: 0,
        backgroundImage: 'radial-gradient(rgba(242, 232, 255, 0.12) 0.8px, transparent 0.9px)',
        backgroundSize: '8px 8px',
        maskImage: 'linear-gradient(180deg, black 0%, rgba(0, 0, 0, 0.7) 55%, transparent 100%)',
        WebkitMaskImage:
          'linear-gradient(180deg, black 0%, rgba(0, 0, 0, 0.7) 55%, transparent 100%)',
      }}
    />
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background:
          'linear-gradient(90deg, rgba(7, 9, 18, 0.22), transparent 42%, rgba(7, 9, 18, 0.22)), linear-gradient(180deg, transparent 58%, rgba(8, 11, 18, 0.42))',
      }}
    />
  </div>
);
