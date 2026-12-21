import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  Building2,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  GraduationCap,
  IdCard,
  Mail,
  Phone,
  Search,
  User,
  Users,
  X,
} from 'lucide-react';
import { TEAMS, TOTAL_TEAM_MEMBERS, TeamEntry } from '../data/teams';
import { soundEngine } from '../utils/soundEngine';
import { ComicCameo } from '../components/ComicCameo';
import { CaptainAmerica } from '../characters/CaptainAmerica';

interface TeamsPageProps {
  onBackHome: () => void;
}

type YearFilter = 'all' | '2nd & 3rd Year' | '1st Year';

const COUNT_SECOND_THIRD = TEAMS.filter((t) => t.yearGroup === '2nd & 3rd Year').length;
const COUNT_FIRST = TEAMS.filter((t) => t.yearGroup === '1st Year').length;

export const TeamsPage: React.FC<TeamsPageProps> = ({ onBackHome }) => {
  const reduceMotion = useReducedMotion();
  const [searchQuery, setSearchQuery] = useState('');
  const [yearFilter, setYearFilter] = useState<YearFilter>('all');
  const [selectedTeamNumber, setSelectedTeamNumber] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const filteredTeams = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return TEAMS.filter((team) => {
      if (yearFilter !== 'all' && team.yearGroup !== yearFilter) return false;
      if (!q) return true;
      return (
        team.teamNumber.toLowerCase().includes(q) ||
        team.teamName.toLowerCase().includes(q) ||
        team.college.toLowerCase().includes(q) ||
        (team.yearBranch?.toLowerCase().includes(q) ?? false) ||
        team.members.some(
          (m) =>
            m.name.toLowerCase().includes(q) ||
            (m.email?.toLowerCase().includes(q) ?? false) ||
            (m.phone?.toLowerCase().includes(q) ?? false) ||
            (m.rollNumber?.toLowerCase().includes(q) ?? false)
        )
      );
    });
  }, [searchQuery, yearFilter]);

  const selectedIndex = useMemo(() => {
    if (!selectedTeamNumber) return -1;
    return filteredTeams.findIndex((t) => t.teamNumber === selectedTeamNumber);
  }, [filteredTeams, selectedTeamNumber]);

  const selectedTeam: TeamEntry | null = useMemo(() => {
    if (!selectedTeamNumber) return null;
    return TEAMS.find((t) => t.teamNumber === selectedTeamNumber) ?? null;
  }, [selectedTeamNumber]);

  useEffect(() => {
    if (!selectedTeam) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedTeamNumber(null);
      } else if (e.key === 'ArrowRight' && selectedIndex >= 0 && selectedIndex < filteredTeams.length - 1) {
        setSelectedTeamNumber(filteredTeams[selectedIndex + 1].teamNumber);
      } else if (e.key === 'ArrowLeft' && selectedIndex > 0) {
        setSelectedTeamNumber(filteredTeams[selectedIndex - 1].teamNumber);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selectedTeam, selectedIndex, filteredTeams]);

  const handleCopy = async (value: string, key: string) => {
    soundEngine.playUiClick();
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((curr) => (curr === key ? null : curr));
      }, 1600);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  return (
    <section
      id="teams-view"
      className="section-shell"
      aria-labelledby="teams-title"
      style={{
        minHeight: 'calc(100vh - var(--nav-height))',
        paddingTop: 'clamp(1.25rem, 3vw, 2.25rem)',
        paddingBottom: 'clamp(3rem, 6vw, 5rem)',
      }}
    >
      <style>{`
        .teams-wrap { max-width: 1180px; margin: 0 auto; }
        .teams-back {
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
          min-height: 44px;
          padding: 0 1.1rem;
          border-radius: 9999px;
          border: 3px solid var(--comic-ink);
          box-shadow: 3px 3px 0 var(--comic-ink);
          background: #FFFFFF;
          color: var(--comic-ink);
          font: 800 0.86rem 'Plus Jakarta Sans', system-ui, sans-serif;
          cursor: pointer;
          transition: transform 0.15s ease, box-shadow 0.15s ease, background-color 0.15s ease;
        }
        .teams-back:hover {
          background: var(--comic-yellow);
          transform: translate(-2px, -2px);
          box-shadow: 5px 5px 0 var(--comic-ink);
        }
        .teams-cameo { justify-content: center; margin-top: 1.4rem; }

        .teams-stats {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 0.75rem;
          margin: 1.8rem 0 1.6rem;
        }
        .teams-stat {
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
          padding: 0.45rem 0.95rem;
          background: #FFFFFF;
          color: var(--comic-ink);
          border: 3px solid var(--comic-ink);
          box-shadow: 3px 3px 0 var(--comic-ink);
          font: 800 0.84rem 'Plus Jakarta Sans', system-ui, sans-serif;
        }
        .teams-stat--yellow { background: var(--comic-yellow); }

        .teams-controls {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
          padding: 1.1rem 1.2rem;
          background: var(--comic-paper);
          margin-bottom: 1.8rem;
        }
        .teams-search-wrap {
          position: relative;
          flex: 1 1 280px;
          min-width: 0;
        }
        .teams-search-icon {
          position: absolute;
          left: 0.85rem;
          top: 50%;
          transform: translateY(-50%);
          color: var(--comic-ink);
          pointer-events: none;
        }
        .teams-search {
          width: 100%;
          min-height: 46px;
          padding: 0.55rem 2.5rem 0.55rem 2.5rem;
          background: #FFFFFF;
          color: var(--comic-ink);
          border: 3px solid var(--comic-ink);
          box-shadow: 3px 3px 0 var(--comic-ink);
          font: 700 0.92rem 'Plus Jakarta Sans', system-ui, sans-serif;
          border-radius: 12px;
        }
        .teams-search::placeholder { color: #64748B; font-weight: 600; }
        .teams-search:focus-visible { outline: 3px solid var(--comic-blue); outline-offset: 2px; }
        .teams-search-clear {
          position: absolute;
          right: 0.55rem;
          top: 50%;
          transform: translateY(-50%);
          width: 28px;
          height: 28px;
          border-radius: 50%;
          border: 2px solid var(--comic-ink);
          background: var(--comic-yellow);
          color: var(--comic-ink);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
        }

        .teams-filters {
          display: flex;
          flex-wrap: wrap;
          gap: 0.55rem;
        }
        .teams-filter-btn {
          min-height: 42px;
          padding: 0 0.95rem;
          border-radius: 9999px;
          border: 3px solid var(--comic-ink);
          box-shadow: 3px 3px 0 var(--comic-ink);
          background: #FFFFFF;
          color: var(--comic-ink);
          font: 800 0.82rem 'Plus Jakarta Sans', system-ui, sans-serif;
          cursor: pointer;
          transition: transform 0.14s ease, box-shadow 0.14s ease, background-color 0.14s ease;
        }
        .teams-filter-btn:hover {
          transform: translate(-1px, -1px);
          box-shadow: 4px 4px 0 var(--comic-ink);
          background: var(--comic-yellow);
        }
        .teams-filter-btn[data-active="true"] {
          background: var(--comic-red);
          color: #FFFFFF;
        }

        .teams-count-note {
          margin: 0 0 1rem;
          font: 700 0.88rem 'Plus Jakarta Sans', system-ui, sans-serif;
          color: #E2E8F0;
        }

        .teams-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(min(100%, 250px), 1fr));
          gap: 1rem;
        }
        .team-btn {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 0.6rem;
          width: 100%;
          min-height: 112px;
          padding: 1rem 1.05rem;
          text-align: left;
          background: #FFFFFF;
          color: var(--comic-ink);
          border: 3px solid var(--comic-ink);
          box-shadow: 5px 5px 0 var(--comic-ink);
          border-radius: 16px;
          cursor: pointer;
          transition: transform 0.15s ease, box-shadow 0.15s ease, background-color 0.15s ease;
        }
        .team-btn:hover,
        .team-btn:focus-visible {
          background: var(--comic-yellow);
          transform: translate(-3px, -3px);
          box-shadow: 8px 8px 0 var(--comic-ink);
        }
        .team-btn:active {
          transform: translate(2px, 2px);
          box-shadow: 2px 2px 0 var(--comic-ink);
        }
        .team-btn:focus-visible { outline: 3px solid var(--comic-blue); outline-offset: 2px; }

        .team-btn-top {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.5rem;
        }
        .team-num-badge {
          background: var(--comic-red);
          color: #FFFFFF;
          font-size: 0.98rem;
          padding: 2px 9px;
          border: 2.5px solid var(--comic-ink);
          box-shadow: 2px 2px 0 var(--comic-ink);
        }
        .team-num-badge--senior {
          background: var(--comic-blue);
        }
        .team-size-pill {
          display: inline-flex;
          align-items: center;
          gap: 0.3rem;
          font: 800 0.72rem 'Plus Jakarta Sans', system-ui, sans-serif;
          color: #334155;
          background: #F1F5F9;
          border: 2px solid var(--comic-ink);
          border-radius: 9999px;
          padding: 2px 8px;
        }
        .team-btn-name {
          font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
          font-size: 1.05rem;
          font-weight: 800;
          line-height: 1.25;
          color: var(--comic-ink);
          word-break: break-word;
        }
        .team-btn-foot {
          margin-top: auto;
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.5rem;
          font: 700 0.76rem 'Plus Jakarta Sans', system-ui, sans-serif;
          color: #475569;
        }
        .team-btn:hover .team-btn-foot { color: var(--comic-ink); }
        .team-btn-arrow {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 26px;
          height: 26px;
          border-radius: 50%;
          border: 2px solid var(--comic-ink);
          background: var(--comic-ink);
          color: var(--comic-yellow);
          flex-shrink: 0;
        }

        .teams-empty {
          padding: 2.5rem 1.5rem;
          text-align: center;
          background: var(--comic-paper);
          border-radius: 20px;
          color: var(--comic-ink);
        }
        .teams-empty h2, .teams-empty p { text-shadow: none; }

        /* ---- Team Details Modal ---- */
        .tm-overlay {
          position: fixed;
          inset: 0;
          z-index: 160;
          background: rgba(4, 9, 22, 0.76);
          backdrop-filter: blur(6px);
          -webkit-backdrop-filter: blur(6px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 1rem;
        }
        .tm-dialog {
          position: relative;
          width: min(100%, 780px);
          max-height: min(90vh, 860px);
          display: flex;
          flex-direction: column;
          background: var(--comic-paper);
          color: var(--comic-ink);
          border: 4px solid var(--comic-ink);
          box-shadow: 10px 10px 0 var(--comic-ink);
          border-radius: 22px;
          overflow: hidden;
        }
        .tm-dialog h2, .tm-dialog h3, .tm-dialog p { text-shadow: none; }

        .tm-header {
          padding: 1.25rem 1.35rem 1.15rem;
          background: var(--comic-yellow);
          border-bottom: 4px solid var(--comic-ink);
          display: flex;
          flex-direction: column;
          gap: 0.7rem;
        }
        .tm-header-row {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 0.9rem;
        }
        .tm-badges {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 0.5rem;
        }
        .tm-close {
          flex-shrink: 0;
          width: 40px;
          height: 40px;
          border-radius: 50%;
          border: 3px solid var(--comic-ink);
          box-shadow: 3px 3px 0 var(--comic-ink);
          background: #FFFFFF;
          color: var(--comic-ink);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: transform 0.14s ease, background-color 0.14s ease;
        }
        .tm-close:hover {
          background: var(--comic-red);
          color: #FFFFFF;
          transform: translate(-1px, -1px);
        }
        .tm-title {
          margin: 0;
          font-size: clamp(1.75rem, 4.5vw, 2.5rem);
          line-height: 1.05;
          color: var(--comic-ink);
          word-break: break-word;
        }
        .tm-meta {
          display: flex;
          flex-wrap: wrap;
          gap: 0.55rem;
        }
        .tm-meta-pill {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          padding: 0.34rem 0.75rem;
          background: #FFFFFF;
          color: var(--comic-ink);
          border: 2.5px solid var(--comic-ink);
          box-shadow: 2px 2px 0 var(--comic-ink);
          border-radius: 10px;
          font: 700 0.82rem 'Plus Jakarta Sans', system-ui, sans-serif;
        }

        .tm-body {
          padding: 1.25rem 1.35rem;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 0.9rem;
        }
        .tm-section-label {
          margin: 0 0 0.1rem;
          font: 800 0.78rem 'Plus Jakarta Sans', system-ui, sans-serif;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: #475569;
        }
        .tm-members {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr));
          gap: 0.9rem;
        }
        .tm-member {
          display: flex;
          flex-direction: column;
          gap: 0.65rem;
          padding: 1rem;
          background: #FFFFFF;
          border: 3px solid var(--comic-ink);
          box-shadow: 4px 4px 0 var(--comic-ink);
          border-radius: 16px;
        }
        .tm-member--lead {
          grid-column: 1 / -1;
          background: #FFFBEB;
          border-color: var(--comic-ink);
        }
        .tm-member-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.6rem;
        }
        .tm-member-identity {
          display: flex;
          align-items: center;
          gap: 0.65rem;
          min-width: 0;
        }
        .tm-avatar {
          flex-shrink: 0;
          width: 40px;
          height: 40px;
          border-radius: 50%;
          border: 2.5px solid var(--comic-ink);
          background: var(--comic-blue);
          color: #FFFFFF;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }
        .tm-member--lead .tm-avatar {
          background: var(--comic-red);
        }
        .tm-member-name {
          margin: 0;
          font: 800 1.05rem/1.2 'Plus Jakarta Sans', system-ui, sans-serif;
          color: var(--comic-ink);
          word-break: break-word;
        }
        .tm-role-tag {
          flex-shrink: 0;
          padding: 2px 9px;
          border-radius: 9999px;
          border: 2px solid var(--comic-ink);
          font: 800 0.68rem 'Plus Jakarta Sans', system-ui, sans-serif;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          background: #E2E8F0;
          color: var(--comic-ink);
        }
        .tm-role-tag--lead {
          background: var(--comic-red);
          color: #FFFFFF;
        }

        .tm-details {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr));
          gap: 0.5rem;
        }
        .tm-detail-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.5rem;
          padding: 0.5rem 0.65rem;
          background: #F8FAFC;
          border: 2px solid var(--comic-ink);
          border-radius: 10px;
          min-width: 0;
        }
        .tm-detail-link {
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
          font: 700 0.82rem 'Plus Jakarta Sans', system-ui, sans-serif;
          color: var(--comic-ink);
          text-decoration: none;
          min-width: 0;
          overflow: hidden;
        }
        .tm-detail-link span {
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .tm-detail-link:hover { color: var(--comic-blue); text-decoration: underline; }
        .tm-copy-btn {
          flex-shrink: 0;
          width: 28px;
          height: 28px;
          border-radius: 7px;
          border: 2px solid var(--comic-ink);
          background: #FFFFFF;
          color: var(--comic-ink);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
        }
        .tm-copy-btn:hover { background: var(--comic-yellow); }

        .tm-footer {
          padding: 0.9rem 1.35rem;
          background: #FFFFFF;
          border-top: 3px solid var(--comic-ink);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.75rem;
          flex-wrap: wrap;
        }
        .tm-nav-btn {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          min-height: 40px;
          padding: 0 0.95rem;
          border-radius: 9999px;
          border: 2.5px solid var(--comic-ink);
          box-shadow: 2px 2px 0 var(--comic-ink);
          background: var(--comic-yellow);
          color: var(--comic-ink);
          font: 800 0.82rem 'Plus Jakarta Sans', system-ui, sans-serif;
          cursor: pointer;
        }
        .tm-nav-btn:disabled {
          opacity: 0.4;
          cursor: not-allowed;
          background: #E2E8F0;
        }
        .tm-nav-btn:not(:disabled):hover {
          transform: translate(-1px, -1px);
          box-shadow: 4px 4px 0 var(--comic-ink);
        }

        @media (max-width: 600px) {
          .teams-controls { padding: 0.9rem; }
          .tm-header { padding: 1rem; }
          .tm-body { padding: 1rem; }
          .tm-footer { padding: 0.8rem 1rem; }
          .tm-member-head { flex-wrap: wrap; }
        }
        @media (prefers-reduced-motion: reduce) {
          .teams-back, .teams-filter-btn, .team-btn, .tm-close, .tm-nav-btn { transition: none; }
          .teams-back:hover, .team-btn:hover { transform: none; }
        }
      `}</style>

      <div className="container">
        <div className="teams-wrap">
          <button
            type="button"
            className="teams-back"
            onClick={() => {
              soundEngine.playUiClick();
              onBackHome();
            }}
          >
            <ArrowLeft size={16} strokeWidth={2.8} />
            Back to Home
          </button>

          <div style={{ textAlign: 'center', margin: '1.6rem 0 0.5rem' }}>
            <h1
              id="teams-title"
              className="font-comic"
              style={{
                margin: 0,
                fontSize: 'clamp(2.8rem, 7vw, 4.4rem)',
                lineHeight: 1,
                color: 'var(--comic-yellow)',
                textShadow: '4px 4px 0 var(--comic-ink)',
              }}
            >
              TEAMS
            </h1>
            <p
              style={{
                margin: '0.7rem auto 0',
                maxWidth: '58ch',
                fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
                fontSize: '1.02rem',
                fontWeight: 600,
                color: '#E2E8F0',
              }}
            >
              Click any team button below to view team member details, contact info, and college.
            </p>
            <ComicCameo
              className="teams-cameo"
              avatar={<CaptainAmerica compact interactive={false} />}
              bg="#1E3A8A"
              alt="Captain America holding his shield"
              name="CAP"
              quote={`${TEAMS.length} squads ready! Tap any team number!`}
              tilt={-3}
            />
          </div>

          {/* Summary Badges */}
          <div className="teams-stats">
            <span className="teams-stat teams-stat--yellow">
              <Users size={16} strokeWidth={2.6} />
              {TEAMS.length} Teams Registered
            </span>
            <span className="teams-stat">
              <User size={16} strokeWidth={2.6} />
              {TOTAL_TEAM_MEMBERS} Total Builders
            </span>
            <span className="teams-stat">
              <GraduationCap size={16} strokeWidth={2.6} />
              2nd &amp; 3rd Yr: {COUNT_SECOND_THIRD}
            </span>
            <span className="teams-stat">
              <GraduationCap size={16} strokeWidth={2.6} />
              1st Yr: {COUNT_FIRST}
            </span>
          </div>

          {/* Search & Year Filter Controls */}
          <div className="teams-controls comic-panel comic-dots" style={{ borderRadius: '18px' }}>
            <div className="teams-search-wrap">
              <Search size={18} strokeWidth={2.6} className="teams-search-icon" aria-hidden="true" />
              <input
                type="search"
                className="teams-search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search team number, team name, member, college, or roll no..."
                aria-label="Search teams"
              />
              {searchQuery && (
                <button
                  type="button"
                  className="teams-search-clear"
                  aria-label="Clear search"
                  onClick={() => {
                    soundEngine.playUiClick();
                    setSearchQuery('');
                  }}
                >
                  <X size={14} strokeWidth={3} />
                </button>
              )}
            </div>

            <div className="teams-filters" role="group" aria-label="Filter teams by year">
              {(
                [
                  { id: 'all', label: `All (${TEAMS.length})` },
                  { id: '2nd & 3rd Year', label: `2nd & 3rd Yr (${COUNT_SECOND_THIRD})` },
                  { id: '1st Year', label: `1st Yr (${COUNT_FIRST})` },
                ] as { id: YearFilter; label: string }[]
              ).map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  className="teams-filter-btn"
                  data-active={yearFilter === chip.id}
                  onClick={() => {
                    soundEngine.playUiClick();
                    setYearFilter(chip.id);
                  }}
                >
                  {chip.label}
                </button>
              ))}
            </div>
          </div>

          <p className="teams-count-note">
            Showing {filteredTeams.length} of {TEAMS.length} teams
          </p>

          {/* Team Number + Team Name Buttons Grid */}
          {filteredTeams.length > 0 ? (
            <div className="teams-grid">
              {filteredTeams.map((team) => {
                const isSenior = team.yearGroup === '2nd & 3rd Year';
                return (
                  <button
                    key={team.teamNumber}
                    type="button"
                    className="team-btn"
                    onClick={() => {
                      soundEngine.playUiClick();
                      setSelectedTeamNumber(team.teamNumber);
                    }}
                    onMouseEnter={() => soundEngine.playUiHover()}
                  >
                    <div className="team-btn-top">
                      <span
                        className={`comic-sticker team-num-badge ${isSenior ? 'team-num-badge--senior' : ''}`}
                      >
                        {team.teamNumber}
                      </span>
                      <span className="team-size-pill">
                        <Users size={12} strokeWidth={2.6} />
                        {team.members.length}
                      </span>
                    </div>

                    <span className="team-btn-name">{team.teamName}</span>

                    <div className="team-btn-foot">
                      <span>View members</span>
                      <span className="team-btn-arrow" aria-hidden="true">
                        <ChevronRight size={15} strokeWidth={3} />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="teams-empty comic-panel">
              <h2 className="font-comic" style={{ margin: 0, fontSize: '2rem' }}>
                NO MATCHING TEAMS
              </h2>
              <p style={{ margin: '0.5rem 0 1.2rem', fontWeight: 600 }}>
                Try searching with another team name, number, or member name.
              </p>
              <button
                type="button"
                className="teams-filter-btn"
                data-active="true"
                onClick={() => {
                  soundEngine.playUiClick();
                  setSearchQuery('');
                  setYearFilter('all');
                }}
              >
                Reset Filters
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Team Member Details Modal */}
      <AnimatePresence>
        {selectedTeam && (
          <motion.div
            className="tm-overlay"
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                soundEngine.playUiClick();
                setSelectedTeamNumber(null);
              }
            }}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="tm-dialog-title"
              className="tm-dialog"
              initial={reduceMotion ? false : { opacity: 0, scale: 0.94, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, scale: 0.94, y: 18 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="tm-header comic-dots">
                <div className="tm-header-row">
                  <div className="tm-badges">
                    <span
                      className={`comic-sticker team-num-badge ${
                        selectedTeam.yearGroup === '2nd & 3rd Year' ? 'team-num-badge--senior' : ''
                      }`}
                    >
                      {selectedTeam.teamNumber}
                    </span>
                    <span className="tm-meta-pill">
                      <Users size={14} strokeWidth={2.6} />
                      {selectedTeam.members.length} Members
                    </span>
                    <span className="tm-meta-pill">{selectedTeam.yearGroup}</span>
                  </div>
                  <button
                    type="button"
                    className="tm-close"
                    aria-label="Close team details"
                    onClick={() => {
                      soundEngine.playUiClick();
                      setSelectedTeamNumber(null);
                    }}
                  >
                    <X size={20} strokeWidth={3} />
                  </button>
                </div>

                <h2 id="tm-dialog-title" className="tm-title font-comic">
                  {selectedTeam.teamName}
                </h2>

                <div className="tm-meta">
                  <span className="tm-meta-pill">
                    <Building2 size={15} strokeWidth={2.5} />
                    {selectedTeam.college}
                  </span>
                  {selectedTeam.yearBranch && (
                    <span className="tm-meta-pill">
                      <GraduationCap size={15} strokeWidth={2.5} />
                      {selectedTeam.yearBranch}
                    </span>
                  )}
                </div>
              </div>

              <div className="tm-body">
                <p className="tm-section-label">Team Members</p>

                <div className="tm-members">
                  {selectedTeam.members.map((member, idx) => {
                    const isLead = member.role === 'Team Lead';
                    const hasContact = Boolean(member.email || member.phone || member.rollNumber);
                    const emailCopyKey = `${selectedTeam.teamNumber}-${idx}-email`;
                    const phoneCopyKey = `${selectedTeam.teamNumber}-${idx}-phone`;

                    return (
                      <div
                        key={`${selectedTeam.teamNumber}-${idx}-${member.name}`}
                        className={`tm-member ${isLead ? 'tm-member--lead' : ''}`}
                      >
                        <div className="tm-member-head">
                          <div className="tm-member-identity">
                            <span className="tm-avatar" aria-hidden="true">
                              <User size={19} strokeWidth={2.6} />
                            </span>
                            <h3 className="tm-member-name">{member.name}</h3>
                          </div>
                          <span className={`tm-role-tag ${isLead ? 'tm-role-tag--lead' : ''}`}>
                            {isLead ? 'Team Lead' : `Member ${idx + 1}`}
                          </span>
                        </div>

                        {hasContact && (
                          <div className="tm-details">
                            {member.email && (
                              <div className="tm-detail-row">
                                <a className="tm-detail-link" href={`mailto:${member.email}`} title={member.email}>
                                  <Mail size={15} strokeWidth={2.5} style={{ flexShrink: 0 }} />
                                  <span>{member.email}</span>
                                </a>
                                <button
                                  type="button"
                                  className="tm-copy-btn"
                                  aria-label={`Copy email for ${member.name}`}
                                  onClick={() => handleCopy(member.email!, emailCopyKey)}
                                >
                                  {copiedKey === emailCopyKey ? (
                                    <Check size={14} strokeWidth={3} color="#15803D" />
                                  ) : (
                                    <Copy size={13} strokeWidth={2.5} />
                                  )}
                                </button>
                              </div>
                            )}

                            {member.phone && (
                              <div className="tm-detail-row">
                                <a className="tm-detail-link" href={`tel:+91${member.phone}`}>
                                  <Phone size={15} strokeWidth={2.5} style={{ flexShrink: 0 }} />
                                  <span>{member.phone}</span>
                                </a>
                                <button
                                  type="button"
                                  className="tm-copy-btn"
                                  aria-label={`Copy phone number for ${member.name}`}
                                  onClick={() => handleCopy(member.phone!, phoneCopyKey)}
                                >
                                  {copiedKey === phoneCopyKey ? (
                                    <Check size={14} strokeWidth={3} color="#15803D" />
                                  ) : (
                                    <Copy size={13} strokeWidth={2.5} />
                                  )}
                                </button>
                              </div>
                            )}

                            {member.rollNumber && (
                              <div className="tm-detail-row">
                                <span className="tm-detail-link" style={{ cursor: 'default', textDecoration: 'none' }}>
                                  <IdCard size={15} strokeWidth={2.5} style={{ flexShrink: 0 }} />
                                  <span>{member.rollNumber}</span>
                                </span>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="tm-footer">
                <button
                  type="button"
                  className="tm-nav-btn"
                  disabled={selectedIndex <= 0}
                  onClick={() => {
                    soundEngine.playUiClick();
                    if (selectedIndex > 0) {
                      setSelectedTeamNumber(filteredTeams[selectedIndex - 1].teamNumber);
                    }
                  }}
                >
                  <ChevronLeft size={16} strokeWidth={3} />
                  Previous Team
                </button>

                <button
                  type="button"
                  className="tm-nav-btn"
                  style={{ background: '#FFFFFF' }}
                  onClick={() => {
                    soundEngine.playUiClick();
                    setSelectedTeamNumber(null);
                  }}
                >
                  Close
                </button>

                <button
                  type="button"
                  className="tm-nav-btn"
                  disabled={selectedIndex < 0 || selectedIndex >= filteredTeams.length - 1}
                  onClick={() => {
                    soundEngine.playUiClick();
                    if (selectedIndex >= 0 && selectedIndex < filteredTeams.length - 1) {
                      setSelectedTeamNumber(filteredTeams[selectedIndex + 1].teamNumber);
                    }
                  }}
                >
                  Next Team
                  <ChevronRight size={16} strokeWidth={3} />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
