import React, { useState, useRef } from 'react';
import {
  Plus,
  CheckCircle2,
  XCircle,
  Clock,
  Search,
  Shield,
  RotateCcw,
  Calendar,
  Camera,
  Image as ImageIcon,
  Eye,
  Upload,
  X,
  MapPin,
} from 'lucide-react';
import Modal from '../../components/Modal';
import StatCard from '../../components/StatCard';
import { useApp } from '../../context/AppContext';

function computeHoursBetween(start, end) {
  if (!start || !end) return null;
  const [sh, sm] = start.split(':').map(Number);
  const [eh, em] = end.split(':').map(Number);
  if ([sh, sm, eh, em].some(Number.isNaN)) return null;
  const diffMin = eh * 60 + em - (sh * 60 + sm);
  if (diffMin <= 0) return null;
  return Number((diffMin / 60).toFixed(1));
}

function compressImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Unable to read image file.'));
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
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export default function DutyTrackerPage() {
  const {
    currentUser,
    isSuperAdmin,
    isAdviser,
    canApproveDuty,
    canViewAllDuties,
    events,
    dutyRecords,
    dutyResetHistory,
    committees,
    orgSettings,
    addManualDuty,
    updateDutyStatus,
    resetDutyHours,
    requestConfirm,
  } = useApp();

  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [submitModal, setSubmitModal] = useState(false);
  const [proofError, setProofError] = useState('');
  const [timeError, setTimeError] = useState('');
  const [reviewRecord, setReviewRecord] = useState(null);
  const [flagTarget, setFlagTarget] = useState(null);
  const [flagReason, setFlagReason] = useState('');
  const [flagError, setFlagError] = useState('');
  const [resetModal, setResetModal] = useState(false);
  const fileInputRef = useRef(null);

  const QUICK_FLAG_REASONS = [
    'Blurry or invalid proof photo',
    'Time schedule does not match event',
    'Attendance not verified on-site',
    'Duplicate duty submission',
  ];

  const [resetForm, setResetForm] = useState({
    scope: orgSettings.dutyResetCycle || 'semester',
    nextSemester: orgSettings.currentSemester === '1st Semester' ? '2nd Semester' : '1st Semester',
    nextAcademicYear: orgSettings.academicYear || 'AY 2026–2027',
    note: '',
  });

  const [dutyForm, setDutyForm] = useState({
    activity: '',
    location: 'SWU PHINMA Urgello Campus',
    date: new Date().toISOString().slice(0, 10),
    startTime: '08:00',
    endTime: '11:00',
    hours: 3,
    committeeId: currentUser?.committeeId || 'events',
    proofImage: null,
    proofFileName: '',
    notes: '',
  });

  const scopedRecords = canViewAllDuties
    ? dutyRecords
    : dutyRecords.filter((d) => d.userId === currentUser?.id);

  const filteredRecords = scopedRecords.filter((d) => {
    const matchStatus =
      statusFilter === 'All' ||
      (statusFilter === 'Accepted' && d.status === 'Completed') ||
      (statusFilter === 'Flagged' && d.status === 'Rejected') ||
      d.status === statusFilter;
    const q = search.trim().toLowerCase();
    const matchQ =
      !q ||
      d.activity.toLowerCase().includes(q) ||
      d.userName.toLowerCase().includes(q) ||
      d.location.toLowerCase().includes(q);
    return matchStatus && matchQ;
  });

  const myRecords = dutyRecords.filter((d) => d.userId === currentUser?.id);
  const myVerified = myRecords.filter((d) => d.status === 'Completed').reduce((s, d) => s + d.hours, 0);
  const myPending = myRecords.filter((d) => d.status === 'Pending').reduce((s, d) => s + d.hours, 0);
  const totalScopedVerified = scopedRecords
    .filter((d) => d.status === 'Completed')
    .reduce((s, d) => s + d.hours, 0);
  const totalScopedPendingCount = scopedRecords.filter((d) => d.status === 'Pending').length;

  const committeeName = (id) => committees.find((c) => c.id === id)?.shortName || 'General';
  const formatStatusLabel = (status) =>
    status === 'Completed' ? 'Accepted' : status === 'Rejected' ? 'Flagged' : status;

  const calculatedHours = computeHoursBetween(dutyForm.startTime, dutyForm.endTime);

  const handleTimeChange = (field, value) => {
    setDutyForm((prev) => {
      const next = { ...prev, [field]: value };
      const autoHrs = computeHoursBetween(next.startTime, next.endTime);
      next.hours = autoHrs ?? 0;
      if (autoHrs === null) {
        setTimeError('End time must be later than start time.');
      } else {
        setTimeError('');
      }
      return next;
    });
  };

  const handleProofFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setProofError('Please upload a valid image file (JPG, PNG, WEBP).');
      return;
    }
    setProofError('');
    try {
      const dataUrl = await compressImageFile(file);
      setDutyForm((prev) => ({
        ...prev,
        proofImage: dataUrl,
        proofFileName: file.name,
      }));
    } catch {
      setProofError('Failed to process image. Please try another photo.');
    }
  };

  const handleSubmitDuty = async (e) => {
    e.preventDefault();
    const autoHrs = computeHoursBetween(dutyForm.startTime, dutyForm.endTime);
    if (!autoHrs) {
      setTimeError('End time must be later than start time.');
      return;
    }
    if (!dutyForm.proofImage) {
      setProofError('Proof of picture is required before submitting duty hours.');
      return;
    }
    const ok = await requestConfirm({
      title: 'Submit Duty Hours?',
      message: `Are you sure you want to submit ${autoHrs.toFixed(1)}h for "${dutyForm.activity}" (${dutyForm.startTime} – ${dutyForm.endTime})?`,
      confirmLabel: 'Yes, Submit Hours',
    });
    if (!ok) return;
    if (addManualDuty({ ...dutyForm, hours: autoHrs })) {
      setSubmitModal(false);
      setProofError('');
      setTimeError('');
      setDutyForm((prev) => ({
        ...prev,
        activity: '',
        proofImage: null,
        proofFileName: '',
        notes: '',
      }));
    }
  };

  const suggestNextAcademicYear = (ayStr) => {
    const m = String(ayStr || '').match(/(\d{4})\D+(\d{4})/);
    return m ? `AY ${Number(m[1]) + 1}–${Number(m[2]) + 1}` : ayStr || 'AY 2027–2028';
  };

  const openResetModal = (defaultScope) => {
    const scope = defaultScope || orgSettings.dutyResetCycle || 'semester';
    setResetForm({
      scope,
      nextSemester:
        scope === 'year'
          ? '1st Semester'
          : orgSettings.currentSemester === '1st Semester'
          ? '2nd Semester'
          : '1st Semester',
      nextAcademicYear:
        scope === 'year'
          ? suggestNextAcademicYear(orgSettings.academicYear)
          : orgSettings.academicYear,
      note: '',
    });
    setResetModal(true);
  };

  const handleResetScopeSwitch = (scope) => {
    setResetForm((prev) => ({
      ...prev,
      scope,
      nextSemester:
        scope === 'year'
          ? '1st Semester'
          : orgSettings.currentSemester === '1st Semester'
          ? '2nd Semester'
          : '1st Semester',
      nextAcademicYear:
        scope === 'year'
          ? suggestNextAcademicYear(orgSettings.academicYear)
          : orgSettings.academicYear,
    }));
  };

  const handleConfirmReset = async (e) => {
    e.preventDefault();
    const ok = await requestConfirm({
      title: 'Reset All Duty Hours?',
      message: `Are you sure you want to archive and clear all ${dutyRecords.length} duty records for ${resetForm.nextAcademicYear} • ${resetForm.nextSemester}?`,
      confirmLabel: 'Yes, Reset Duty Hours',
      tone: 'danger',
    });
    if (!ok) return;
    if (resetDutyHours(resetForm)) {
      setResetModal(false);
    }
  };

  const openFlagModal = (record) => {
    setReviewRecord(null);
    setFlagTarget(record);
    setFlagReason('');
    setFlagError('');
  };

  const handleConfirmFlag = async (e) => {
    e.preventDefault();
    if (!flagTarget) return;
    if (!flagReason.trim()) {
      setFlagError('Please state a reason for flagging this duty record.');
      return;
    }
    const ok = await requestConfirm({
      title: 'Flag Duty Submission?',
      message: `Are you sure you want to flag ${flagTarget.userName}'s ${flagTarget.hours}h submission? Once flagged, it cannot be accepted.`,
      confirmLabel: 'Yes, Flag Submission',
      tone: 'danger',
    });
    if (!ok) return;
    if (updateDutyStatus(flagTarget.id, 'Rejected', flagReason.trim())) {
      setFlagTarget(null);
      setFlagReason('');
      setFlagError('');
    }
  };

  const handleAcceptFromModal = async () => {
    if (!reviewRecord) return;
    const ok = await requestConfirm({
      title: 'Accept Duty Hours?',
      message: `Are you sure you want to accept and credit ${reviewRecord.hours}h to ${reviewRecord.userName} for "${reviewRecord.activity}"?`,
      confirmLabel: 'Yes, Accept Hours',
    });
    if (!ok) return;
    updateDutyStatus(reviewRecord.id, 'Completed');
    setReviewRecord(null);
  };

  const handleFlagFromModal = () => {
    if (!reviewRecord) return;
    openFlagModal(reviewRecord);
  };

  return (
    <div className="portal-page">
      <div className="page-head-row">
        <div className="page-head-copy">
          <div className="flex-gap" style={{ marginBottom: 6 }}>
            <span className="section-eyebrow" style={{ marginBottom: 0 }}>
              {isAdviser ? 'Marketing Department Monitoring' : 'Attendance & Service Logs'}
            </span>
            <span className="badge badge-maroon-soft">
              <Calendar size={11} /> {orgSettings.academicYear} • {orgSettings.currentSemester || '1st Semester'}
            </span>
            <span className="badge badge-outline">
              Cycle: {orgSettings.dutyResetCycle === 'year' ? 'Per Academic Year' : 'Per Semester'}
            </span>
          </div>
          <h1>
            {isAdviser ? 'Duty Hours Monitoring & Verification' : 'Duty Hours & Proof Submissions'}
          </h1>
          <p className="text-muted">
            {isAdviser
              ? 'Inspect proof of pictures, accept valid duty hours, or flag invalid submissions across all four committees.'
              : canViewAllDuties
              ? 'Submit your own duty hours or review, accept, and flag ambassador submissions.'
              : 'Private personal duty ledger — submit completed shifts with event name, time, and photo proof. Only you and the Adviser, President, Vice-President, and Secretary can view your duty hours.'}
          </p>
        </div>
        <div className="page-head-actions">
          {isSuperAdmin && (
            <button
              type="button"
              className="btn btn-outline-maroon"
              onClick={() => openResetModal()}
            >
              <RotateCcw size={15} /> Reset Duty Hours
            </button>
          )}
          {!isAdviser && (
            <button type="button" className="btn btn-primary" onClick={() => setSubmitModal(true)}>
              <Plus size={16} /> Submit Duty Hours
            </button>
          )}
        </div>
      </div>

      {/* Adviser Monitoring Banner (Exempt from Personal Duty Hours) */}
      {isAdviser && (
        <div className="duty-timer-card stagger-item" style={{ '--stagger': 1 }}>
          <div style={{ flex: 1 }}>
            <span className="badge badge-dark-glass" style={{ marginBottom: 10 }}>
              <Shield size={12} /> Marketing Department • Adviser Oversight
            </span>
            <h2 style={{ color: '#FFFFFF', fontSize: '1.28rem', marginBottom: 4 }}>
              Exempt from Personal Duty Hours
            </h2>
            <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: '0.86rem' }}>
              Click <strong>Accept</strong> on any pending duty log to inspect the ambassador’s proof photo before confirming.
            </p>
          </div>
          <span className="badge badge-maroon" style={{ padding: '8px 14px', fontSize: '0.78rem' }}>
            {totalScopedPendingCount} Pending Review
          </span>
        </div>
      )}

      {/* Metrics */}
      <div className="grid-3">
        <StatCard
          label={canViewAllDuties ? 'Accepted Org Hours' : 'My Accepted Hours'}
          value={`${(canViewAllDuties ? totalScopedVerified : myVerified).toFixed(1)}h`}
          meta={
            canViewAllDuties
              ? 'Approved with proof review'
              : `Target: ${orgSettings.semesterTargetHours}h (${Math.min(100, Math.round((myVerified / orgSettings.semesterTargetHours) * 100))}%)`
          }
          icon={CheckCircle2}
          accent="maroon"
          stagger={1}
        />
        <StatCard
          label="Pending Review"
          value={canViewAllDuties ? `${totalScopedPendingCount} logs` : `${myPending.toFixed(1)}h`}
          meta="Awaiting Adviser / Pres / VP / Sec"
          icon={Clock}
          accent="dark"
          stagger={2}
        />
        <StatCard
          label="Total Submitted Shifts"
          value={scopedRecords.length}
          meta={canViewAllDuties ? 'Organization-wide ledger' : 'Private personal duty ledger'}
          icon={Camera}
          accent="maroon"
          stagger={3}
        />
      </div>

      {/* Duty History Table */}
      <div className="card">
        <div className="filter-toolbar">
          <div className="pill-bar">
            {['All', 'Pending', 'Accepted', 'Flagged'].map((st) => (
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
              placeholder="Search event, ambassador..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                {canViewAllDuties && <th>Ambassador</th>}
                <th>Event & Location</th>
                <th>Committee</th>
                <th>Date & Time</th>
                <th>Hours</th>
                <th>Proof</th>
                <th>Status</th>
                {canApproveDuty && <th style={{ textAlign: 'right' }}>Actions</th>}
              </tr>
            </thead>
            <tbody key={`${statusFilter}-${search}`}>
              {filteredRecords.map((d, rowIdx) => (
                <tr key={d.id} style={{ '--row-index': rowIdx }}>
                  {canViewAllDuties && (
                    <td>
                      <strong>{d.userName}</strong>
                    </td>
                  )}
                  <td>
                    <div style={{ fontWeight: 600 }}>{d.activity}</div>
                    <div className="text-muted" style={{ fontSize: '0.76rem' }}>
                      {d.location} {d.notes ? `• ${d.notes}` : ''}
                    </div>
                  </td>
                  <td>
                    <span className="badge badge-outline">{committeeName(d.committeeId)}</span>
                  </td>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    <div>{d.date}</div>
                    <div className="text-muted" style={{ fontSize: '0.76rem' }}>
                      {d.startTime} – {d.endTime}
                    </div>
                  </td>
                  <td>
                    <strong>{d.hours}h</strong>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="proof-thumb-btn"
                      onClick={() => setReviewRecord(d)}
                      title="Inspect submitted proof photo"
                    >
                      {d.proofImage ? (
                        <img
                          src={d.proofImage}
                          alt="Proof thumbnail"
                          style={{ width: 22, height: 22, objectFit: 'cover', borderRadius: 4 }}
                        />
                      ) : (
                        <ImageIcon size={14} className="text-maroon" />
                      )}
                      <span>View</span>
                    </button>
                  </td>
                  <td>
                    <span
                      className={`badge ${
                        d.status === 'Completed'
                          ? 'badge-maroon'
                          : d.status === 'Rejected'
                          ? 'badge-black'
                          : 'badge-neutral'
                      }`}
                    >
                      {formatStatusLabel(d.status)}
                    </span>
                    {d.verifiedBy && (
                      <div className="text-muted" style={{ fontSize: '0.7rem', marginTop: 3 }}>
                        by {d.verifiedBy}
                      </div>
                    )}
                    {d.status === 'Rejected' && d.flagReason && (
                      <div style={{ fontSize: '0.72rem', color: 'var(--maroon-700)', fontWeight: 600, marginTop: 4, maxWidth: 210 }}>
                        Reason: {d.flagReason}
                      </div>
                    )}
                  </td>
                  {canApproveDuty && (
                    <td style={{ textAlign: 'right' }}>
                      {d.status === 'Pending' ? (
                        <div className="table-actions">
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => setReviewRecord(d)}
                          >
                            <CheckCircle2 size={14} /> Accept
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => openFlagModal(d)}
                          >
                            <XCircle size={14} /> Flag
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => setReviewRecord(d)}
                        >
                          <Eye size={14} /> Proof
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              ))}
              {filteredRecords.length === 0 && (
                <tr>
                  <td colSpan={canViewAllDuties ? 8 : 6} className="text-center text-muted" style={{ padding: 32 }}>
                    No duty records match your filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Submit Duty Hours Modal (with Event Name, Time, & Mandatory Photo Proof) */}
      <Modal
        isOpen={submitModal}
        onClose={() => {
          setSubmitModal(false);
          setProofError('');
        }}
        title="Submit Duty Hours"
        subtitle="Indicate the event name, time schedule, and attach a proof picture for Adviser & CORE approval."
        size="lg"
      >
        <form onSubmit={handleSubmitDuty}>
          <div className="form-group">
            <label>Event Name <span className="req">*</span></label>
            <input
              className="input"
              list="swu-campus-events"
              required
              value={dutyForm.activity}
              onChange={(e) => setDutyForm({ ...dutyForm, activity: e.target.value })}
              placeholder="e.g., Cobra Open House & Senior High Immersion"
            />
            <datalist id="swu-campus-events">
              {events.map((ev) => (
                <option key={ev.id} value={ev.title} />
              ))}
            </datalist>
          </div>

          <div className="form-grid" style={{ marginBottom: 14 }}>
            <div className="form-group">
              <label>Location <span className="req">*</span></label>
              <input
                className="input"
                required
                value={dutyForm.location}
                onChange={(e) => setDutyForm({ ...dutyForm, location: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Date <span className="req">*</span></label>
              <input
                type="date"
                className="input"
                required
                value={dutyForm.date}
                onChange={(e) => setDutyForm({ ...dutyForm, date: e.target.value })}
              />
            </div>
          </div>

          <div className="form-grid" style={{ marginBottom: 14 }}>
            <div className="form-group">
              <label>Start Time <span className="req">*</span></label>
              <input
                type="time"
                className="input"
                required
                value={dutyForm.startTime}
                onChange={(e) => handleTimeChange('startTime', e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>End Time <span className="req">*</span></label>
              <input
                type="time"
                className="input"
                required
                value={dutyForm.endTime}
                onChange={(e) => handleTimeChange('endTime', e.target.value)}
              />
            </div>
          </div>

          <div className="form-grid" style={{ marginBottom: 14 }}>
            <div className="form-group">
              <label>Hours Rendered (Auto-Calculated)</label>
              <div
                className="input"
                style={{
                  background: 'var(--maroon-50)',
                  borderColor: timeError ? 'var(--maroon-600)' : 'var(--maroon-200)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  fontWeight: 700,
                  color: timeError ? 'var(--maroon-700)' : 'var(--maroon-900)',
                }}
              >
                <span>{calculatedHours !== null ? `${calculatedHours.toFixed(1)} hrs` : 'Invalid time range'}</span>
                <span style={{ fontSize: '0.72rem', fontWeight: 600, opacity: 0.72 }}>
                  {dutyForm.startTime} – {dutyForm.endTime}
                </span>
              </div>
              {timeError && (
                <div className="error-shake" style={{ color: 'var(--maroon-700)', fontSize: '0.76rem', fontWeight: 600, marginTop: 4 }}>
                  {timeError}
                </div>
              )}
            </div>
            <div className="form-group">
              <label>Committee</label>
              <select
                className="select"
                value={dutyForm.committeeId}
                onChange={(e) => setDutyForm({ ...dutyForm, committeeId: e.target.value })}
              >
                {committees.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div
            className="card"
            style={{
              padding: '10px 14px',
              background: 'var(--ink-50)',
              marginBottom: 14,
              fontSize: '0.78rem',
              color: 'var(--ink-600)',
            }}
          >
            Submitted hours remain <strong>Pending</strong> and will only be added to your total once accepted by the{' '}
            <strong>Adviser, President, Vice-President, or Secretary</strong>.
          </div>

          {/* Mandatory Proof of Picture Upload */}
          <div className="form-group">
            <label>Proof of Picture <span className="req">*</span></label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleProofFileChange}
              style={{ display: 'none' }}
            />

            {dutyForm.proofImage ? (
              <div className="proof-preview-frame">
                <img src={dutyForm.proofImage} alt="Uploaded duty proof" />
                <div
                  className="flex-between"
                  style={{
                    padding: '10px 14px',
                    background: 'rgba(9, 9, 11, 0.9)',
                    color: '#FFFFFF',
                    fontSize: '0.78rem',
                  }}
                >
                  <span className="flex-gap" style={{ gap: 6 }}>
                    <Camera size={14} /> {dutyForm.proofFileName || 'Proof Photo Attached'}
                  </span>
                  <div className="flex-gap" style={{ gap: 6 }}>
                    <button
                      type="button"
                      className="btn btn-outline-light btn-sm"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      Replace
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      style={{ color: '#FFFFFF' }}
                      onClick={() => setDutyForm((prev) => ({ ...prev, proofImage: null, proofFileName: '' }))}
                      aria-label="Remove proof photo"
                    >
                      <X size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div
                className="proof-dropzone"
                role="button"
                tabIndex={0}
                onClick={() => fileInputRef.current?.click()}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
              >
                <div className="stat-card-icon">
                  <Upload size={18} />
                </div>
                <strong style={{ fontSize: '0.9rem' }}>Upload Proof Photo</strong>
                <span className="text-muted" style={{ fontSize: '0.78rem' }}>
                  Click to attach an event selfie, group photo, or attendance sheet (JPG / PNG)
                </span>
              </div>
            )}

            {proofError && (
              <div className="error-shake" style={{ color: 'var(--maroon-700)', fontSize: '0.8rem', fontWeight: 600, marginTop: 6 }}>
                {proofError}
              </div>
            )}
          </div>

          <div className="form-group">
            <label>Notes / Summary</label>
            <textarea
              className="textarea"
              rows={2}
              value={dutyForm.notes}
              onChange={(e) => setDutyForm({ ...dutyForm, notes: e.target.value })}
              placeholder="Brief summary of responsibilities performed..."
            />
          </div>

          <div className="flex-gap" style={{ justifyContent: 'flex-end', marginTop: 16 }}>
            <button type="button" className="btn btn-outline" onClick={() => setSubmitModal(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">
              <CheckCircle2 size={15} /> Submit Duty Hours
            </button>
          </div>
        </form>
      </Modal>

      {/* Proof Review & Accept Popup Modal */}
      <Modal
        isOpen={Boolean(reviewRecord)}
        onClose={() => setReviewRecord(null)}
        title={reviewRecord ? `Duty Proof Review — ${reviewRecord.userName}` : ''}
        subtitle={
          reviewRecord
            ? `${reviewRecord.activity} • ${reviewRecord.date} (${reviewRecord.startTime} – ${reviewRecord.endTime})`
            : ''
        }
        size="lg"
        footer={
          reviewRecord && (
            <>
              <button type="button" className="btn btn-outline" onClick={() => setReviewRecord(null)}>
                Close
              </button>
              {canApproveDuty && reviewRecord.status === 'Pending' && (
                <>
                  <button type="button" className="btn btn-dark" onClick={handleFlagFromModal}>
                    <XCircle size={15} /> Flag
                  </button>
                  <button type="button" className="btn btn-primary" onClick={handleAcceptFromModal}>
                    <CheckCircle2 size={15} /> Confirm & Accept ({reviewRecord.hours}h)
                  </button>
                </>
              )}
            </>
          )
        }
      >
        {reviewRecord && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="flex-between">
              <div className="flex-gap">
                <span className="badge badge-maroon-soft">{committeeName(reviewRecord.committeeId)}</span>
                <span
                  className={`badge ${
                    reviewRecord.status === 'Completed'
                      ? 'badge-maroon'
                      : reviewRecord.status === 'Rejected'
                      ? 'badge-black'
                      : 'badge-neutral'
                  }`}
                >
                  {formatStatusLabel(reviewRecord.status)}
                </span>
              </div>
              <strong style={{ fontSize: '1.05rem', color: 'var(--maroon-800)' }}>
                {reviewRecord.hours} hrs
              </strong>
            </div>

            <div className="grid-2">
              <div className="card" style={{ padding: 14, background: 'var(--ink-50)' }}>
                <div className="text-muted" style={{ fontSize: '0.72rem', textTransform: 'uppercase', fontWeight: 700 }}>
                  Event & Venue
                </div>
                <strong style={{ display: 'block', marginTop: 2 }}>{reviewRecord.activity}</strong>
                <div className="text-muted flex-gap" style={{ fontSize: '0.78rem', marginTop: 4, gap: 5 }}>
                  <MapPin size={13} className="text-maroon" /> {reviewRecord.location}
                </div>
              </div>
              <div className="card" style={{ padding: 14, background: 'var(--ink-50)' }}>
                <div className="text-muted" style={{ fontSize: '0.72rem', textTransform: 'uppercase', fontWeight: 700 }}>
                  Date & Time Rendered
                </div>
                <strong style={{ display: 'block', marginTop: 2 }}>{reviewRecord.date}</strong>
                <div className="text-muted flex-gap" style={{ fontSize: '0.78rem', marginTop: 4, gap: 5 }}>
                  <Clock size={13} className="text-maroon" /> {reviewRecord.startTime} – {reviewRecord.endTime}
                </div>
              </div>
            </div>

            {/* Proof of Picture Display */}
            <div>
              <strong style={{ display: 'block', fontSize: '0.84rem', marginBottom: 8 }}>
                Submitted Proof of Picture
              </strong>
              {reviewRecord.proofImage ? (
                <div className="proof-preview-frame">
                  <img src={reviewRecord.proofImage} alt={`Proof for ${reviewRecord.activity}`} />
                  <div
                    style={{
                      padding: '8px 14px',
                      background: 'rgba(9, 9, 11, 0.88)',
                      color: 'rgba(255,255,255,0.82)',
                      fontSize: '0.76rem',
                    }}
                  >
                    File: {reviewRecord.proofFileName || 'Uploaded Proof Image'}
                  </div>
                </div>
              ) : (
                <div
                  className="photo-placeholder light"
                  style={{ minHeight: 190, borderStyle: 'dashed' }}
                >
                  <span className="slot-tag">DEMO RECORD PROOF</span>
                  <Camera size={28} className="text-maroon" />
                  <strong style={{ fontSize: '0.94rem' }}>
                    {reviewRecord.proofFileName || 'Sample Event Proof Attachment'}
                  </strong>
                  <span className="slot-dim">
                    New ambassador submissions display the actual uploaded photo here.
                  </span>
                </div>
              )}
            </div>

            {reviewRecord.status === 'Rejected' && reviewRecord.flagReason && (
              <div className="card" style={{ padding: 14, background: 'var(--maroon-50)', borderColor: 'var(--maroon-200)' }}>
                <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', fontWeight: 800, color: 'var(--maroon-800)', marginBottom: 4 }}>
                  Flag Reason {reviewRecord.verifiedBy ? `• by ${reviewRecord.verifiedBy}` : ''}
                </div>
                <p style={{ fontSize: '0.86rem', color: 'var(--maroon-950)', fontWeight: 600 }}>
                  {reviewRecord.flagReason}
                </p>
              </div>
            )}

            {reviewRecord.notes && (
              <div className="card" style={{ padding: 14, background: 'var(--ink-50)' }}>
                <div className="text-muted" style={{ fontSize: '0.72rem', textTransform: 'uppercase', fontWeight: 700, marginBottom: 4 }}>
                  Ambassador Notes
                </div>
                <p style={{ fontSize: '0.86rem', color: 'var(--ink-800)' }}>{reviewRecord.notes}</p>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Mandatory Flag Reason Modal */}
      <Modal
        isOpen={Boolean(flagTarget)}
        onClose={() => {
          setFlagTarget(null);
          setFlagError('');
        }}
        title={flagTarget ? `Flag Duty Hours — ${flagTarget.userName}` : 'Flag Duty Hours'}
        subtitle={flagTarget ? `${flagTarget.activity} (${flagTarget.hours}h)` : ''}
      >
        <form onSubmit={handleConfirmFlag}>
          <div className="form-group">
            <label>Quick Reasons</label>
            <div className="pill-bar">
              {QUICK_FLAG_REASONS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  className={`pill-btn ${flagReason === preset ? 'active' : ''}`}
                  onClick={() => {
                    setFlagReason(preset);
                    setFlagError('');
                  }}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label>Reason for Flagging <span className="req">*</span></label>
            <textarea
              className="textarea"
              rows={3}
              required
              placeholder="Explain clearly why this duty submission is flagged..."
              value={flagReason}
              onChange={(e) => {
                setFlagReason(e.target.value);
                if (flagError) setFlagError('');
              }}
            />
            {flagError && (
              <div className="error-shake" style={{ color: 'var(--maroon-700)', fontSize: '0.8rem', fontWeight: 600, marginTop: 6 }}>
                {flagError}
              </div>
            )}
          </div>

          <div className="flex-gap" style={{ justifyContent: 'flex-end', marginTop: 16 }}>
            <button type="button" className="btn btn-outline" onClick={() => setFlagTarget(null)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-dark">
              <XCircle size={15} /> Confirm Flag
            </button>
          </div>
        </form>
      </Modal>

      {/* Duty Reset Archive Log (Executive Duty Viewers Only) */}
      {canViewAllDuties && dutyResetHistory.length > 0 && (
        <div className="card stagger-item" style={{ '--stagger': 5 }}>
          <div className="card-header">
            <div>
              <h2 className="card-title">Duty Reset Archive</h2>
              <p className="card-subtitle">Previous semester and academic year resets recorded by Super Admins</p>
            </div>
            <span className="badge badge-neutral">{dutyResetHistory.length} Archive(s)</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {dutyResetHistory.map((item) => (
              <div key={item.id} className="task-row">
                <div>
                  <div className="flex-gap" style={{ marginBottom: 4 }}>
                    <span className="badge badge-maroon-soft">{item.scope}</span>
                    <strong style={{ fontSize: '0.88rem' }}>{item.previousPeriod} &rarr; {item.nextPeriod}</strong>
                  </div>
                  <div className="text-muted" style={{ fontSize: '0.78rem' }}>
                    Archived {item.clearedCount} logs ({item.archivedVerifiedHours}h accepted) • Reset by {item.resetBy} on {item.resetAt}
                  </div>
                  {item.note && <div className="text-muted" style={{ fontSize: '0.76rem', marginTop: 2 }}>{item.note}</div>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Super Admin Duty Reset Modal */}
      <Modal
        isOpen={resetModal}
        onClose={() => setResetModal(false)}
        title="Reset Organizational Duty Hours"
        subtitle="Super Admin Control — Archive current term totals and start a fresh duty cycle."
      >
        <form onSubmit={handleConfirmReset}>
          <div className="form-group">
            <label>Reset Cycle Scope</label>
            <div className="choice-pill-grid">
              <button
                type="button"
                className={`choice-pill-card ${resetForm.scope === 'semester' ? 'active' : ''}`}
                onClick={() => handleResetScopeSwitch('semester')}
              >
                <Calendar size={15} style={{ flexShrink: 0 }} />
                <span>Per Semester</span>
              </button>
              <button
                type="button"
                className={`choice-pill-card ${resetForm.scope === 'year' ? 'active' : ''}`}
                onClick={() => handleResetScopeSwitch('year')}
              >
                <RotateCcw size={15} style={{ flexShrink: 0 }} />
                <span>Per Academic Year</span>
              </button>
            </div>
          </div>

          <div className="form-grid" style={{ marginBottom: 14 }}>
            <div className="form-group">
              <label>New Academic Year</label>
              <input
                className="input"
                required
                value={resetForm.nextAcademicYear}
                onChange={(e) => setResetForm({ ...resetForm, nextAcademicYear: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>New Semester</label>
              <select
                className="select"
                value={resetForm.nextSemester}
                onChange={(e) => setResetForm({ ...resetForm, nextSemester: e.target.value })}
              >
                <option value="1st Semester">1st Semester</option>
                <option value="2nd Semester">2nd Semester</option>
                <option value="Summer Term">Summer Term</option>
              </select>
            </div>
          </div>

          <div className="card" style={{ background: 'var(--maroon-50)', borderColor: 'var(--maroon-200)', padding: 14, marginBottom: 14 }}>
            <strong style={{ display: 'block', fontSize: '0.84rem', color: 'var(--maroon-900)', marginBottom: 4 }}>
              Summary to Archive & Clear
            </strong>
            <div style={{ fontSize: '0.82rem', color: 'var(--ink-700)' }}>
              <strong>{dutyRecords.length}</strong> recorded shift(s) • <strong>{totalScopedVerified.toFixed(1)}h</strong> accepted hours will be archived and all ambassador duty counters will reset to <strong>0.0h</strong>.
            </div>
          </div>

          <div className="form-group">
            <label>Archive Note (Optional)</label>
            <input
              className="input"
              placeholder="e.g., End of 1st Semester clearance completed"
              value={resetForm.note}
              onChange={(e) => setResetForm({ ...resetForm, note: e.target.value })}
            />
          </div>

          <div className="flex-gap" style={{ justifyContent: 'flex-end', marginTop: 16 }}>
            <button type="button" className="btn btn-outline" onClick={() => setResetModal(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">
              <RotateCcw size={15} /> Confirm Duty Reset
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
