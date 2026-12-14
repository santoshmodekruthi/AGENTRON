import React from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  Bot,
  BrainCircuit,
  Compass,
  Eye,
  GraduationCap,
  HeartPulse,
  Network,
  ShieldAlert,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';
import { TRACKS, TrackItem } from '../data/tracks';
import { soundEngine } from '../utils/soundEngine';

const ICONS: Record<TrackItem['iconName'], LucideIcon> = {
  BrainCircuit,
  Sparkles,
  Network,
  Bot,
  Eye,
  HeartPulse,
  GraduationCap,
  ShieldAlert,
  Compass,
};

interface TracksProps {
  onSelectTrack: (trackTitle: string) => void;
}

export const Tracks: React.FC<TracksProps> = ({ onSelectTrack }) => {
  return (
    <section
      id="tracks"
      className="section-shell"
      style={{
        background:
          'radial-gradient(circle at 80% 20%, rgba(0, 229, 255, 0.16) 0%, transparent 45%), radial-gradient(circle at 18% 82%, rgba(255, 23, 68, 0.12) 0%, transparent 42%), linear-gradient(148deg, #04122B 0%, #071D46 55%, #0B2A63 100%)',
        color: '#FFFFFF',
      }}
    >
      <div className="container">
        <div className="section-header">
          <div
            className="section-eyebrow"
            style={{
              background: 'rgba(2, 12, 34, 0.72)',
              borderColor: 'rgba(0, 229, 255, 0.45)',
              color: '#00E5FF',
            }}
          >
            <span className="section-eyebrow-dot" />
            <span>HACKATHON TRACKS</span>
          </div>
          <h2 className="section-title" style={{ color: '#FFFFFF' }}>
            CHOOSE YOUR <span style={{ color: '#00E5FF' }}>BATTLEFIELD</span>
          </h2>
          <p className="section-subtitle" style={{ color: '#CBD5E1' }}>
            Select a domain aligned with your squad’s strengths and build an autonomous Agentic AI
            solution during the 24-hour sprint.
          </p>
        </div>

        <div className="tracks-grid">
          {TRACKS.map((track, idx) => {
            const Icon = ICONS[track.iconName];
            const cardAccent = idx % 3 === 2 ? '#FF1744' : idx % 2 === 0 ? '#00E5FF' : '#38BDF8';
            return (
              <motion.article
                key={track.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.42, delay: idx * 0.04 }}
                whileHover={{ y: -5 }}
                onMouseEnter={() => soundEngine.playUiHover()}
                style={{
                  background: 'rgba(4, 18, 46, 0.78)',
                  border: `1px solid ${cardAccent}4D`,
                  boxShadow: `0 16px 36px rgba(2, 8, 23, 0.35), inset 0 0 18px ${cardAccent}14`,
                  backdropFilter: 'blur(12px)',
                  padding: '1.5rem',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  clipPath:
                    'polygon(14px 0, 100% 0, 100% calc(100% - 14px), calc(100% - 14px) 100%, 0 100%, 0 14px)',
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                    <span
                      style={{
                        width: '44px',
                        height: '44px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: `${cardAccent}1A`,
                        border: `1px solid ${cardAccent}77`,
                      }}
                    >
                      <Icon size={22} color={cardAccent} />
                    </span>
                    <span className="font-mono" style={{ fontSize: '0.7rem', letterSpacing: '0.14em', color: cardAccent, fontWeight: 700 }}>
                      {track.code}
                    </span>
                  </div>

                  <h3 className="font-display" style={{ fontSize: '1.04rem', fontWeight: 700, color: '#FFFFFF', lineHeight: 1.32, marginBottom: '0.55rem' }}>
                    {track.title}
                  </h3>

                  <p style={{ fontSize: '0.9rem', color: '#CBD5E1', marginBottom: '1.1rem' }}>
                    {track.description}
                  </p>
                </div>

                <div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '1rem' }}>
                    {track.tags.map((tag) => (
                      <span
                        key={tag}
                        className="font-mono"
                        style={{
                          fontSize: '0.66rem',
                          padding: '0.22rem 0.55rem',
                          border: `1px solid ${cardAccent}44`,
                          background: 'rgba(2, 8, 23, 0.72)',
                          color: '#CBD5E1',
                        }}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playUiClick();
                      onSelectTrack(track.title);
                      document.getElementById('registration')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="font-mono"
                    style={{
                      background: 'none',
                      border: 'none',
                      color: cardAccent,
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      letterSpacing: '0.08em',
                    }}
                  >
                    <span>Select This Track</span>
                    <ArrowUpRight size={15} />
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
