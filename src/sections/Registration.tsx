import React from 'react';
import { Calendar, Check, Cpu, IndianRupee, Users } from 'lucide-react';
import { RegistrationForm } from '../components/RegistrationForm';
import { EVENT_CONFIG } from '../data/eventConfig';

export const Registration: React.FC = () => {
  return (
    <section id="registration" className="section-shell">
      <div className="container">
        <div className="section-header">
          <div className="section-eyebrow">
            <span className="section-eyebrow-dot" />
            <span>TEAM REGISTRATION</span>
          </div>
          <h2 className="section-title metallic-text">YOUR MISSION STARTS HERE.</h2>
          <p className="section-subtitle">
            Register your squad of {EVENT_CONFIG.teamSizeDisplay} for {EVENT_CONFIG.eventName} —{' '}
            {EVENT_CONFIG.eventDatesDisplay}.
          </p>
        </div>

        <div className="registration-grid">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
            <div className="hud-panel" style={{ padding: '1.5rem' }}>
              <div className="font-mono" style={{ fontSize: '0.72rem', color: '#00E5FF', fontWeight: 700, letterSpacing: '0.14em' }}>
                EVENT BRIEFING
              </div>
              <h3 className="font-display" style={{ fontSize: '1.15rem', color: '#FFFFFF', marginTop: '0.35rem', marginBottom: '0.85rem' }}>
                {EVENT_CONFIG.institutionTitle}
              </h3>

              <div style={{ display: 'grid', gap: '0.75rem', fontSize: '0.9rem', color: '#E2E8F0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <Calendar size={17} color="#00E5FF" />
                  <span>Dates: {EVENT_CONFIG.eventDatesDisplay}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <Users size={17} color="#38BDF8" />
                  <span>Team Size: {EVENT_CONFIG.teamSizeDisplay}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <IndianRupee size={17} color="#FF1744" />
                  <span>Registration Fee: {EVENT_CONFIG.registrationFeeDisplay}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <Cpu size={17} color="#A855F7" />
                  <span>Theme: {EVENT_CONFIG.themeDisplay}</span>
                </div>
              </div>
            </div>

            <div className="hud-panel" style={{ padding: '1.5rem', borderColor: 'rgba(168, 85, 247, 0.45)' }}>
              <div className="font-mono" style={{ fontSize: '0.72rem', color: '#C084FC', fontWeight: 700, letterSpacing: '0.14em', marginBottom: '0.65rem' }}>
                VALIDATION & API STATUS
              </div>
              <ul style={{ listStyle: 'none', display: 'grid', gap: '0.55rem', fontSize: '0.86rem', color: '#CBD5E1' }}>
                <li style={{ display: 'flex', gap: '0.5rem' }}>
                  <Check size={15} color="#00E5FF" style={{ flexShrink: 0, marginTop: '3px' }} />
                  <span>Complete validation across leader, phone, email, college, and squad members.</span>
                </li>
                <li style={{ display: 'flex', gap: '0.5rem' }}>
                  <Check size={15} color="#00E5FF" style={{ flexShrink: 0, marginTop: '3px' }} />
                  <span>
                    Configure <code className="font-mono" style={{ color: '#00E5FF' }}>EVENT_CONFIG.registrationEndpoint</code> in{' '}
                    <code className="font-mono" style={{ color: '#00E5FF' }}>src/data/eventConfig.ts</code> when connecting a backend API.
                  </span>
                </li>
              </ul>
            </div>
          </div>

          <RegistrationForm />
        </div>
      </div>
    </section>
  );
};
