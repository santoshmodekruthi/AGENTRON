import React from 'react';
import { motion } from 'framer-motion';
import { Clock } from 'lucide-react';
import { SCHEDULE_MILESTONES } from '../data/schedule';

export const Schedule: React.FC = () => {
  return (
    <section id="schedule" className="section-shell">
      <div className="container">
        <div className="section-header">
          <div className="section-eyebrow">
            <span className="section-eyebrow-dot" />
            <span>EVENT SCHEDULE // CONFIGURABLE MILESTONES</span>
          </div>
          <h2 className="section-title metallic-text">24 HOURS. ONE MISSION.</h2>
          <p className="section-subtitle">
            December 29th & 30th sprint milestones. Exact clock timings remain configurable
            placeholders until confirmed by the organizing committee.
          </p>
        </div>

        <div style={{ position: 'relative', maxWidth: '920px', marginInline: 'auto' }}>
          {/* Glowing Vertical Conduit */}
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: '21px',
              top: '12px',
              bottom: '12px',
              width: '2px',
              background: 'linear-gradient(180deg, #0066FF 0%, #00B8D9 50%, #FF1744 100%)',
            }}
          />

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
            {SCHEDULE_MILESTONES.map((item, idx) => {
              const nodeColor = idx % 3 === 2 ? '#FF1744' : idx % 2 === 0 ? '#0066FF' : '#00A8CC';
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -18 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.38, delay: idx * 0.04 }}
                  style={{ position: 'relative', paddingLeft: '3.6rem' }}
                >
                  <div
                    className="font-mono"
                    style={{
                      position: 'absolute',
                      left: 0,
                      top: '1.1rem',
                      width: '44px',
                      height: '44px',
                      background: '#FFFFFF',
                      border: `2px solid ${nodeColor}`,
                      boxShadow: `0 6px 16px ${nodeColor}33`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.78rem',
                      fontWeight: 700,
                      color: nodeColor,
                      clipPath:
                        'polygon(8px 0, 100% 0, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0 100%, 0 8px)',
                    }}
                  >
                    {item.step}
                  </div>

                  <div className="hud-panel" style={{ padding: '1.25rem 1.45rem', borderColor: `${nodeColor}38` }}>
                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '0.5rem',
                        marginBottom: '0.45rem',
                      }}
                    >
                      <span className="font-mono" style={{ fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.14em', color: nodeColor }}>
                        {item.phaseLabel}
                      </span>
                      <span
                        className="font-mono"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.35rem',
                          fontSize: '0.72rem',
                          color: '#334155',
                          padding: '0.2rem 0.55rem',
                          background: '#FFFFFF',
                          border: '1px solid rgba(0, 102, 255, 0.2)',
                        }}
                      >
                        <Clock size={12} color={nodeColor} />
                        <span>{item.timeSlot}</span>
                      </span>
                    </div>

                    <h3 className="font-display" style={{ fontSize: '1.06rem', fontWeight: 700, color: '#0B1528' }}>
                      {item.title}
                    </h3>
                    <p style={{ fontSize: '0.9rem', color: '#334155', marginTop: '0.3rem' }}>
                      {item.description}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
