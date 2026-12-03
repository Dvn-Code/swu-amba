import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, FileCheck, CheckCircle2, Package, Calendar, Sparkles, Camera, Lock } from 'lucide-react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import HeroKineticCanvas from '../../components/HeroKineticCanvas';
import InteractivePhotoStage from '../../components/InteractivePhotoStage';
import { Reveal, SuccessCelebration } from '../../components/MotionPrimitives';
import { useApp } from '../../context/AppContext';
import { SWU_COLLEGES, YEAR_LEVELS } from '../../data/mockData';

const JOURNEY_STEPS = [
  {
    num: '01',
    title: 'CORE Screening',
    subtitle: 'Credentials & fit',
    tip: 'Highlight your communication strengths and preferred committee.',
  },
  {
    num: '02',
    title: 'Panel Interview',
    subtitle: 'Tour simulation',
    tip: 'Introduce SWU PHINMA warmly with poise and confidence.',
  },
  {
    num: '03',
    title: 'Onboarding',
    subtitle: 'Maroon regalia',
    tip: 'Start as a Probationary Ambassador with officer mentorship.',
  },
];

const COMMITTEE_ICONS = {
  logistics: Package,
  events: Calendar,
  'branding-content': Sparkles,
  documentation: Camera,
};

const EMPTY_FORM = {
  fullName: '',
  studentId: '',
  college: '',
  yearLevel: '',
  phone: '',
  email: '',
  preferredCommittee: 'events',
  skills: '',
  reason: '',
  consent: false,
};

export default function ApplyPage() {
  const { committees, orgSettings, submitApplication, requestConfirm } = useApp();
  const [form, setForm] = useState(EMPTY_FORM);
  const [submittedRecord, setSubmittedRecord] = useState(null);
  const [activeStep, setActiveStep] = useState(0);
  const siteMedia = orgSettings.siteMedia || {};

  const applySlides = [
    {
      id: 'app-1',
      tag: 'SWU PHINMA',
      title: 'Lead With Poise',
      subtitle: 'Tours, summits & flagships.',
      image: siteMedia.landingHeroPhoto || null,
      tone: 'maroon',
    },
    {
      id: 'app-2',
      tag: 'COMMITTEES',
      title: 'Find Your Unit',
      subtitle: 'Logistics • Events • Branding • Docs',
      image: siteMedia.aboutRegaliaPhoto || null,
      tone: 'ink',
    },
  ];

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const ok = await requestConfirm({
      title: 'Submit Ambassador Application?',
      message: `Are you sure you want to submit your application as ${form.fullName}?`,
      confirmLabel: 'Yes, Submit Application',
    });
    if (!ok) return;
    const created = submitApplication(form);
    if (!created) return;
    setSubmittedRecord(created);
    setForm(EMPTY_FORM);
  };

  // Live form progress calculation
  const requiredFields = [
    form.fullName,
    form.studentId,
    form.college,
    form.yearLevel,
    form.phone,
    form.email,
    form.skills,
    form.reason,
    form.consent,
  ];
  const filledCount = requiredFields.filter(Boolean).length;
  const progressPct = Math.round((filledCount / requiredFields.length) * 100);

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
            Apply as Ambassador
          </h1>
          <p className="stagger-item" style={{ '--stagger': 2 }}>
            Join Southwestern University PHINMA’s student leadership corps.
          </p>
        </div>
      </section>

      <section className="pub-section">
        <div className="container grid-split-65-35">
          <Reveal direction="up" className="card">
            {!orgSettings.recruitmentOpen ? (
              <div className="empty-state" style={{ padding: '44px 24px' }}>
                <div
                  className="stat-card-icon"
                  style={{ width: 52, height: 52, margin: '0 auto 16px', background: 'var(--maroon-100)' }}
                >
                  <Lock size={22} />
                </div>
                <span className="badge badge-black" style={{ marginBottom: 12 }}>
                  Applications Closed
                </span>
                <h2 style={{ fontSize: '1.35rem', marginBottom: 8 }}>
                  Student Ambassador Applications Are Currently Closed
                </h2>
                <p className="text-muted" style={{ maxWidth: 460, margin: '0 auto 22px', fontSize: '0.9rem' }}>
                  Recruitment for {orgSettings.academicYear} has been closed by the SWU PHINMA Student Ambassadors leadership. Follow our official events page or contact the office for the next intake schedule.
                </p>
                <div className="flex-gap" style={{ justifyContent: 'center' }}>
                  <Link to="/events-postings" className="btn btn-dark">
                    View Events & Notices <ArrowRight size={15} />
                  </Link>
                  <Link to="/contact" className="btn btn-outline">
                    Contact Office
                  </Link>
                </div>
              </div>
            ) : submittedRecord ? (
              <div className="page-transition" style={{ textAlign: 'center', padding: '28px 16px' }}>
                <SuccessCelebration size={68} />
                <h2 style={{ marginBottom: 8 }}>Application Received!</h2>
                <p className="text-muted" style={{ marginBottom: 18 }}>
                  Thank you, <strong>{submittedRecord.fullName}</strong>. Queued for CORE screening.
                </p>
                <div className="badge badge-black stagger-item" style={{ '--stagger': 1, fontSize: '0.88rem', padding: '8px 18px', marginBottom: 22 }}>
                  Ref: {submittedRecord.id}
                </div>
                <div className="flex-gap" style={{ justifyContent: 'center' }}>
                  <button type="button" className="btn btn-primary" onClick={() => setSubmittedRecord(null)}>
                    New Application
                  </button>
                  <Link to="/login" className="btn btn-outline">
                    <span>Admin Portal</span> <ArrowRight size={15} />
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <div className="card-header" style={{ marginBottom: 12 }}>
                  <div>
                    <h2 className="card-title">Applicant Profile</h2>
                  </div>
                  <span className="badge badge-maroon-soft">{progressPct}% Complete</span>
                </div>

                <div className="progress-track" style={{ marginBottom: 22 }}>
                  <div className="progress-fill" style={{ width: `${progressPct}%` }} />
                </div>

                <div className="form-grid" style={{ marginBottom: 14 }}>
                  <div className="form-group">
                    <label htmlFor="fullName">Full Name <span className="req">*</span></label>
                    <input
                      id="fullName"
                      className="input"
                      required
                      placeholder="Maria Clara Santos"
                      value={form.fullName}
                      onChange={(e) => handleChange('fullName', e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="studentId">Student ID <span className="req">*</span></label>
                    <input
                      id="studentId"
                      className="input"
                      required
                      placeholder="05-2526-01892"
                      value={form.studentId}
                      onChange={(e) => handleChange('studentId', e.target.value)}
                    />
                  </div>
                </div>

                <div className="form-grid" style={{ marginBottom: 14 }}>
                  <div className="form-group">
                    <label htmlFor="college">College / Program <span className="req">*</span></label>
                    <select
                      id="college"
                      className="select"
                      required
                      value={form.college}
                      onChange={(e) => handleChange('college', e.target.value)}
                    >
                      <option value="">Select college</option>
                      {SWU_COLLEGES.map((col) => (
                        <option key={col} value={col}>{col}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label htmlFor="yearLevel">Year Level <span className="req">*</span></label>
                    <select
                      id="yearLevel"
                      className="select"
                      required
                      value={form.yearLevel}
                      onChange={(e) => handleChange('yearLevel', e.target.value)}
                    >
                      <option value="">Select year</option>
                      {YEAR_LEVELS.map((yr) => (
                        <option key={yr} value={yr}>{yr}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-grid" style={{ marginBottom: 16 }}>
                  <div className="form-group">
                    <label htmlFor="phone">Mobile Number <span className="req">*</span></label>
                    <input
                      id="phone"
                      type="tel"
                      className="input"
                      required
                      placeholder="0917 123 4567"
                      value={form.phone}
                      onChange={(e) => handleChange('phone', e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="email">SWU PHINMA Email <span className="req">*</span></label>
                    <input
                      id="email"
                      type="email"
                      className="input"
                      required
                      placeholder="name.swu@phinmaed.com"
                      value={form.email}
                      onChange={(e) => handleChange('email', e.target.value)}
                    />
                  </div>
                </div>

                {/* Visual Committee Selector */}
                <div className="form-group" style={{ marginBottom: 16 }}>
                  <label>Preferred Committee <span className="req">*</span></label>
                  <div className="choice-pill-grid">
                    {committees.map((c) => {
                      const Icon = COMMITTEE_ICONS[c.id] || Sparkles;
                      const active = form.preferredCommittee === c.id;
                      return (
                        <button
                          key={c.id}
                          type="button"
                          className={`choice-pill-card ${active ? 'active' : ''}`}
                          onClick={() => handleChange('preferredCommittee', c.id)}
                        >
                          <Icon size={16} style={{ flexShrink: 0 }} />
                          <span>{c.shortName}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="skills">Key Skills <span className="req">*</span></label>
                  <input
                    id="skills"
                    className="input"
                    required
                    placeholder="Public speaking, photography, design, logistics..."
                    value={form.skills}
                    onChange={(e) => handleChange('skills', e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="reason">Why Join? <span className="req">*</span></label>
                  <textarea
                    id="reason"
                    className="textarea"
                    rows={3}
                    required
                    placeholder="Brief statement of motivation..."
                    value={form.reason}
                    onChange={(e) => handleChange('reason', e.target.value)}
                  />
                </div>

                <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.84rem', margin: '14px 0 20px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    required
                    checked={form.consent}
                    onChange={(e) => handleChange('consent', e.target.checked)}
                  />
                  <span>I confirm my details are accurate for CORE Officer evaluation.</span>
                </label>

                <button type="submit" className="btn btn-primary btn-lg btn-block">
                  <FileCheck size={18} />
                  <span>Submit Application</span>
                </button>
              </form>
            )}
          </Reveal>

          {/* Visual Transition Stage & Interactive 3-Step Journey Sidebar */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <Reveal direction="right" delay={60}>
              <InteractivePhotoStage slides={applySlides} height={220} compact />
            </Reveal>

            <Reveal direction="right" delay={140}>
              <div className="card card-dark">
                <div className="flex-between" style={{ marginBottom: 14 }}>
                  <span className="badge badge-dark-glass">3-Step Selection</span>
                  <span style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.58)' }}>Tap a step</span>
                </div>
                <div className="journey-timeline">
                  {JOURNEY_STEPS.map((step, idx) => {
                    const isOpen = activeStep === idx;
                    return (
                      <button
                        key={step.num}
                        type="button"
                        className={`journey-step journey-step-btn ${isOpen ? 'is-active' : ''}`}
                        onClick={() => setActiveStep(idx)}
                      >
                        <span className="journey-num">{step.num}</span>
                        <div style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
                          <strong style={{ display: 'block', fontSize: '0.9rem', color: '#FFFFFF' }}>{step.title}</strong>
                          <span style={{ fontSize: '0.76rem', color: 'rgba(255,255,255,0.68)' }}>{step.subtitle}</span>
                          {isOpen && (
                            <div className="journey-tip page-transition">
                              {step.tip}
                            </div>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </Reveal>

            <Reveal direction="right" delay={220}>
              <div className="pillar-card">
                <h3 style={{ fontSize: '0.98rem', marginBottom: 12 }}>Eligibility</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 9, fontSize: '0.84rem', color: 'var(--ink-700)' }}>
                  <div className="flex-gap" style={{ gap: 8 }}>
                    <CheckCircle2 size={15} className="text-maroon" /> Enrolled SWU PHINMA student
                  </div>
                  <div className="flex-gap" style={{ gap: 8 }}>
                    <CheckCircle2 size={15} className="text-maroon" /> Good academic standing
                  </div>
                  <div className="flex-gap" style={{ gap: 8 }}>
                    <CheckCircle2 size={15} className="text-maroon" /> Active campus duty & event participation
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
