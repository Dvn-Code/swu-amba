import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Shield, ArrowRight, Award, Users } from 'lucide-react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import PhotoPlaceholder from '../../components/PhotoPlaceholder';
import { Reveal, TiltCard, AnimatedNumber } from '../../components/MotionPrimitives';
import { useApp } from '../../context/AppContext';
import { ROLES, AMBASSADOR_HIERARCHY, getRankBadgeClass } from '../../data/mockAccounts';

function OfficerPortraitCard({ officer, subtitle, icon: BadgeIcon = Shield, delay = 0, useReveal = true }) {
  const isSuper = officer.role === ROLES.SUPER_ADMIN;

  const cardBody = (
    <TiltCard maxTilt={3.5} style={{ width: '100%', display: 'flex' }}>
      <div
        className={`card card-hover ${isSuper ? 'card-dark' : ''}`}
        style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 12 }}
      >
        <PhotoPlaceholder
          className="photo-slot-portrait"
          variant={isSuper ? 'dark' : 'light'}
          tag={officer.position}
          title={officer.fullName}
          dimensions="400 × 320 px"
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
        <div>
          <h3 style={{ fontSize: '1.08rem', marginBottom: 2 }}>{officer.fullName}</h3>
          <p style={{ fontSize: '0.8rem', opacity: isSuper ? 0.76 : 0.62 }}>{subtitle}</p>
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

  const coreOfficers = users.filter(
    (u) => u.status === 'Active' && (u.officerGroup === 'core' || u.role === ROLES.SUPER_ADMIN)
  );
  const additionalOfficers = users.filter(
    (u) => u.status === 'Active' && u.officerGroup === 'additional'
  );
  const allCommitteeMembers = users.filter(
    (u) => u.role === ROLES.AMBASSADOR && u.status === 'Active'
  );
  const filteredMembers = allCommitteeMembers.filter(
    (u) => selectedCommittee === 'all' || u.committeeId === selectedCommittee
  );

  const committeeName = (id) => committees.find((c) => c.id === id)?.name || 'General Corps';

  return (
    <div className="page-transition">
      <Navbar />

      {/* Editorial Header */}
      <section className="page-hero-band">
        <div className="container page-hero-split">
          <div>
            <span className="badge badge-maroon-soft stagger-item" style={{ '--stagger': 0 }}>
              <span className="live-indicator" /> {orgSettings.academicYear} Directory
            </span>
            <h1 className="stagger-item" style={{ '--stagger': 1 }}>
              Officers
            </h1>
            <p className="stagger-item" style={{ '--stagger': 2 }}>
              CORE officers, additional officers, and committee heads of SWU PHINMA.
            </p>
          </div>

          <div className="page-hero-metrics stagger-item" style={{ '--stagger': 2.5 }}>
            <div className="hero-metric-pill">
              <strong><AnimatedNumber value={coreOfficers.length} duration={800} /></strong>
              <span>CORE Board</span>
            </div>
            <div className="hero-metric-pill">
              <strong><AnimatedNumber value={additionalOfficers.length} duration={850} /></strong>
              <span>Additional</span>
            </div>
            <div className="hero-metric-pill">
              <strong><AnimatedNumber value={allCommitteeMembers.length} duration={950} /></strong>
              <span>Committee</span>
            </div>
          </div>
        </div>
      </section>

      {/* CORE Officers */}
      <section className="pub-section">
        <div className="container">
          <Reveal style={{ marginBottom: 24 }}>
            <span className="section-eyebrow">Executive Board</span>
            <h2 className="section-heading">CORE Officers</h2>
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
                All ({allCommitteeMembers.length})
              </button>
              {committees.map((c) => {
                const count = allCommitteeMembers.filter((a) => a.committeeId === c.id).length;
                return (
                  <button
                    key={c.id}
                    type="button"
                    className={`pill-btn ${selectedCommittee === c.id ? 'active' : ''}`}
                    onClick={() => setSelectedCommittee(c.id)}
                  >
                    {c.shortName} ({count})
                  </button>
                );
              })}
            </div>
          </Reveal>

          <div key={selectedCommittee} className="grid-3">
            {filteredMembers.map((member, i) => (
              <OfficerPortraitCard
                key={member.id}
                officer={member}
                subtitle={committeeName(member.committeeId)}
                icon={Users}
                delay={i}
                useReveal={false}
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

      <Footer />
    </div>
  );
}
