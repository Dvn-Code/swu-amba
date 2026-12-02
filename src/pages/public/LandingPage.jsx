import React, { useRef, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  MapPin,
  Package,
  Sparkles,
  Camera,
  Users,
  ChevronDown,
} from 'lucide-react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import Modal from '../../components/Modal';
import PhotoPlaceholder from '../../components/PhotoPlaceholder';
import HeroKineticCanvas from '../../components/HeroKineticCanvas';
import { Reveal, TiltCard } from '../../components/MotionPrimitives';
import { useApp } from '../../context/AppContext';
import ambaHorizontal from '../../../Images/AMBA_Horizontal.png';

const COMMITTEE_ICONS = {
  logistics: Package,
  events: Calendar,
  'branding-content': Sparkles,
  documentation: Camera,
};

export default function LandingPage() {
  const { events, committees, orgSettings } = useApp();
  const [activeEvent, setActiveEvent] = useState(null);
  const logoStageRef = useRef(null);
  const heroSectionRef = useRef(null);

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);

    const updateHeroScroll = () => {
      const hero = heroSectionRef.current;
      if (!hero) return;
      const y = window.scrollY || document.documentElement.scrollTop || 0;
      const vh = window.innerHeight || 1;
      const progress = Math.min(1, Math.max(0, y / (vh * 0.85)));
      hero.style.setProperty('--hero-progress', progress.toFixed(4));
    };
    updateHeroScroll();
    window.addEventListener('scroll', updateHeroScroll, { passive: true });
    window.addEventListener('resize', updateHeroScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateHeroScroll);
      window.removeEventListener('resize', updateHeroScroll);
    };
  }, []);

  const scrollToContent = () => {
    const target = document.getElementById('showcase');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.scrollTo({ top: window.innerHeight, behavior: 'smooth' });
    }
  };

  // Showcase recent / highlight events (completed & ongoing first, then newest)
  const recentShowcaseEvents = [...events]
    .sort((a, b) => {
      const rank = (s) => (s === 'Completed' ? 0 : s === 'Ongoing' ? 1 : 2);
      return rank(a.status) - rank(b.status) || b.date.localeCompare(a.date);
    })
    .slice(0, 3);

  const upcomingEvents = events.filter((e) => e.status !== 'Completed').slice(0, 3);
  const committeeName = (id) => committees.find((c) => c.id === id)?.shortName || id;

  // Magnetic 3D perspective + live specular sheen tracking across the whole hero
  const handleHeroMove = (e) => {
    const stage = logoStageRef.current;
    if (!stage || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    const rotateY = nx * 13;
    const rotateX = -ny * 10;
    const shiftX = nx * 22;
    const shiftY = ny * 16;

    stage.style.transform = `perspective(1100px) translate3d(${shiftX.toFixed(1)}px, ${shiftY.toFixed(1)}px, 0) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale(1.025)`;
    stage.classList.add('is-active');
  };

  const handleHeroLeave = () => {
    const stage = logoStageRef.current;
    if (!stage) return;
    stage.style.transform = '';
    stage.classList.remove('is-active');
  };

  return (
    <div className="landing-page-root">
      <Navbar />

      {/* Full-Viewport Sticky Hero featuring AMBA_Horizontal.png — fills screen below persistent navbar */}
      <section
        ref={heroSectionRef}
        className="hero-section hero-fullscreen"
        onPointerMove={handleHeroMove}
        onPointerLeave={handleHeroLeave}
      >
        <HeroKineticCanvas />
        <div className="hero-orb hero-orb-1" aria-hidden="true" />
        <div className="hero-orb hero-orb-2" aria-hidden="true" />

        <div className="container hero-banner-inner">
          <div className="hero-banner-reveal" style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
            <div ref={logoStageRef} className="hero-banner-visual">
              <img
                src={ambaHorizontal}
                alt="Southwestern University PHINMA Student Ambassadors"
                className="hero-banner-img"
              />
            </div>
          </div>
        </div>

        <button
          type="button"
          className="hero-scroll-cue"
          onClick={scrollToContent}
          aria-label="Scroll down to explore"
        >
          <ChevronDown size={22} />
        </button>
      </section>

      {/* Scroll-Revealed Content Curtain Sheet */}
      <div className="landing-content-sheet">
        {/* Floating Photo Showcase Section */}
        <section id="showcase" className="pub-section pub-section-tinted">
        <div className="container">
          <Reveal className="flex-between" style={{ marginBottom: 30 }}>
            <div>
              <span className="section-eyebrow">Campus Presence</span>
              <h2 className="section-heading">Ambassadors in Action</h2>
            </div>
            <Link to="/about" className="btn btn-outline">
              <span>About Us</span> <ArrowRight size={15} />
            </Link>
          </Reveal>

          <div className="showcase-collage-grid">
            <Reveal direction="left" delay={60} className="showcase-collage-main">
              <div className="float-slot-1" style={{ height: '100%' }}>
                <TiltCard maxTilt={4} style={{ height: '100%' }}>
                  <PhotoPlaceholder
                    className="photo-slot-hero"
                    tag="HERO ORGANIZATION PHOTO"
                    title="SWU PHINMA Student Ambassadors in Action"
                    dimensions="1200 × 750 px"
                  />
                </TiltCard>
              </div>
            </Reveal>

            <Reveal direction="right" delay={180}>
              <div className="float-slot-2" style={{ height: '100%' }}>
                <TiltCard maxTilt={5} style={{ height: '100%' }}>
                  <PhotoPlaceholder
                    className="photo-slot-sub"
                    tag="CAMPUS TOURS"
                    title="Urgello Campus Welcome Team"
                    dimensions="600 × 450 px"
                  />
                </TiltCard>
              </div>
            </Reveal>

            <Reveal direction="right" delay={300}>
              <div className="float-slot-3" style={{ height: '100%' }}>
                <TiltCard maxTilt={5} style={{ height: '100%' }}>
                  <PhotoPlaceholder
                    className="photo-slot-sub"
                    tag="EVENTS & PROTOCOL"
                    title="Institutional Summits"
                    dimensions="600 × 450 px"
                  />
                </TiltCard>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Four Committees Section */}
      <section className="pub-section">
        <div className="container">
          <Reveal className="flex-between" style={{ marginBottom: 30 }}>
            <div>
              <span className="section-eyebrow">Structure</span>
              <h2 className="section-heading">Committees</h2>
            </div>
          </Reveal>

          <div className="grid-4">
            {committees.map((comm, i) => {
              const Icon = COMMITTEE_ICONS[comm.id] || Users;
              return (
                <Reveal key={comm.id} direction="up" delay={i * 100} style={{ display: 'flex' }}>
                  <div
                    className="card card-hover"
                    style={{ display: 'flex', flexDirection: 'column', gap: 14, width: '100%' }}
                  >
                    <div className="flex-between">
                      <div className="stat-card-icon">
                        <Icon size={19} />
                      </div>
                      <span className="badge badge-neutral">{comm.code}</span>
                    </div>
                    <div>
                      <h3 style={{ fontSize: '1.04rem', marginBottom: 4 }}>{comm.name}</h3>
                      <p className="text-muted" style={{ fontSize: '0.84rem' }}>{comm.tagline}</p>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Recent Events Showcase */}
      <section className="pub-section pub-section-tinted">
        <div className="container">
          <Reveal className="flex-between" style={{ marginBottom: 30 }}>
            <div>
              <span className="section-eyebrow">Highlights</span>
              <h2 className="section-heading">Recent Events Showcase</h2>
            </div>
            <Link to="/events-postings" className="btn btn-dark">
              <span>All Events</span> <ArrowRight size={15} />
            </Link>
          </Reveal>

          <div className="grid-3">
            {recentShowcaseEvents.map((ev, i) => (
              <Reveal key={ev.id} direction="scale" delay={i * 110} style={{ display: 'flex' }}>
                <TiltCard maxTilt={3.5} style={{ width: '100%', display: 'flex' }}>
                  <div
                    className={`card card-hover ${i === 0 ? 'card-dark' : ''}`}
                    onClick={() => setActiveEvent(ev)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setActiveEvent(ev);
                      }
                    }}
                    style={{
                      width: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 14,
                      cursor: 'pointer',
                    }}
                  >
                    <PhotoPlaceholder
                      className="photo-slot-event"
                      variant={i === 0 ? 'dark' : 'light'}
                      tag={ev.category}
                      title={ev.title}
                      dimensions="800 × 520 px"
                    />
                    <div className="flex-between">
                      <span
                        className={`badge ${
                          i === 0
                            ? 'badge-dark-glass'
                            : ev.status === 'Ongoing'
                            ? 'badge-maroon'
                            : ev.status === 'Completed'
                            ? 'badge-black'
                            : 'badge-maroon-soft'
                        }`}
                      >
                        {ev.status === 'Ongoing' && <span className="live-indicator live-indicator-light" />}
                        {ev.status}
                      </span>
                      <span style={{ fontSize: '0.76rem', opacity: 0.72 }}>{ev.date}</span>
                    </div>
                    <h3 style={{ fontSize: '1.06rem', lineHeight: 1.28 }}>{ev.title}</h3>
                    <div
                      style={{
                        marginTop: 'auto',
                        paddingTop: 10,
                        borderTop: i === 0 ? '1px solid rgba(255,255,255,0.12)' : '1px solid var(--ink-100)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 10,
                        fontSize: '0.78rem',
                        opacity: i === 0 ? 0.82 : 0.72,
                      }}
                    >
                      <span className="flex-gap" style={{ gap: 5 }}>
                        <MapPin size={13} /> {ev.location}
                      </span>
                      <span className="flex-gap" style={{ gap: 4, whiteSpace: 'nowrap' }}>
                        <Users size={13} /> {ev.assignedCount}
                      </span>
                    </div>
                  </div>
                </TiltCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Upcoming Events Preview */}
      <section className="pub-section">
        <div className="container">
          <Reveal className="flex-between" style={{ marginBottom: 30 }}>
            <div>
              <span className="section-eyebrow">Calendar</span>
              <h2 className="section-heading">Upcoming Activities</h2>
            </div>
            <Link to="/events-postings" className="btn btn-outline">
              <span>View All</span> <ArrowRight size={15} />
            </Link>
          </Reveal>

          <div className="grid-3">
            {upcomingEvents.map((ev, i) => (
              <Reveal key={ev.id} direction="up" delay={i * 110} style={{ display: 'flex' }}>
                <div className="card card-hover" style={{ display: 'flex', flexDirection: 'column', gap: 12, width: '100%' }}>
                  <div className="flex-between">
                    <span className="badge badge-maroon-soft">{ev.category}</span>
                    <span className={`badge ${ev.status === 'Ongoing' ? 'badge-maroon' : 'badge-neutral'}`}>
                      {ev.status === 'Ongoing' && <span className="live-indicator live-indicator-light" />}
                      {ev.status}
                    </span>
                  </div>
                  <h3 style={{ fontSize: '1.05rem' }}>{ev.title}</h3>
                  <div style={{ marginTop: 'auto', paddingTop: 12, borderTop: '1px solid var(--ink-100)', display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.8rem', color: 'var(--ink-700)' }}>
                    <div className="flex-gap"><Calendar size={14} className="text-maroon" /> {ev.date} • {ev.time}</div>
                    <div className="flex-gap"><MapPin size={14} className="text-maroon" /> {ev.location}</div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Compact CTA Strip */}
      <section className="pub-section" style={{ paddingTop: 10 }}>
        <div className="container">
          <Reveal direction="scale">
            <div className="cta-strip">
              <div>
                <span className="badge badge-dark-glass" style={{ marginBottom: 10 }}>
                  <span className="live-indicator live-indicator-light" />
                  {orgSettings.recruitmentOpen ? 'Applications Open' : 'Recruitment Closed'}
                </span>
                <h2 style={{ fontSize: 'clamp(1.45rem, 2.4vw, 1.9rem)' }}>
                  Join the SWU PHINMA Student Ambassadors
                </h2>
              </div>
              <Link to={orgSettings.recruitmentOpen ? '/apply' : '/contact'} className="btn btn-white btn-lg">
                <span>{orgSettings.recruitmentOpen ? 'Apply Now' : 'Contact Office'}</span>
                <ArrowRight size={17} />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

        <Footer />
      </div>

      <Modal
        isOpen={Boolean(activeEvent)}
        onClose={() => setActiveEvent(null)}
        title={activeEvent?.title || ''}
        subtitle={activeEvent ? `${activeEvent.date} • ${activeEvent.time} • ${activeEvent.location}` : ''}
        footer={
          <button type="button" className="btn btn-dark" onClick={() => setActiveEvent(null)}>
            Close
          </button>
        }
      >
        {activeEvent && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="flex-gap">
              <span className="badge badge-maroon">{activeEvent.category}</span>
              <span className="badge badge-neutral">{activeEvent.status}</span>
              <span className="badge badge-outline">{activeEvent.assignedCount} Ambassadors</span>
            </div>
            <p>{activeEvent.summary}</p>
            <div className="card" style={{ background: 'var(--ink-50)' }}>
              <strong style={{ display: 'block', marginBottom: 6, fontSize: '0.86rem' }}>Highlights & Briefing</strong>
              <p className="text-muted" style={{ fontSize: '0.88rem' }}>{activeEvent.details}</p>
            </div>
            <div className="flex-gap">
              {activeEvent.committees.map((cid) => (
                <span key={cid} className="badge badge-maroon-soft">{committeeName(cid)}</span>
              ))}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
