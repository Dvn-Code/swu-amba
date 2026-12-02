import React, { useState } from 'react';
import { Calendar, MapPin, Search, Users, ArrowRight, Megaphone } from 'lucide-react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import Modal from '../../components/Modal';
import { Reveal, AnimatedNumber } from '../../components/MotionPrimitives';
import { useApp } from '../../context/AppContext';

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

function parseDateParts(dateStr) {
  const parts = String(dateStr || '').split('-');
  if (parts.length === 3) {
    const mIdx = Math.max(0, Math.min(11, Number(parts[1]) - 1));
    return { month: MONTHS[mIdx] || 'TBA', day: parts[2] };
  }
  return { month: 'TBA', day: '--' };
}

export default function PublicEventsPage() {
  const { events, announcements, committees } = useApp();
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [selectedEvent, setSelectedEvent] = useState(null);

  const categories = ['All', 'Recruitment', 'Event Deployment', 'Announcement', 'Spotlight'];

  const featuredEvent =
    events.find((e) => e.status === 'Ongoing') ||
    events.find((e) => e.status === 'Upcoming') ||
    events[0];

  const filtered = events.filter((ev) => {
    const matchCat = category === 'All' || ev.category === category;
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      ev.title.toLowerCase().includes(q) ||
      ev.location.toLowerCase().includes(q) ||
      ev.summary.toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  const committeeName = (id) => committees.find((c) => c.id === id)?.shortName || id;
  const upcomingCount = events.filter((e) => e.status !== 'Completed').length;
  const featuredParts = featuredEvent ? parseDateParts(featuredEvent.date) : null;

  return (
    <div className="page-transition">
      <Navbar />

      {/* Editorial Header */}
      <section className="page-hero-band">
        <div className="container page-hero-split">
          <div>
            <span className="badge badge-maroon-soft stagger-item" style={{ '--stagger': 0 }}>
              <span className="live-indicator" /> Campus Bulletin
            </span>
            <h1 className="stagger-item" style={{ '--stagger': 1 }}>
              Postings & Events
            </h1>
            <p className="stagger-item" style={{ '--stagger': 2 }}>
              Campus deployments, recruitment schedules, and official notices.
            </p>
          </div>

          <div className="page-hero-metrics stagger-item" style={{ '--stagger': 2.5 }}>
            <div className="hero-metric-pill">
              <strong><AnimatedNumber value={upcomingCount} duration={800} /></strong>
              <span>Active</span>
            </div>
            <div className="hero-metric-pill">
              <strong><AnimatedNumber value={events.length} duration={900} /></strong>
              <span>Events</span>
            </div>
            <div className="hero-metric-pill">
              <strong><AnimatedNumber value={announcements.length} duration={950} /></strong>
              <span>Notices</span>
            </div>
          </div>
        </div>
      </section>

      <section className="pub-section">
        <div className="container">
          {/* Featured Spotlight Banner */}
          {featuredEvent && featuredParts && (
            <Reveal direction="scale" style={{ marginBottom: 34 }}>
              <div className="featured-spotlight">
                <div className="event-date-box dark featured-date-box">
                  <span>{featuredParts.month}</span>
                  <strong>{featuredParts.day}</strong>
                </div>

                <div>
                  <div className="flex-gap" style={{ marginBottom: 6 }}>
                    <span className="badge badge-dark-glass">
                      <span className="live-indicator live-indicator-light" />
                      {featuredEvent.status === 'Ongoing' ? 'Live Now' : 'Next Highlight'}
                    </span>
                    <span className="badge badge-dark-glass">{featuredEvent.category}</span>
                  </div>
                  <h2>{featuredEvent.title}</h2>
                  <div className="flex-gap" style={{ fontSize: '0.84rem', color: 'rgba(255,255,255,0.78)', gap: 18 }}>
                    <span className="flex-gap" style={{ gap: 6 }}><Calendar size={14} /> {featuredEvent.time}</span>
                    <span className="flex-gap" style={{ gap: 6 }}><MapPin size={14} /> {featuredEvent.location}</span>
                    <span className="flex-gap" style={{ gap: 6 }}><Users size={14} /> {featuredEvent.assignedCount} Ambassadors</span>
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

          {/* Filter & Search Bar */}
          <Reveal className="filter-toolbar" style={{ marginBottom: 24 }}>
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
            <div className="search-input-wrap filter-search">
              <Search size={16} />
              <input
                type="text"
                className="input"
                placeholder="Search events..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </Reveal>

          {filtered.length === 0 ? (
            <div className="empty-state page-transition">No events match your filter.</div>
          ) : (
            <div key={`${category}-${search}`} className="grid-3">
              {filtered.map((ev, i) => {
                const { month, day } = parseDateParts(ev.date);
                return (
                  <div
                    key={ev.id}
                    className="card card-hover stagger-item"
                    style={{ '--stagger': i, display: 'flex', flexDirection: 'column', gap: 14 }}
                  >
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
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
                        <h3 style={{ fontSize: '1.02rem', lineHeight: 1.25 }}>{ev.title}</h3>
                      </div>
                    </div>

                    <div style={{ fontSize: '0.8rem', color: 'var(--ink-600)', display: 'flex', flexDirection: 'column', gap: 5 }}>
                      <div className="flex-gap" style={{ gap: 7 }}><MapPin size={13} className="text-maroon" /> {ev.location}</div>
                      <div className="flex-gap" style={{ gap: 7 }}><Users size={13} className="text-maroon" /> {ev.assignedCount} Ambassadors • {ev.time}</div>
                    </div>

                    <div className="flex-between" style={{ marginTop: 'auto', paddingTop: 12, borderTop: '1px solid var(--ink-100)' }}>
                      <div className="flex-gap" style={{ gap: 5 }}>
                        {ev.committees.slice(0, 2).map((cid) => (
                          <span key={cid} className="badge badge-outline">{committeeName(cid)}</span>
                        ))}
                      </div>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        style={{ color: 'var(--maroon-800)', fontWeight: 700 }}
                        onClick={() => setSelectedEvent(ev)}
                      >
                        <span>Brief</span>
                        <ArrowRight size={14} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Compact Official Notices */}
          <div style={{ marginTop: 58 }}>
            <Reveal style={{ marginBottom: 18 }}>
              <span className="section-eyebrow">Official Notices</span>
              <h2 className="section-heading">Latest Bulletins</h2>
            </Reveal>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {announcements
                .filter((a) => a.committeeId === 'all' || a.pinned)
                .slice(0, 4)
                .map((ann, idx) => (
                  <Reveal key={ann.id} direction="up" delay={idx * 80}>
                    <div className="notice-strip-row">
                      <div className="flex-gap" style={{ gap: 14, flex: 1 }}>
                        <div className="stat-card-icon" style={{ width: 38, height: 38, flexShrink: 0 }}>
                          <Megaphone size={16} />
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div className="flex-gap" style={{ marginBottom: 3, gap: 8 }}>
                            <span className="badge badge-black">{ann.audience}</span>
                            <span className="text-muted" style={{ fontSize: '0.76rem' }}>{ann.date}</span>
                          </div>
                          <h3 style={{ fontSize: '0.98rem' }}>{ann.title}</h3>
                        </div>
                      </div>
                      <span className="text-muted" style={{ fontSize: '0.78rem', fontWeight: 600, whiteSpace: 'nowrap' }}>
                        {ann.author}
                      </span>
                    </div>
                  </Reveal>
                ))}
            </div>
          </div>
        </div>
      </section>

      <Modal
        isOpen={Boolean(selectedEvent)}
        onClose={() => setSelectedEvent(null)}
        title={selectedEvent?.title || ''}
        subtitle={selectedEvent ? `${selectedEvent.date} • ${selectedEvent.time} • ${selectedEvent.location}` : ''}
        footer={
          <button type="button" className="btn btn-dark" onClick={() => setSelectedEvent(null)}>
            Close
          </button>
        }
      >
        {selectedEvent && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="flex-gap">
              <span className="badge badge-maroon">{selectedEvent.category}</span>
              <span className="badge badge-neutral">{selectedEvent.status}</span>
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

      <Footer />
    </div>
  );
}
