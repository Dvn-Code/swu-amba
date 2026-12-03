import React, { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, ArrowRight, LayoutDashboard, LogIn, Lock } from 'lucide-react';
import { useApp } from '../context/AppContext';
import ambaEmblem from '../../Images/AMBA-Emblem-Favicon.png';

export default function Navbar() {
  const { currentUser, orgSettings } = useApp();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY || document.documentElement.scrollTop || 0;
      setScrolled(y > 18);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  const navItems = [
    { to: '/', label: 'Home', end: true },
    { to: '/about', label: 'About' },
    { to: '/events-postings', label: 'Postings & Events' },
    { to: '/officers', label: 'Officers' },
    { to: '/contact', label: 'Contact' },
  ];

  return (
    <>
      <header className={`pub-navbar ${scrolled ? 'scrolled' : ''}`}>
        <div className="container pub-nav-inner">
          <div className="pub-nav-left">
            <button
              type="button"
              className="mobile-menu-btn pub-mobile-trigger"
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((o) => !o)}
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>

            <Link to="/" className="brand-lockup" onClick={() => setMobileOpen(false)}>
              <div className="brand-crest">
                <img src={ambaEmblem} alt="SWU PHINMA Student Ambassadors Emblem" />
              </div>
              <div className="brand-name">
                <strong>SWU PHINMA</strong>
                <span>Student Ambassadors</span>
              </div>
            </Link>
          </div>

          <nav className="pub-nav-links" aria-label="Primary">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `pub-nav-link ${isActive ? 'active' : ''}`}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="pub-nav-actions">
            {currentUser ? (
              <button
                type="button"
                className="btn btn-dark btn-sm"
                onClick={() => navigate('/portal/dashboard')}
              >
                <LayoutDashboard size={15} />
                <span>Portal</span>
              </button>
            ) : (
              <Link to="/login" className="btn btn-outline btn-sm">
                <LogIn size={15} />
                <span>Portal Login</span>
              </Link>
            )}
            {orgSettings.recruitmentOpen ? (
              <Link to="/apply" className="btn btn-primary btn-sm">
                <span>Apply Now</span>
                <ArrowRight size={15} />
              </Link>
            ) : (
              <Link
                to="/apply"
                className="btn btn-ghost btn-sm"
                style={{ color: 'var(--ink-500)', whiteSpace: 'nowrap', fontSize: '0.78rem' }}
              >
                <Lock size={14} style={{ flexShrink: 0 }} />
                <span>Application for Ambassador is Closed</span>
              </Link>
            )}
          </div>

          <Link
            to={currentUser ? '/portal/dashboard' : '/login'}
            className="btn btn-primary btn-sm pub-mobile-quick-cta"
            onClick={() => setMobileOpen(false)}
          >
            {currentUser ? <LayoutDashboard size={14} /> : <LogIn size={14} />}
            <span>{currentUser ? 'Portal' : 'Login'}</span>
          </Link>
        </div>
      </header>

      <div
        className={`pub-drawer-backdrop ${mobileOpen ? 'open' : ''}`}
        onClick={() => setMobileOpen(false)}
        aria-hidden={!mobileOpen}
      />

      <aside
        className={`pub-mobile-drawer ${mobileOpen ? 'open' : ''}`}
        aria-label="Mobile Navigation"
        aria-hidden={!mobileOpen}
      >
        <div className="pub-drawer-header">
          <Link to="/" className="brand-lockup" onClick={() => setMobileOpen(false)}>
            <div className="brand-crest">
              <img src={ambaEmblem} alt="SWU PHINMA Student Ambassadors Emblem" />
            </div>
            <div className="brand-name">
              <strong>SWU PHINMA</strong>
              <span>Student Ambassadors</span>
            </div>
          </Link>
          <button
            type="button"
            className="pub-drawer-close"
            aria-label="Close navigation menu"
            onClick={() => setMobileOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        <nav className="pub-drawer-links" aria-label="Mobile Primary">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) => `pub-drawer-link ${isActive ? 'active' : ''}`}
            >
              <span>{item.label}</span>
              <ArrowRight size={15} className="pub-drawer-arrow" />
            </NavLink>
          ))}
        </nav>

        <div className="pub-drawer-footer">
          <Link
            to={currentUser ? '/portal/dashboard' : '/login'}
            className="btn btn-dark btn-block"
            onClick={() => setMobileOpen(false)}
          >
            {currentUser ? <LayoutDashboard size={15} /> : <LogIn size={15} />}
            <span>{currentUser ? 'Open Portal' : 'Portal Login'}</span>
          </Link>
          {orgSettings.recruitmentOpen ? (
            <Link
              to="/apply"
              className="btn btn-primary btn-block"
              onClick={() => setMobileOpen(false)}
            >
              <span>Apply Now</span>
              <ArrowRight size={15} />
            </Link>
          ) : (
            <Link
              to="/apply"
              className="btn btn-outline btn-block"
              style={{ textAlign: 'center', fontSize: '0.8rem' }}
              onClick={() => setMobileOpen(false)}
            >
              <Lock size={14} style={{ flexShrink: 0 }} />
              <span>Application for Ambassador is Closed</span>
            </Link>
          )}
        </div>
      </aside>
    </>
  );
}
