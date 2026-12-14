import React, { Suspense, lazy } from 'react';
import { motion } from 'framer-motion';
import { EVENT_CONFIG } from '../data/eventConfig';
import { soundEngine } from '../utils/soundEngine';

const Trophy3D = lazy(() =>
  import('../components/Trophy3D').then((m) => ({ default: m.Trophy3D }))
);

function SwagCrateVisual() {
  return (
    <svg viewBox="0 0 140 120" width="140" height="110" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="swagBeam" x1="70" y1="8" x2="70" y2="62" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#00E5FF" stopOpacity="0" />
          <stop offset="100%" stopColor="#00E5FF" stopOpacity="0.45" />
        </linearGradient>
      </defs>
      <polygon points="34,12 106,12 92,58 48,58" fill="url(#swagBeam)" />
      <rect x="34" y="54" width="72" height="46" rx="4" fill="#0B1117" stroke="#00E5FF" strokeWidth="2" />
      <rect x="28" y="42" width="84" height="14" rx="3" fill="#06B6D4" stroke="#00E5FF" strokeWidth="1.8" />
      <line x1="70" y1="42" x2="70" y2="100" stroke="#14F1D9" strokeWidth="4" />
      <circle cx="70" cy="34" r="6" fill="#00E5FF" />
    </svg>
  );
}

function FoodStationVisual() {
  return (
    <svg viewBox="0 0 140 120" width="140" height="110" fill="none" aria-hidden="true">
      <path d="M52 24C52 16 60 16 60 10" stroke="#00E5FF" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M72 22C72 14 80 14 80 8" stroke="#14F1D9" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M36 48H96V76C96 90 84 100 66 100C48 100 36 90 36 76V48Z" fill="#0B1117" stroke="#00E5FF" strokeWidth="2" />
      <path d="M96 54H106C112 54 116 58 116 64C116 70 112 74 106 74H96" stroke="#14F1D9" strokeWidth="2.5" />
      <rect x="26" y="100" width="82" height="7" rx="3.5" fill="#06B6D4" />
    </svg>
  );
}

function CertificateVisual() {
  return (
    <svg viewBox="0 0 140 120" width="140" height="110" fill="none" aria-hidden="true">
      <rect x="18" y="20" width="104" height="74" rx="6" fill="#0B1117" stroke="#00E5FF" strokeWidth="2.2" />
      <rect x="25" y="27" width="90" height="60" rx="3" stroke="#14F1D9" strokeWidth="1" strokeDasharray="4 4" />
      <line x1="36" y1="44" x2="88" y2="44" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" />
      <line x1="36" y1="56" x2="76" y2="56" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="36" y1="68" x2="66" y2="68" stroke="#00E5FF" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="96" cy="70" r="14" fill="#FFC400" stroke="#FFFFFF" strokeWidth="2" />
      <path d="M90 82L86 102L96 96L106 102L102 82" fill="#0066FF" />
    </svg>
  );
}

function MentorshipVisual() {
  return (
    <svg viewBox="0 0 140 120" width="140" height="110" fill="none" aria-hidden="true">
      <circle cx="70" cy="58" r="42" stroke="#00E5FF" strokeDasharray="5 5" strokeWidth="1.5" />
      <line x1="42" y1="74" x2="70" y2="34" stroke="#38BDF8" strokeWidth="2" />
      <line x1="98" y1="74" x2="70" y2="34" stroke="#38BDF8" strokeWidth="2" />
      <line x1="42" y1="74" x2="98" y2="74" stroke="#14F1D9" strokeWidth="2" />
      <circle cx="70" cy="34" r="12" fill="#00E5FF" stroke="#FFFFFF" strokeWidth="2" />
      <circle cx="42" cy="74" r="10" fill="#06B6D4" stroke="#FFFFFF" strokeWidth="2" />
      <circle cx="98" cy="74" r="10" fill="#14F1D9" stroke="#FFFFFF" strokeWidth="2" />
    </svg>
  );
}

export const Perks: React.FC = () => {
  const visualForPerk = (id: string) => {
    switch (id) {
      case 'swags':
        return <SwagCrateVisual />;
      case 'food':
        return <FoodStationVisual />;
      case 'certificates':
        return <CertificateVisual />;
      case 'mentorship':
        return <MentorshipVisual />;
      default:
        return null;
    }
  };

  const secondaryPerks = EVENT_CONFIG.perks.filter((p) => p.id !== 'cash-prizes');

  return (
    <section id="perks" className="section-shell">
      <div className="container">
        <div className="section-header">
          <div className="section-eyebrow">
            <span className="section-eyebrow-dot" />
            <span>PERKS & REWARDS</span>
          </div>
          <h2 className="section-title metallic-text">BUILD. INNOVATE. WIN.</h2>
          <p className="section-subtitle">
            Every participating squad receives full hospitality, mentorship, and verified
            credentials — with top autonomous intelligence builds winning cash prizes.
          </p>
        </div>

        <div className="perks-grid">
          <div
            className="holo-viewport"
            style={{
              padding: '1.65rem',
              borderColor: 'rgba(255, 196, 0, 0.55)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
            }}
          >
            <div className="font-mono" style={{ fontSize: '0.72rem', letterSpacing: '0.16em', color: '#FFC400', marginBottom: '0.35rem' }}>
              01 // GRAND REWARD
            </div>
            <h3 className="font-display" style={{ fontSize: '1.4rem', color: '#FFFFFF', marginBottom: '0.25rem' }}>
              Cash Prizes
            </h3>
            <Suspense
              fallback={
                <div className="font-mono" style={{ height: '330px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FFC400', fontSize: '0.8rem' }}>
                  RENDERING 3D TROPHY...
                </div>
              }
            >
              <Trophy3D />
            </Suspense>
            <p style={{ fontSize: '0.9rem', color: '#E2E8F0', maxWidth: '340px' }}>
              Exciting cash rewards for top-performing autonomous intelligence solutions.
            </p>
          </div>

          <div className="perks-cards-grid">
            {secondaryPerks.map((perk, idx) => (
              <motion.div
                key={perk.id}
                initial={{ opacity: 0.9, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.38, delay: idx * 0.05 }}
                whileHover={{ y: -5 }}
                onMouseEnter={() => soundEngine.playUiHover()}
                className="hud-panel"
                style={{
                  padding: '1.35rem',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  textAlign: 'center',
                  gap: '0.65rem',
                }}
              >
                <div className="animate-float-gentle">{visualForPerk(perk.id)}</div>
                <h3 className="font-display" style={{ fontSize: '1.04rem', fontWeight: 700, color: '#FFFFFF' }}>
                  {perk.title}
                </h3>
                <p style={{ fontSize: '0.88rem', color: '#CBD5E1', lineHeight: 1.5 }}>
                  {perk.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
