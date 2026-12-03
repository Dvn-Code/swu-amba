import React, { useState, useEffect } from 'react';
import { Shield, Save, RotateCcw, Calendar, Image as ImageIcon, Upload, Trash2 } from 'lucide-react';
import Modal from '../../components/Modal';
import { useApp } from '../../context/AppContext';
import { compressImageFile } from '../../utils/imageUpload';

const SITE_MEDIA_SLOTS = [
  {
    key: 'landingHeroPhoto',
    page: 'Landing Page',
    title: 'Hero Organization Photo',
    dimensions: '1200 × 750 px',
  },
  {
    key: 'landingCampusToursPhoto',
    page: 'Landing Page',
    title: 'Campus Tours Photo',
    dimensions: '600 × 450 px',
  },
  {
    key: 'landingProtocolPhoto',
    page: 'Landing Page',
    title: 'Events & Protocol Photo',
    dimensions: '600 × 450 px',
  },
  {
    key: 'aboutRegaliaPhoto',
    page: 'About Page',
    title: 'Induction & Regalia Photo',
    dimensions: '900 × 700 px',
  },
  {
    key: 'contactHqPhoto',
    page: 'Contact Page',
    title: 'Student Ambassadors HQ Photo',
    dimensions: '800 × 450 px',
  },
];

export default function SettingsPage() {
  const {
    orgSettings,
    dutyRecords,
    dutyResetHistory,
    updateOrgSettings,
    updateSiteMedia,
    resetDutyHours,
    resetDemoData,
    addToast,
    requestConfirm,
  } = useApp();

  const [form, setForm] = useState({ ...orgSettings });
  const [confirmScope, setConfirmScope] = useState(null);
  const [resetNote, setResetNote] = useState('');

  useEffect(() => {
    setForm({ ...orgSettings });
  }, [orgSettings]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const ok = await requestConfirm({
      title: 'Update Organization Settings?',
      message: `Are you sure you want to save these settings for ${form.academicYear} (${form.currentSemester})?`,
      confirmLabel: 'Yes, Save Settings',
    });
    if (!ok) return;
    updateOrgSettings({ ...form });
  };

  const totalVerifiedHours = dutyRecords
    .filter((d) => d.status === 'Completed')
    .reduce((sum, d) => sum + Number(d.hours || 0), 0);

  const handleConfirmDutyReset = async (e) => {
    e.preventDefault();
    if (!confirmScope) return;
    const ok = await requestConfirm({
      title: 'Confirm Duty Hours Reset?',
      message: `Are you sure you want to archive and reset all ${dutyRecords.length} duty records (${totalVerifiedHours.toFixed(1)}h verified) back to 0.0h?`,
      confirmLabel: 'Yes, Reset Duty Hours',
      tone: 'danger',
    });
    if (!ok) return;
    resetDutyHours({ scope: confirmScope, note: resetNote });
    setConfirmScope(null);
    setResetNote('');
  };

  const handleRestoreDemo = async () => {
    const ok = await requestConfirm({
      title: 'Restore Default Demo Data?',
      message: 'Are you sure you want to wipe all local changes and restore the default demonstration data?',
      confirmLabel: 'Yes, Restore Defaults',
      tone: 'danger',
    });
    if (ok) resetDemoData();
  };

  const handleUploadSitePhoto = async (slot, e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, { maxDim: 1200, quality: 0.82 });
      const ok = await requestConfirm({
        title: `Update ${slot.title}?`,
        message: `Are you sure you want to publish this photo to the ${slot.page} (${slot.title})?`,
        confirmLabel: 'Yes, Publish Photo',
      });
      if (ok) updateSiteMedia(slot.key, dataUrl, `${slot.page} — ${slot.title}`);
    } catch (err) {
      addToast(err?.message || 'Unable to process image file.', 'dark');
    }
  };

  const handleClearSitePhoto = async (slot) => {
    const ok = await requestConfirm({
      title: `Remove ${slot.title}?`,
      message: `Are you sure you want to remove the uploaded photo for ${slot.page} (${slot.title}) and restore the placeholder?`,
      confirmLabel: 'Yes, Remove Photo',
      tone: 'danger',
    });
    if (ok) updateSiteMedia(slot.key, null, `${slot.page} — ${slot.title}`);
  };

  const siteMedia = orgSettings.siteMedia || {};

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22, maxWidth: 860 }}>
      <div>
        <span className="badge badge-maroon" style={{ marginBottom: 8 }}>
          <Shield size={12} /> Super Admin Exclusive
        </span>
        <h1 style={{ fontSize: '1.7rem' }}>Organization Settings</h1>
        <p className="text-muted" style={{ fontSize: '0.88rem' }}>
          Configure academic term parameters, duty reset cycles (per semester or per year), recruitment availability, and office contact records.
        </p>
      </div>

      <form className="card stagger-item" style={{ '--stagger': 1 }} onSubmit={handleSubmit}>
        <div className="form-grid" style={{ marginBottom: 16 }}>
          <div className="form-group">
            <label>Active Academic Year</label>
            <input
              className="input"
              value={form.academicYear}
              onChange={(e) => setForm({ ...form, academicYear: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Current Semester</label>
            <select
              className="select"
              value={form.currentSemester || '1st Semester'}
              onChange={(e) => setForm({ ...form, currentSemester: e.target.value })}
            >
              <option value="1st Semester">1st Semester</option>
              <option value="2nd Semester">2nd Semester</option>
              <option value="Summer Term">Summer Term</option>
            </select>
          </div>
        </div>

        <div className="form-grid" style={{ marginBottom: 16 }}>
          <div className="form-group">
            <label>Duty Reset Policy</label>
            <select
              className="select"
              value={form.dutyResetCycle || 'semester'}
              onChange={(e) => setForm({ ...form, dutyResetCycle: e.target.value })}
            >
              <option value="semester">Reset Per Semester</option>
              <option value="year">Reset Per Academic Year</option>
            </select>
          </div>
          <div className="form-group">
            <label>Public Recruitment Portal Status</label>
            <select
              className="select"
              value={form.recruitmentOpen ? 'open' : 'closed'}
              onChange={(e) => setForm({ ...form, recruitmentOpen: e.target.value === 'open' })}
            >
              <option value="open">Open — Accepting Student Ambassador Applications</option>
              <option value="closed">Closed — Pause Public Applications</option>
            </select>
          </div>
        </div>

        <div className="form-group">
          <label>Campus Office Location</label>
          <input
            className="input"
            value={form.officeLocation}
            onChange={(e) => setForm({ ...form, officeLocation: e.target.value })}
          />
        </div>

        <div className="form-grid" style={{ marginBottom: 20 }}>
          <div className="form-group">
            <label>Official Email</label>
            <input
              type="email"
              className="input"
              value={form.officeEmail}
              onChange={(e) => setForm({ ...form, officeEmail: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Office Phone</label>
            <input
              className="input"
              value={form.officePhone}
              onChange={(e) => setForm({ ...form, officePhone: e.target.value })}
            />
          </div>
        </div>

        <button type="submit" className="btn btn-primary">
          <Save size={15} /> Save Organization Settings
        </button>
      </form>

      {/* Website Media & Page Pictures Manager */}
      <div className="card stagger-item" style={{ '--stagger': 1.5 }}>
        <div className="flex-between" style={{ marginBottom: 14 }}>
          <div>
            <span className="section-eyebrow" style={{ marginBottom: 2 }}>Public Website Media</span>
            <h3 style={{ fontSize: '1.1rem', marginBottom: 3 }}>Page Pictures & Showcase Photos</h3>
            <p className="text-muted" style={{ fontSize: '0.84rem' }}>
              Upload or replace pictures shown on the Landing Page, About Page, and Contact Page. Event & Announcement photos can also be uploaded directly from Events &amp; Bulletins.
            </p>
          </div>
          <span className="badge badge-maroon-soft">
            <ImageIcon size={12} /> {Object.values(siteMedia).filter(Boolean).length} / {SITE_MEDIA_SLOTS.length} Uploaded
          </span>
        </div>

        <div className="grid-2">
          {SITE_MEDIA_SLOTS.map((slot) => {
            const currentImg = siteMedia[slot.key];
            return (
              <div
                key={slot.key}
                style={{
                  border: '1px solid var(--ink-200)',
                  borderRadius: 'var(--radius-sm)',
                  padding: 14,
                  background: 'var(--ink-50)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                <div className="flex-between" style={{ gap: 8 }}>
                  <span className="badge badge-black">{slot.page}</span>
                  <span className="text-muted" style={{ fontSize: '0.72rem' }}>{slot.dimensions}</span>
                </div>
                <strong style={{ fontSize: '0.9rem' }}>{slot.title}</strong>

                {currentImg ? (
                  <div className="proof-preview-frame" style={{ height: 140 }}>
                    <img
                      src={currentImg}
                      alt={slot.title}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </div>
                ) : (
                  <div
                    style={{
                      height: 140,
                      borderRadius: 'var(--radius-sm)',
                      border: '1.5px dashed var(--ink-300)',
                      background: 'var(--white)',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 6,
                      color: 'var(--ink-500)',
                      fontSize: '0.78rem',
                    }}
                  >
                    <ImageIcon size={22} className="text-maroon" />
                    <span>No custom photo uploaded</span>
                  </div>
                )}

                <div className="flex-gap" style={{ marginTop: 'auto' }}>
                  <label className="btn btn-primary btn-sm" style={{ flex: 1, cursor: 'pointer' }}>
                    <Upload size={13} />
                    <span>{currentImg ? 'Replace Photo' : 'Upload Photo'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      style={{ display: 'none' }}
                      onChange={(e) => handleUploadSitePhoto(slot, e)}
                    />
                  </label>
                  {currentImg && (
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => handleClearSitePhoto(slot)}
                      title="Remove photo"
                    >
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Duty Hours Reset Controls (Per Semester / Per Academic Year) */}
      <div className="card card-hover stagger-item" style={{ '--stagger': 2, borderColor: 'var(--border-maroon)' }}>
        <div className="flex-between" style={{ marginBottom: 10 }}>
          <div>
            <h3 style={{ fontSize: '1.08rem', marginBottom: 3 }}>Duty Hours Reset Controls</h3>
            <p className="text-muted" style={{ fontSize: '0.84rem' }}>
              Archive and reset all ambassador duty hours for a new semester or academic year.
            </p>
          </div>
          <span className="badge badge-maroon-soft">
            {dutyRecords.length} Logs • {totalVerifiedHours.toFixed(1)}h Verified
          </span>
        </div>

        <div className="flex-gap" style={{ marginTop: 14 }}>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setConfirmScope('semester')}
          >
            <Calendar size={15} /> Reset Per Semester
          </button>
          <button
            type="button"
            className="btn btn-dark"
            onClick={() => setConfirmScope('year')}
          >
            <RotateCcw size={15} /> Reset Per Academic Year
          </button>
        </div>

        {dutyResetHistory.length > 0 && (
          <div style={{ marginTop: 18, paddingTop: 14, borderTop: '1px solid var(--ink-100)', display: 'flex', flexDirection: 'column', gap: 8 }}>
            <span className="section-eyebrow" style={{ marginBottom: 2 }}>Recent Duty Resets</span>
            {dutyResetHistory.slice(0, 3).map((item) => (
              <div key={item.id} className="flex-between" style={{ fontSize: '0.8rem', color: 'var(--ink-700)' }}>
                <span>
                  <strong className="text-maroon">{item.scope}</strong> — {item.previousPeriod} &rarr; {item.nextPeriod} ({item.archivedVerifiedHours}h archived)
                </span>
                <span className="text-muted">{item.resetAt}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Prototype Data Controls */}
      <div className="card card-hover stagger-item" style={{ '--stagger': 3 }}>
        <h3 style={{ fontSize: '1.05rem', marginBottom: 6 }}>Prototype Data Controls</h3>
        <p className="text-muted" style={{ fontSize: '0.86rem', marginBottom: 14 }}>
          Restore all accounts, duties, events, announcements, and applications back to initial defaults.
        </p>
        <button
          type="button"
          className="btn btn-outline-maroon"
          onClick={handleRestoreDemo}
        >
          <RotateCcw size={15} /> Restore Default Demo Data
        </button>
      </div>

      {/* Confirm Duty Reset Modal */}
      <Modal
        isOpen={Boolean(confirmScope)}
        onClose={() => setConfirmScope(null)}
        title={confirmScope === 'year' ? 'Reset Duty Hours — Per Academic Year' : 'Reset Duty Hours — Per Semester'}
        subtitle="Current duty logs will be archived and all ambassador counters will reset to 0.0h."
      >
        <form onSubmit={handleConfirmDutyReset}>
          <div className="card" style={{ background: 'var(--maroon-50)', borderColor: 'var(--maroon-200)', padding: 14, marginBottom: 14 }}>
            <div style={{ fontSize: '0.84rem', color: 'var(--ink-800)' }}>
              Archiving <strong>{dutyRecords.length}</strong> shift(s) totaling <strong>{totalVerifiedHours.toFixed(1)}h</strong> verified hours for <strong>{orgSettings.academicYear} • {orgSettings.currentSemester}</strong>.
            </div>
          </div>
          <div className="form-group">
            <label>Archive Note (Optional)</label>
            <input
              className="input"
              placeholder="e.g., Semester clearance finalized by Adviser"
              value={resetNote}
              onChange={(e) => setResetNote(e.target.value)}
            />
          </div>
          <div className="flex-gap" style={{ justifyContent: 'flex-end', marginTop: 16 }}>
            <button type="button" className="btn btn-outline" onClick={() => setConfirmScope(null)}>Cancel</button>
            <button type="submit" className="btn btn-primary">
              <RotateCcw size={15} /> Confirm Reset
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
