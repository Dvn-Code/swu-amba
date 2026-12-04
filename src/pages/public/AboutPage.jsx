import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ShieldCheck,
  Layers,
  Award,
  Users,
  Package,
  Calendar,
  Sparkles,
  Camera,
  Clock,
  Compass,
  Target,
} from 'lucide-react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import HeroKineticCanvas from '../../components/HeroKineticCanvas';
import InteractivePhotoStage from '../../components/InteractivePhotoStage';
import LeadershipHexChart from '../../components/LeadershipHexChart';
import { Reveal } from '../../components/MotionPrimitives';
import { useApp } from '../../context/AppContext';
import ambaEmblem from '../../../Images/AMBA-Emblem.png';
import testPersonImg from '../../../Images/TEST-PERSON.png';

const COMMITTEE_ICONS = {
  logistics: Package,
  events: Calendar,
  'branding-content': Sparkles,
  documentation: Camera,
};

const HIERARCHY_PANELS = [
  {
    id: 'probationary',
    tier: '01',
    topLabel: 'PROBATIONARY',
    bottomLabel: 'STUDENT AMBASSADOR',
    hoverText: 'NEWLY INDUCTED',
    detail: 'Protocol onboarding & campus service.',
    portrait: testPersonImg,
  },
  {
    id: 'junior',
    tier: '02',
    topLabel: 'JUNIOR',
    bottomLabel: 'STUDENT AMBASSADOR',
    hoverText: 'TRAINED DELEGATE',
    detail: 'Guided campus tours & active shifts.',
    portrait: testPersonImg,
  },
  {
    id: 'full',
    tier: '03',
    topLabel: '',
    bottomLabel: 'STUDENT AMBASSADOR',
    hoverText: 'COBRA STANDARD',
    detail: 'Qualified university representative.',
    portrait: testPersonImg,
  },
  {
    id: 'senior',
    tier: '04',
    topLabel: 'SENIOR',
    bottomLabel: 'STUDENT AMBASSADOR',
    hoverText: 'LEGACY LEADER',
    detail: 'Exemplary leadership & mentorship.',
    portrait: testPersonImg,
  },
];

export default function AboutPage() {
  const { users, committees, orgSettings } = useApp();
  const [activeRankId, setActiveRankId] = useState(null);
  const siteMedia = orgSettings.siteMedia || {};

  const aboutSlides = [
    {
      id: 'about-1',
      tag: 'INDUCTION & REGALIA',
      title: 'SWU PHINMA Student Ambassadors',
      subtitle: 'The Cobra Standard.',
      image: siteMedia.aboutRegaliaPhoto || null,
      tone: 'maroon',
    },
    {
      id: 'about-2',
      tag: 'CAMPUS HOSPITALITY',
      title: 'Urgello Campus Welcome Corps',
      subtitle: 'Tours & guest relations.',
      image: siteMedia.landingHeroPhoto || null,
      tone: 'ink',
    },
    {
      id: 'about-3',
      tag: 'EVENTS & PROTOCOL',
      title: 'Institutional Flagships',
      subtitle: 'SIGLAKAS • MUNDO GRANATE • SWU NEXT',
      image: siteMedia.landingProtocolPhoto || null,
      tone: 'crimson',
    },
  ];

  return (
    <div className="page-transition">
      <Navbar />

      {/* Editorial Header with Fluid Silk Kinetic Canvas */}
      <section className="page-hero-band">
        <HeroKineticCanvas />
        <div className="container">
          <span className="badge badge-maroon-soft stagger-item" style={{ '--stagger': 0 }}>
            <span className="live-indicator" /> {orgSettings.academicYear}
          </span>
          <h1 className="stagger-item" style={{ '--stagger': 1 }}>
            About the Corps
          </h1>
          <p className="stagger-item" style={{ '--stagger': 2 }}>
            Leadership, hospitality, and service at SWU PHINMA.
          </p>
        </div>
      </section>

      {/* Mission, Vision & Visual */}
      <section className="pub-section">
        <div className="container grid-2 about-identity-grid">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <Reveal direction="left">
              <span className="section-eyebrow">Identity</span>
              <h2 className="section-heading">The Cobra Standard</h2>
            </Reveal>

            <Reveal direction="left" delay={100}>
              <div className="pillar-card">
                <div className="flex-gap" style={{ marginBottom: 8 }}>
                  <div className="stat-card-icon" style={{ width: 34, height: 34 }}>
                    <Target size={16} />
                  </div>
                  <h3 style={{ fontSize: '1.02rem' }}>Mission</h3>
                </div>
                <p className="text-muted" style={{ fontSize: '0.88rem' }}>
                  Connect students and guests to SWU PHINMA through credible, service-driven leadership.
                </p>
              </div>
            </Reveal>

            <Reveal direction="left" delay={200}>
              <div className="pillar-card pillar-dark">
                <div className="flex-gap" style={{ marginBottom: 8 }}>
                  <div className="stat-card-icon" style={{ width: 34, height: 34 }}>
                    <Compass size={16} />
                  </div>
                  <h3 style={{ fontSize: '1.02rem' }}>Vision</h3>
                </div>
                <p className="text-muted" style={{ fontSize: '0.88rem' }}>
                  The Visayas’ benchmark student ambassador corps for excellence and impact.
                </p>
              </div>
            </Reveal>
          </div>

          <Reveal direction="right" delay={120}>
            <InteractivePhotoStage slides={aboutSlides} height={360} />
          </Reveal>
        </div>
      </section>

      {/* Full-Bleed Interactive Ambassador Hierarchy Showcase */}
      <section className="hierarchy-full-section" aria-label="Ambassador Hierarchy">
        <div
          className="hierarchy-full-strip"
          onMouseLeave={() => setActiveRankId(null)}
        >
          {HIERARCHY_PANELS.map((panel) => {
            const isActive = activeRankId === panel.id;
            const hasActive = activeRankId !== null;
            return (
              <article
                key={panel.id}
                className={`hierarchy-panel${isActive ? ' is-active' : ''}${
                  hasActive && !isActive ? ' is-dimmed' : ''
                }`}
                onMouseEnter={() => {
                  if (window.matchMedia?.('(hover: hover)').matches) {
                    setActiveRankId(panel.id);
                  }
                }}
                onClick={() =>
                  setActiveRankId((prev) => (prev === panel.id ? null : panel.id))
                }
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActiveRankId((prev) => (prev === panel.id ? null : panel.id));
                  }
                }}
                role="button"
                tabIndex={0}
                aria-pressed={isActive}
              >
                {/* Animated Luminous White-to-Maroon Hover Curtain */}
                <div className="hierarchy-light-curtain" aria-hidden="true" />

                {/* Top Center AMBA Emblem */}
                <div className="hierarchy-emblem-wrap">
                  <img
                    src={ambaEmblem}
                    alt="SWU PHINMA Ambassador Emblem"
                    className="hierarchy-emblem-img"
                    draggable={false}
                  />
                </div>

                {/* Hover-Revealed Portrait & Concise Rank Copy */}
                <div className="hierarchy-reveal-stage">
                  <div className="hierarchy-portrait-wrap">
                    <img
                      src={panel.portrait}
                      alt={`${panel.topLabel ? `${panel.topLabel} ` : ''}${panel.bottomLabel}`}
                      className="hierarchy-portrait-img"
                      draggable={false}
                    />
                  </div>
                  <div className="hierarchy-hover-copy">
                    <strong className="hierarchy-hover-headline">{panel.hoverText}</strong>
                    <span className="hierarchy-hover-detail">{panel.detail}</span>
                  </div>
                </div>

                {/* Bottom Center Rank Title */}
                <div className="hierarchy-rank-footer">
                  <span className="hierarchy-rank-rule" aria-hidden="true" />
                  {panel.topLabel && (
                    <span className="hierarchy-rank-top">{panel.topLabel}</span>
                  )}
                  <h3 className="hierarchy-rank-bottom">{panel.bottomLabel}</h3>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Full-Bleed Creative Hexagonal Leadership Org Chart */}
      <section className="hex-org-full-section" aria-label="Leadership Structure">
        <LeadershipHexChart users={users} />
      </section>

      {/* Four Operational Committees */}
      <section className="pub-section">
        <div className="container">
          <div className="grid-2">
            {committees.map((c, idx) => {
              const Icon = COMMITTEE_ICONS[c.id] || Layers;
              return (
                <Reveal key={c.id} direction="up" delay={idx * 90} style={{ display: 'flex' }}>
                  <div className="card card-hover" style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 12 }}>
                    <div className="flex-between">
                      <div className="flex-gap">
                        <div className="stat-card-icon" style={{ width: 36, height: 36 }}>
                          <Icon size={17} />
                        </div>
                        <h3 style={{ fontSize: '1.04rem' }}>{c.name}</h3>
                      </div>
                      <span className="badge badge-maroon-soft">{c.code}</span>
                    </div>
                    <p className="text-muted" style={{ fontSize: '0.86rem' }}>{c.tagline}</p>
                    <div className="flex-between" style={{ marginTop: 'auto', paddingTop: 10, borderTop: '1px solid var(--ink-100)', fontSize: '0.78rem', color: 'var(--ink-600)' }}>
                      <span>Overseer: <strong style={{ color: 'var(--ink-950)' }}>{c.overseerPosition}</strong></span>
                      <span className="flex-gap" style={{ gap: 5 }}><Clock size={13} className="text-maroon" /> {c.meetingSchedule}</span>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Compact CTA */}
      <section className="pub-section" style={{ paddingTop: 24 }}>
        <div className="container">
          <Reveal direction="scale">
            <div className="cta-strip">
              <div>
                <span className="badge badge-dark-glass" style={{ marginBottom: 10 }}>
                  <Award size={12} /> Member Workspace
                </span>
                <h2 style={{ fontSize: 'clamp(1.4rem, 2.3vw, 1.85rem)' }}>
                  Access the Student Ambassador Portal
                </h2>
              </div>
              <div className="flex-gap">
                {orgSettings.recruitmentOpen ? (
                  <Link to="/apply" className="btn btn-white btn-lg">
                    <span>Apply Now</span> <ArrowRight size={16} />
                  </Link>
                ) : (
                  <Link to="/contact" className="btn btn-white btn-lg">
                    <span>Contact Office</span> <ArrowRight size={16} />
                  </Link>
                )}
                <Link to="/login" className="btn btn-outline-light btn-lg">
                  Sign In
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <Footer />
    </div>
  );
}
