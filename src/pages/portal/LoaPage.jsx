import React, { useState, useRef } from 'react';
import {
  Calendar,
  CheckCircle2,
  XCircle,
  Clock,
  Plus,
  Search,
  FileText,
  Upload,
  X,
  Eye,
  Bell,
  HeartPulse,
  GraduationCap,
  Home,
  Briefcase,
} from 'lucide-react';
import Modal from '../../components/Modal';
import StatCard from '../../components/StatCard';
import { useApp } from '../../context/AppContext';

const LOA_CATEGORIES = [
  { label: 'Medical / Health', icon: HeartPulse },
  { label: 'Academic / Exams', icon: GraduationCap },
  { label: 'Family Emergency', icon: Home },
  { label: 'Personal / Travel', icon: Briefcase },
];

function compressAttachment(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image'));
    reader.onload = () => {
      const img = new window.Image();
      img.onerror = () => resolve(reader.result);
      img.onload = () => {
        const maxDim = 920;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        canvas.getContext('2d').drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export default function LoaPage() {
  const {
    currentUser,
    isAdviser,
    canReviewLoa,
    loaRequests,
    committees,
    submitLoaRequest,
    reviewLoaRequest,
    requestConfirm,
  } = useApp();

  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [createModal, setCreateModal] = useState(false);
  const [inspectLoa, setInspectLoa] = useState(null);
  const [declineTarget, setDeclineTarget] = useState(null);
  const [declineNote, setDeclineNote] = useState('');
  const [acceptNote, setAcceptNote] = useState('');
  const fileRef = useRef(null);

  const [form, setForm] = useState({
    category: 'Academic / Exams',
    startDate: new Date().toISOString().slice(0, 10),
    endDate: new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10),
    reason: '',
    attachmentImage: null,
    attachmentName: '',
  });

  const committeeName = (id) => committees.find((c) => c.id === id)?.shortName || 'General';

  const scopedRequests = canReviewLoa
    ? loaRequests
    : loaRequests.filter((r) => r.userId === currentUser?.id);

  const filtered = scopedRequests.filter((r) => {
    const matchStatus = statusFilter === 'All' || r.status === statusFilter;
    const q = search.trim().toLowerCase();
    const matchQ =
      !q ||
      r.userName.toLowerCase().includes(q) ||
      r.id.toLowerCase().includes(q) ||
      r.category.toLowerCase().includes(q) ||
      r.reason.toLowerCase().includes(q);
    return matchStatus && matchQ;
  });

  const pendingCount = scopedRequests.filter((r) => r.status === 'Pending').length;
  const acceptedCount = scopedRequests.filter((r) => r.status === 'Accepted').length;
  const declinedCount = scopedRequests.filter((r) => r.status === 'Declined').length;

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const dataUrl = await compressAttachment(file);
    setForm((prev) => ({
      ...prev,
      attachmentImage: dataUrl,
      attachmentName: file.name,
    }));
  };

  const handleSubmitLoa = async (e) => {
    e.preventDefault();
    const ok = await requestConfirm({
      title: 'Submit Leave of Absence?',
      message: `Are you sure you want to file an LOA (${form.startDate} to ${form.endDate}) and announce it to the Adviser, President, Vice-President, and Secretary?`,
      confirmLabel: 'Yes, Submit LOA',
    });
    if (!ok) return;
    submitLoaRequest(form);
    setCreateModal(false);
    setForm({
      category: 'Academic / Exams',
      startDate: new Date().toISOString().slice(0, 10),
      endDate: new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10),
      reason: '',
      attachmentImage: null,
      attachmentName: '',
    });
  };

  const handleAcceptLoa = async (item, note = '') => {
    const ok = await requestConfirm({
      title: 'Accept LOA Request?',
      message: `Are you sure you want to accept ${item.userName}'s Leave of Absence (${item.startDate} to ${item.endDate})?`,
      confirmLabel: 'Yes, Accept LOA',
    });
    if (!ok) return;
    reviewLoaRequest(item.id, 'Accepted', note);
    setInspectLoa(null);
    setAcceptNote('');
  };

  const handleConfirmDecline = async (e) => {
    e.preventDefault();
    if (!declineTarget || !declineNote.trim()) return;
    const ok = await requestConfirm({
      title: 'Decline LOA Request?',
      message: `Are you sure you want to decline ${declineTarget.userName}'s LOA request?`,
      confirmLabel: 'Yes, Decline LOA',
      tone: 'danger',
    });
    if (!ok) return;
    if (reviewLoaRequest(declineTarget.id, 'Declined', declineNote.trim())) {
      setDeclineTarget(null);
      setDeclineNote('');
    }
  };

  return (
    <div className="portal-page">
      <div className="page-head-row">
        <div className="page-head-copy">
          <span className="section-eyebrow">
            {canReviewLoa ? 'Executive LOA Review Desk' : 'Ambassador Attendance Excuse'}
          </span>
          <h1>Leave of Absence (LOA)</h1>
          <p className="text-muted">
            {canReviewLoa
              ? 'Review incoming Student Ambassador LOA notices announced to the Adviser, President, Vice-President, and Secretary.'
              : 'Submit a formal Leave of Absence — automatically announced to the Adviser, President, Vice-President, and Secretary.'}
          </p>
        </div>

        {!isAdviser && (
          <div className="page-head-actions">
            <button type="button" className="btn btn-primary" onClick={() => setCreateModal(true)}>
              <Plus size={16} /> File LOA Request
            </button>
          </div>
        )}
      </div>

      {/* Reviewer routing pill strip */}
      <div className="card" style={{ padding: '14px 18px', background: 'var(--maroon-50)', borderColor: 'var(--maroon-200)' }}>
        <div className="flex-between">
          <div className="flex-gap" style={{ fontSize: '0.82rem', color: 'var(--maroon-950)' }}>
            <Bell size={15} className="text-maroon" />
            <span>
              <strong>Executive Routing:</strong> All LOA filings are announced to{' '}
              <strong>Adviser</strong>, <strong>President</strong>, <strong>Vice-President</strong>, and{' '}
              <strong>Secretary</strong> for approval.
            </span>
          </div>
          {canReviewLoa && <span className="badge badge-maroon">Approver Access</span>}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid-4">
        <StatCard label="Total LOAs" value={scopedRequests.length} icon={FileText} accent="maroon" stagger={0} />
        <StatCard label="Pending Review" value={pendingCount} icon={Clock} accent="dark" stagger={1} />
        <StatCard label="Accepted" value={acceptedCount} icon={CheckCircle2} accent="maroon" stagger={2} />
        <StatCard label="Declined" value={declinedCount} icon={XCircle} accent="dark" stagger={3} />
      </div>

      {/* LOA Table */}
      <div className="card">
        <div className="filter-toolbar">
          <div className="pill-bar">
            {['All', 'Pending', 'Accepted', 'Declined'].map((st) => (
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
          <div className="search-input-wrap filter-search">
            <Search size={15} />
            <input
              className="input"
              placeholder="Search name, ID, reason..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Reference</th>
                {canReviewLoa && <th>Ambassador</th>}
                <th>Category & Reason</th>
                <th>Leave Dates</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody key={`${statusFilter}-${search}`}>
              {filtered.map((item, rowIdx) => (
                <tr key={item.id} style={{ '--row-index': rowIdx }}>
                  <td>
                    <code style={{ fontWeight: 700, fontSize: '0.82rem' }}>{item.id}</code>
                    <div className="text-muted" style={{ fontSize: '0.72rem' }}>{item.submittedAt}</div>
                  </td>
                  {canReviewLoa && (
                    <td>
                      <strong>{item.userName}</strong>
                      <div className="text-muted" style={{ fontSize: '0.74rem' }}>
                        {item.position} • {committeeName(item.committeeId)}
                      </div>
                    </td>
                  )}
                  <td>
                    <span className="badge badge-maroon-soft" style={{ marginBottom: 5 }}>
                      {item.category}
                    </span>
                    <div style={{ fontSize: '0.84rem', maxWidth: 320 }}>{item.reason}</div>
                  </td>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    <div className="flex-gap" style={{ gap: 5, fontSize: '0.84rem', fontWeight: 600 }}>
                      <Calendar size={13} className="text-maroon" /> {item.startDate}
                    </div>
                    <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                      to {item.endDate}
                    </div>
                  </td>
                  <td>
                    <span
                      className={`badge ${
                        item.status === 'Accepted'
                          ? 'badge-maroon'
                          : item.status === 'Declined'
                          ? 'badge-black'
                          : 'badge-neutral'
                      }`}
                    >
                      {item.status}
                    </span>
                    {item.decidedBy && (
                      <div className="text-muted" style={{ fontSize: '0.7rem', marginTop: 3 }}>
                        by {item.decidedBy}
                      </div>
                    )}
                    {item.reviewNote && (
                      <div style={{ fontSize: '0.72rem', color: 'var(--maroon-700)', fontWeight: 600, marginTop: 3, maxWidth: 210 }}>
                        Note: {item.reviewNote}
                      </div>
                    )}
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <div className="table-actions">
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => {
                          setInspectLoa(item);
                          setAcceptNote('');
                        }}
                      >
                        <Eye size={14} /> View
                      </button>
                      {canReviewLoa && item.status === 'Pending' && (
                        <>
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => handleAcceptLoa(item)}
                          >
                            <CheckCircle2 size={14} /> Accept
                          </button>
                          <button
                            type="button"
                            className="btn btn-dark btn-sm"
                            onClick={() => {
                              setDeclineTarget(item);
                              setDeclineNote('');
                            }}
                          >
                            <XCircle size={14} /> Decline
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={canReviewLoa ? 6 : 5} className="text-center text-muted" style={{ padding: 32 }}>
                    No LOA requests found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* File LOA Request Modal */}
      <Modal
        isOpen={createModal}
        onClose={() => setCreateModal(false)}
        title="File Leave of Absence (LOA)"
        subtitle="Announced directly to the Adviser, President, Vice-President, and Secretary."
        size="lg"
      >
        <form onSubmit={handleSubmitLoa}>
          <div className="form-group">
            <label>Leave Category <span className="req">*</span></label>
            <div className="choice-pill-grid">
              {LOA_CATEGORIES.map((cat) => {
                const Icon = cat.icon;
                const active = form.category === cat.label;
                return (
                  <button
                    key={cat.label}
                    type="button"
                    className={`choice-pill-card ${active ? 'active' : ''}`}
                    onClick={() => setForm({ ...form, category: cat.label })}
                  >
                    <Icon size={15} style={{ flexShrink: 0 }} />
                    <span>{cat.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="form-grid" style={{ marginBottom: 14 }}>
            <div className="form-group">
              <label>Start Date <span className="req">*</span></label>
              <input
                type="date"
                className="input"
                required
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>End Date <span className="req">*</span></label>
              <input
                type="date"
                className="input"
                required
                value={form.endDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Reason for Leave of Absence <span className="req">*</span></label>
            <textarea
              className="textarea"
              rows={3}
              required
              placeholder="State the details of your leave and any affected committee duties..."
              value={form.reason}
              onChange={(e) => setForm({ ...form, reason: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>Supporting Document / Medical Certificate (Optional)</label>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              style={{ display: 'none' }}
            />
            {form.attachmentImage ? (
              <div className="proof-preview-frame">
                <img src={form.attachmentImage} alt="Supporting attachment" />
                <div
                  className="flex-between"
                  style={{ padding: '8px 12px', background: 'rgba(9,9,11,0.9)', color: '#fff', fontSize: '0.78rem' }}
                >
                  <span>{form.attachmentName}</span>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    style={{ color: '#fff' }}
                    onClick={() => setForm((p) => ({ ...p, attachmentImage: null, attachmentName: '' }))}
                  >
                    <X size={14} />
                  </button>
                </div>
              </div>
            ) : (
              <div
                className="proof-dropzone"
                role="button"
                tabIndex={0}
                onClick={() => fileRef.current?.click()}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    fileRef.current?.click();
                  }
                }}
              >
                <Upload size={18} className="text-maroon" />
                <span style={{ fontSize: '0.84rem', fontWeight: 600 }}>Attach supporting photo (optional)</span>
              </div>
            )}
          </div>

          <div className="flex-gap" style={{ justifyContent: 'flex-end', marginTop: 16 }}>
            <button type="button" className="btn btn-outline" onClick={() => setCreateModal(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              <Bell size={15} /> Submit & Announce LOA
            </button>
          </div>
        </form>
      </Modal>

      {/* Inspect / Review LOA Modal */}
      <Modal
        isOpen={Boolean(inspectLoa)}
        onClose={() => setInspectLoa(null)}
        title={inspectLoa ? `LOA Request — ${inspectLoa.userName}` : ''}
        subtitle={inspectLoa ? `${inspectLoa.id} • ${inspectLoa.startDate} to ${inspectLoa.endDate}` : ''}
        size="lg"
        footer={
          inspectLoa && (
            <>
              <button type="button" className="btn btn-outline" onClick={() => setInspectLoa(null)}>
                Close
              </button>
              {canReviewLoa && inspectLoa.status === 'Pending' && (
                <>
                  <button
                    type="button"
                    className="btn btn-dark"
                    onClick={() => {
                      const target = inspectLoa;
                      setInspectLoa(null);
                      setDeclineTarget(target);
                      setDeclineNote('');
                    }}
                  >
                    <XCircle size={15} /> Decline
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => handleAcceptLoa(inspectLoa, acceptNote)}
                  >
                    <CheckCircle2 size={15} /> Accept LOA
                  </button>
                </>
              )}
            </>
          )
        }
      >
        {inspectLoa && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="flex-gap">
              <span className="badge badge-maroon-soft">{inspectLoa.category}</span>
              <span
                className={`badge ${
                  inspectLoa.status === 'Accepted'
                    ? 'badge-maroon'
                    : inspectLoa.status === 'Declined'
                    ? 'badge-black'
                    : 'badge-neutral'
                }`}
              >
                {inspectLoa.status}
              </span>
              <span className="badge badge-outline">{committeeName(inspectLoa.committeeId)}</span>
            </div>

            <div className="card" style={{ background: 'var(--ink-50)', padding: 14 }}>
              <div className="text-muted" style={{ fontSize: '0.72rem', textTransform: 'uppercase', fontWeight: 700, marginBottom: 4 }}>
                Stated Reason
              </div>
              <p style={{ fontSize: '0.9rem' }}>{inspectLoa.reason}</p>
            </div>

            {inspectLoa.attachmentImage && (
              <div className="proof-preview-frame">
                <img src={inspectLoa.attachmentImage} alt="LOA supporting document" />
              </div>
            )}

            {inspectLoa.decidedBy && (
              <div className="card" style={{ background: 'var(--maroon-50)', borderColor: 'var(--maroon-200)', padding: 14 }}>
                <strong style={{ fontSize: '0.82rem', color: 'var(--maroon-900)' }}>
                  {inspectLoa.status} by {inspectLoa.decidedBy} on {inspectLoa.decidedAt}
                </strong>
                {inspectLoa.reviewNote && (
                  <p style={{ fontSize: '0.84rem', marginTop: 4 }}>{inspectLoa.reviewNote}</p>
                )}
              </div>
            )}

            {canReviewLoa && inspectLoa.status === 'Pending' && (
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Approval Note (Optional)</label>
                <input
                  className="input"
                  placeholder="Optional remark when accepting this LOA..."
                  value={acceptNote}
                  onChange={(e) => setAcceptNote(e.target.value)}
                />
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Mandatory Decline Reason Modal */}
      <Modal
        isOpen={Boolean(declineTarget)}
        onClose={() => setDeclineTarget(null)}
        title={declineTarget ? `Decline LOA — ${declineTarget.userName}` : 'Decline LOA'}
        subtitle={declineTarget ? `${declineTarget.id} • ${declineTarget.startDate} to ${declineTarget.endDate}` : ''}
      >
        <form onSubmit={handleConfirmDecline}>
          <div className="form-group">
            <label>Reason for Declining <span className="req">*</span></label>
            <textarea
              className="textarea"
              rows={3}
              required
              placeholder="State why this LOA request cannot be approved..."
              value={declineNote}
              onChange={(e) => setDeclineNote(e.target.value)}
            />
          </div>
          <div className="flex-gap" style={{ justifyContent: 'flex-end', marginTop: 14 }}>
            <button type="button" className="btn btn-outline" onClick={() => setDeclineTarget(null)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-dark">
              <XCircle size={15} /> Confirm Decline
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
