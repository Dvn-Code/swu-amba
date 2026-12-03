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
  ChevronDown,
  ArrowRight,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DEMO_PASSWORD, ROLES } from '../../data/mockAccounts';
import ambaSealLogin from '../../../Images/AMBA_Seal_LOGIN.png';
import ambaBgLogin from '../../../Images/AMBA-BG-LOGIN.png';

export default function LoginPage() {
  const { users, orgSettings, login, quickLoginById } = useApp();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState(DEMO_PASSWORD);
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState(null);
  const [capsLockOn, setCapsLockOn] = useState(false);
  const [error, setError] = useState('');
  const [errorShakeKey, setErrorShakeKey] = useState(0);
  const [demoOpen, setDemoOpen] = useState(false);
  const sealStageRef = useRef(null);
  const cardRef = useRef(null);
  const bgPhotoRef = useRef(null);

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

  const handleKeyState = (e) => {
    if (typeof e.getModifierState === 'function') {
      setCapsLockOn(e.getModifierState('CapsLock'));
    }
  };

  const handleSealMove = (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    if (!window.matchMedia?.('(hover: hover)').matches) return;
    const stage = sealStageRef.current;
    if (!stage || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const rect = stage.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    const rotateY = nx * 20;
    const rotateX = -ny * 18;
    stage.style.transform = `perspective(700px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale(1.06)`;
    stage.classList.add('is-active');
  };

  const handleSealLeave = () => {
    const stage = sealStageRef.current;
    if (!stage) return;
    stage.style.transform = '';
    stage.classList.remove('is-active');
  };

  const handleCardMove = (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    if (!window.matchMedia?.('(hover: hover)').matches) return;
    const card = cardRef.current;
    if (!card || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    card.style.setProperty('--card-x', `${x.toFixed(1)}px`);
    card.style.setProperty('--card-y', `${y.toFixed(1)}px`);

    if (!focusedField) {
      const nx = x / rect.width - 0.5;
      const ny = y / rect.height - 0.5;
      const rotY = nx * 7;
      const rotX = -ny * 6;
      card.style.setProperty('--tilt-rx', `${rotX.toFixed(2)}deg`);
      card.style.setProperty('--tilt-ry', `${rotY.toFixed(2)}deg`);
    }
  };

  const handleCardLeave = () => {
    const card = cardRef.current;
    if (!card) return;
    card.style.setProperty('--tilt-rx', '0deg');
    card.style.setProperty('--tilt-ry', '0deg');
  };

  const handlePageMove = (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    if (!window.matchMedia?.('(hover: hover)').matches) return;
    const bg = bgPhotoRef.current;
    if (!bg || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const nx = e.clientX / window.innerWidth - 0.5;
    const ny = e.clientY / window.innerHeight - 0.5;
    bg.style.transform = `scale(1.08) translate3d(${(-nx * 18).toFixed(1)}px, ${(-ny * 14).toFixed(1)}px, 0)`;
  };

  const coreDemoAccounts = users.filter(
    (u) => u.status === 'Active' && (u.officerGroup === 'core' || u.role === ROLES.SUPER_ADMIN)
  );
  const ambassadorDemoAccounts = users
    .filter((u) => u.role === ROLES.AMBASSADOR && u.status === 'Active')
    .filter((u) => ['logistics.amba', 'events.amba', 'branding.amba', 'docs.amba', 'jm.madrigal'].includes(u.username));

  return (
    <div className="login-page page-transition" onPointerMove={handlePageMove}>
      {/* Full-Viewport Parallax Background Photo (Desktop & Mobile) */}
      <div className="login-bg-stage" aria-hidden="true">
        <img ref={bgPhotoRef} src={ambaBgLogin} alt="" className="login-bg-photo" />
        <div className="login-bg-scrim" />
      </div>

      {/* Levitating Spatial Stage */}
      <div className={`login-float-stage ${focusedField ? 'is-steady' : ''}`}>
        {/* Detached Floating Glass Top Bar */}
        <div className="login-floating-dock stagger-item" style={{ '--stagger': 0 }}>
          <Link to="/" className="login-dock-pill">
            <ArrowLeft size={14} />
            <span>Back to Website</span>
          </Link>
          <span className="login-dock-pill login-dock-pass">
            <KeyRound size={12} />
            <span>Demo: {DEMO_PASSWORD}</span>
          </span>
        </div>

        {/* Centered Levitating Interactive Glass Card */}
        <div
          ref={cardRef}
          className={`login-form-panel ${focusedField ? 'is-form-active' : ''}`}
          onPointerMove={handleCardMove}
          onPointerLeave={handleCardLeave}
        >
          <div className="login-card-border-beam" aria-hidden="true" />
          <div className="login-card-surface">
            <div className="login-card-ribbon" aria-hidden="true" />
            <div className="login-card-glow" aria-hidden="true" />

            <div className="login-card-inner">
              {/* Official Seal & Portal Title */}
              <div className="login-card-brand stagger-item" style={{ '--stagger': 0.4 }}>
                <div
                  ref={sealStageRef}
                  className="login-seal-stage"
                  onPointerMove={handleSealMove}
                  onPointerLeave={handleSealLeave}
                >
                  <img
                    src={ambaSealLogin}
                    alt="Southwestern University PHINMA Student Ambassadors Official Seal"
                    className="login-seal-img"
                  />
                </div>
                <span className="section-eyebrow" style={{ marginBottom: 4 }}>Official Member Portal</span>
                <h1 className="login-card-title">Member Sign In</h1>
              </div>

          {matchedAccount && (
            <div className="login-identity-chip page-transition">
              <div className="avatar-circle" style={{ width: 34, height: 34, fontSize: '0.74rem' }}>
                {matchedAccount.avatarImage ? (
                  <img src={matchedAccount.avatarImage} alt={matchedAccount.fullName} />
                ) : (
                  matchedAccount.initials
                )}
              </div>
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: '0.84rem', color: 'var(--ink-950)', lineHeight: 1.2 }}>
                  {matchedAccount.fullName}
                </div>
                <div className="text-muted" style={{ fontSize: '0.72rem' }}>
                  {matchedAccount.position}
                </div>
              </div>
              <span className="badge badge-maroon">Verified</span>
            </div>
          )}

        <form onSubmit={handleSubmit} className="stagger-item" style={{ '--stagger': 1.2, marginBottom: 18 }}>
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

          <div className="login-cta-stack">
            <button type="submit" className="btn btn-primary btn-lg btn-block">
              <Lock size={16} />
              <span>Sign In to Portal</span>
            </button>
            {orgSettings.recruitmentOpen && (
              <Link to="/apply" className="btn btn-outline btn-block">
                <span>Apply as Ambassador</span>
                <ArrowRight size={15} />
              </Link>
            )}
          </div>
        </form>

        {/* Collapsible Quick Demo Accounts */}
        <button
          type="button"
          className={`login-demo-toggle ${demoOpen ? 'is-open' : ''}`}
          onClick={() => setDemoOpen((o) => !o)}
          aria-expanded={demoOpen}
        >
          <span className="flex-gap" style={{ gap: 7 }}>
            <Sparkles size={14} className="text-maroon" />
            <span>Quick Demo Accounts ({coreDemoAccounts.length + ambassadorDemoAccounts.length})</span>
          </span>
          <ChevronDown size={16} />
        </button>

        {demoOpen && (
          <div className="login-demo-section page-transition">
            <div className="flex-between" style={{ marginBottom: 8 }}>
              <span style={{ fontSize: '0.74rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--maroon-800)', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Shield size={13} /> CORE Officers
              </span>
            </div>
            <div className="demo-account-grid" style={{ marginBottom: 14 }}>
              {coreDemoAccounts.map((acc) => (
                <button
                  key={acc.id}
                  type="button"
                  className="demo-account-btn"
                  onClick={() => handleQuickDemo(acc.id)}
                >
                  <strong>{acc.position} {acc.role === ROLES.SUPER_ADMIN ? '(Super Admin)' : '(Admin)'}</strong>
                  <span>{acc.fullName}</span>
                </button>
              ))}
            </div>

            <div style={{ fontSize: '0.74rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--ink-800)', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Users size={13} /> Committee Ambassadors
            </div>
            <div className="demo-account-grid">
              {ambassadorDemoAccounts.map((acc) => (
                <button
                  key={acc.id}
                  type="button"
                  className="demo-account-btn"
                  onClick={() => handleQuickDemo(acc.id)}
                >
                  <strong>{acc.position}</strong>
                  <span>{acc.fullName} • {acc.username}</span>
                </button>
              ))}
            </div>
          </div>
        )}

              <div className="login-card-foot">
                <span className="flex-gap" style={{ gap: 6 }}>
                  <span className="live-indicator" />
                  <span>SWU PHINMA • {orgSettings.academicYear}</span>
                </span>
                <span>Secure Portal</span>
              </div>
            </div>
          </div>
        </div>

        {/* Breathing Ground Shadow Beneath the Levitating Card */}
        <div className="login-float-shadow" aria-hidden="true" />
      </div>
    </div>
  );
}
