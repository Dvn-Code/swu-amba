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
import TriptychCarousel from '../../components/TriptychCarousel';
import InteractivePhotoStage from '../../components/InteractivePhotoStage';
import ShowcaseFeed from '../../components/ShowcaseFeed';
import HeroKineticCanvas from '../../components/HeroKineticCanvas';
import { Reveal, TiltCard } from '../../components/MotionPrimitives';
import { useApp } from '../../context/AppContext';
import { compressImageFile } from '../../utils/imageUpload';
import ambaHorizontal from '../../../Images/AMBA_Horizontal.png';
import ambaEmblem from '../../../Images/AMBA-Emblem.png';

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
  const [activeCommitteeId, setActiveCommitteeId] = useState(null);

  const logoStageRef = useRef(null);
  const heroSectionRef = useRef(null);
  const awardPhotoRef = useRef(null);
  const flagshipPhotoRef = useRef(null);
  const siteMedia = orgSettings.siteMedia || {};

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });

    let rafId = null;
    const updateHeroScroll = () => {
      rafId = null;
      const hero = heroSectionRef.current;
      if (!hero) return;
      // On phones/touch devices hero is static flow for zero jitter
      if (window.innerWidth <= 768 || !window.matchMedia?.('(hover: hover)').matches) {
        hero.style.setProperty('--hero-progress', '0');
        return;
      }
      const y = window.scrollY || document.documentElement.scrollTop || 0;
      const vh = window.innerHeight || 1;
      const progress = Math.min(1, Math.max(0, y / (vh * 0.85)));
      hero.style.setProperty('--hero-progress', progress.toFixed(4));
    };
    const scheduleUpdate = () => {
      if (!rafId) rafId = requestAnimationFrame(updateHeroScroll);
    };
    updateHeroScroll();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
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

  // Magnetic 3D perspective + live specular sheen tracking (desktop mouse only)
  const handleHeroMove = (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    if (!window.matchMedia?.('(hover: hover)').matches) return;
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
        {/* Full-Bleed Curved Panoramic Photo Showcase Section */}
        <section id="showcase" className="pub-section pub-section-tinted showcase-open-section">
          <TriptychCarousel
            items={[
              {
                id: 'trip-tours',
                label: 'Campus Tours',
                title: 'Urgello Campus Welcome Team',
                image: siteMedia.landingCampusToursPhoto,
              },
              {
                id: 'trip-hero',
                label: 'SWU PHINMA Ambassadors',
                title: 'SWU PHINMA Student Ambassadors in Action',
                image: siteMedia.landingHeroPhoto,
              },
              {
                id: 'trip-protocol',
                label: 'Events & Protocol',
                title: 'Institutional Summits',
                image: siteMedia.landingProtocolPhoto,
              },
              {
                id: 'trip-regalia',
                label: 'Induction & Regalia',
                title: 'SWU PHINMA Ambassador Regalia',
                image: siteMedia.aboutRegaliaPhoto,
              },
              {
                id: 'trip-hq',
                label: 'Urgello Campus HQ',
                title: 'Student Ambassadors Headquarters',
                image: siteMedia.contactHqPhoto,
              },
            ]}
          />
        </section>

        {/* Four Committees Section — Seamless Full-Bleed Architectural Strip */}
        <section className="committees-full-section" aria-label="Ambassador Committees">
          <div
            className="committees-full-strip"
            onMouseLeave={() => setActiveCommitteeId(null)}
          >
            {committees.map((comm, i) => {
              const Icon = COMMITTEE_ICONS[comm.id] || Users;
              const isExpanded = activeCommitteeId === comm.id;
              const hasActive = activeCommitteeId !== null;
              const indexLabel = String(i + 1).padStart(2, '0');

              return (
                <article
                  key={comm.id}
                  className={`committee-full-panel panel-tone-${i + 1}${isExpanded ? ' is-expanded' : ''}${hasActive && !isExpanded ? ' is-dimmed' : ''}`}
                  onMouseEnter={() => {
                    if (window.matchMedia?.('(hover: hover)').matches) {
                      setActiveCommitteeId(comm.id);
                    }
                  }}
                  onClick={() => {
                    if (window.innerWidth > 640) {
                      setActiveCommitteeId((prev) => (prev === comm.id ? null : comm.id));
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setActiveCommitteeId((prev) => (prev === comm.id ? null : comm.id));
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  aria-expanded={isExpanded}
                >
                  <span className="committee-panel-num" aria-hidden="true">
                    {indexLabel}
                  </span>
                  <img
                    src={ambaEmblem}
                    alt=""
                    aria-hidden="true"
                    className="committee-panel-emblem"
                    draggable={false}
                  />

                  <div className="committee-panel-top">
                    <div className="committee-panel-icon">
                      <Icon size={21} />
                    </div>
                    <span className="committee-panel-code">{comm.code}</span>
                  </div>

                  <div className="committee-panel-bottom">
                    <span className="committee-panel-index">{indexLabel} / 04</span>
                    <h3 className="committee-panel-title">{comm.name}</h3>
                    <p className="committee-panel-tagline">{comm.tagline}</p>
                    <div className="committee-panel-meta">
                      <span>Overseen by {comm.overseerPosition}</span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Minimal Instagram-Style Recent Events Showcase (Heart + Comments, Super Admin Create Post) */}
        <ShowcaseFeed />

        {/* Student Ambassador Awards & Certificates — Seamless Full-Bleed Stage */}
        <section className="awards-full-section" aria-label="Awards and Certificates">
          <InteractivePhotoStage
            fullBleed
            height="clamp(380px, 56vh, 520px)"
            intervalMs={5000}
            className="awards-full-stage"
            slides={awards.map((item, i) => ({
              id: item.id,
              tag: item.category,
              title: item.title,
              subtitle: `${item.issuer} · ${item.date}`,
              image: item.image,
              tone: i % 3 === 1 ? 'ink' : i % 3 === 2 ? 'crimson' : '',
              raw: item,
            }))}
            onSlideClick={(slide) => {
              if (slide.raw) setInspectAward(slide.raw);
            }}
            renderActions={
              isSuperAdmin
                ? (slide) => (
                    <div className="photo-stage-admin-actions">
                      <button
                        type="button"
                        className="photo-stage-action-btn"
                        onClick={openAddAward}
                        title="Add award"
                        aria-label="Add award"
                      >
                        <Plus size={14} />
                      </button>
                      <button
                        type="button"
                        className="photo-stage-action-btn"
                        onClick={() => openEditAward(slide.raw)}
                        title="Edit award"
                        aria-label="Edit award"
                      >
                        <Edit3 size={14} />
                      </button>
                      <button
                        type="button"
                        className="photo-stage-action-btn"
                        onClick={() => handleDeleteAward(slide.raw)}
                        title="Delete award"
                        aria-label="Delete award"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  )
                : undefined
            }
          />
        </section>

        {/* Flagship SWU Big Events (SIGLAKAS, MUNDO GRANATE, SWU NEXT, etc.) — Seamless Full-Bleed Stage */}
        <section className="awards-full-section" aria-label="SWU Signature Events">
          <InteractivePhotoStage
            fullBleed
            height="clamp(380px, 56vh, 520px)"
            intervalMs={5400}
            className="awards-full-stage"
            slides={flagshipEvents.map((ev, i) => ({
              id: ev.id,
              tag: ev.season || 'University Flagship',
              title: ev.title,
              subtitle: ev.tag,
              image: ev.image,
              tone: i % 3 === 0 ? 'crimson' : i % 3 === 1 ? 'ink' : '',
              raw: ev,
            }))}
            onSlideClick={(slide) => {
              if (slide.raw) setInspectFlagship(slide.raw);
            }}
            renderActions={
              isSuperAdmin
                ? (slide) => (
                    <div className="photo-stage-admin-actions">
                      <button
                        type="button"
                        className="photo-stage-action-btn"
                        onClick={openAddFlagship}
                        title="Add highlight event"
                        aria-label="Add highlight event"
                      >
                        <Plus size={14} />
                      </button>
                      <button
                        type="button"
                        className="photo-stage-action-btn"
                        onClick={() => openEditFlagship(slide.raw)}
                        title="Edit highlight event"
                        aria-label="Edit highlight event"
                      >
                        <Edit3 size={14} />
                      </button>
                      <button
                        type="button"
                        className="photo-stage-action-btn"
                        onClick={() => handleDeleteFlagship(slide.raw)}
                        title="Delete highlight event"
                        aria-label="Delete highlight event"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  )
                : undefined
            }
          />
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
