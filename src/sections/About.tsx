import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Calendar, Cpu, IndianRupee, Users } from 'lucide-react';
import { EVENT_CONFIG } from '../data/eventConfig';
import { soundEngine } from '../utils/soundEngine';

const EVENT_SPECS = [
  {
    id: 'dates',
    label: 'Event Dates',
    value: 'December 29th & 30th',
    sub: '24-Hour Hackathon',
    icon: Calendar,
    accent: '#00E5FF',
  },
  {
    id: 'team-size',
    label: 'Team Size',
    value: '2–4 members',
    sub: 'Per participating team',
    icon: Users,
    accent: '#38BDF8',
  },
  {
    id: 'fee',
    label: 'Registration Fee',
    value: '₹1,000 per team',
    sub: 'Official entry fee',
    icon: IndianRupee,
    accent: '#FF1744',
  },
  {
    id: 'theme',
    label: 'Theme',
    value: 'Agentic AI',
    sub: 'Build the Future of Autonomous Intelligence',
    icon: Cpu,
    accent: '#A855F7',
  },
];

export const About: React.FC = () => {
  return (
    <section id="about" className="section-shell">
      <div className="container">
        <div className="section-header">
          <div className="section-eyebrow">
            <span className="section-eyebrow-dot" />
            <span>EVENT DETAILS</span>
          </div>
          <h2 className="section-title metallic-text">
            {EVENT_CONFIG.eventName} – {EVENT_CONFIG.eventTypeTitle}
          </h2>
          <p className="section-subtitle">
            {EVENT_CONFIG.institutionTitle} • {EVENT_CONFIG.department}
          </p>
        </div>

        <div className="hero-event-details">
          {EVENT_SPECS.map((spec, idx) => {
            const Icon = spec.icon;
            return (
              <motion.article
                key={spec.id}
                initial={{ opacity: 0.9, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.42, delay: idx * 0.06 }}
                whileHover={{ y: -6 }}
                onMouseEnter={() => soundEngine.playUiHover()}
                className="hud-panel"
                style={{
                  padding: '1.65rem 1.4rem',
                  borderColor: `${spec.accent}55`,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.9rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span
                    style={{
                      width: '48px',
                      height: '48px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: `${spec.accent}22`,
                      border: `1px solid ${spec.accent}88`,
                      color: spec.accent,
                    }}
                  >
                    <Icon size={23} />
                  </span>
                  <span
                    className="font-mono"
                    style={{ fontSize: '0.68rem', fontWeight: 700, color: spec.accent, letterSpacing: '0.14em' }}
                  >
                    0{idx + 1}
                  </span>
                </div>

                <div>
                  <div
                    className="font-mono"
                    style={{
                      fontSize: '0.72rem',
                      textTransform: 'uppercase',
                      letterSpacing: '0.12em',
                      color: '#94A3B8',
                    }}
                  >
                    {spec.label}
                  </div>
                  <h3
                    className="font-display"
                    style={{
                      fontSize: '1.16rem',
                      fontWeight: 800,
                      color: '#FFFFFF',
                      marginTop: '0.24rem',
                    }}
                  >
                    {spec.value}
                  </h3>
                  <p style={{ fontSize: '0.86rem', color: '#CBD5E1', marginTop: '0.3rem' }}>
                    {spec.sub}
                  </p>
                </div>
              </motion.article>
            );
          })}
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', marginTop: '2.25rem' }}>
          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              document.getElementById('registration')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="btn-cyber btn-cyber-red"
            style={{ padding: '1rem 2.2rem', fontSize: '0.88rem' }}
          >
            <span>Register Now</span>
            <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </section>
  );
};
