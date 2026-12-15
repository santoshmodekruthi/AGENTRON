import React, { useEffect, useState } from 'react';
import { Menu, RotateCcw, Users, Volume2, VolumeX, X } from 'lucide-react';
import { AgentronLogo } from './AgentronLogo';
import { soundEngine } from '../utils/soundEngine';

export type AppView = 'home' | 'coordinators';

interface NavbarProps {
  activeView: AppView;
  activeSection: string;
  onNavigateHome: (sectionId?: string) => void;
  onOpenCoordinators: () => void;
  onReplayIntro: () => void;
}

const HOME_NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'Details' },
  { id: 'perks', label: 'Perks' },
  { id: 'organizing-clubs', label: 'Clubs' },
  { id: 'contact', label: 'Contact Us' },
];

export const Navbar: React.FC<NavbarProps> = ({
  activeView,
  activeSection,
  onNavigateHome,
  onOpenCoordinators,
  onReplayIntro,
}) => {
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

  const handleHomeNavClick = (id: string) => {
    soundEngine.playUiClick();
    setMobileOpen(false);
    onNavigateHome(id);
  };

  const handleCoordinatorsClick = () => {
    soundEngine.playUiClick();
    setMobileOpen(false);
    onOpenCoordinators();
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
            handleHomeNavClick('home');
          }}
          aria-label="AGENTRON Home"
        >
          <AgentronLogo size="sm" />
        </a>

        {/* Center Command Pill */}
        <nav aria-label="Primary Navigation" className="desktop-nav-pill">
          {HOME_NAV_ITEMS.map((item) => {
            const isActive = activeView === 'home' && activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleHomeNavClick(item.id);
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

          <span
            aria-hidden="true"
            style={{
              width: '1px',
              height: '18px',
              background: 'rgba(0, 229, 255, 0.25)',
              marginInline: '0.2rem',
            }}
          />

          <button
            type="button"
            onClick={handleCoordinatorsClick}
            onMouseEnter={() => soundEngine.playUiHover()}
            className="font-display"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.38rem',
              fontSize: '0.7rem',
              fontWeight: 700,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              padding: '0.46rem 0.9rem',
              color: activeView === 'coordinators' ? '#FFFFFF' : '#14F1D9',
              background:
                activeView === 'coordinators'
                  ? 'linear-gradient(135deg, rgba(0, 229, 255, 0.28), rgba(20, 241, 217, 0.22))'
                  : 'rgba(20, 241, 217, 0.08)',
              border:
                activeView === 'coordinators'
                  ? '1px solid rgba(20, 241, 217, 0.85)'
                  : '1px solid rgba(20, 241, 217, 0.32)',
              boxShadow:
                activeView === 'coordinators' ? '0 0 18px rgba(20, 241, 217, 0.35)' : 'none',
              clipPath: 'polygon(6px 0, 100% 0, calc(100% - 6px) 100%, 0 100%)',
              transition: 'all 0.2s ease',
            }}
          >
            <Users size={13} />
            <span>Coordinators</span>
          </button>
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
          {HOME_NAV_ITEMS.map((item) => {
            const isActive = activeView === 'home' && activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleHomeNavClick(item.id);
                }}
                className="font-display"
                style={{
                  padding: '0.72rem 0.85rem',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  border: isActive
                    ? '1px solid #00E5FF'
                    : '1px solid rgba(0, 191, 255, 0.22)',
                  background: isActive ? 'rgba(0, 191, 255, 0.2)' : 'rgba(6, 24, 58, 0.65)',
                  color: '#F8FAFC',
                }}
              >
                {item.label}
              </a>
            );
          })}
          <button
            type="button"
            onClick={handleCoordinatorsClick}
            className="font-display"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.45rem',
              padding: '0.72rem 0.85rem',
              fontSize: '0.78rem',
              fontWeight: 700,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              border:
                activeView === 'coordinators'
                  ? '1px solid #14F1D9'
                  : '1px solid rgba(20, 241, 217, 0.45)',
              background:
                activeView === 'coordinators'
                  ? 'rgba(20, 241, 217, 0.22)'
                  : 'rgba(10, 24, 34, 0.85)',
              color: '#14F1D9',
            }}
          >
            <Users size={15} />
            <span>Coordinators</span>
          </button>
        </div>
      )}
    </header>
  );
};
