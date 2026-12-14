import React, { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Info, Send, ShieldCheck } from 'lucide-react';
import { EVENT_CONFIG } from '../data/eventConfig';
import { soundEngine } from '../utils/soundEngine';

interface MemberDetail {
  name: string;
  email: string;
  role: string;
}

interface FormErrors {
  teamName?: string;
  leaderName?: string;
  email?: string;
  phone?: string;
  college?: string;
  department?: string;
  members?: string[];
  submit?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[0-9+\-\s]{10,15}$/;

export const RegistrationForm: React.FC = () => {
  const [teamName, setTeamName] = useState('');
  const [leaderName, setLeaderName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [college, setCollege] = useState('');
  const [department, setDepartment] = useState('');
  const [teamSize, setTeamSize] = useState<number>(2);
  const [members, setMembers] = useState<MemberDetail[]>([{ name: '', email: '', role: '' }]);

  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedPayload, setSubmittedPayload] = useState<{
    mode: 'live' | 'preview';
    data: Record<string, unknown>;
  } | null>(null);

  useEffect(() => {
    const additionalCount = Math.max(0, teamSize - 1);
    setMembers((prev) => {
      const next: MemberDetail[] = [];
      for (let i = 0; i < additionalCount; i++) {
        next.push(prev[i] || { name: '', email: '', role: '' });
      }
      return next;
    });
  }, [teamSize]);

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (teamName.trim().length < 2) {
      next.teamName = 'Enter a squad / team name (at least 2 characters).';
    }
    if (leaderName.trim().length < 2) {
      next.leaderName = 'Enter the team leader full name.';
    }
    if (!EMAIL_RE.test(email.trim())) {
      next.email = 'Enter a valid team leader email address.';
    }
    const digitsOnly = phone.replace(/\D/g, '');
    if (!PHONE_RE.test(phone.trim()) || digitsOnly.length < 10) {
      next.phone = 'Enter a valid 10-digit contact phone number.';
    }
    if (college.trim().length < 3) {
      next.college = 'Enter your institution / college name.';
    }
    if (department.trim().length < 2) {
      next.department = 'Enter your department (e.g., CSE - AI).';
    }

    const memberErrors: string[] = [];
    members.forEach((m, idx) => {
      if (m.name.trim().length < 2) {
        memberErrors[idx] = `Enter full name for Member ${idx + 2}.`;
      } else if (m.email.trim() && !EMAIL_RE.test(m.email.trim())) {
        memberErrors[idx] = `Enter a valid email for Member ${idx + 2}.`;
      }
    });
    if (memberErrors.some(Boolean)) {
      next.members = memberErrors;
    }

    return next;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    soundEngine.playUiClick();

    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    const payload = {
      event: EVENT_CONFIG.eventName,
      theme: EVENT_CONFIG.themeDisplay,
      teamName: teamName.trim(),
      teamLeader: {
        name: leaderName.trim(),
        email: email.trim(),
        phone: phone.trim(),
      },
      college: college.trim(),
      department: department.trim(),
      teamSize,
      additionalMembers: members.map((m) => ({
        name: m.name.trim(),
        email: m.email.trim() || undefined,
        role: m.role.trim() || undefined,
      })),
      createdAt: new Date().toISOString(),
    };

    if (EVENT_CONFIG.registrationEndpoint) {
      setSubmitting(true);
      try {
        const res = await fetch(EVENT_CONFIG.registrationEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          throw new Error(`Registration endpoint returned status ${res.status}`);
        }
        setSubmittedPayload({ mode: 'live', data: payload });
      } catch (err) {
        setErrors({
          submit:
            err instanceof Error
              ? err.message
              : 'Unable to reach the configured registration endpoint.',
        });
      } finally {
        setSubmitting(false);
      }
    } else {
      setSubmittedPayload({ mode: 'preview', data: payload });
    }
  };

  const inputStyle = (hasError?: boolean): React.CSSProperties => ({
    width: '100%',
    padding: '0.78rem 0.95rem',
    background: 'rgba(7, 11, 16, 0.92)',
    border: `1px solid ${hasError ? '#FF1744' : 'rgba(0, 229, 255, 0.34)'}`,
    color: '#F8FAFC',
    fontSize: '0.92rem',
    outline: 'none',
  });

  const labelStyle: React.CSSProperties = {
    display: 'block',
    fontFamily: 'var(--font-mono)',
    fontSize: '0.72rem',
    fontWeight: 600,
    letterSpacing: '0.09em',
    color: '#CBD5E1',
    marginBottom: '0.4rem',
    textTransform: 'uppercase',
  };

  if (submittedPayload) {
    return (
      <div
        className="hud-panel"
        role="status"
        style={{
          padding: '2rem',
          borderColor: submittedPayload.mode === 'live' ? '#39FF14' : '#00E5FF',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
          <CheckCircle2
            size={28}
            color={submittedPayload.mode === 'live' ? '#39FF14' : '#00E5FF'}
          />
          <div>
            <div
              className="font-mono"
              style={{
                fontSize: '0.72rem',
                letterSpacing: '0.14em',
                color: submittedPayload.mode === 'live' ? '#39FF14' : '#00E5FF',
                fontWeight: 700,
              }}
            >
              {submittedPayload.mode === 'live'
                ? 'REGISTRATION TRANSMITTED'
                : 'VALIDATION COMPLETE // LOCAL CONFIRMATION PREVIEW'}
            </div>
            <h3 className="font-display" style={{ fontSize: '1.35rem', color: '#FFFFFF' }}>
              Squad Dossier Prepared: {teamName}
            </h3>
          </div>
        </div>

        <div
          style={{
            padding: '0.95rem 1rem',
            background: 'rgba(0, 229, 255, 0.08)',
            border: '1px solid rgba(0, 229, 255, 0.35)',
            marginBottom: '1.25rem',
            display: 'flex',
            gap: '0.65rem',
            alignItems: 'flex-start',
            fontSize: '0.88rem',
            color: '#E2E8F0',
          }}
        >
          <Info size={18} color="#00E5FF" style={{ flexShrink: 0, marginTop: '2px' }} />
          <span>
            {submittedPayload.mode === 'live'
              ? 'Your registration payload was delivered to the configured registration endpoint.'
              : 'All form fields passed frontend validation. No remote registration server is connected yet (EVENT_CONFIG.registrationEndpoint is null), so this entry has NOT been sent to an external database. Connect your API endpoint in src/data/eventConfig.ts to enable live submissions.'}
          </span>
        </div>

        <pre
          className="font-mono"
          style={{
            padding: '1rem',
            background: '#020B24',
            border: '1px solid rgba(0, 229, 255, 0.32)',
            fontSize: '0.74rem',
            color: '#00E5FF',
            overflowX: 'auto',
            marginBottom: '1.35rem',
          }}
        >
          {JSON.stringify(submittedPayload.data, null, 2)}
        </pre>

        <button
          type="button"
          onClick={() => setSubmittedPayload(null)}
          className="btn-cyber btn-cyber-cyan"
        >
          Edit or Register Another Squad
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="hud-panel"
      style={{
        padding: 'clamp(1.25rem, 3vw, 2.2rem)',
        borderColor: 'rgba(0, 229, 255, 0.38)',
      }}
    >
      <div
        className="font-mono"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.75rem',
          marginBottom: '1.35rem',
          paddingBottom: '0.85rem',
          borderBottom: '1px solid rgba(0, 229, 255, 0.2)',
          fontSize: '0.74rem',
          color: '#00E5FF',
          fontWeight: 700,
        }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
          <ShieldCheck size={16} />
          SQUAD REGISTRATION TERMINAL
        </span>
        <span style={{ color: '#CBD5E1' }}>FEE: {EVENT_CONFIG.registrationFeeDisplay}</span>
      </div>

      <div className="form-two-col" style={{ marginBottom: '1.1rem' }}>
        <div>
          <label htmlFor="teamName" style={labelStyle}>
            Team Name *
          </label>
          <input
            id="teamName"
            type="text"
            value={teamName}
            onChange={(e) => setTeamName(e.target.value)}
            placeholder="e.g., Neural Vanguard"
            style={inputStyle(Boolean(errors.teamName))}
          />
          {errors.teamName && (
            <p style={{ color: '#FF6B8B', fontSize: '0.78rem', marginTop: '0.3rem' }}>
              {errors.teamName}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="leaderName" style={labelStyle}>
            Team Leader Name *
          </label>
          <input
            id="leaderName"
            type="text"
            value={leaderName}
            onChange={(e) => setLeaderName(e.target.value)}
            placeholder="Full name"
            style={inputStyle(Boolean(errors.leaderName))}
          />
          {errors.leaderName && (
            <p style={{ color: '#FF6B8B', fontSize: '0.78rem', marginTop: '0.3rem' }}>
              {errors.leaderName}
            </p>
          )}
        </div>
      </div>

      <div className="form-two-col" style={{ marginBottom: '1.1rem' }}>
        <div>
          <label htmlFor="leaderEmail" style={labelStyle}>
            Leader Email *
          </label>
          <input
            id="leaderEmail"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="leader@college.edu"
            style={inputStyle(Boolean(errors.email))}
          />
          {errors.email && (
            <p style={{ color: '#FF6B8B', fontSize: '0.78rem', marginTop: '0.3rem' }}>
              {errors.email}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="leaderPhone" style={labelStyle}>
            Phone Number *
          </label>
          <input
            id="leaderPhone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="10-digit mobile number"
            style={inputStyle(Boolean(errors.phone))}
          />
          {errors.phone && (
            <p style={{ color: '#FF6B8B', fontSize: '0.78rem', marginTop: '0.3rem' }}>
              {errors.phone}
            </p>
          )}
        </div>
      </div>

      <div className="form-two-col" style={{ marginBottom: '1.1rem' }}>
        <div>
          <label htmlFor="college" style={labelStyle}>
            College / Institution *
          </label>
          <input
            id="college"
            type="text"
            value={college}
            onChange={(e) => setCollege(e.target.value)}
            placeholder="Vignan's Institute of Information Technology"
            style={inputStyle(Boolean(errors.college))}
          />
          {errors.college && (
            <p style={{ color: '#FF6B8B', fontSize: '0.78rem', marginTop: '0.3rem' }}>
              {errors.college}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="department" style={labelStyle}>
            Department *
          </label>
          <input
            id="department"
            type="text"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            placeholder="CSE (Artificial Intelligence)"
            style={inputStyle(Boolean(errors.department))}
          />
          {errors.department && (
            <p style={{ color: '#FF6B8B', fontSize: '0.78rem', marginTop: '0.3rem' }}>
              {errors.department}
            </p>
          )}
        </div>
      </div>

      <div className="form-two-col" style={{ marginBottom: '1.25rem' }}>
        <div>
          <label htmlFor="teamSize" style={labelStyle}>
            Team Size (2–4 Members) *
          </label>
          <select
            id="teamSize"
            value={teamSize}
            onChange={(e) => setTeamSize(Number(e.target.value))}
            style={inputStyle(false)}
          >
            <option value={2}>2 Members (Leader + 1)</option>
            <option value={3}>3 Members (Leader + 2)</option>
            <option value={4}>4 Members (Leader + 3)</option>
          </select>
        </div>

        <div>
          <label htmlFor="themeReadonly" style={labelStyle}>
            Official Theme
          </label>
          <input
            id="themeReadonly"
            type="text"
            value={EVENT_CONFIG.themeDisplay}
            readOnly
            style={{ ...inputStyle(false), color: '#00E5FF', fontWeight: 700 }}
          />
        </div>
      </div>

      <div
        style={{
          padding: '1rem',
          background: 'rgba(7, 11, 16, 0.78)',
          border: '1px solid rgba(0, 229, 255, 0.2)',
          marginBottom: '1.35rem',
        }}
      >
        <div
          className="font-mono"
          style={{ fontSize: '0.72rem', fontWeight: 700, color: '#00E5FF', marginBottom: '0.85rem' }}
        >
          ADDITIONAL TEAM MEMBER DETAILS ({members.length})
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {members.map((member, idx) => (
            <div
              key={idx}
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
                gap: '0.75rem',
              }}
            >
              <div>
                <label htmlFor={`member-name-${idx}`} style={labelStyle}>
                  Member {idx + 2} Name *
                </label>
                <input
                  id={`member-name-${idx}`}
                  type="text"
                  value={member.name}
                  onChange={(e) => {
                    const copy = [...members];
                    copy[idx] = { ...copy[idx], name: e.target.value };
                    setMembers(copy);
                  }}
                  placeholder={`Member ${idx + 2} full name`}
                  style={inputStyle(Boolean(errors.members?.[idx]))}
                />
              </div>
              <div>
                <label htmlFor={`member-email-${idx}`} style={labelStyle}>
                  Member {idx + 2} Email
                </label>
                <input
                  id={`member-email-${idx}`}
                  type="email"
                  value={member.email}
                  onChange={(e) => {
                    const copy = [...members];
                    copy[idx] = { ...copy[idx], email: e.target.value };
                    setMembers(copy);
                  }}
                  placeholder="Optional email"
                  style={inputStyle(false)}
                />
              </div>
              <div>
                <label htmlFor={`member-role-${idx}`} style={labelStyle}>
                  Squad Role
                </label>
                <input
                  id={`member-role-${idx}`}
                  type="text"
                  value={member.role}
                  onChange={(e) => {
                    const copy = [...members];
                    copy[idx] = { ...copy[idx], role: e.target.value };
                    setMembers(copy);
                  }}
                  placeholder="e.g., Agent Orchestrator"
                  style={inputStyle(false)}
                />
              </div>
              {errors.members?.[idx] && (
                <p style={{ color: '#FF6B8B', fontSize: '0.78rem', gridColumn: '1 / -1' }}>
                  {errors.members[idx]}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>

      {errors.submit && (
        <div
          role="alert"
          style={{
            padding: '0.8rem 1rem',
            marginBottom: '1rem',
            border: '1px solid #FF1744',
            background: 'rgba(255, 23, 68, 0.16)',
            color: '#FFE4E6',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontSize: '0.86rem',
          }}
        >
          <AlertTriangle size={16} color="#FF1744" />
          <span>{errors.submit}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="btn-cyber btn-cyber-red"
        style={{ width: '100%', paddingBlock: '1rem' }}
      >
        <Send size={16} />
        <span>{submitting ? 'Submitting Registration...' : 'Confirm Squad Registration'}</span>
      </button>
    </form>
  );
};
