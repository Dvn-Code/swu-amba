import React, { useState, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Lock,
  ArrowLeft,
  Shield,
  Users,
  Sparkles,
  AlertCircle,
  Mail,
  KeyRound,
  Eye,
  EyeOff,
  CheckCircle2,
  X,
} from 'lucide-react';
import HeroKineticCanvas from '../../components/HeroKineticCanvas';
import { useApp } from '../../context/AppContext';
import { DEMO_PASSWORD, ROLES } from '../../data/mockAccounts';
import ambaSealLogin from '../../../Images/AMBA_Seal_LOGIN.png';

export default function LoginPage() {
  const { users, login, quickLoginById } = useApp();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState(DEMO_PASSWORD);
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState(null);
  const [capsLockOn, setCapsLockOn] = useState(false);
  const [error, setError] = useState('');
  const [errorShakeKey, setErrorShakeKey] = useState(0);

  const sealStageRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/portal/dashboard';

  // Live check whether typed email/username matches an active account
  const normalizedId = identifier.trim().toLowerCase();
  const matchedAccount = normalizedId
    ? users.find(
        (u) =>
          u.status === 'Active' &&
          (u.email.toLowerCase() === normalizedId || u.username.toLowerCase() === normalizedId)
      )
    : null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    const result = login(identifier, password);
    if (!result.ok) {
      setError(result.error);
      setErrorShakeKey((k) => k + 1);
      return;
    }
    navigate(redirectTo, { replace: true });
  };

  const handleQuickDemo = (userId) => {
    setError('');
    if (quickLoginById(userId)) {
      navigate('/portal/dashboard', { replace: true });
    }
  };

  const handlePanelMove = (e) => {
    const stage = sealStageRef.current;
    if (!stage || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    const rotateY = nx * 16;
    const rotateX = -ny * 14;
    const shiftX = nx * 20;
    const shiftY = ny * 18;

    stage.style.transform = `perspective(1000px) translate3d(${shiftX.toFixed(1)}px, ${shiftY.toFixed(1)}px, 0) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale(1.03)`;
    stage.classList.add('is-active');
  };

  const handlePanelLeave = () => {
    const stage = sealStageRef.current;
    if (!stage) return;
    stage.style.transform = '';
    stage.classList.remove('is-active');
  };

  const handleKeyState = (e) => {
    if (typeof e.getModifierState === 'function') {
      setCapsLockOn(e.getModifierState('CapsLock'));
    }
  };

  const coreDemoAccounts = users.filter(
    (u) => u.status === 'Active' && (u.officerGroup === 'core' || u.role === ROLES.SUPER_ADMIN)
  );
  const ambassadorDemoAccounts = users
    .filter((u) => u.role === ROLES.AMBASSADOR && u.status === 'Active')
    .filter((u) => ['logistics.amba', 'events.amba', 'branding.amba', 'docs.amba', 'jm.madrigal'].includes(u.username));

  return (
    <div className="login-page page-transition">
      {/* Pure-Visual Brand Panel with AMBA_Seal_LOGIN.png (Zero text) */}
      <div
        className="login-brand-panel"
        onPointerMove={handlePanelMove}
        onPointerLeave={handlePanelLeave}
      >
        <HeroKineticCanvas />
        <div className="hero-banner-reveal" style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
          <div ref={sealStageRef} className="login-seal-stage">
            <img
              src={ambaSealLogin}
              alt="Southwestern University PHINMA Student Ambassadors Official Seal"
              className="login-seal-img"
            />
          </div>
        </div>
      </div>

      {/* Interactive Sign-In Panel */}
      <div className="login-form-panel">
        <div className="flex-between stagger-item" style={{ '--stagger': 0, marginBottom: 18 }}>
          <Link to="/" className="btn btn-ghost btn-sm" style={{ paddingLeft: 4 }}>
            <ArrowLeft size={15} /> <span>Back to Website</span>
          </Link>
          <span className="badge badge-maroon-soft">Demo Pass: {DEMO_PASSWORD}</span>
        </div>

        <span className="section-eyebrow stagger-item" style={{ '--stagger': 0.5 }}>Portal Access</span>
        <h2 className="stagger-item" style={{ '--stagger': 1.1, fontSize: '1.8rem', marginBottom: 22 }}>
          Sign In
        </h2>

        <form onSubmit={handleSubmit} className="stagger-item" style={{ '--stagger': 1.8, marginBottom: 24 }}>
          {/* Interactive Floating-Label Email / Username Field */}
          <div className="pro-field">
            <div
              className={`pro-field-shell ${focusedField === 'identifier' ? 'is-focused' : ''} ${
                identifier ? 'is-filled' : ''
              } ${error ? 'is-error' : ''}`}
            >
              <span className="pro-field-icon">
                <Mail size={17} />
              </span>
              <input
                id="identifier"
                type="text"
                className="pro-field-input"
                required
                autoComplete="username"
                value={identifier}
                onFocus={() => setFocusedField('identifier')}
                onBlur={() => setFocusedField(null)}
                onChange={(e) => {
                  setIdentifier(e.target.value);
                  if (error) setError('');
                }}
              />
              <label htmlFor="identifier" className="pro-field-label">
                SWU Email or Username
              </label>

              <div className="pro-field-actions">
                {matchedAccount && (
                  <span className="pro-field-match-pill" title={`Matched ${matchedAccount.fullName}`}>
                    <CheckCircle2 size={12} />
                    {matchedAccount.position}
                  </span>
                )}
                {identifier && (
                  <button
                    type="button"
                    className="pro-field-action-btn"
                    onClick={() => setIdentifier('')}
                    aria-label="Clear email or username"
                  >
                    <X size={15} />
                  </button>
                )}
              </div>
              <span className="pro-field-bar" aria-hidden="true" />
            </div>
            <div className="pro-field-hint">
              <span>
                {matchedAccount
                  ? `Signing in as ${matchedAccount.fullName}`
                  : 'Try president@swu.edu.ph or events.amba'}
              </span>
            </div>
          </div>

          {/* Interactive Floating-Label Password Field */}
          <div className="pro-field">
            <div
              className={`pro-field-shell ${focusedField === 'password' ? 'is-focused' : ''} ${
                password ? 'is-filled' : ''
              } ${error ? 'is-error' : ''}`}
            >
              <span className="pro-field-icon">
                <KeyRound size={17} />
              </span>
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                className="pro-field-input"
                required
                autoComplete="current-password"
                value={password}
                onFocus={() => setFocusedField('password')}
                onBlur={() => setFocusedField(null)}
                onKeyUp={handleKeyState}
                onKeyDown={handleKeyState}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError('');
                }}
              />
              <label htmlFor="password" className="pro-field-label">
                Password
              </label>

              <div className="pro-field-actions">
                <button
                  type="button"
                  className="pro-field-action-btn"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              <span className="pro-field-bar" aria-hidden="true" />
            </div>
            {capsLockOn && (
              <div className="pro-field-hint" style={{ color: 'var(--maroon-700)', fontWeight: 600 }}>
                <span>Caps Lock is active</span>
              </div>
            )}
          </div>

          {error && (
            <div
              key={errorShakeKey}
              role="alert"
              className="error-shake"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '10px 14px',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--maroon-100)',
                color: 'var(--maroon-900)',
                fontSize: '0.84rem',
                fontWeight: 600,
                marginBottom: 16,
              }}
            >
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          <button type="submit" className="btn btn-primary btn-lg btn-block">
            <Lock size={16} />
            <span>Sign In to Portal</span>
          </button>
        </form>

        {/* One-Click Demo Accounts */}
        <div className="stagger-item" style={{ '--stagger': 3, borderTop: '1px solid var(--ink-200)', paddingTop: 18 }}>
          <div className="flex-between" style={{ marginBottom: 8 }}>
            <span style={{ fontSize: '0.76rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--maroon-800)', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Shield size={13} /> CORE Officers
            </span>
          </div>
          <div className="demo-account-grid" style={{ marginBottom: 14 }}>
            {coreDemoAccounts.map((acc, idx) => (
              <button
                key={acc.id}
                type="button"
                className="demo-account-btn stagger-item"
                style={{ '--stagger': 3.3 + idx * 0.4 }}
                onClick={() => handleQuickDemo(acc.id)}
              >
                <strong>{acc.position} {acc.role === ROLES.SUPER_ADMIN ? '(Super Admin)' : '(Admin)'}</strong>
                <span>{acc.fullName}</span>
              </button>
            ))}
          </div>

          <div style={{ fontSize: '0.76rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--ink-800)', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Users size={13} /> Committee Ambassadors
          </div>
          <div className="demo-account-grid">
            {ambassadorDemoAccounts.map((acc, idx) => (
              <button
                key={acc.id}
                type="button"
                className="demo-account-btn stagger-item"
                style={{ '--stagger': 4.8 + idx * 0.4 }}
                onClick={() => handleQuickDemo(acc.id)}
              >
                <strong>{acc.position}</strong>
                <span>{acc.fullName} • {acc.username}</span>
              </button>
            ))}
          </div>

          <p className="text-muted" style={{ fontSize: '0.78rem', marginTop: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
            <Sparkles size={13} /> New applicant? <Link to="/apply" className="text-maroon" style={{ fontWeight: 700 }}>Apply as Ambassador</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
