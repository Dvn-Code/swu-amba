import React, { useState, useEffect } from 'react';
import { Shield, Save, RotateCcw, Calendar } from 'lucide-react';
import Modal from '../../components/Modal';
import { useApp } from '../../context/AppContext';

export default function SettingsPage() {
  const {
    orgSettings,
    dutyRecords,
    dutyResetHistory,
    updateOrgSettings,
    resetDutyHours,
    resetDemoData,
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
    updateOrgSettings({
      ...form,
      semesterTargetHours: Number(form.semesterTargetHours) || 24,
    });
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
            <label>Duty Hour Target (Hours)</label>
            <input
              type="number"
              min="4"
              max="200"
              className="input"
              value={form.semesterTargetHours}
              onChange={(e) => setForm({ ...form, semesterTargetHours: e.target.value })}
            />
          </div>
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
