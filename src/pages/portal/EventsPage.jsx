import React, { useState } from 'react';
import { Calendar, MapPin, Plus, Edit3, Trash2, Pin, Megaphone, Users } from 'lucide-react';
import Modal from '../../components/Modal';
import { useApp } from '../../context/AppContext';

const EMPTY_EVENT = {
  id: null,
  title: '',
  category: 'Event Deployment',
  date: '2026-12-20',
  time: '08:00 AM – 04:00 PM',
  location: 'PHINMA Hall, SWU PHINMA',
  committees: ['events'],
  assignedCount: 15,
  status: 'Upcoming',
  summary: '',
  details: '',
};

export default function EventsPage() {
  const {
    isAdminOrAbove,
    events,
    announcements,
    committees,
    saveEvent,
    deleteEvent,
    createAnnouncement,
    togglePinAnnouncement,
    deleteAnnouncement,
    requestConfirm,
  } = useApp();

  const [tab, setTab] = useState('events');
  const [statusFilter, setStatusFilter] = useState('All');
  const [eventModal, setEventModal] = useState(false);
  const [eventForm, setEventForm] = useState(EMPTY_EVENT);

  const [annModal, setAnnModal] = useState(false);
  const [annForm, setAnnForm] = useState({
    title: '',
    committeeId: 'all',
    pinned: false,
    content: '',
  });

  const openCreateEvent = () => {
    setEventForm(EMPTY_EVENT);
    setEventModal(true);
  };

  const openEditEvent = (ev) => {
    setEventForm({ ...ev });
    setEventModal(true);
  };

  const toggleEventCommittee = (cid) => {
    setEventForm((prev) => {
      const exists = prev.committees.includes(cid);
      const next = exists ? prev.committees.filter((id) => id !== cid) : [...prev.committees, cid];
      return { ...prev, committees: next.length ? next : ['events'] };
    });
  };

  const handleEventSubmit = async (e) => {
    e.preventDefault();
    const isEdit = Boolean(eventForm.id);
    const ok = await requestConfirm({
      title: isEdit ? 'Update Event?' : 'Publish New Event?',
      message: isEdit
        ? `Are you sure you want to save updates to "${eventForm.title}"?`
        : `Are you sure you want to add and publish "${eventForm.title}" on ${eventForm.date}?`,
      confirmLabel: isEdit ? 'Yes, Save Changes' : 'Yes, Publish Event',
    });
    if (!ok) return;
    saveEvent({ ...eventForm, assignedCount: Number(eventForm.assignedCount) || 10 });
    setEventModal(false);
  };

  const handleDeleteEvent = async (ev) => {
    const ok = await requestConfirm({
      title: 'Delete Event?',
      message: `Are you sure you want to permanently delete "${ev.title}"?`,
      confirmLabel: 'Yes, Delete Event',
      tone: 'danger',
    });
    if (ok) deleteEvent(ev.id);
  };

  const handleAnnSubmit = async (e) => {
    e.preventDefault();
    const ok = await requestConfirm({
      title: 'Publish Announcement?',
      message: `Are you sure you want to post "${annForm.title}" to the bulletin board?`,
      confirmLabel: 'Yes, Publish',
    });
    if (!ok) return;
    createAnnouncement(annForm);
    setAnnModal(false);
    setAnnForm({ title: '', committeeId: 'all', pinned: false, content: '' });
  };

  const handleTogglePin = async (ann) => {
    const ok = await requestConfirm({
      title: ann.pinned ? 'Unpin Announcement?' : 'Pin Announcement?',
      message: `Are you sure you want to ${ann.pinned ? 'unpin' : 'pin'} "${ann.title}"?`,
      confirmLabel: ann.pinned ? 'Yes, Unpin' : 'Yes, Pin',
    });
    if (ok) togglePinAnnouncement(ann.id);
  };

  const handleDeleteAnnouncement = async (ann) => {
    const ok = await requestConfirm({
      title: 'Delete Announcement?',
      message: `Are you sure you want to permanently delete "${ann.title}"?`,
      confirmLabel: 'Yes, Delete',
      tone: 'danger',
    });
    if (ok) deleteAnnouncement(ann.id);
  };

  const filteredEvents = events.filter((e) => statusFilter === 'All' || e.status === statusFilter);
  const committeeName = (id) => committees.find((c) => c.id === id)?.shortName || id;

  return (
    <div className="portal-page">
      <div className="page-head-row">
        <div className="page-head-copy">
          <span className="section-eyebrow">Schedules & Communications</span>
          <h1>Events & Announcements</h1>
          <p className="text-muted">
            Coordinate upcoming organizational deployments, trainings, and official bulletins.
          </p>
        </div>

        {isAdminOrAbove && (
          <div className="page-head-actions">
            <button type="button" className="btn btn-outline" onClick={() => setAnnModal(true)}>
              <Megaphone size={15} /> Post Announcement
            </button>
            <button type="button" className="btn btn-primary" onClick={openCreateEvent}>
              <Plus size={15} /> Create Event
            </button>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex-between">
        <div className="pill-bar">
          <button
            type="button"
            className={`pill-btn ${tab === 'events' ? 'active' : ''}`}
            onClick={() => setTab('events')}
          >
            Events ({events.length})
          </button>
          <button
            type="button"
            className={`pill-btn ${tab === 'announcements' ? 'active' : ''}`}
            onClick={() => setTab('announcements')}
          >
            Announcements ({announcements.length})
          </button>
        </div>

        {tab === 'events' && (
          <div className="pill-bar">
            {['All', 'Upcoming', 'Ongoing', 'Completed'].map((st) => (
              <button
                key={st}
                type="button"
                className={`pill-btn ${statusFilter === st ? 'active' : ''}`}
                onClick={() => setStatusFilter(st)}
              >
                {st}
              </button>
            ))}
          </div>
        )}
      </div>

      {tab === 'events' ? (
        <div key={`events-${statusFilter}`} className="grid-2">
          {filteredEvents.map((ev, idx) => (
            <div key={ev.id} className="card card-hover stagger-item" style={{ '--stagger': idx, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="flex-between">
                <span className="badge badge-maroon-soft">{ev.category}</span>
                <span className={`badge ${ev.status === 'Ongoing' ? 'badge-maroon' : ev.status === 'Completed' ? 'badge-black' : 'badge-neutral'}`}>
                  {ev.status === 'Ongoing' && <span className="live-indicator live-indicator-light" />}
                  {ev.status}
                </span>
              </div>
              <h3 style={{ fontSize: '1.1rem' }}>{ev.title}</h3>
              <p className="text-muted" style={{ fontSize: '0.86rem' }}>{ev.summary}</p>
              <div style={{ fontSize: '0.82rem', color: 'var(--ink-700)', display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div className="flex-gap"><Calendar size={14} className="text-maroon" /> {ev.date} • {ev.time}</div>
                <div className="flex-gap"><MapPin size={14} className="text-maroon" /> {ev.location}</div>
                <div className="flex-gap"><Users size={14} className="text-maroon" /> Target Deployment: {ev.assignedCount} Ambassadors</div>
              </div>
              <div className="flex-gap">
                {ev.committees.map((cid) => (
                  <span key={cid} className="badge badge-outline">{committeeName(cid)}</span>
                ))}
              </div>
              <div style={{ fontSize: '0.8rem', padding: '10px 12px', background: 'var(--ink-50)', borderRadius: 'var(--radius-xs)', color: 'var(--ink-700)' }}>
                {ev.details}
              </div>

              {isAdminOrAbove && (
                <div className="flex-gap" style={{ marginTop: 'auto', paddingTop: 10, borderTop: '1px solid var(--ink-100)', justifyContent: 'flex-end' }}>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => openEditEvent(ev)}>
                    <Edit3 size={14} /> Edit
                  </button>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => handleDeleteEvent(ev)}>
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div key="announcements-list" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {[...announcements]
            .sort((a, b) => Number(b.pinned) - Number(a.pinned))
            .map((ann, idx) => (
              <div key={ann.id} className="card card-hover stagger-item" style={{ '--stagger': idx }}>
                <div className="flex-between" style={{ marginBottom: 8 }}>
                  <div className="flex-gap">
                    {ann.pinned && (
                      <span className="badge badge-maroon">
                        <Pin size={11} /> Pinned
                      </span>
                    )}
                    <span className="badge badge-black">{ann.audience}</span>
                    <span className="text-muted" style={{ fontSize: '0.78rem' }}>{ann.date}</span>
                  </div>
                  {isAdminOrAbove && (
                    <div className="flex-gap">
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => handleTogglePin(ann)}>
                        <Pin size={13} /> {ann.pinned ? 'Unpin' : 'Pin'}
                      </button>
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => handleDeleteAnnouncement(ann)}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  )}
                </div>
                <h3 style={{ fontSize: '1.08rem', marginBottom: 6 }}>{ann.title}</h3>
                <p className="text-muted" style={{ fontSize: '0.88rem', marginBottom: 10 }}>{ann.content}</p>
                <div style={{ fontSize: '0.78rem', fontWeight: 600 }}>Published by {ann.author}</div>
              </div>
            ))}
        </div>
      )}

      {/* Create / Edit Event Modal */}
      <Modal
        isOpen={eventModal}
        onClose={() => setEventModal(false)}
        title={eventForm.id ? 'Edit Organizational Event' : 'Create Organizational Event'}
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
              <label>Assigned Ambassadors Count</label>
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
            <label>Assigned Committees</label>
            <div className="pill-bar">
              {committees.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`pill-btn ${eventForm.committees.includes(c.id) ? 'active' : ''}`}
                  onClick={() => toggleEventCommittee(c.id)}
                >
                  {c.shortName}
                </button>
              ))}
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
            <label>Operational Briefing / Uniform Notes</label>
            <textarea
              className="textarea"
              rows={3}
              value={eventForm.details}
              onChange={(e) => setEventForm({ ...eventForm, details: e.target.value })}
            />
          </div>
          <div className="flex-gap" style={{ justifyContent: 'flex-end', marginTop: 14 }}>
            <button type="button" className="btn btn-outline" onClick={() => setEventModal(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">{eventForm.id ? 'Save Changes' : 'Publish Event'}</button>
          </div>
        </form>
      </Modal>

      {/* Post Announcement Modal */}
      <Modal
        isOpen={annModal}
        onClose={() => setAnnModal(false)}
        title="Post Official Announcement"
      >
        <form onSubmit={handleAnnSubmit}>
          <div className="form-group">
            <label>Headline <span className="req">*</span></label>
            <input
              className="input"
              required
              value={annForm.title}
              onChange={(e) => setAnnForm({ ...annForm, title: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Target Audience</label>
            <select
              className="select"
              value={annForm.committeeId}
              onChange={(e) => setAnnForm({ ...annForm, committeeId: e.target.value })}
            >
              <option value="all">All Committees</option>
              {committees.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Announcement Content <span className="req">*</span></label>
            <textarea
              className="textarea"
              rows={4}
              required
              value={annForm.content}
              onChange={(e) => setAnnForm({ ...annForm, content: e.target.value })}
            />
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.84rem', marginBottom: 16 }}>
            <input
              type="checkbox"
              checked={annForm.pinned}
              onChange={(e) => setAnnForm({ ...annForm, pinned: e.target.checked })}
            />
            Pin this announcement to the top of dashboards
          </label>
          <div className="flex-gap" style={{ justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-outline" onClick={() => setAnnModal(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Publish</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
