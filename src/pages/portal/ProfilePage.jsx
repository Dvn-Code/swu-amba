import React, { useState } from 'react';
import { Save, Shield, Award } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ROLE_LABELS, getRankBadgeClass } from '../../data/mockAccounts';

export default function ProfilePage() {
  const { currentUser, isAdviser, committees, dutyRecords, orgSettings, updateUser, requestConfirm } = useApp();
  const [form, setForm] = useState({
    phone: currentUser?.phone || '',
    quote: currentUser?.quote || '',
  });

  if (!currentUser) return null;

  const committee = committees.find((c) => c.id === currentUser.committeeId);
  const myVerified = dutyRecords
    .filter((d) => d.userId === currentUser.id && d.status === 'Completed')
    .reduce((sum, d) => sum + d.hours, 0);

  const handleSave = async (e) => {
    e.preventDefault();
    const ok = await requestConfirm({
      title: 'Update Profile?',
      message: 'Are you sure you want to save changes to your contact number and bio?',
      confirmLabel: 'Yes, Save Profile',
    });
    if (ok) updateUser(currentUser.id, { phone: form.phone, quote: form.quote });
  };

  return (
    <div className="portal-page" style={{ maxWidth: 860 }}>
      <div>
        <span className="section-eyebrow">Personal Account</span>
        <h1 style={{ fontSize: 'clamp(1.38rem, 2.2vw, 1.7rem)' }}>My Ambassador Profile</h1>
      </div>

      <div className="card card-dark cta-strip flex-between stagger-item" style={{ '--stagger': 1 }}>
        <div className="flex-gap">
          <div className="avatar-circle" style={{ width: 64, height: 64, fontSize: '1.3rem' }}>
            {currentUser.initials}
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
                Verified Duty Hours
              </div>
              <div style={{ fontSize: '1.8rem', fontWeight: 800, fontFamily: 'var(--font-display)' }}>
                {myVerified.toFixed(1)} / {orgSettings.semesterTargetHours}h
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
          <h3 style={{ fontSize: '1rem', marginBottom: 14 }}>Update Contact & Bio</h3>
          <div className="form-group">
            <label>Contact Number</label>
            <input
              className="input"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>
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
