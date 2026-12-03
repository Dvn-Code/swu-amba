import React, { useState, useEffect, useRef } from 'react';
import { Save, Shield, Award, Camera, Trash2, Upload } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ROLE_LABELS, getRankBadgeClass } from '../../data/mockAccounts';
import { SWU_COLLEGES, YEAR_LEVELS } from '../../data/mockData';
import { compressImageFile } from '../../utils/imageUpload';

export default function ProfilePage() {
  const {
    currentUser,
    isAdviser,
    committees,
    dutyRecords,
    updateUser,
    addToast,
    requestConfirm,
  } = useApp();

  const fileInputRef = useRef(null);
  const [form, setForm] = useState({
    fullName: currentUser?.fullName || '',
    phone: currentUser?.phone || '',
    college: currentUser?.college || '',
    yearLevel: currentUser?.yearLevel || '',
    quote: currentUser?.quote || '',
  });

  useEffect(() => {
    if (!currentUser) return;
    setForm({
      fullName: currentUser.fullName || '',
      phone: currentUser.phone || '',
      college: currentUser.college || '',
      yearLevel: currentUser.yearLevel || '',
      quote: currentUser.quote || '',
    });
  }, [currentUser]);

  if (!currentUser) return null;

  const committee = committees.find((c) => c.id === currentUser.committeeId);
  const myVerified = dutyRecords
    .filter((d) => d.userId === currentUser.id && d.status === 'Completed')
    .reduce((sum, d) => sum + d.hours, 0);

  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, { maxDim: 560, quality: 0.84 });
      const ok = await requestConfirm({
        title: 'Update Profile Picture?',
        message: 'Are you sure you want to save this as your new profile picture?',
        confirmLabel: 'Yes, Update Picture',
      });
      if (ok) updateUser(currentUser.id, { avatarImage: dataUrl });
    } catch (err) {
      addToast(err?.message || 'Unable to process image file.', 'dark');
    }
  };

  const handleRemovePhoto = async () => {
    const ok = await requestConfirm({
      title: 'Remove Profile Picture?',
      message: 'Are you sure you want to remove your profile picture and revert to initials?',
      confirmLabel: 'Yes, Remove Picture',
      tone: 'danger',
    });
    if (ok) updateUser(currentUser.id, { avatarImage: null });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const ok = await requestConfirm({
      title: 'Update Profile?',
      message: 'Are you sure you want to save changes to your profile information?',
      confirmLabel: 'Yes, Save Profile',
    });
    if (!ok) return;
    const updates = {
      fullName: form.fullName.trim() || currentUser.fullName,
      phone: form.phone,
      quote: form.quote,
    };
    if (!isAdviser) {
      updates.college = form.college;
      updates.yearLevel = form.yearLevel;
    }
    updateUser(currentUser.id, updates);
  };

  return (
    <div className="portal-page" style={{ maxWidth: 920 }}>
      <div className="page-head-row">
        <div className="page-head-copy">
          <span className="section-eyebrow">Personal Account</span>
          <h1>My Ambassador Profile</h1>
          <p className="text-muted">
            Customize your profile picture, contact details, academic info, and personal ambassador bio.
          </p>
        </div>
      </div>

      <div className="card card-dark cta-strip flex-between stagger-item" style={{ '--stagger': 1 }}>
        <div className="flex-gap" style={{ gap: 16 }}>
          <div style={{ position: 'relative', flexShrink: 0 }}>
            <div className="avatar-circle" style={{ width: 76, height: 76, fontSize: '1.45rem' }}>
              {currentUser.avatarImage ? (
                <img src={currentUser.avatarImage} alt={currentUser.fullName} />
              ) : (
                currentUser.initials
              )}
            </div>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Change profile picture"
              aria-label="Change profile picture"
              style={{
                position: 'absolute',
                right: -4,
                bottom: -4,
                width: 28,
                height: 28,
                borderRadius: '50%',
                border: '2px solid var(--ink-950)',
                background: 'var(--white)',
                color: 'var(--maroon-800)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(0,0,0,0.35)',
              }}
            >
              <Camera size={14} />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={handlePhotoChange}
            />
          </div>

          <div style={{ minWidth: 0 }}>
            <div className="flex-gap" style={{ marginBottom: 6 }}>
              <span className="badge badge-dark-glass">
                <Shield size={11} /> {ROLE_LABELS[currentUser.role]}
              </span>
              {currentUser.ambassadorRank ? (
                <span className="badge badge-maroon">
                  <Award size={11} /> {currentUser.ambassadorRank}
                </span>
              ) : isAdviser ? (
                <span className="badge badge-maroon">
                  <Award size={11} /> Marketing Department Staff
                </span>
              ) : null}
            </div>
            <h2 style={{ fontSize: 'clamp(1.2rem, 2.4vw, 1.45rem)' }}>{currentUser.fullName}</h2>
            <div style={{ fontSize: '0.86rem', color: 'rgba(255,255,255,0.75)' }}>
              {currentUser.position} {committee ? `• ${committee.name}` : isAdviser ? '• Marketing Department' : ''}
            </div>
            <div className="flex-gap" style={{ marginTop: 10, gap: 8 }}>
              <button
                type="button"
                className="btn btn-outline-light btn-sm"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload size={13} /> {currentUser.avatarImage ? 'Change Photo' : 'Upload Photo'}
              </button>
              {currentUser.avatarImage && (
                <button
                  type="button"
                  className="btn btn-outline-light btn-sm"
                  onClick={handleRemovePhoto}
                >
                  <Trash2 size={13} /> Remove
                </button>
              )}
            </div>
          </div>
        </div>
        <div className="profile-banner-stat">
          {isAdviser ? (
            <>
              <div style={{ fontSize: '0.74rem', color: 'rgba(255,255,255,0.65)', textTransform: 'uppercase' }}>
                Governance Access
              </div>
              <div style={{ fontSize: '1.35rem', fontWeight: 800, fontFamily: 'var(--font-display)' }}>
                Full Oversight
              </div>
              <div style={{ fontSize: '0.74rem', color: 'rgba(255,255,255,0.68)' }}>Duty Hours Exempt</div>
            </>
          ) : (
            <>
              <div style={{ fontSize: '0.74rem', color: 'rgba(255,255,255,0.65)', textTransform: 'uppercase' }}>
                Accepted Duty Hours
              </div>
              <div style={{ fontSize: '1.8rem', fontWeight: 800, fontFamily: 'var(--font-display)' }}>
                {myVerified.toFixed(1)} hrs
              </div>
            </>
          )}
        </div>
      </div>

      <div className="grid-2">
        <div className="card card-hover stagger-item" style={{ '--stagger': 2 }}>
          <h3 style={{ fontSize: '1rem', marginBottom: 14 }}>
            {isAdviser ? 'Department & Staff Record' : 'Academic & Organization Record'}
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: '0.88rem' }}>
            <div className="flex-between">
              <span className="text-muted">{isAdviser ? 'Classification' : 'Ambassador Rank'}</span>
              <span
                className={`badge ${
                  currentUser.ambassadorRank ? getRankBadgeClass(currentUser.ambassadorRank) : 'badge-maroon-soft'
                }`}
              >
                {currentUser.ambassadorRank || 'Marketing Staff (Adviser)'}
              </span>
            </div>
            <div className="flex-between">
              <span className="text-muted">{isAdviser ? 'Staff ID' : 'Student ID'}</span>
              <strong>{currentUser.studentId}</strong>
            </div>
            <div className="flex-between">
              <span className="text-muted">SWU Email</span>
              <strong>{currentUser.email}</strong>
            </div>
            <div className="flex-between">
              <span className="text-muted">{isAdviser ? 'Department' : 'College'}</span>
              <strong>{currentUser.college}</strong>
            </div>
            {!isAdviser && (
              <div className="flex-between">
                <span className="text-muted">Year Level</span>
                <strong>{currentUser.yearLevel}</strong>
              </div>
            )}
            <div className="flex-between">
              <span className="text-muted">Committee</span>
              <strong>{committee ? committee.name : 'Organization-Wide'}</strong>
            </div>
            <div className="flex-between">
              <span className="text-muted">Member Since</span>
              <strong>{currentUser.joinedDate}</strong>
            </div>
          </div>
        </div>

        <form className="card card-hover stagger-item" style={{ '--stagger': 3 }} onSubmit={handleSave}>
          <h3 style={{ fontSize: '1rem', marginBottom: 14 }}>Edit Profile Information</h3>
          <div className="form-group">
            <label>Full Name <span className="req">*</span></label>
            <input
              className="input"
              required
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Contact Number</label>
            <input
              className="input"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="0917 000 0000"
            />
          </div>
          {!isAdviser && (
            <div className="form-grid" style={{ marginBottom: 14 }}>
              <div className="form-group">
                <label>College</label>
                <select
                  className="select"
                  value={form.college}
                  onChange={(e) => setForm({ ...form, college: e.target.value })}
                >
                  {!SWU_COLLEGES.includes(form.college) && form.college && (
                    <option value={form.college}>{form.college}</option>
                  )}
                  {SWU_COLLEGES.map((col) => (
                    <option key={col} value={col}>{col}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Year Level</label>
                <select
                  className="select"
                  value={form.yearLevel}
                  onChange={(e) => setForm({ ...form, yearLevel: e.target.value })}
                >
                  {!YEAR_LEVELS.includes(form.yearLevel) && form.yearLevel && (
                    <option value={form.yearLevel}>{form.yearLevel}</option>
                  )}
                  {YEAR_LEVELS.map((yr) => (
                    <option key={yr} value={yr}>{yr}</option>
                  ))}
                </select>
              </div>
            </div>
          )}
          <div className="form-group">
            <label>Ambassador Quote / Bio</label>
            <textarea
              className="textarea"
              rows={3}
              value={form.quote}
              onChange={(e) => setForm({ ...form, quote: e.target.value })}
            />
          </div>
          <button type="submit" className="btn btn-primary">
            <Save size={15} /> Save Profile
          </button>
        </form>
      </div>
    </div>
  );
}
