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
  CheckCircle2,
} from 'lucide-react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import HeroKineticCanvas from '../../components/HeroKineticCanvas';
import InteractivePhotoStage from '../../components/InteractivePhotoStage';
import { Reveal } from '../../components/MotionPrimitives';
import { useApp } from '../../context/AppContext';
import { AMBASSADOR_HIERARCHY, getRankBadgeClass } from '../../data/mockAccounts';

const COMMITTEE_ICONS = {
  logistics: Package,
  events: Calendar,
  'branding-content': Sparkles,
  documentation: Camera,
};

export default function AboutPage() {
  const { committees, orgSettings } = useApp();
  const [selectedRankIdx, setSelectedRankIdx] = useState(3);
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

  const activeRank = AMBASSADOR_HIERARCHY[selectedRankIdx] || AMBASSADOR_HIERARCHY[0];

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

      {/* Interactive Ambassador Rank Hierarchy */}
      <section className="pub-section pub-section-tinted">
        <div className="container">
          <Reveal className="flex-between" style={{ marginBottom: 24 }}>
            <div>
              <span className="section-eyebrow">Interactive Progression</span>
              <h2 className="section-heading">Ambassador Hierarchy</h2>
            </div>
            <span className="badge badge-maroon-soft">Click any rank to inspect</span>
          </Reveal>

          <div className="grid-4">
            {AMBASSADOR_HIERARCHY.map((item, idx) => {
              const isSelected = selectedRankIdx === idx;
              return (
                <Reveal key={item.rank} direction="up" delay={idx * 90} style={{ display: 'flex' }}>
                  <button
                    type="button"
                    onClick={() => setSelectedRankIdx(idx)}
                    className={`pillar-card card-hover rank-interactive-card ${
                      isSelected ? 'is-selected card-dark' : ''
                    }`}
                    style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 12, textAlign: 'left' }}
                  >
                    <div className="flex-between" style={{ width: '100%' }}>
                      <span className={`badge ${isSelected ? 'badge-dark-glass' : getRankBadgeClass(item.rank)}`}>
                        Rank {item.tier}
                      </span>
                      <span style={{ fontSize: '0.72rem', fontWeight: 700, opacity: 0.7, textTransform: 'uppercase' }}>
                        {item.shortLabel}
                      </span>
                    </div>
                    <h3 style={{ fontSize: '1.02rem', lineHeight: 1.25 }}>{item.rank}</h3>
                    <p style={{ fontSize: '0.84rem', opacity: isSelected ? 0.82 : 0.68, marginTop: 'auto' }}>
                      {item.criteria}
                    </p>
                  </button>
                </Reveal>
              );
            })}
          </div>

          <div key={activeRank.rank} className="rank-spotlight-bar page-transition">
            <div className="flex-gap" style={{ gap: 12 }}>
              <div className="stat-card-icon" style={{ background: 'var(--maroon-800)', color: '#FFFFFF', borderColor: 'var(--maroon-800)' }}>
                <CheckCircle2 size={18} />
              </div>
              <div>
                <div style={{ fontSize: '0.72rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--maroon-700)' }}>
                  Rank {activeRank.tier}
                </div>
                <strong style={{ fontSize: '1rem', color: 'var(--ink-950)' }}>{activeRank.rank}</strong>
                <div className="text-muted" style={{ fontSize: '0.84rem' }}>{activeRank.criteria}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Governance & Committees */}
      <section className="pub-section">
        <div className="container">
          <Reveal style={{ marginBottom: 26 }}>
            <span className="section-eyebrow">Governance</span>
            <h2 className="section-heading">Leadership Structure</h2>
          </Reveal>

          <div className="grid-3" style={{ marginBottom: 30 }}>
            <Reveal delay={0} style={{ display: 'flex' }}>
              <div className="pillar-card" style={{ width: '100%' }}>
                <div className="flex-between" style={{ marginBottom: 12 }}>
                  <div className="stat-card-icon"><ShieldCheck size={19} /></div>
                  <span className="badge badge-maroon">Tier 01</span>
                </div>
                <h3 style={{ fontSize: '1.02rem', marginBottom: 4 }}>Adviser & President</h3>
                <p className="text-muted" style={{ fontSize: '0.84rem' }}>
                  Marketing Department Adviser & President holding full Super Admin oversight.
                </p>
              </div>
            </Reveal>

            <Reveal delay={100} style={{ display: 'flex' }}>
              <div className="pillar-card pillar-dark" style={{ width: '100%' }}>
                <div className="flex-between" style={{ marginBottom: 12 }}>
                  <div className="stat-card-icon"><Users size={19} /></div>
                  <span className="badge badge-black">Tier 02</span>
                </div>
                <h3 style={{ fontSize: '1.02rem', marginBottom: 4 }}>CORE Officers</h3>
                <p className="text-muted" style={{ fontSize: '0.84rem' }}>
                  VP, Secretary, Treasurer & Auditor managing duties, events, and screening.
                </p>
              </div>
            </Reveal>

            <Reveal delay={200} style={{ display: 'flex' }}>
              <div className="pillar-card" style={{ width: '100%' }}>
                <div className="flex-between" style={{ marginBottom: 12 }}>
                  <div className="stat-card-icon"><Layers size={19} /></div>
                  <span className="badge badge-maroon-soft">Tier 03</span>
                </div>
                <h3 style={{ fontSize: '1.02rem', marginBottom: 4 }}>Committee Fellows</h3>
                <p className="text-muted" style={{ fontSize: '0.84rem' }}>
                  Ambassadors deployed across four specialized operational units.
                </p>
              </div>
            </Reveal>
          </div>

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
