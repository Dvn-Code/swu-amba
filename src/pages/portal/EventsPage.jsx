import React, { useState, useRef, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Calendar,
  MapPin,
  Plus,
  Edit3,
  Trash2,
  Pin,
  Megaphone,
  Users,
  Upload,
  X,
  Image as ImageIcon,
  ImagePlus,
  Heart,
  MessageCircle,
} from 'lucide-react';
import Modal from '../../components/Modal';
import { useApp } from '../../context/AppContext';
import { compressImageFile } from '../../utils/imageUpload';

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
  image: null,
};

const EMPTY_ANN = {
  id: null,
  title: '',
  committeeId: 'all',
  pinned: false,
  content: '',
  image: null,
};

export default function EventsPage() {
  const {
    isSuperAdmin,
    isAdminOrAbove,
    canCreatePost,
    events,
    announcements,
    showcasePosts,
    committees,
    saveEvent,
    deleteEvent,
    createAnnouncement,
    updateAnnouncement,
    togglePinAnnouncement,
    deleteAnnouncement,
    createShowcasePost,
    deleteShowcasePost,
    addToast,
    requestConfirm,
  } = useApp();

  const [searchParams, setSearchParams] = useSearchParams();
  const [tab, setTab] = useState(() => {
    const t = searchParams.get('tab');
    return t === 'posts' || t === 'announcements' ? t : 'events';
  });
  const [statusFilter, setStatusFilter] = useState('All');
  const [eventModal, setEventModal] = useState(false);
  const [eventForm, setEventForm] = useState(EMPTY_EVENT);
  const eventPhotoInputRef = useRef(null);

  const [annModal, setAnnModal] = useState(false);
  const [annForm, setAnnForm] = useState(EMPTY_ANN);
  const annPhotoInputRef = useRef(null);

  const [postModal, setPostModal] = useState(false);
  const [postForm, setPostForm] = useState({ caption: '', location: '', image: null });
  const postPhotoInputRef = useRef(null);

  useEffect(() => {
    const t = searchParams.get('tab');
    const compose = searchParams.get('compose');
    if (t === 'posts' || t === 'announcements' || t === 'events') {
      setTab(t);
    }
    if (compose === '1' && canCreatePost) {
      setTab('posts');
      setPostModal(true);
      setSearchParams({ tab: 'posts' }, { replace: true });
    }
  }, [searchParams, canCreatePost, setSearchParams]);

  const openCreateEvent = () => {
    setEventForm(EMPTY_EVENT);
    setEventModal(true);
  };

  const openEditEvent = (ev) => {
    setEventForm({ image: null, ...ev });
    setEventModal(true);
  };

  const openCreateAnn = () => {
    setAnnForm(EMPTY_ANN);
    setAnnModal(true);
  };

  const openEditAnn = (ann) => {
    setAnnForm({
      id: ann.id,
      title: ann.title,
      committeeId: ann.committeeId || 'all',
      pinned: Boolean(ann.pinned),
      content: ann.content || '',
      image: ann.image || null,
    });
    setAnnModal(true);
  };

  const handleEventPhotoSelect = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, { maxDim: 1080, quality: 0.82 });
      setEventForm((prev) => ({ ...prev, image: dataUrl }));
    } catch (err) {
      addToast(err?.message || 'Unable to process image.', 'dark');
    }
  };

  const handleAnnPhotoSelect = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, { maxDim: 1080, quality: 0.82 });
      setAnnForm((prev) => ({ ...prev, image: dataUrl }));
    } catch (err) {
      addToast(err?.message || 'Unable to process image.', 'dark');
    }
  };

  const handlePostPhotoSelect = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, { maxDim: 1080, quality: 0.84 });
      setPostForm((prev) => ({ ...prev, image: dataUrl }));
    } catch (err) {
      addToast(err?.message || 'Unable to process image.', 'dark');
    }
  };

  const handleCreatePostSubmit = async (e) => {
    e.preventDefault();
    if (!postForm.caption.trim() && !postForm.image) {
      addToast('Add a caption or photo before publishing your post.', 'dark');
      return;
    }
    const ok = await requestConfirm({
      title: 'Publish Showcase Post?',
      message: 'Are you sure you want to publish this post to the Landing Page Recent Events Showcase?',
      confirmLabel: 'Yes, Publish Post',
    });
    if (!ok) return;
    if (createShowcasePost(postForm)) {
      setPostForm({ caption: '', location: '', image: null });
      setPostModal(false);
      setTab('posts');
    }
  };

  const handleDeletePost = async (post) => {
    const ok = await requestConfirm({
      title: 'Delete Showcase Post?',
      message: 'Are you sure you want to permanently remove this post from the Landing Page?',
      confirmLabel: 'Yes, Delete Post',
      tone: 'danger',
    });
    if (ok) deleteShowcasePost(post.id);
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
    const isEdit = Boolean(annForm.id);
    const ok = await requestConfirm({
      title: isEdit ? 'Update Announcement?' : 'Publish Announcement?',
      message: isEdit
        ? `Are you sure you want to save updates to "${annForm.title}"?`
        : `Are you sure you want to post "${annForm.title}" to the bulletin board and landing page?`,
      confirmLabel: isEdit ? 'Yes, Save Changes' : 'Yes, Publish',
    });
    if (!ok) return;
    if (isEdit) {
      updateAnnouncement(annForm.id, {
        title: annForm.title,
        committeeId: annForm.committeeId,
        pinned: annForm.pinned,
        content: annForm.content,
        image: annForm.image || null,
      });
    } else {
      createAnnouncement(annForm);
    }
    setAnnModal(false);
    setAnnForm(EMPTY_ANN);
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

        {(isAdminOrAbove || canCreatePost) && (
          <div className="page-head-actions">
            {canCreatePost && (
              <button
                type="button"
                className="btn btn-dark"
                onClick={() => setPostModal(true)}
              >
                <ImagePlus size={15} /> Create Post
              </button>
            )}
            <button type="button" className="btn btn-outline" onClick={openCreateAnn}>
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
          <button
            type="button"
            className={`pill-btn ${tab === 'posts' ? 'active' : ''}`}
            onClick={() => setTab('posts')}
          >
            Showcase Posts ({showcasePosts.length})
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
              {ev.image && (
                <div className="proof-preview-frame" style={{ height: 175 }}>
                  <img src={ev.image} alt={ev.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              )}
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
      ) : tab === 'announcements' ? (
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
                  {(isAdminOrAbove || canCreatePost) && (
                    <div className="flex-gap">
                      {canCreatePost && (
                        <button type="button" className="btn btn-outline btn-sm" onClick={() => openEditAnn(ann)}>
                          <Edit3 size={13} /> Edit
                        </button>
                      )}
                      {isAdminOrAbove && (
                        <>
                          <button type="button" className="btn btn-outline btn-sm" onClick={() => handleTogglePin(ann)}>
                            <Pin size={13} /> {ann.pinned ? 'Unpin' : 'Pin'}
                          </button>
                          <button type="button" className="btn btn-ghost btn-sm" onClick={() => handleDeleteAnnouncement(ann)}>
                            <Trash2 size={14} />
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </div>
                {ann.image && (
                  <div className="proof-preview-frame" style={{ maxHeight: 240, marginBottom: 12 }}>
                    <img src={ann.image} alt={ann.title} style={{ width: '100%', maxHeight: 240, objectFit: 'cover' }} />
                  </div>
                )}
                <h3 style={{ fontSize: '1.08rem', marginBottom: 6 }}>{ann.title}</h3>
                <p className="text-muted" style={{ fontSize: '0.88rem', marginBottom: 10 }}>{ann.content}</p>
                <div style={{ fontSize: '0.78rem', fontWeight: 600 }}>Published by {ann.author}</div>
              </div>
            ))}
        </div>
      ) : (
        <div key="showcase-posts-list" className="grid-2">
          {showcasePosts.length === 0 ? (
            <div className="empty-state" style={{ gridColumn: '1 / -1' }}>
              No Landing Page Showcase posts published yet.
            </div>
          ) : (
            showcasePosts.map((post, idx) => {
              const likeCount =
                typeof post.likes === 'number'
                  ? post.likes
                  : post.reactions
                  ? Object.values(post.reactions).reduce((s, n) => s + Number(n || 0), 0)
                  : 0;
              return (
                <div
                  key={post.id}
                  className="card card-hover stagger-item"
                  style={{ '--stagger': idx, display: 'flex', flexDirection: 'column', gap: 12 }}
                >
                  {post.image && (
                    <div className="proof-preview-frame" style={{ height: 190 }}>
                      <img src={post.image} alt={post.caption || 'Showcase post'} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>
                  )}
                  <div className="flex-between">
                    <span className="badge badge-maroon-soft">Landing Showcase</span>
                    <span className="text-muted" style={{ fontSize: '0.76rem' }}>{post.createdAt}</span>
                  </div>
                  <p style={{ fontSize: '0.88rem', color: 'var(--ink-900)', lineHeight: 1.55 }}>{post.caption}</p>
                  {post.location && (
                    <div className="flex-gap text-muted" style={{ fontSize: '0.78rem', gap: 6 }}>
                      <MapPin size={13} className="text-maroon" /> {post.location}
                    </div>
                  )}
                  <div className="flex-between" style={{ marginTop: 'auto', paddingTop: 10, borderTop: '1px solid var(--ink-100)', fontSize: '0.78rem' }}>
                    <div className="flex-gap text-muted" style={{ gap: 12 }}>
                      <span className="flex-gap" style={{ gap: 4 }}>
                        <Heart size={13} className="text-maroon" /> {likeCount}
                      </span>
                      <span className="flex-gap" style={{ gap: 4 }}>
                        <MessageCircle size={13} /> {(post.comments || []).length}
                      </span>
                    </div>
                    {canCreatePost && (
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        style={{ color: 'var(--maroon-700)' }}
                        onClick={() => handleDeletePost(post)}
                      >
                        <Trash2 size={14} /> Delete
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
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
          {canCreatePost && (
            <div className="form-group">
              <label>Event Cover Picture (Shown on Postings &amp; Events)</label>
              <input
                ref={eventPhotoInputRef}
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={handleEventPhotoSelect}
              />
              {eventForm.image ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div className="proof-preview-frame" style={{ maxHeight: 220 }}>
                    <img src={eventForm.image} alt="Event preview" style={{ width: '100%', maxHeight: 220, objectFit: 'cover' }} />
                  </div>
                  <div className="flex-gap">
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => eventPhotoInputRef.current?.click()}>
                      <Upload size={13} /> Replace Picture
                    </button>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEventForm((p) => ({ ...p, image: null }))}>
                      <X size={13} /> Remove
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  className="proof-dropzone"
                  onClick={() => eventPhotoInputRef.current?.click()}
                >
                  <ImageIcon size={22} className="text-maroon" />
                  <strong style={{ fontSize: '0.86rem' }}>Upload Event Cover Photo</strong>
                  <span className="text-muted" style={{ fontSize: '0.74rem' }}>JPG, PNG, or WEBP • Appears on Landing Showcase</span>
                </button>
              )}
            </div>
          )}
          <div className="flex-gap" style={{ justifyContent: 'flex-end', marginTop: 14 }}>
            <button type="button" className="btn btn-outline" onClick={() => setEventModal(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">{eventForm.id ? 'Save Changes' : 'Publish Event'}</button>
          </div>
        </form>
      </Modal>

      {/* Post / Edit Announcement Modal */}
      <Modal
        isOpen={annModal}
        onClose={() => setAnnModal(false)}
        title={annForm.id ? 'Edit Official Announcement' : 'Post Official Announcement'}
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
              <option value="all">All Committees (Public Landing &amp; Portal)</option>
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
          {canCreatePost && (
            <div className="form-group">
              <label>Announcement Picture / Poster (Shown on Bulletin Board)</label>
              <input
                ref={annPhotoInputRef}
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={handleAnnPhotoSelect}
              />
              {annForm.image ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div className="proof-preview-frame" style={{ maxHeight: 220 }}>
                    <img src={annForm.image} alt="Announcement preview" style={{ width: '100%', maxHeight: 220, objectFit: 'cover' }} />
                  </div>
                  <div className="flex-gap">
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => annPhotoInputRef.current?.click()}>
                      <Upload size={13} /> Replace Picture
                    </button>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => setAnnForm((p) => ({ ...p, image: null }))}>
                      <X size={13} /> Remove
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  className="proof-dropzone"
                  onClick={() => annPhotoInputRef.current?.click()}
                >
                  <ImageIcon size={22} className="text-maroon" />
                  <strong style={{ fontSize: '0.86rem' }}>Upload Announcement Picture</strong>
                  <span className="text-muted" style={{ fontSize: '0.74rem' }}>JPG, PNG, or WEBP • Displays on Landing Page Announcements</span>
                </button>
              )}
            </div>
          )}
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.84rem', marginBottom: 16 }}>
            <input
              type="checkbox"
              checked={annForm.pinned}
              onChange={(e) => setAnnForm({ ...annForm, pinned: e.target.checked })}
            />
            Pin this announcement to the top of dashboards &amp; landing page
          </label>
          <div className="flex-gap" style={{ justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-outline" onClick={() => setAnnModal(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">{annForm.id ? 'Save Changes' : 'Publish'}</button>
          </div>
        </form>
      </Modal>

      {/* Create Showcase Post Modal (Publishes to Landing Page IG Feed) */}
      <Modal
        isOpen={postModal}
        onClose={() => setPostModal(false)}
        title="Create Showcase Post"
        subtitle="Publishes directly to the Landing Page Recent Events Showcase feed."
      >
        <form onSubmit={handleCreatePostSubmit}>
          <div className="form-group">
            <label>Photo</label>
            <input
              ref={postPhotoInputRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={handlePostPhotoSelect}
            />
            {postForm.image ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div className="proof-preview-frame" style={{ maxHeight: 240 }}>
                  <img
                    src={postForm.image}
                    alt="Post preview"
                    style={{ width: '100%', maxHeight: 240, objectFit: 'cover' }}
                  />
                </div>
                <div className="flex-gap">
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => postPhotoInputRef.current?.click()}
                  >
                    <Upload size={13} /> Replace Photo
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => setPostForm((p) => ({ ...p, image: null }))}
                  >
                    <X size={13} /> Remove
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                className="proof-dropzone"
                onClick={() => postPhotoInputRef.current?.click()}
              >
                <ImageIcon size={24} className="text-maroon" />
                <strong style={{ fontSize: '0.88rem' }}>Upload Event Photo</strong>
                <span className="text-muted" style={{ fontSize: '0.74rem' }}>JPG, PNG, or WEBP</span>
              </button>
            )}
          </div>

          <div className="form-group">
            <label>Caption <span className="req">*</span></label>
            <textarea
              className="textarea"
              rows={3}
              required
              placeholder="Write a caption for the Recent Events Showcase..."
              value={postForm.caption}
              onChange={(e) => setPostForm({ ...postForm, caption: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>Location (Optional)</label>
            <input
              className="input"
              placeholder="e.g., PHINMA Hall, Urgello Campus"
              value={postForm.location}
              onChange={(e) => setPostForm({ ...postForm, location: e.target.value })}
            />
          </div>

          <div className="flex-gap" style={{ justifyContent: 'flex-end', marginTop: 14 }}>
            <button type="button" className="btn btn-outline" onClick={() => setPostModal(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              <ImagePlus size={15} /> Publish Post
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
