import React, { useRef, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  Package,
  Sparkles,
  Camera,
  Users,
  ChevronDown,
  Award,
  Flame,
  Plus,
  Edit3,
  Trash2,
  Upload,
  X,
  Image as ImageIcon,
} from 'lucide-react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import Modal from '../../components/Modal';
import PhotoPlaceholder from '../../components/PhotoPlaceholder';
import ShowcaseFeed from '../../components/ShowcaseFeed';
import HeroKineticCanvas from '../../components/HeroKineticCanvas';
import { Reveal, TiltCard } from '../../components/MotionPrimitives';
import { useApp } from '../../context/AppContext';
import { compressImageFile } from '../../utils/imageUpload';
import ambaHorizontal from '../../../Images/AMBA_Horizontal.png';

const COMMITTEE_ICONS = {
  logistics: Package,
  events: Calendar,
  'branding-content': Sparkles,
  documentation: Camera,
};

const EMPTY_AWARD = {
  id: null,
  title: '',
  category: 'Certificate of Recognition',
  issuer: 'Southwestern University PHINMA',
  date: '2026',
  description: '',
  image: null,
};

const EMPTY_FLAGSHIP = {
  id: null,
  title: '',
  tag: 'University Flagship Event',
  season: 'Annual Highlight',
  summary: '',
  image: null,
};

export default function LandingPage() {
  const {
    isSuperAdmin,
    committees,
    orgSettings,
    awards,
    flagshipEvents,
    saveAward,
    deleteAward,
    saveFlagshipEvent,
    deleteFlagshipEvent,
    addToast,
    requestConfirm,
  } = useApp();

  const [inspectAward, setInspectAward] = useState(null);
  const [inspectFlagship, setInspectFlagship] = useState(null);
  const [awardModal, setAwardModal] = useState(false);
  const [awardForm, setAwardForm] = useState(EMPTY_AWARD);
  const [flagshipModal, setFlagshipModal] = useState(false);
  const [flagshipForm, setFlagshipForm] = useState(EMPTY_FLAGSHIP);

  const logoStageRef = useRef(null);
  const heroSectionRef = useRef(null);
  const awardPhotoRef = useRef(null);
  const flagshipPhotoRef = useRef(null);
  const siteMedia = orgSettings.siteMedia || {};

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

  // Super Admin Award CRUD
  const openAddAward = () => {
    setAwardForm(EMPTY_AWARD);
    setAwardModal(true);
  };

  const openEditAward = (item) => {
    setAwardForm({ image: null, ...item });
    setAwardModal(true);
  };

  const handleAwardPhoto = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, { maxDim: 1080, quality: 0.84 });
      setAwardForm((prev) => ({ ...prev, image: dataUrl }));
    } catch (err) {
      addToast(err?.message || 'Unable to process image.', 'dark');
    }
  };

  const handleAwardSubmit = async (e) => {
    e.preventDefault();
    const isEdit = Boolean(awardForm.id);
    const ok = await requestConfirm({
      title: isEdit ? 'Update Award / Certificate?' : 'Add Award / Certificate?',
      message: isEdit
        ? `Are you sure you want to save updates to "${awardForm.title}"?`
        : `Are you sure you want to publish "${awardForm.title}" to the Landing Page?`,
      confirmLabel: isEdit ? 'Yes, Save Changes' : 'Yes, Add Award',
    });
    if (!ok) return;
    if (saveAward(awardForm)) {
      setAwardModal(false);
      setAwardForm(EMPTY_AWARD);
    }
  };

  const handleDeleteAward = async (item) => {
    const ok = await requestConfirm({
      title: 'Delete Award?',
      message: `Are you sure you want to remove "${item.title}" from Awards & Certificates?`,
      confirmLabel: 'Yes, Delete',
      tone: 'danger',
    });
    if (ok) {
      deleteAward(item.id);
      if (inspectAward?.id === item.id) setInspectAward(null);
    }
  };

  // Super Admin SWU Signature Big Events CRUD
  const openAddFlagship = () => {
    setFlagshipForm(EMPTY_FLAGSHIP);
    setFlagshipModal(true);
  };

  const openEditFlagship = (item) => {
    setFlagshipForm({ image: null, ...item });
    setFlagshipModal(true);
  };

  const handleFlagshipPhoto = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, { maxDim: 1120, quality: 0.84 });
      setFlagshipForm((prev) => ({ ...prev, image: dataUrl }));
    } catch (err) {
      addToast(err?.message || 'Unable to process image.', 'dark');
    }
  };

  const handleFlagshipSubmit = async (e) => {
    e.preventDefault();
    const isEdit = Boolean(flagshipForm.id);
    const ok = await requestConfirm({
      title: isEdit ? 'Update SWU Highlight Event?' : 'Add SWU Highlight Event?',
      message: isEdit
        ? `Are you sure you want to save changes to "${flagshipForm.title}"?`
        : `Are you sure you want to add "${flagshipForm.title}" to SWU Signature Events?`,
      confirmLabel: isEdit ? 'Yes, Save Changes' : 'Yes, Add Event',
    });
    if (!ok) return;
    if (saveFlagshipEvent(flagshipForm)) {
      setFlagshipModal(false);
      setFlagshipForm(EMPTY_FLAGSHIP);
    }
  };

  const handleDeleteFlagship = async (item) => {
    const ok = await requestConfirm({
      title: 'Remove SWU Highlight Event?',
      message: `Are you sure you want to remove "${item.title}" from the Landing Page highlights?`,
      confirmLabel: 'Yes, Remove',
      tone: 'danger',
    });
    if (ok) {
      deleteFlagshipEvent(item.id);
      if (inspectFlagship?.id === item.id) setInspectFlagship(null);
    }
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
                      imageSrc={siteMedia.landingHeroPhoto}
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
                      imageSrc={siteMedia.landingCampusToursPhoto}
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
                      imageSrc={siteMedia.landingProtocolPhoto}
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

        {/* Minimal Instagram-Style Recent Events Showcase (Heart + Comments, Super Admin Create Post) */}
        <ShowcaseFeed />

        {/* Student Ambassador Awards & Certificates */}
        <section className="pub-section">
          <div className="container">
            <Reveal className="flex-between" style={{ marginBottom: 30 }}>
              <div>
                <span className="section-eyebrow">Honors &amp; Distinctions</span>
                <h2 className="section-heading">Awards &amp; Certificates</h2>
              </div>
              {isSuperAdmin && (
                <button type="button" className="btn btn-primary" onClick={openAddAward}>
                  <Plus size={16} /> <span>Add Award</span>
                </button>
              )}
            </Reveal>

            <div className="grid-3">
              {awards.map((item, i) => (
                <Reveal key={item.id} direction="up" delay={i * 100} style={{ display: 'flex' }}>
                  <div
                    className="card card-hover"
                    onClick={() => setInspectAward(item)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setInspectAward(item);
                      }
                    }}
                    style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 12, cursor: 'pointer' }}
                  >
                    <PhotoPlaceholder
                      className="photo-slot-event"
                      variant="light"
                      tag="CERTIFICATE"
                      title={item.title}
                      dimensions="800 × 560 px"
                      imageSrc={item.image}
                    />
                    <div className="flex-between" style={{ gap: 8 }}>
                      <span className="badge badge-maroon-soft">
                        <Award size={11} /> {item.category}
                      </span>
                      <span className="text-muted" style={{ fontSize: '0.74rem', fontWeight: 600 }}>
                        {item.date}
                      </span>
                    </div>
                    <h3 style={{ fontSize: '1.04rem', lineHeight: 1.28 }}>{item.title}</h3>
                    <p
                      className="text-muted"
                      style={{
                        fontSize: '0.84rem',
                        display: '-webkit-box',
                        WebkitLineClamp: 3,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {item.description}
                    </p>
                    <div
                      className="flex-between"
                      style={{
                        marginTop: 'auto',
                        paddingTop: 10,
                        borderTop: '1px solid var(--ink-100)',
                        fontSize: '0.76rem',
                        color: 'var(--ink-600)',
                      }}
                    >
                      <span>{item.issuer}</span>
                      {isSuperAdmin ? (
                        <div className="flex-gap" style={{ gap: 4 }} onClick={(e) => e.stopPropagation()}>
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            style={{ padding: '4px 7px' }}
                            onClick={() => openEditAward(item)}
                            title="Edit award"
                          >
                            <Edit3 size={13} />
                          </button>
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            style={{ padding: '4px 7px', color: 'var(--maroon-700)' }}
                            onClick={() => handleDeleteAward(item)}
                            title="Delete award"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      ) : (
                        <span className="text-maroon" style={{ fontWeight: 700 }}>View &rarr;</span>
                      )}
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Flagship SWU Big Events (SIGLAKAS, MUNDO GRANATE, SWU NEXT, etc.) */}
        <section className="pub-section pub-section-tinted">
          <div className="container">
            <Reveal className="flex-between" style={{ marginBottom: 30 }}>
              <div>
                <span className="section-eyebrow">University Flagships</span>
                <h2 className="section-heading">SWU Signature Events</h2>
              </div>
              <div className="flex-gap">
                {isSuperAdmin && (
                  <button type="button" className="btn btn-primary" onClick={openAddFlagship}>
                    <Plus size={16} /> <span>Add Highlight</span>
                  </button>
                )}
                <Link to="/events-postings" className="btn btn-outline">
                  <span>All Events</span> <ArrowRight size={15} />
                </Link>
              </div>
            </Reveal>

            <div className="grid-3">
              {flagshipEvents.map((ev, i) => (
                <Reveal key={ev.id} direction="scale" delay={i * 110} style={{ display: 'flex' }}>
                  <TiltCard maxTilt={3.5} style={{ width: '100%', display: 'flex' }}>
                    <div
                      className={`card card-hover ${i === 0 ? 'card-dark' : ''}`}
                      onClick={() => setInspectFlagship(ev)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setInspectFlagship(ev);
                        }
                      }}
                      style={{ display: 'flex', flexDirection: 'column', gap: 13, width: '100%', cursor: 'pointer' }}
                    >
                      <PhotoPlaceholder
                        className="photo-slot-event"
                        variant={i === 0 ? 'dark' : 'light'}
                        tag={ev.title}
                        title={ev.tag}
                        dimensions="900 × 560 px"
                        imageSrc={ev.image}
                      />
                      <div className="flex-between" style={{ gap: 8 }}>
                        <span className={`badge ${i === 0 ? 'badge-dark-glass' : 'badge-maroon'}`}>
                          <Flame size={11} /> {ev.season}
                        </span>
                        {isSuperAdmin && (
                          <div className="flex-gap" style={{ gap: 4 }} onClick={(e) => e.stopPropagation()}>
                            <button
                              type="button"
                              className={`btn btn-sm ${i === 0 ? 'btn-outline-light' : 'btn-ghost'}`}
                              style={{ padding: '4px 7px' }}
                              onClick={() => openEditFlagship(ev)}
                              title="Edit highlight event"
                            >
                              <Edit3 size={13} />
                            </button>
                            <button
                              type="button"
                              className={`btn btn-sm ${i === 0 ? 'btn-outline-light' : 'btn-ghost'}`}
                              style={{ padding: '4px 7px' }}
                              onClick={() => handleDeleteFlagship(ev)}
                              title="Delete highlight event"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        )}
                      </div>
                      <div>
                        <h3 style={{ fontSize: '1.22rem', letterSpacing: '0.02em', marginBottom: 4 }}>
                          {ev.title}
                        </h3>
                        <div style={{ fontSize: '0.78rem', fontWeight: 700, opacity: i === 0 ? 0.78 : 0.68, marginBottom: 8 }}>
                          {ev.tag}
                        </div>
                        <p style={{ fontSize: '0.84rem', opacity: i === 0 ? 0.8 : 0.72, lineHeight: 1.55 }}>
                          {ev.summary}
                        </p>
                      </div>
                    </div>
                  </TiltCard>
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

      {/* Inspect Award Modal */}
      <Modal
        isOpen={Boolean(inspectAward)}
        onClose={() => setInspectAward(null)}
        title={inspectAward?.title || ''}
        subtitle={inspectAward ? `${inspectAward.issuer} • ${inspectAward.date}` : ''}
        size="lg"
        footer={
          <button type="button" className="btn btn-dark" onClick={() => setInspectAward(null)}>
            Close
          </button>
        }
      >
        {inspectAward && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {inspectAward.image && (
              <div className="proof-preview-frame">
                <img src={inspectAward.image} alt={inspectAward.title} />
              </div>
            )}
            <div className="flex-gap">
              <span className="badge badge-maroon">
                <Award size={11} /> {inspectAward.category}
              </span>
              <span className="badge badge-outline">{inspectAward.date}</span>
            </div>
            <p style={{ fontSize: '0.92rem', lineHeight: 1.6 }}>{inspectAward.description}</p>
          </div>
        )}
      </Modal>

      {/* Inspect Flagship Event Modal */}
      <Modal
        isOpen={Boolean(inspectFlagship)}
        onClose={() => setInspectFlagship(null)}
        title={inspectFlagship?.title || ''}
        subtitle={inspectFlagship ? `${inspectFlagship.tag} • ${inspectFlagship.season}` : ''}
        size="lg"
        footer={
          <button type="button" className="btn btn-dark" onClick={() => setInspectFlagship(null)}>
            Close
          </button>
        }
      >
        {inspectFlagship && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {inspectFlagship.image && (
              <div className="proof-preview-frame">
                <img src={inspectFlagship.image} alt={inspectFlagship.title} />
              </div>
            )}
            <div className="flex-gap">
              <span className="badge badge-maroon">
                <Flame size={11} /> {inspectFlagship.season}
              </span>
              <span className="badge badge-black">{inspectFlagship.tag}</span>
            </div>
            <p style={{ fontSize: '0.92rem', lineHeight: 1.65 }}>{inspectFlagship.summary}</p>
          </div>
        )}
      </Modal>

      {/* Super Admin Add / Edit Award Modal */}
      <Modal
        isOpen={awardModal}
        onClose={() => setAwardModal(false)}
        title={awardForm.id ? 'Edit Award / Certificate' : 'Add Award / Certificate'}
      >
        <form onSubmit={handleAwardSubmit}>
          <div className="form-group">
            <label>Award or Certificate Title <span className="req">*</span></label>
            <input
              className="input"
              required
              placeholder="e.g., Certificate of Excellence in Student Leadership"
              value={awardForm.title}
              onChange={(e) => setAwardForm({ ...awardForm, title: e.target.value })}
            />
          </div>
          <div className="form-grid" style={{ marginBottom: 14 }}>
            <div className="form-group">
              <label>Award Type</label>
              <input
                className="input"
                placeholder="Certificate of Recognition"
                value={awardForm.category}
                onChange={(e) => setAwardForm({ ...awardForm, category: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Year / Term</label>
              <input
                className="input"
                placeholder="AY 2026–2027"
                value={awardForm.date}
                onChange={(e) => setAwardForm({ ...awardForm, date: e.target.value })}
              />
            </div>
          </div>
          <div className="form-group">
            <label>Awarding Body / Issuer</label>
            <input
              className="input"
              placeholder="Southwestern University PHINMA"
              value={awardForm.issuer}
              onChange={(e) => setAwardForm({ ...awardForm, issuer: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Description <span className="req">*</span></label>
            <textarea
              className="textarea"
              rows={3}
              required
              placeholder="Brief details about this certificate or honor..."
              value={awardForm.description}
              onChange={(e) => setAwardForm({ ...awardForm, description: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Certificate / Award Photo</label>
            <input
              ref={awardPhotoRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={handleAwardPhoto}
            />
            {awardForm.image ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div className="proof-preview-frame" style={{ maxHeight: 220 }}>
                  <img src={awardForm.image} alt="Certificate preview" style={{ width: '100%', maxHeight: 220, objectFit: 'cover' }} />
                </div>
                <div className="flex-gap">
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => awardPhotoRef.current?.click()}>
                    <Upload size={13} /> Replace Photo
                  </button>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setAwardForm((p) => ({ ...p, image: null }))}>
                    <X size={13} /> Remove
                  </button>
                </div>
              </div>
            ) : (
              <button type="button" className="proof-dropzone" onClick={() => awardPhotoRef.current?.click()}>
                <ImageIcon size={22} className="text-maroon" />
                <strong style={{ fontSize: '0.86rem' }}>Upload Certificate / Trophy Photo</strong>
                <span className="text-muted" style={{ fontSize: '0.74rem' }}>JPG, PNG, or WEBP</span>
              </button>
            )}
          </div>
          <div className="flex-gap" style={{ justifyContent: 'flex-end', marginTop: 14 }}>
            <button type="button" className="btn btn-outline" onClick={() => setAwardModal(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">{awardForm.id ? 'Save Changes' : 'Add Award'}</button>
          </div>
        </form>
      </Modal>

      {/* Super Admin Add / Edit SWU Signature Event Modal */}
      <Modal
        isOpen={flagshipModal}
        onClose={() => setFlagshipModal(false)}
        title={flagshipForm.id ? 'Edit SWU Signature Event' : 'Add SWU Signature Event'}
      >
        <form onSubmit={handleFlagshipSubmit}>
          <div className="form-group">
            <label>Event Name <span className="req">*</span></label>
            <input
              className="input"
              required
              placeholder="e.g., SIGLAKAS, MUNDO GRANATE, SWU NEXT"
              value={flagshipForm.title}
              onChange={(e) => setFlagshipForm({ ...flagshipForm, title: e.target.value })}
            />
          </div>
          <div className="form-grid" style={{ marginBottom: 14 }}>
            <div className="form-group">
              <label>Subtitle / Tagline</label>
              <input
                className="input"
                placeholder="Annual Intramurals & Sports Fest"
                value={flagshipForm.tag}
                onChange={(e) => setFlagshipForm({ ...flagshipForm, tag: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Badge Label</label>
              <input
                className="input"
                placeholder="University Flagship"
                value={flagshipForm.season}
                onChange={(e) => setFlagshipForm({ ...flagshipForm, season: e.target.value })}
              />
            </div>
          </div>
          <div className="form-group">
            <label>Event Highlight Summary <span className="req">*</span></label>
            <textarea
              className="textarea"
              rows={3}
              required
              placeholder="Describe how SWU PHINMA celebrates this flagship event..."
              value={flagshipForm.summary}
              onChange={(e) => setFlagshipForm({ ...flagshipForm, summary: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Event Highlight Photo</label>
            <input
              ref={flagshipPhotoRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={handleFlagshipPhoto}
            />
            {flagshipForm.image ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div className="proof-preview-frame" style={{ maxHeight: 220 }}>
                  <img src={flagshipForm.image} alt="Flagship preview" style={{ width: '100%', maxHeight: 220, objectFit: 'cover' }} />
                </div>
                <div className="flex-gap">
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => flagshipPhotoRef.current?.click()}>
                    <Upload size={13} /> Replace Photo
                  </button>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setFlagshipForm((p) => ({ ...p, image: null }))}>
                    <X size={13} /> Remove
                  </button>
                </div>
              </div>
            ) : (
              <button type="button" className="proof-dropzone" onClick={() => flagshipPhotoRef.current?.click()}>
                <ImageIcon size={22} className="text-maroon" />
                <strong style={{ fontSize: '0.86rem' }}>Upload Event Banner Photo</strong>
                <span className="text-muted" style={{ fontSize: '0.74rem' }}>JPG, PNG, or WEBP</span>
              </button>
            )}
          </div>
          <div className="flex-gap" style={{ justifyContent: 'flex-end', marginTop: 14 }}>
            <button type="button" className="btn btn-outline" onClick={() => setFlagshipModal(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">{flagshipForm.id ? 'Save Changes' : 'Add Highlight'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
