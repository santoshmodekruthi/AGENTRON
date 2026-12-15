import React from 'react';
import { motion } from 'framer-motion';
import { EVENT_CONFIG } from '../data/eventConfig';
import { soundEngine } from '../utils/soundEngine';

export const OrganizingClubs: React.FC = () => {
  return (
    <section id="organizing-clubs" className="section-shell">
      {/* Subtle Ambient Light Sweep Behind Logos */}
      <div
        aria-hidden="true"
        className="energy-border-flow"
        style={{
          position: 'absolute',
          top: '56%',
          left: 0,
          right: 0,
          height: '180px',
          transform: 'translateY(-50%)',
          background:
            'linear-gradient(90deg, transparent 0%, rgba(0, 191, 255, 0.16) 28%, rgba(0, 229, 255, 0.28) 50%, rgba(168, 85, 247, 0.18) 72%, transparent 100%)',
          filter: 'blur(42px)',
          pointerEvents: 'none',
        }}
      />

      <div className="container">
        <div className="section-header" style={{ marginBottom: '3rem' }}>
          <div className="section-eyebrow">
            <span className="section-eyebrow-dot" />
            <span>OFFICIAL ORGANISING CLUBS</span>
          </div>

          <h2 className="section-title metallic-text">
            Powered By Our Organising Clubs
          </h2>

          <p className="section-subtitle">
            "Seven Communities. One Vision. Building the Future of Autonomous Intelligence."
          </p>
        </div>

        {/* Balanced 7-Club Responsive Layout (4+3 centered on desktop) */}
        <div className="organizing-clubs-grid">
          {EVENT_CONFIG.organizingClubs.map((club, idx) => (
            <motion.article
              key={club.id}
              initial={{ opacity: 0.9, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: idx * 0.08 }}
              whileHover={{ y: -7, scale: 1.02 }}
              onMouseEnter={() => soundEngine.playUiHover()}
              className="hud-panel animate-float-gentle organizing-club-card"
              style={{
                animationDelay: `${idx * 0.3}s`,
                padding: '1rem',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '0.85rem',
                borderColor: 'rgba(0, 229, 255, 0.36)',
              }}
            >
              {/* Consistent Aspect-Preserving Logo Container */}
              <div
                style={{
                  width: '100%',
                  height: '138px',
                  background: club.frameBg,
                  border: '1px solid rgba(255, 255, 255, 0.22)',
                  padding: '0.65rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                }}
              >
                <img
                  src={club.logoSrc}
                  alt={club.name}
                  loading="lazy"
                  style={{
                    maxWidth: '100%',
                    maxHeight: '100%',
                    width: 'auto',
                    height: 'auto',
                    objectFit: 'contain',
                  }}
                />
              </div>

              <div
                style={{
                  minHeight: '42px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  textAlign: 'center',
                }}
              >
                <h3
                  className="font-display"
                  style={{
                    fontSize: '0.73rem',
                    fontWeight: 700,
                    letterSpacing: '0.06em',
                    color: '#F8FAFC',
                    lineHeight: 1.35,
                  }}
                >
                  {club.name}
                </h3>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
};
