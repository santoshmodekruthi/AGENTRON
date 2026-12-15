import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CinematicIntro } from './components/CinematicIntro';
import { DiagonalEnergyReveal } from './components/DiagonalEnergyReveal';
import { CustomCursor } from './components/CustomCursor';
import { AppView, Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { About } from './sections/About';
import { Perks } from './sections/Perks';
import { OrganizingClubs } from './sections/OrganizingClubs';
import { Contact } from './sections/Contact';
import { CoordinatorsPage } from './pages/CoordinatorsPage';
import { Footer } from './components/Footer';

const XMatrixBackground = lazy(() =>
  import('./components/XMatrixBackground')
);

gsap.registerPlugin(ScrollTrigger);

const SECTION_ORDER = [
  'home',
  'about',
  'perks',
  'organizing-clubs',
  'contact',
];

const INTRO_SESSION_KEY = 'agentron_intro_seen_v1';

export const App: React.FC = () => {
  const [showIntro, setShowIntro] = useState<boolean>(() => {
    try {
      return !sessionStorage.getItem(INTRO_SESSION_KEY);
    } catch {
      return true;
    }
  });
  const [showEnergyReveal, setShowEnergyReveal] = useState<boolean>(false);
  const [activeView, setActiveView] = useState<AppView>('home');
  const [activeSection, setActiveSection] = useState<string>('home');
  const [pendingSection, setPendingSection] = useState<string | null>(null);

  const handleIntroFinish = useCallback(() => {
    try {
      sessionStorage.setItem(INTRO_SESSION_KEY, '1');
    } catch {
      // Ignore storage failures
    }
    setShowIntro(false);
    setShowEnergyReveal(true);
  }, []);

  const handleReplayIntro = useCallback(() => {
    setShowEnergyReveal(false);
    setShowIntro(true);
  }, []);

  const handleNavigateHome = useCallback(
    (sectionId = 'home') => {
      if (activeView !== 'home') {
        setActiveView('home');
        setPendingSection(sectionId);
        return;
      }

      if (sectionId === 'home') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }
    },
    [activeView]
  );

  const handleOpenCoordinators = useCallback(() => {
    setActiveView('coordinators');
    setPendingSection(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    if (activeView !== 'home') return;

    if (pendingSection) {
      const targetId = pendingSection;
      setPendingSection(null);
      window.requestAnimationFrame(() => {
        if (targetId === 'home') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
        }
      });
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: '-38% 0px -48% 0px', threshold: 0.01 }
    );

    SECTION_ORDER.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let ctx: gsap.Context | null = null;
    if (!prefersReduced) {
      ctx = gsap.context(() => {
        gsap.utils.toArray<HTMLElement>('.section-header').forEach((header) => {
          gsap.fromTo(
            header,
            { opacity: 0.9, y: 18 },
            {
              opacity: 1,
              y: 0,
              duration: 0.55,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: header,
                start: 'top 90%',
                once: true,
              },
            }
          );
        });
      });
    }

    return () => {
      observer.disconnect();
      ctx?.revert();
    };
  }, [activeView, pendingSection]);

  const activeIndex = Math.max(0, SECTION_ORDER.indexOf(activeSection)) + 1;

  return (
    <>
      <CustomCursor />
      <Suspense fallback={null}>
        <XMatrixBackground />
      </Suspense>

      {showIntro && <CinematicIntro onFinish={handleIntroFinish} />}
      <DiagonalEnergyReveal
        active={showEnergyReveal}
        onComplete={() => setShowEnergyReveal(false)}
      />

      {/* Right-Edge Desktop Vertical Progress Rail (Home view only) */}
      {activeView === 'home' && (
        <aside
          className="desktop-only-rail"
          aria-label="Section Progress Indicator"
          style={{
            position: 'fixed',
            right: '1rem',
            top: '50%',
            transform: 'translateY(-50%)',
            zIndex: 55,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '0.55rem',
            padding: '0.7rem 0.45rem',
            background: 'rgba(8, 12, 18, 0.88)',
            border: '1px solid rgba(0, 229, 255, 0.3)',
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.65)',
            backdropFilter: 'blur(10px)',
          }}
        >
          {SECTION_ORDER.map((id) => {
            const active = activeSection === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })}
                title={id.toUpperCase()}
                aria-label={`Jump to ${id}`}
                style={{
                  width: active ? '10px' : '6px',
                  height: active ? '10px' : '6px',
                  borderRadius: '50%',
                  border: 'none',
                  background: active ? '#00E5FF' : 'rgba(148, 163, 184, 0.45)',
                  boxShadow: active ? '0 0 12px #00E5FF' : 'none',
                  transition: 'all 0.2s ease',
                }}
              />
            );
          })}
          <div
            className="font-mono"
            style={{
              marginTop: '0.35rem',
              fontSize: '0.62rem',
              fontWeight: 700,
              color: '#E2E8F0',
              writingMode: 'vertical-rl',
              letterSpacing: '0.12em',
            }}
          >
            {String(activeIndex).padStart(2, '0')} / {String(SECTION_ORDER.length).padStart(2, '0')}
          </div>
        </aside>
      )}

      <Navbar
        activeView={activeView}
        activeSection={activeSection}
        onNavigateHome={handleNavigateHome}
        onOpenCoordinators={handleOpenCoordinators}
        onReplayIntro={handleReplayIntro}
      />

      <main style={{ position: 'relative', zIndex: 1 }}>
        {activeView === 'coordinators' ? (
          <CoordinatorsPage onBackHome={() => handleNavigateHome('home')} />
        ) : (
          <>
            <Hero />
            <div className="section-divider" />
            <About />
            <div className="section-divider" />
            <Perks />
            <div className="section-divider" />
            <OrganizingClubs />
            <div className="section-divider" />
            <Contact />
          </>
        )}
      </main>

      <Footer
        onNavigateHome={handleNavigateHome}
        onOpenCoordinators={handleOpenCoordinators}
      />
    </>
  );
};

export default App;
