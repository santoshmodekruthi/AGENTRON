import React, { useEffect, useState } from 'react';
import { ArrowRight, Menu, RotateCcw, Volume2, VolumeX, X } from 'lucide-react';
import { AgentronLogo } from './AgentronLogo';
import { soundEngine } from '../utils/soundEngine';

interface NavbarProps {
  activeSection: string;
  onReplayIntro: () => void;
}

const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'Details' },
  { id: 'perks', label: 'Perks' },
  { id: 'organizing-clubs', label: 'Clubs' },
  { id: 'contact', label: 'Coordinators' },
];

export const Navbar: React.FC<NavbarProps> = ({ activeSection, onReplayIntro }) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [muted, setMuted] = useState(soundEngine.isMuted());

  useEffect(() => {
    const unsub = soundEngine.subscribe(setMuted);
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      unsub();
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const handleNavClick = (id: string) => {
    soundEngine.playUiClick();
    setMobileOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 80,
        height: 'var(--nav-height)',
        background: scrolled
          ? 'rgba(4, 7, 11, 0.92)'
          : 'rgba(4, 7, 11, 0.78)',
        backdropFilter: 'blur(18px)',
        WebkitBackdropFilter: 'blur(18px)',
        borderBottom: scrolled
          ? '1px solid rgba(0, 229, 255, 0.32)'
          : '1px solid rgba(0, 229, 255, 0.14)',
        boxShadow: scrolled ? '0 10px 32px rgba(1, 6, 22, 0.55)' : 'none',
        transition: 'background 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease',
      }}
    >
      <div
        className="container"
        style={{
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.75rem',
        }}
      >
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('home');
          }}
          aria-label="AGENTRON Home"
        >
          <AgentronLogo size="sm" />
        </a>

        {/* Center Command Pill */}
        <nav aria-label="Primary Navigation" className="desktop-nav-pill">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item.id);
                }}
                onMouseEnter={() => soundEngine.playUiHover()}
                className="font-display"
                style={{
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  padding: '0.46rem 0.82rem',
                  color: isActive ? '#FFFFFF' : '#CBD5E1',
                  background: isActive
                    ? 'linear-gradient(135deg, rgba(0, 229, 255, 0.25), rgba(20, 241, 217, 0.18))'
                    : 'transparent',
                  border: isActive
                    ? '1px solid rgba(0, 229, 255, 0.72)'
                    : '1px solid transparent',
                  boxShadow: isActive ? '0 0 18px rgba(0, 229, 255, 0.32)' : 'none',
                  clipPath: 'polygon(6px 0, 100% 0, calc(100% - 6px) 100%, 0 100%)',
                  transition: 'all 0.2s ease',
                }}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              onReplayIntro();
            }}
            title="Replay Intro Animation"
            aria-label="Replay Intro Animation"
            style={{
              background: 'rgba(11, 16, 23, 0.9)',
              border: '1px solid rgba(0, 229, 255, 0.35)',
              color: '#00E5FF',
              width: '36px',
              height: '36px',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              clipPath: 'polygon(6px 0, 100% 0, calc(100% - 6px) 100%, 0 100%)',
            }}
          >
            <RotateCcw size={15} />
          </button>

          <button
            type="button"
            onClick={() => soundEngine.toggleMute()}
            title={muted ? 'Enable Audio Effects' : 'Mute Audio Effects'}
            aria-label={muted ? 'Enable Audio Effects' : 'Mute Audio Effects'}
            style={{
              background: 'rgba(11, 16, 23, 0.9)',
              border: `1px solid ${muted ? 'rgba(148, 163, 184, 0.35)' : '#14F1D9'}`,
              color: muted ? '#94A3B8' : '#14F1D9',
              width: '36px',
              height: '36px',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              clipPath: 'polygon(6px 0, 100% 0, calc(100% - 6px) 100%, 0 100%)',
            }}
          >
            {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </button>

          <a
            href="#registration"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('registration');
            }}
            className="btn-cyber btn-cyber-red nav-register-btn"
            style={{ padding: '0.6rem 1.2rem', fontSize: '0.72rem' }}
          >
            <span>Register Now</span>
            <ArrowRight size={14} />
          </a>

          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              setMobileOpen((v) => !v);
            }}
            className="mobile-menu-toggle"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            style={{
              background: 'rgba(6, 24, 58, 0.88)',
              border: '1px solid rgba(0, 229, 255, 0.45)',
              color: '#00E5FF',
              width: '38px',
              height: '38px',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      <style>{`
        .desktop-nav-pill {
          display: none;
        }
        @media (min-width: 1024px) {
          .desktop-nav-pill {
            display: flex !important;
            align-items: center;
            gap: 0.2rem;
            padding: 0.28rem 0.5rem;
            background: rgba(11, 16, 23, 0.92);
            border: 1px solid rgba(0, 229, 255, 0.24);
            clip-path: polygon(10px 0, 100% 0, calc(100% - 10px) 100%, 0 100%);
          }
          .mobile-menu-toggle {
            display: none !important;
          }
        }
        @media (max-width: 1023px) {
          .mobile-menu-toggle {
            display: inline-flex !important;
          }
          .nav-register-btn {
            display: none !important;
          }
        }
      `}</style>

      {mobileOpen && (
        <div
          style={{
            position: 'absolute',
            top: 'var(--nav-height)',
            left: 0,
            right: 0,
            background: 'rgba(4, 7, 11, 0.98)',
            borderBottom: '1px solid rgba(0, 229, 255, 0.35)',
            boxShadow: '0 18px 40px rgba(1, 6, 22, 0.7)',
            padding: '1.1rem',
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            gap: '0.55rem',
            backdropFilter: 'blur(18px)',
          }}
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => {
                e.preventDefault();
                handleNavClick(item.id);
              }}
              className="font-display"
              style={{
                padding: '0.72rem 0.85rem',
                fontSize: '0.78rem',
                fontWeight: 700,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                border:
                  activeSection === item.id
                    ? '1px solid #00E5FF'
                    : '1px solid rgba(0, 191, 255, 0.22)',
                background:
                  activeSection === item.id ? 'rgba(0, 191, 255, 0.2)' : 'rgba(6, 24, 58, 0.65)',
                color: '#F8FAFC',
              }}
            >
              {item.label}
            </a>
          ))}
          <a
            href="#registration"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('registration');
            }}
            className="btn-cyber btn-cyber-red"
            style={{ gridColumn: '1 / -1', marginTop: '0.25rem' }}
          >
            <span>Register Now</span>
            <ArrowRight size={16} />
          </a>
        </div>
      )}
    </header>
  );
};
