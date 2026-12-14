import React, { useEffect, useState } from 'react';
import { EVENT_CONFIG } from '../data/eventConfig';

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isLive: boolean;
}

function computeTimeLeft(): TimeLeft {
  const target = new Date(EVENT_CONFIG.eventStartIso).getTime();
  const now = Date.now();
  const diff = target - now;

  if (Number.isNaN(target) || diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isLive: true };
  }

  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    isLive: false,
  };
}

export const Countdown: React.FC = () => {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() => computeTimeLeft());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setTimeLeft(computeTimeLeft());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const blocks = [
    { label: 'DAYS', value: timeLeft.days },
    { label: 'HOURS', value: timeLeft.hours },
    { label: 'MINUTES', value: timeLeft.minutes },
    { label: 'SECONDS', value: timeLeft.seconds },
  ];

  return (
    <div style={{ width: '100%' }}>
      <div
        className="countdown-grid"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, minmax(66px, 1fr))',
          gap: '0.6rem',
        }}
      >
        {blocks.map((block) => (
          <div
            key={block.label}
            className="hud-panel"
            style={{
              padding: '0.7rem 0.45rem',
              textAlign: 'center',
              borderColor: 'rgba(0, 229, 255, 0.36)',
              background: 'linear-gradient(155deg, rgba(11, 16, 22, 0.92), rgba(4, 7, 11, 0.96))',
            }}
          >
            <span
              style={{
                position: 'absolute',
                top: '5px',
                right: '7px',
                width: '4px',
                height: '4px',
                borderRadius: '50%',
                background: '#14F1D9',
                boxShadow: '0 0 8px #14F1D9',
              }}
            />
            <div
              className="font-display"
              style={{
                fontSize: 'clamp(1.25rem, 2.3vw, 1.75rem)',
                fontWeight: 800,
                lineHeight: 1.05,
                color: '#00E5FF',
                textShadow: '0 0 18px rgba(0, 229, 255, 0.55)',
              }}
            >
              {String(block.value).padStart(2, '0')}
            </div>
            <div
              className="font-mono"
              style={{
                marginTop: '0.25rem',
                fontSize: '0.58rem',
                letterSpacing: '0.12em',
                color: '#94A3B8',
              }}
            >
              {block.label}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
