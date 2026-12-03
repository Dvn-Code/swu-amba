import React, { useState, useRef } from 'react';
import {
  Calendar,
  MapPin,
  Search,
  Users,
  ArrowRight,
  Megaphone,
  Pin,
  Clock,
  Plus,
  Upload,
  X,
  Image as ImageIcon,
} from 'lucide-react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import Modal from '../../components/Modal';
import HeroKineticCanvas from '../../components/HeroKineticCanvas';
import InteractivePhotoStage from '../../components/InteractivePhotoStage';
import { Reveal } from '../../components/MotionPrimitives';
import { useApp } from '../../context/AppContext';
import { compressImageFile } from '../../utils/imageUpload';

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

const EMPTY_BULLETIN = {
  title: '',
  committeeId: 'all',
  pinned: false,
  content: '',
  image: null,
};

const EMPTY_EVENT = {
  title: '',
  category: 'Event Deployment',
  status: 'Upcoming',
  date: new Date().toISOString().slice(0, 10),
  time: '08:00 AM – 04:00 PM',
  location: 'PHINMA Hall, SWU PHINMA',
  committees: ['events'],
  assignedCount: 15,
  summary: '',
  details: '',
  image: null,
};

function parseDateParts(dateStr) {
  const parts = String(dateStr || '').split('-');
  if (parts.length === 3) {
    const mIdx = Math.max(0, Math.min(11, Number(parts[1]) - 1));
    return { month: MONTHS[mIdx] || 'TBA', day: parts[2] };
  }
  return { month: 'TBA', day: '--' };
}

export default function PublicEventsPage() {
  const {
    canCreatePost,
    orgSettings,
    events,
    announcements,
    committees,
    createAnnouncement,
    saveEvent,
    addToast,
    requestConfirm,
  } = useApp();

  const [viewMode, setViewMode] = useState('all'); // 'all' | 'bulletins' | 'events'
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [selectedBulletin, setSelectedBulletin] = useState(null);

  const [bulletinModal, setBulletinModal] = useState(false);
  const [bulletinForm, setBulletinForm] = useState(EMPTY_BULLETIN);
  const bulletinImgRef = useRef(null);

  const [eventModal, setEventModal] = useState(false);
  const [eventForm, setEventForm] = useState(EMPTY_EVENT);
  const eventImgRef = useRef(null);

  const categories = ['All', 'Recruitment', 'Event Deployment', 'Announcement', 'Spotlight'];

  const publicBulletins = [...announcements]
    .filter((a) => a.committeeId !== 'loa-reviewers')
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.date.localeCompare(a.date));

  const q = search.trim().toLowerCase();

  const filteredBulletins = publicBulletins.filter((ann) => {
    if (!q) return true;
    return (
      ann.title.toLowerCase().includes(q) ||
      ann.content.toLowerCase().includes(q) ||
      ann.audience.toLowerCase().includes(q) ||
      ann.author.toLowerCase().includes(q)
    );
  });

  const filteredEvents = events.filter((ev) => {
    const matchCat = category === 'All' || ev.category === category;
    const matchSearch =
      !q ||
      ev.title.toLowerCase().includes(q) ||
      ev.location.toLowerCase().includes(q) ||
      ev.summary.toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  const featuredEvent =
    events.find((e) => e.status === 'Ongoing') ||
    events.find((e) => e.status === 'Upcoming') ||
    events[0];

  const leadBulletin = filteredBulletins[0] || null;
  const secondaryBulletins = filteredBulletins.slice(1);

  const committeeName = (id) => committees.find((c) => c.id === id)?.shortName || id;
  const upcomingCount = events.filter((e) => e.status !== 'Completed').length;
  const featuredParts = featuredEvent ? parseDateParts(featuredEvent.date) : null;

  const handleBulletinImage = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, { maxDim: 1080, quality: 0.84 });
      setBulletinForm((prev) => ({ ...prev, image: dataUrl }));
    } catch (err) {
      addToast(err?.message || 'Unable to process image.', 'dark');
    }
  };

  const handleEventImage = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, { maxDim: 1080, quality: 0.84 });
      setEventForm((prev) => ({ ...prev, image: dataUrl }));
    } catch (err) {
      addToast(err?.message || 'Unable to process image.', 'dark');
    }
  };

  const handleBulletinSubmit = async (e) => {
    e.preventDefault();
    const ok = await requestConfirm({
      title: 'Publish Official Bulletin?',
      message: `Are you sure you want to publish "${bulletinForm.title}" to Postings & Events?`,
      confirmLabel: 'Yes, Publish Bulletin',
    });
    if (!ok) return;
    createAnnouncement(bulletinForm);
    setBulletinForm(EMPTY_BULLETIN);
    setBulletinModal(false);
  };

  const handleEventSubmit = async (e) => {
    e.preventDefault();
    const ok = await requestConfirm({
      title: 'Publish Campus Event?',
      message: `Are you sure you want to publish "${eventForm.title}" on ${eventForm.date}?`,
      confirmLabel: 'Yes, Publish Event',
    });
    if (!ok) return;
    saveEvent({ ...eventForm, assignedCount: Number(eventForm.assignedCount) || 12 });
    setEventForm(EMPTY_EVENT);
    setEventModal(false);
  };

  const showBulletins = viewMode === 'all' || viewMode === 'bulletins';
  const showEvents = viewMode === 'all' || viewMode === 'events';
  const siteMedia = orgSettings.siteMedia || {};

  const newsroomSlides = [
    {
      id: 'news-1',
      tag: featuredEvent?.category || 'HIGHLIGHT',
      title: featuredEvent?.title || 'SWU PHINMA Events',
      subtitle: featuredEvent ? `${featuredEvent.date} • ${featuredEvent.location}` : '',
      image: featuredEvent?.image || siteMedia.landingHeroPhoto || null,
      tone: 'maroon',
    },
    {
      id: 'news-2',
      tag: 'BULLETIN',
      title: publicBulletins[0]?.title || 'Official Bulletins',
      subtitle: publicBulletins[0] ? `${publicBulletins[0].audience} • ${publicBulletins[0].date}` : '',
      image: publicBulletins[0]?.image || siteMedia.landingProtocolPhoto || null,
      tone: 'ink',
    },
    {
      id: 'news-3',
      tag: 'SWU PHINMA',
      title: 'Campus Postings & Schedules',
      subtitle: 'Tours, summits, and flagship celebrations.',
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
            <span className="live-indicator" /> Campus Bulletin
          </span>
          <h1 className="stagger-item" style={{ '--stagger': 1 }}>
            Postings &amp; Events
          </h1>
          <p className="stagger-item" style={{ '--stagger': 2 }}>
            Official notices and campus schedules.
          </p>
        </div>
      </section>

      <section className="pub-section">
        <div className="container">
          {/* Interactive Transition Photo Reel */}
          <Reveal direction="scale" style={{ marginBottom: 30 }}>
            <InteractivePhotoStage slides={newsroomSlides} height={280} />
          </Reveal>

          {/* Unified Segmented Navigation + Search Bar */}
          <div className="newsroom-toolbar">
            <div className="newsroom-tabs" role="tablist" aria-label="Filter postings and events">
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'all'}
                className={`newsroom-tab ${viewMode === 'all' ? 'active' : ''}`}
                onClick={() => setViewMode('all')}
              >
                All
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'bulletins'}
                className={`newsroom-tab ${viewMode === 'bulletins' ? 'active' : ''}`}
                onClick={() => setViewMode('bulletins')}
              >
                <Megaphone size={14} />
                <span>Bulletins</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'events'}
                className={`newsroom-tab ${viewMode === 'events' ? 'active' : ''}`}
                onClick={() => setViewMode('events')}
              >
                <Calendar size={14} />
                <span>Events</span>
              </button>
            </div>

            <div className="search-input-wrap filter-search">
              <Search size={16} />
              <input
                type="text"
                className="input"
                placeholder="Search bulletins or events..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          {/* ==========================================================
              SECTION 1: OFFICIAL BULLETINS & POSTINGS (Magazine Layout)
             ========================================================== */}
          {showBulletins && (
            <div className="newsroom-block">
              <div className="flex-between" style={{ marginBottom: 20 }}>
                <div>
                  <span className="section-eyebrow">Official Notices</span>
                  <h2 className="section-heading" style={{ marginBottom: 0 }}>
                    Bulletin Board
                  </h2>
                </div>
              </div>

              {filteredBulletins.length === 0 ? (
                <div className="empty-state">No official bulletins match your search.</div>
              ) : (
                <div className="bulletin-layout">
                  {/* Lead Pinned / Newest Bulletin Card */}
                  {leadBulletin && (
                    <article
                      className="bulletin-lead-card"
                      onClick={() => setSelectedBulletin(leadBulletin)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedBulletin(leadBulletin);
                        }
                      }}
                    >
                      <div className="bulletin-lead-media">
                        {leadBulletin.image ? (
                          <img src={leadBulletin.image} alt={leadBulletin.title} />
                        ) : (
                          <div className="bulletin-lead-graphic">
                            <span className="badge badge-dark-glass">
                              <Megaphone size={12} /> SWU PHINMA Bulletin
                            </span>
                            <div className="bulletin-lead-date">
                              <span>{parseDateParts(leadBulletin.date).month}</span>
                              <strong>{parseDateParts(leadBulletin.date).day}</strong>
                            </div>
                            <span className="bulletin-lead-audience">{leadBulletin.audience}</span>
                          </div>
                        )}
                      </div>

                      <div className="bulletin-lead-content">
                        <div className="flex-gap" style={{ gap: 8 }}>
                          {leadBulletin.pinned && (
                            <span className="badge badge-maroon">
                              <Pin size={11} /> Pinned Notice
                            </span>
                          )}
                          <span className="badge badge-black">{leadBulletin.audience}</span>
                          <span className="text-muted" style={{ fontSize: '0.76rem', fontWeight: 600 }}>
                            {leadBulletin.date}
                          </span>
                        </div>

                        <h3>{leadBulletin.title}</h3>
                        <p className="bulletin-lead-excerpt">{leadBulletin.content}</p>

                        <div className="bulletin-card-footer">
                          <span className="text-muted" style={{ fontSize: '0.78rem', fontWeight: 600 }}>
                            By {leadBulletin.author}
                          </span>
                          <span className="text-maroon flex-gap" style={{ gap: 5, fontSize: '0.82rem', fontWeight: 700 }}>
                            Read Notice <ArrowRight size={14} />
                          </span>
                        </div>
                      </div>
                    </article>
                  )}

                  {/* Secondary Editorial Bulletin Cards */}
                  {secondaryBulletins.length > 0 && (
                    <div className="grid-2 bulletin-subgrid">
                      {secondaryBulletins.map((ann) => (
                        <article
                          key={ann.id}
                          className="bulletin-card card-hover"
                          onClick={() => setSelectedBulletin(ann)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setSelectedBulletin(ann);
                            }
                          }}
                        >
                          {ann.image && (
                            <div className="bulletin-card-thumb">
                              <img src={ann.image} alt={ann.title} />
                            </div>
                          )}

                          <div className="bulletin-card-body">
                            <div className="flex-between" style={{ gap: 8 }}>
                              <div className="flex-gap" style={{ gap: 6 }}>
                                {ann.pinned && (
                                  <span className="badge badge-maroon">
                                    <Pin size={10} /> Pinned
                                  </span>
                                )}
                                <span className="badge badge-maroon-soft">{ann.audience}</span>
                              </div>
                              <span className="text-muted" style={{ fontSize: '0.74rem', fontWeight: 600 }}>
                                {ann.date}
                              </span>
                            </div>

                            <h4>{ann.title}</h4>
                            <p className="bulletin-card-excerpt">{ann.content}</p>

                            <div className="bulletin-card-footer">
                              <span className="text-muted" style={{ fontSize: '0.74rem', fontWeight: 600 }}>
                                {ann.author}
                              </span>
                              <span className="text-maroon flex-gap" style={{ gap: 4, fontSize: '0.78rem', fontWeight: 700 }}>
                                Open <ArrowRight size={13} />
                              </span>
                            </div>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ==========================================================
              SECTION 2: CAMPUS EVENTS & DEPLOYMENT SCHEDULE
             ========================================================== */}
          {showEvents && (
            <div className="newsroom-block" style={{ marginTop: showBulletins ? 54 : 0 }}>
              <div className="flex-between" style={{ marginBottom: 20 }}>
                <div>
                  <span className="section-eyebrow">Schedules &amp; Deployments</span>
                  <h2 className="section-heading" style={{ marginBottom: 0 }}>
                    Campus Events
                  </h2>
                </div>
                <div className="pill-bar">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      className={`pill-btn ${category === cat ? 'active' : ''}`}
                      onClick={() => setCategory(cat)}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Featured Spotlight Event Banner */}
              {featuredEvent && featuredParts && category === 'All' && !q && (
                <Reveal direction="scale" style={{ marginBottom: 26 }}>
                  <div className="featured-spotlight">
                    <div className="event-date-box dark featured-date-box">
                      <span>{featuredParts.month}</span>
                      <strong>{featuredParts.day}</strong>
                    </div>

                    <div style={{ minWidth: 0 }}>
                      <div className="flex-gap" style={{ marginBottom: 6 }}>
                        <span className="badge badge-dark-glass">
                          <span className="live-indicator live-indicator-light" />
                          {featuredEvent.status === 'Ongoing' ? 'Live Now' : 'Next Highlight'}
                        </span>
                        <span className="badge badge-dark-glass">{featuredEvent.category}</span>
                      </div>
                      <h2>{featuredEvent.title}</h2>
                      <div className="flex-gap" style={{ fontSize: '0.84rem', color: 'rgba(255,255,255,0.78)', gap: 16 }}>
                        <span className="flex-gap" style={{ gap: 6 }}><Clock size={14} /> {featuredEvent.time}</span>
                        <span className="flex-gap" style={{ gap: 6 }}><MapPin size={14} /> {featuredEvent.location}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="btn btn-white btn-lg"
                      onClick={() => setSelectedEvent(featuredEvent)}
                    >
                      <span>Inspect Brief</span>
                      <ArrowRight size={16} />
                    </button>
                  </div>
                </Reveal>
              )}

              {filteredEvents.length === 0 ? (
                <div className="empty-state page-transition">No events match your filter.</div>
              ) : (
                <div key={`${category}-${search}`} className="grid-3">
                  {filteredEvents.map((ev, i) => {
                    const { month, day } = parseDateParts(ev.date);
                    return (
                      <article
                        key={ev.id}
                        className="card card-hover stagger-item event-editorial-card"
                        style={{ '--stagger': i }}
                        onClick={() => setSelectedEvent(ev)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedEvent(ev);
                          }
                        }}
                      >
                        {ev.image && (
                          <div className="event-card-cover">
                            <img src={ev.image} alt={ev.title} />
                          </div>
                        )}

                        <div className="event-card-content">
                          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                            <div className="event-date-box">
                              <span>{month}</span>
                              <strong>{day}</strong>
                            </div>
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div className="flex-gap" style={{ marginBottom: 6, gap: 6 }}>
                                <span className="badge badge-maroon-soft">{ev.category}</span>
                                <span className={`badge ${ev.status === 'Ongoing' ? 'badge-maroon' : ev.status === 'Completed' ? 'badge-black' : 'badge-neutral'}`}>
                                  {ev.status === 'Ongoing' && <span className="live-indicator live-indicator-light" />}
                                  {ev.status}
                                </span>
                              </div>
                              <h3 style={{ fontSize: '1.02rem', lineHeight: 1.26 }}>{ev.title}</h3>
                            </div>
                          </div>

                          <p className="text-muted event-card-summary">{ev.summary}</p>

                          <div style={{ fontSize: '0.79rem', color: 'var(--ink-600)', display: 'flex', flexDirection: 'column', gap: 5 }}>
                            <div className="flex-gap" style={{ gap: 7 }}>
                              <MapPin size={13} className="text-maroon" /> {ev.location}
                            </div>
                            <div className="flex-gap" style={{ gap: 7 }}>
                              <Clock size={13} className="text-maroon" /> {ev.time}
                            </div>
                          </div>

                          <div className="flex-between" style={{ marginTop: 'auto', paddingTop: 12, borderTop: '1px solid var(--ink-100)' }}>
                            <div className="flex-gap" style={{ gap: 5 }}>
                              {ev.committees.slice(0, 2).map((cid) => (
                                <span key={cid} className="badge badge-outline">{committeeName(cid)}</span>
                              ))}
                            </div>
                            <span className="text-maroon flex-gap" style={{ gap: 4, fontSize: '0.8rem', fontWeight: 700 }}>
                              Brief <ArrowRight size={14} />
                            </span>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Event Brief Modal */}
      <Modal
        isOpen={Boolean(selectedEvent)}
        onClose={() => setSelectedEvent(null)}
        title={selectedEvent?.title || ''}
        subtitle={selectedEvent ? `${selectedEvent.date} • ${selectedEvent.time} • ${selectedEvent.location}` : ''}
        size="lg"
        footer={
          <button type="button" className="btn btn-dark" onClick={() => setSelectedEvent(null)}>
            Close
          </button>
        }
      >
        {selectedEvent && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {selectedEvent.image && (
              <div className="proof-preview-frame">
                <img src={selectedEvent.image} alt={selectedEvent.title} />
              </div>
            )}
            <div className="flex-gap">
              <span className="badge badge-maroon">{selectedEvent.category}</span>
              <span className="badge badge-neutral">{selectedEvent.status}</span>
              <span className="badge badge-outline">{selectedEvent.assignedCount} Ambassadors</span>
            </div>
            <p>{selectedEvent.summary}</p>
            <div className="card" style={{ background: 'var(--ink-50)' }}>
              <strong style={{ display: 'block', marginBottom: 6, fontSize: '0.86rem' }}>Operational Briefing</strong>
              <p className="text-muted" style={{ fontSize: '0.88rem' }}>{selectedEvent.details}</p>
            </div>
            <div>
              <strong style={{ fontSize: '0.84rem', display: 'block', marginBottom: 8 }}>Assigned Committees</strong>
              <div className="flex-gap">
                {selectedEvent.committees.map((cid) => (
                  <span key={cid} className="badge badge-maroon-soft">{committeeName(cid)}</span>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Full Bulletin Reader Modal */}
      <Modal
        isOpen={Boolean(selectedBulletin)}
        onClose={() => setSelectedBulletin(null)}
        title={selectedBulletin?.title || ''}
        subtitle={selectedBulletin ? `${selectedBulletin.audience} • ${selectedBulletin.date}` : ''}
        size="lg"
        footer={
          <button type="button" className="btn btn-dark" onClick={() => setSelectedBulletin(null)}>
            Close
          </button>
        }
      >
        {selectedBulletin && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {selectedBulletin.image && (
              <div className="proof-preview-frame">
                <img src={selectedBulletin.image} alt={selectedBulletin.title} />
              </div>
            )}
            <div className="flex-gap">
              {selectedBulletin.pinned && (
                <span className="badge badge-maroon">
                  <Pin size={11} /> Pinned Notice
                </span>
              )}
              <span className="badge badge-black">{selectedBulletin.audience}</span>
              <span className="text-muted" style={{ fontSize: '0.8rem' }}>
                Published by {selectedBulletin.author}
              </span>
            </div>
            <p style={{ fontSize: '0.94rem', lineHeight: 1.7, whiteSpace: 'pre-line' }}>
              {selectedBulletin.content}
            </p>
          </div>
        )}
      </Modal>

      {/* Authorized Direct Post Bulletin Modal */}
      <Modal
        isOpen={bulletinModal}
        onClose={() => setBulletinModal(false)}
        title="Post Official Bulletin"
        subtitle="Publishes immediately to the Postings & Events Bulletin Board."
      >
        <form onSubmit={handleBulletinSubmit}>
          <div className="form-group">
            <label>Bulletin Headline <span className="req">*</span></label>
            <input
              className="input"
              required
              value={bulletinForm.title}
              onChange={(e) => setBulletinForm({ ...bulletinForm, title: e.target.value })}
              placeholder="e.g., Uniform Guidelines for Upcoming Campus Event"
            />
          </div>
          <div className="form-group">
            <label>Target Audience</label>
            <select
              className="select"
              value={bulletinForm.committeeId}
              onChange={(e) => setBulletinForm({ ...bulletinForm, committeeId: e.target.value })}
            >
              <option value="all">All Committees &amp; Public</option>
              {committees.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Details <span className="req">*</span></label>
            <textarea
              className="textarea"
              rows={4}
              required
              value={bulletinForm.content}
              onChange={(e) => setBulletinForm({ ...bulletinForm, content: e.target.value })}
              placeholder="Write the official notice or announcement..."
            />
          </div>
          <div className="form-group">
            <label>Bulletin Poster / Picture (Optional)</label>
            <input
              ref={bulletinImgRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={handleBulletinImage}
            />
            {bulletinForm.image ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div className="proof-preview-frame" style={{ maxHeight: 220 }}>
                  <img src={bulletinForm.image} alt="Bulletin preview" style={{ width: '100%', maxHeight: 220, objectFit: 'cover' }} />
                </div>
                <div className="flex-gap">
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => bulletinImgRef.current?.click()}>
                    <Upload size={13} /> Replace Picture
                  </button>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setBulletinForm((p) => ({ ...p, image: null }))}>
                    <X size={13} /> Remove
                  </button>
                </div>
              </div>
            ) : (
              <button type="button" className="proof-dropzone" onClick={() => bulletinImgRef.current?.click()}>
                <ImageIcon size={22} className="text-maroon" />
                <strong style={{ fontSize: '0.86rem' }}>Upload Bulletin Poster</strong>
                <span className="text-muted" style={{ fontSize: '0.74rem' }}>JPG, PNG, or WEBP</span>
              </button>
            )}
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.84rem', marginBottom: 16 }}>
            <input
              type="checkbox"
              checked={bulletinForm.pinned}
              onChange={(e) => setBulletinForm({ ...bulletinForm, pinned: e.target.checked })}
            />
            Feature &amp; pin this bulletin at the top
          </label>
          <div className="flex-gap" style={{ justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-outline" onClick={() => setBulletinModal(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Publish Bulletin</button>
          </div>
        </form>
      </Modal>

      {/* Authorized Direct Create Event Modal */}
      <Modal
        isOpen={eventModal}
        onClose={() => setEventModal(false)}
        title="Add Campus Event"
        size="lg"
      >
        <form onSubmit={handleEventSubmit}>
          <div className="form-group">
            <label>Event Title <span className="req">*</span></label>
            <input
              className="input"
              required
              value={eventForm.title}
              onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
            />
          </div>
          <div className="form-grid" style={{ marginBottom: 14 }}>
            <div className="form-group">
              <label>Category</label>
              <select
                className="select"
                value={eventForm.category}
                onChange={(e) => setEventForm({ ...eventForm, category: e.target.value })}
              >
                <option value="Event Deployment">Event Deployment</option>
                <option value="Recruitment">Recruitment</option>
                <option value="Announcement">Announcement</option>
                <option value="Spotlight">Spotlight</option>
              </select>
            </div>
            <div className="form-group">
              <label>Status</label>
              <select
                className="select"
                value={eventForm.status}
                onChange={(e) => setEventForm({ ...eventForm, status: e.target.value })}
              >
                <option value="Upcoming">Upcoming</option>
                <option value="Ongoing">Ongoing</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>
          <div className="form-grid" style={{ marginBottom: 14 }}>
            <div className="form-group">
              <label>Date <span className="req">*</span></label>
              <input
                type="date"
                className="input"
                required
                value={eventForm.date}
                onChange={(e) => setEventForm({ ...eventForm, date: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Time Schedule <span className="req">*</span></label>
              <input
                className="input"
                required
                value={eventForm.time}
                onChange={(e) => setEventForm({ ...eventForm, time: e.target.value })}
              />
            </div>
          </div>
          <div className="form-grid" style={{ marginBottom: 14 }}>
            <div className="form-group">
              <label>Location <span className="req">*</span></label>
              <input
                className="input"
                required
                value={eventForm.location}
                onChange={(e) => setEventForm({ ...eventForm, location: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Ambassadors Needed</label>
              <input
                type="number"
                min="1"
                className="input"
                value={eventForm.assignedCount}
                onChange={(e) => setEventForm({ ...eventForm, assignedCount: e.target.value })}
              />
            </div>
          </div>
          <div className="form-group">
            <label>Short Summary <span className="req">*</span></label>
            <textarea
              className="textarea"
              rows={2}
              required
              value={eventForm.summary}
              onChange={(e) => setEventForm({ ...eventForm, summary: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Operational Briefing</label>
            <textarea
              className="textarea"
              rows={2}
              value={eventForm.details}
              onChange={(e) => setEventForm({ ...eventForm, details: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Event Cover Photo (Optional)</label>
            <input
              ref={eventImgRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={handleEventImage}
            />
            {eventForm.image ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div className="proof-preview-frame" style={{ maxHeight: 200 }}>
                  <img src={eventForm.image} alt="Event preview" style={{ width: '100%', maxHeight: 200, objectFit: 'cover' }} />
                </div>
                <div className="flex-gap">
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => eventImgRef.current?.click()}>
                    <Upload size={13} /> Replace Photo
                  </button>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEventForm((p) => ({ ...p, image: null }))}>
                    <X size={13} /> Remove
                  </button>
                </div>
              </div>
            ) : (
              <button type="button" className="proof-dropzone" onClick={() => eventImgRef.current?.click()}>
                <ImageIcon size={22} className="text-maroon" />
                <strong style={{ fontSize: '0.86rem' }}>Upload Event Cover Photo</strong>
                <span className="text-muted" style={{ fontSize: '0.74rem' }}>JPG, PNG, or WEBP</span>
              </button>
            )}
          </div>
          <div className="flex-gap" style={{ justifyContent: 'flex-end', marginTop: 14 }}>
            <button type="button" className="btn btn-outline" onClick={() => setEventModal(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Publish Event</button>
          </div>
        </form>
      </Modal>

      <Footer />
    </div>
  );
}
