import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { CornerArc } from './SpiderWeb';
import { IronMan } from '../characters/IronMan';
import { CaptainAmerica } from '../characters/CaptainAmerica';
import { Thor } from '../characters/Thor';
import { Hulk } from '../characters/Hulk';
import { Vision } from '../characters/Vision';
import { Ultron } from '../characters/Ultron';

interface SquadMember {
  id: string;
  name: string;
  role: string;
  line: string;
  tilt: number;
  accent: string;
  bg: string;
  render: () => React.ReactNode;
}

const SQUAD: readonly SquadMember[] = [
  {
    id: 'ironman',
    name: 'IRON MAN',
    role: 'THE ARCHITECT',
    line: 'Builds systems that fly before the demo even starts.',
    tilt: -2.2,
    accent: 'var(--comic-red)',
    bg: 'radial-gradient(circle at 50% 42%, #7F1D1D 0%, #1F0911 100%)',
    render: () => <IronMan compact />,
  },
  {
    id: 'cap',
    name: 'CAPTAIN AMERICA',
    role: 'THE CAPTAIN',
    line: 'Keeps the squad aligned when the 3 AM sprint gets tough.',
    tilt: 1.8,
    accent: 'var(--comic-blue)',
    bg: 'radial-gradient(circle at 50% 42%, #1E3A8A 0%, #0A142D 100%)',
    render: () => <CaptainAmerica compact />,
  },
  {
    id: 'thor',
    name: 'THOR',
    role: 'THE THUNDER',
    line: 'Brings raw compute power and show-stopping live demos.',
    tilt: -1.5,
    accent: '#0284C7',
    bg: 'radial-gradient(circle at 50% 42%, #0C4A6E 0%, #081A2E 100%)',
    render: () => <Thor compact />,
  },
  {
    id: 'hulk',
    name: 'HULK',
    role: 'THE ENGINE',
    line: 'Crushes blockers and ships heavy backend code fast.',
    tilt: 2.2,
    accent: '#15803D',
    bg: 'radial-gradient(circle at 50% 42%, #14532D 0%, #061A10 100%)',
    render: () => <Hulk compact />,
  },
  {
    id: 'vision',
    name: 'VISION',
    role: 'THE MIND',
    line: 'Designs agents that actually reason, plan, and act.',
    tilt: -1.8,
    accent: '#7C3AED',
    bg: 'radial-gradient(circle at 50% 42%, #4C1D95 0%, #170B2B 100%)',
    render: () => <Vision compact />,
  },
  {
    id: 'ultron',
    name: 'ULTRON',
    role: 'THE ADVERSARY',
    line: 'Stress-tests every edge case until nothing breaks.',
    tilt: 1.6,
    accent: '#B91C1C',
    bg: 'radial-gradient(circle at 50% 42%, #450A0A 0%, #11080E 100%)',
    render: () => <Ultron compact />,
  },
];

/** "Meet the Avengers": six animated comic hero panels, click any hero to trigger its power! */
export const SpiderSquad: React.FC = () => {
  const reduceMotion = useReducedMotion();
  return (
    <div className="spider-squad">
      <style>{`
        .spider-squad { margin-top: clamp(3rem, 6vw, 4.5rem); }
        .squad-head { text-align: center; margin-bottom: 2rem; }
        .squad-sub {
          margin: 0.5rem auto 0;
          font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
          font-size: 1rem;
          font-weight: 600;
          color: #E2E8F0;
        }
        .squad-row {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 1.5rem 1.35rem;
          max-width: 980px;
          margin: 0 auto;
        }
        .squad-card {
          position: relative;
          min-width: 0;
          background: #FFFFFF;
          padding: 0.65rem 0.65rem 0.9rem;
          display: flex;
          flex-direction: column;
          gap: 0.55rem;
        }
        .squad-photo {
          position: relative;
          aspect-ratio: 4 / 4.2;
          overflow: hidden;
          border: 3px solid var(--comic-ink);
          background-color: var(--comic-ink);
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .squad-photo-dots {
          position: absolute;
          inset: 0;
          background-image: radial-gradient(rgba(255,255,255,0.12) 1.2px, transparent 1.3px);
          background-size: 9px 9px;
          pointer-events: none;
        }
        .squad-hero-name {
          position: absolute;
          top: 8px;
          left: 8px;
          background: var(--comic-yellow);
          color: var(--comic-ink);
          font-size: 0.85rem;
          padding: 1px 7px;
          z-index: 3;
        }
        .squad-role {
          position: absolute;
          left: 6px;
          bottom: 8px;
          color: #FFFFFF;
          font-size: 0.98rem;
          transform: rotate(-3deg);
          z-index: 3;
        }
        .squad-line {
          margin: 0;
          font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
          font-size: 0.86rem;
          font-weight: 700;
          line-height: 1.35;
          color: var(--comic-ink);
          text-shadow: none;
        }
        @media (max-width: 820px) {
          .squad-row { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        }
        @media (max-width: 520px) {
          .squad-row { grid-template-columns: 1fr; gap: 1.2rem; }
          .squad-role { font-size: 0.92rem; }
          .squad-line { font-size: 0.84rem; }
        }
      `}</style>

      <div className="squad-head">
        <h3
          id="squad-title"
          className="font-comic"
          style={{
            margin: 0,
            fontSize: 'clamp(2.1rem, 4.6vw, 3.2rem)',
            lineHeight: 1,
            color: 'var(--comic-yellow)',
            textShadow: '3px 3px 0 var(--comic-ink)',
          }}
        >
          MEET THE AVENGERS
        </h3>
        <p className="squad-sub">Every winning squad needs a mix. Tap any hero to trigger their power!</p>
      </div>

      <div className="squad-row">
        {SQUAD.map((m, i) => (
          <motion.figure
            key={m.id}
            className="comic-panel squad-card"
            style={{ margin: 0 }}
            initial={reduceMotion ? false : { opacity: 0, y: 30, rotate: 0 }}
            whileInView={{ opacity: 1, y: 0, rotate: m.tilt }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45, delay: i * 0.07, ease: [0.34, 1.4, 0.64, 1] }}
          >
            <div className="squad-photo" style={{ backgroundImage: m.bg }}>
              <div className="squad-photo-dots" aria-hidden="true" />
              <span className="comic-sticker font-comic squad-hero-name">{m.name}</span>
              {i === 0 && (
                <CornerArc corner="top-right" size={56} color="rgba(255,212,0,0.65)" strokeWidth={1.3} style={{ zIndex: 2 }} />
              )}
              <div style={{ width: '96%', height: '94%', position: 'relative', zIndex: 2 }}>
                {m.render()}
              </div>
              <span className="comic-sticker font-comic squad-role" style={{ background: m.accent }}>
                {m.role}
              </span>
            </div>
            <figcaption className="squad-line">{m.line}</figcaption>
          </motion.figure>
        ))}
      </div>
    </div>
  );
};
