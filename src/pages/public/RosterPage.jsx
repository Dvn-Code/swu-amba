import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Shield, ArrowRight, Award, Users, Search, Quote, Calendar } from 'lucide-react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import Modal from '../../components/Modal';
import PhotoPlaceholder from '../../components/PhotoPlaceholder';
import HeroKineticCanvas from '../../components/HeroKineticCanvas';
import InteractivePhotoStage from '../../components/InteractivePhotoStage';
import { Reveal, TiltCard } from '../../components/MotionPrimitives';
import { useApp } from '../../context/AppContext';
import { ROLES, AMBASSADOR_HIERARCHY, getRankBadgeClass } from '../../data/mockAccounts';

function OfficerPortraitCard({ officer, subtitle, icon: BadgeIcon = Shield, delay = 0, useReveal = true, onSelect }) {
  const isSuper = officer.role === ROLES.SUPER_ADMIN;

  const cardBody = (
    <TiltCard maxTilt={4} style={{ width: '100%', display: 'flex' }}>
      <div
        className={`card card-hover officer-interactive-card ${isSuper ? 'card-dark' : ''}`}
        onClick={() => onSelect?.(officer)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelect?.(officer);
          }
        }}
        style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 12, cursor: 'pointer' }}
      >
        <PhotoPlaceholder
          className="photo-slot-portrait"
          variant={isSuper ? 'dark' : 'light'}
          tag={officer.position}
          title={officer.fullName}
          dimensions="400 × 320 px"
          imageSrc={officer.avatarImage}
        />
        <div className="flex-between" style={{ gap: 6 }}>
          <span className={`badge ${isSuper ? 'badge-dark-glass' : 'badge-black'}`}>
            <BadgeIcon size={11} /> {officer.position}
          </span>
          <span
            className={`badge ${
              officer.ambassadorRank
                ? isSuper
                  ? 'badge-maroon'
                  : getRankBadgeClass(officer.ambassadorRank)
                : 'badge-dark-glass'
            }`}
            style={{ fontSize: '0.66rem' }}
          >
            {officer.ambassadorRank || 'Marketing Staff'}
          </span>
        </div>
        <div className="flex-between" style={{ gap: 8 }}>
          <div>
            <h3 style={{ fontSize: '1.08rem', marginBottom: 2 }}>{officer.fullName}</h3>
            <p style={{ fontSize: '0.8rem', opacity: isSuper ? 0.76 : 0.62 }}>{subtitle}</p>
          </div>
          <span style={{ fontSize: '0.72rem', fontWeight: 700, opacity: isSuper ? 0.8 : 0.65 }}>
            Profile &rarr;
          </span>
        </div>
      </div>
    </TiltCard>
  );

  if (!useReveal) {
    return (
      <div className="stagger-item" style={{ '--stagger': delay, display: 'flex' }}>
        {cardBody}
      </div>
    );
  }

  return (
    <Reveal direction="scale" delay={delay} style={{ display: 'flex' }}>
      {cardBody}
    </Reveal>
  );
}

export default function RosterPage() {
  const { users, committees, orgSettings } = useApp();
  const [selectedCommittee, setSelectedCommittee] = useState('all');
  const [search, setSearch] = useState('');
  const [activeOfficer, setActiveOfficer] = useState(null);
  const siteMedia = orgSettings.siteMedia || {};

  const q = search.trim().toLowerCase();
  const matchesQuery = (u) =>
    !q ||
    u.fullName.toLowerCase().includes(q) ||
    u.position.toLowerCase().includes(q) ||
    (u.ambassadorRank || '').toLowerCase().includes(q);

  const coreOfficers = users.filter(
    (u) => u.status === 'Active' && (u.officerGroup === 'core' || u.role === ROLES.SUPER_ADMIN) && matchesQuery(u)
  );
  const additionalOfficers = users.filter(
    (u) => u.status === 'Active' && u.officerGroup === 'additional' && matchesQuery(u)
  );
  const allCommitteeMembers = users.filter(
    (u) => u.role === ROLES.AMBASSADOR && u.status === 'Active'
  );
  const filteredMembers = allCommitteeMembers.filter(
    (u) => (selectedCommittee === 'all' || u.committeeId === selectedCommittee) && matchesQuery(u)
  );

  const committeeName = (id) => committees.find((c) => c.id === id)?.name || 'General Corps';

  const rosterSlides = [
    {
      id: 'ros-1',
      tag: 'EXECUTIVE BOARD',
      title: 'SWU PHINMA Officers',
      subtitle: 'Tap any profile card below.',
      image: siteMedia.landingHeroPhoto || null,
      tone: 'maroon',
    },
    {
      id: 'ros-2',
      tag: 'CORE GOVERNANCE',
      title: 'Adviser & CORE Board',
      subtitle: 'Marketing Department oversight.',
      image: siteMedia.aboutRegaliaPhoto || null,
      tone: 'ink',
    },
    {
      id: 'ros-3',
      tag: 'COMMITTEES',
      title: 'Operational Units',
      subtitle: 'Logistics • Events • Branding • Docs',
      image: siteMedia.landingCampusToursPhoto || null,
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
            Officers
          </h1>
          <p className="stagger-item" style={{ '--stagger': 2 }}>
            CORE board, additional officers, and committee heads.
          </p>
        </div>
      </section>

      {/* CORE Officers + Interactive Leadership Reel */}
      <section className="pub-section">
        <div className="container">
          <Reveal direction="scale" style={{ marginBottom: 38 }}>
            <InteractivePhotoStage slides={rosterSlides} height={290} />
          </Reveal>

          <Reveal className="filter-toolbar" style={{ marginBottom: 28 }}>
            <div>
              <span className="section-eyebrow">Executive Board</span>
              <h2 className="section-heading" style={{ marginBottom: 0 }}>CORE Officers</h2>
            </div>
            <div className="search-input-wrap filter-search">
              <Search size={15} />
              <input
                type="text"
                className="input"
                placeholder="Search officer, position, rank..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </Reveal>

          <div className="grid-3">
            {coreOfficers.map((officer, i) => (
              <OfficerPortraitCard
                key={officer.id}
                officer={officer}
                subtitle={
                  officer.isAdviser
                    ? 'Marketing Department • Super Admin'
                    : officer.role === ROLES.SUPER_ADMIN
                    ? 'Super Admin'
                    : officer.college
                }
                icon={Shield}
                delay={i * 85}
                onSelect={setActiveOfficer}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Additional Officers */}
      {additionalOfficers.length > 0 && (
        <section className="pub-section pub-section-tinted">
          <div className="container">
            <Reveal style={{ marginBottom: 24 }}>
              <span className="section-eyebrow">Executive Support</span>
              <h2 className="section-heading">Additional Officers</h2>
            </Reveal>

            <div className="grid-3">
              {additionalOfficers.map((officer, i) => (
                <OfficerPortraitCard
                  key={officer.id}
                  officer={officer}
                  subtitle={committeeName(officer.committeeId)}
                  icon={Award}
                  delay={i * 90}
                  onSelect={setActiveOfficer}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Committee Heads */}
      <section className="pub-section">
        <div className="container">
          <Reveal className="flex-between" style={{ marginBottom: 26 }}>
            <div>
              <span className="section-eyebrow">Operational Units</span>
              <h2 className="section-heading">Committee Heads</h2>
            </div>
            <div className="pill-bar">
              <button
                type="button"
                className={`pill-btn ${selectedCommittee === 'all' ? 'active' : ''}`}
                onClick={() => setSelectedCommittee('all')}
              >
                All
              </button>
              {committees.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`pill-btn ${selectedCommittee === c.id ? 'active' : ''}`}
                  onClick={() => setSelectedCommittee(c.id)}
                >
                  {c.shortName}
                </button>
              ))}
            </div>
          </Reveal>

          <div key={`${selectedCommittee}-${search}`} className="grid-3">
            {filteredMembers.map((member, i) => (
              <OfficerPortraitCard
                key={member.id}
                officer={member}
                subtitle={committeeName(member.committeeId)}
                icon={Users}
                delay={i}
                useReveal={false}
                onSelect={setActiveOfficer}
              />
            ))}
          </div>

          {/* Compact Hierarchy Legend */}
          <Reveal style={{ marginTop: 46 }}>
            <div className="card" style={{ background: 'var(--ink-50)' }}>
              <div className="flex-between" style={{ marginBottom: 14 }}>
                <span className="section-eyebrow" style={{ marginBottom: 0 }}>Ambassador Hierarchy</span>
              </div>
              <div className="grid-4">
                {AMBASSADOR_HIERARCHY.map((item) => (
                  <div key={item.rank} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <span className={`badge ${getRankBadgeClass(item.rank)}`} style={{ alignSelf: 'flex-start' }}>
                      {item.tier} • {item.shortLabel}
                    </span>
                    <strong style={{ fontSize: '0.86rem' }}>{item.rank}</strong>
                    <span className="text-muted" style={{ fontSize: '0.76rem' }}>{item.criteria}</span>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          <Reveal className="text-center" style={{ marginTop: 38 }}>
            {orgSettings.recruitmentOpen ? (
              <Link to="/apply" className="btn btn-primary btn-lg">
                <span>Join the Next Cohort</span> <ArrowRight size={17} />
              </Link>
            ) : (
              <span className="badge badge-black" style={{ padding: '10px 18px', fontSize: '0.78rem' }}>
                Applications Currently Closed
              </span>
            )}
          </Reveal>
        </div>
      </section>

      <Modal
        isOpen={Boolean(activeOfficer)}
        onClose={() => setActiveOfficer(null)}
        title={activeOfficer?.fullName || ''}
        subtitle={activeOfficer ? `${activeOfficer.position} • ${activeOfficer.isAdviser ? 'Marketing Department' : committeeName(activeOfficer.committeeId)}` : ''}
        footer={
          <button type="button" className="btn btn-dark" onClick={() => setActiveOfficer(null)}>
            Close
          </button>
        }
      >
        {activeOfficer && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="flex-gap" style={{ gap: 14 }}>
              <div className="avatar-circle" style={{ width: 64, height: 64, fontSize: '1.25rem' }}>
                {activeOfficer.avatarImage ? (
                  <img src={activeOfficer.avatarImage} alt={activeOfficer.fullName} />
                ) : (
                  activeOfficer.initials
                )}
              </div>
              <div style={{ minWidth: 0, flex: 1 }}>
                <div className="flex-gap" style={{ gap: 6, marginBottom: 6 }}>
                  <span className="badge badge-maroon">{activeOfficer.position}</span>
                  <span className={`badge ${activeOfficer.ambassadorRank ? getRankBadgeClass(activeOfficer.ambassadorRank) : 'badge-black'}`}>
                    {activeOfficer.ambassadorRank || 'Marketing Staff'}
                  </span>
                </div>
                <div className="text-muted" style={{ fontSize: '0.82rem' }}>
                  {activeOfficer.college}
                </div>
              </div>
            </div>

            {activeOfficer.quote && (
              <div className="card" style={{ background: 'var(--maroon-50)', borderColor: 'var(--maroon-200)', padding: 16 }}>
                <Quote size={16} className="text-maroon" style={{ marginBottom: 6 }} />
                <p style={{ fontSize: '0.9rem', fontStyle: 'italic', color: 'var(--ink-900)' }}>
                  “{activeOfficer.quote}”
                </p>
              </div>
            )}

            <div className="flex-between text-muted" style={{ fontSize: '0.8rem', paddingTop: 6, borderTop: '1px solid var(--ink-100)' }}>
              <span className="flex-gap" style={{ gap: 6 }}>
                <Calendar size={14} className="text-maroon" /> Joined {activeOfficer.joinedDate}
              </span>
              <span>{activeOfficer.committeeId ? committeeName(activeOfficer.committeeId) : 'Executive Oversight'}</span>
            </div>
          </div>
        )}
      </Modal>

      <Footer />
    </div>
  );
}
