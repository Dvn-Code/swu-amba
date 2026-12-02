import React, { useState } from 'react';
import { Search, UserPlus, Eye, ClipboardList, CheckCircle2, Clock, Lock, Unlock } from 'lucide-react';
import StatCard from '../../components/StatCard';
import Modal from '../../components/Modal';
import { useApp } from '../../context/AppContext';

export default function ApplicationsAdminPage() {
  const {
    isSuperAdmin,
    orgSettings,
    applications,
    committees,
    updateApplicationStatus,
    onboardApplicant,
    setRecruitmentOpen,
    requestConfirm,
  } = useApp();
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [selectedApp, setSelectedApp] = useState(null);

  const committeeName = (id) => committees.find((c) => c.id === id)?.shortName || id;

  const filtered = applications.filter((a) => {
    const matchStatus = statusFilter === 'All' || a.status === statusFilter;
    const q = search.trim().toLowerCase();
    const matchQ =
      !q ||
      a.fullName.toLowerCase().includes(q) ||
      a.id.toLowerCase().includes(q) ||
      a.college.toLowerCase().includes(q) ||
      a.email.toLowerCase().includes(q);
    return matchStatus && matchQ;
  });

  const pendingCount = applications.filter((a) => a.status === 'Pending').length;
  const reviewCount = applications.filter((a) => a.status === 'Under Review').length;
  const acceptedCount = applications.filter((a) => a.status === 'Accepted').length;

  const handleStatusChange = async (app, nextStatus) => {
    const ok = await requestConfirm({
      title: 'Update Application Status?',
      message: `Are you sure you want to change ${app.fullName}'s status to "${nextStatus}"?`,
      confirmLabel: 'Yes, Update Status',
      tone: nextStatus === 'Rejected' ? 'danger' : 'default',
    });
    if (ok) updateApplicationStatus(app.id, nextStatus);
  };

  const handleOnboard = async (app) => {
    const ok = await requestConfirm({
      title: 'Onboard Applicant?',
      message: `Are you sure you want to add ${app.fullName} as an active Probationary Student Ambassador?`,
      confirmLabel: 'Yes, Onboard Member',
    });
    if (ok) {
      onboardApplicant(app.id);
      setSelectedApp(null);
    }
  };

  const handleToggleRecruitment = async () => {
    const nextOpen = !orgSettings.recruitmentOpen;
    const ok = await requestConfirm({
      title: nextOpen ? 'Reopen Ambassador Applications?' : 'Close Ambassador Applications?',
      message: nextOpen
        ? 'Are you sure you want to reopen the public Student Ambassador application form so new students can apply?'
        : 'Are you sure you want to close Student Ambassador applications? Visitors will no longer be able to submit new applications until reopened.',
      confirmLabel: nextOpen ? 'Yes, Reopen Applications' : 'Yes, Close Applications',
      tone: nextOpen ? 'default' : 'danger',
    });
    if (ok) setRecruitmentOpen(nextOpen);
  };

  const statusBadge = (status) => {
    if (status === 'Accepted') return 'badge-maroon';
    if (status === 'Under Review') return 'badge-black';
    if (status === 'Rejected') return 'badge-outline';
    return 'badge-neutral';
  };

  return (
    <div className="portal-page">
      <div className="page-head-row">
        <div className="page-head-copy">
          <div className="flex-gap" style={{ marginBottom: 6 }}>
            <span className="section-eyebrow" style={{ marginBottom: 0 }}>Recruitment Pipeline</span>
            <span className={`badge ${orgSettings.recruitmentOpen ? 'badge-maroon-soft' : 'badge-black'}`}>
              {orgSettings.recruitmentOpen ? (
                <>
                  <span className="live-indicator" /> Applications Open
                </>
              ) : (
                <>
                  <Lock size={11} /> Applications Closed
                </>
              )}
            </span>
          </div>
          <h1>Student Ambassador Applications</h1>
          <p className="text-muted">
            Review incoming public applications, update screening statuses, and onboard accepted students directly into active accounts.
          </p>
        </div>

        {isSuperAdmin && (
          <div className="page-head-actions">
            <button
              type="button"
              className={`btn ${orgSettings.recruitmentOpen ? 'btn-dark' : 'btn-primary'}`}
              onClick={handleToggleRecruitment}
            >
              {orgSettings.recruitmentOpen ? (
                <>
                  <Lock size={15} /> Close Applications
                </>
              ) : (
                <>
                  <Unlock size={15} /> Reopen Applications
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {!orgSettings.recruitmentOpen && (
        <div
          className="card"
          style={{
            padding: '14px 18px',
            background: 'var(--maroon-50)',
            borderColor: 'var(--maroon-200)',
          }}
        >
          <div className="flex-between">
            <div className="flex-gap" style={{ fontSize: '0.84rem', color: 'var(--maroon-950)' }}>
              <Lock size={15} className="text-maroon" />
              <span>
                <strong>Public Applications Closed:</strong> New Student Ambassador submissions are disabled on the public website.
                {orgSettings.recruitmentUpdatedBy ? ` Updated by ${orgSettings.recruitmentUpdatedBy}.` : ''}
              </span>
            </div>
            {isSuperAdmin && (
              <button
                type="button"
                className="btn btn-outline-maroon btn-sm"
                onClick={handleToggleRecruitment}
              >
                <Unlock size={13} /> Reopen
              </button>
            )}
          </div>
        </div>
      )}

      <div className="grid-4">
        <StatCard label="Total Applications" value={applications.length} icon={ClipboardList} accent="maroon" stagger={0} />
        <StatCard label="Pending Review" value={pendingCount} icon={Clock} accent="dark" stagger={1} />
        <StatCard label="Under Review" value={reviewCount} icon={Eye} accent="maroon" stagger={2} />
        <StatCard label="Accepted" value={acceptedCount} icon={CheckCircle2} accent="dark" stagger={3} />
      </div>

      <div className="card">
        <div className="filter-toolbar">
          <div className="pill-bar">
            {['All', 'Pending', 'Under Review', 'Accepted', 'Rejected'].map((st) => (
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
              placeholder="Search name, ID, college..."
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
                <th>Applicant</th>
                <th>College & Year</th>
                <th>Preferred Committee</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody key={`${statusFilter}-${search}`}>
              {filtered.map((app, rowIdx) => (
                <tr key={app.id} style={{ '--row-index': rowIdx }}>
                  <td>
                    <code style={{ fontWeight: 700, fontSize: '0.82rem' }}>{app.id}</code>
                    <div className="text-muted" style={{ fontSize: '0.72rem' }}>{app.submittedAt}</div>
                  </td>
                  <td>
                    <strong>{app.fullName}</strong>
                    <div className="text-muted" style={{ fontSize: '0.76rem' }}>
                      {app.studentId} • {app.email}
                    </div>
                  </td>
                  <td>
                    <div>{app.college}</div>
                    <div className="text-muted" style={{ fontSize: '0.76rem' }}>{app.yearLevel}</div>
                  </td>
                  <td>
                    <span className="badge badge-maroon-soft">{committeeName(app.preferredCommittee)}</span>
                  </td>
                  <td>
                    <select
                      className="select"
                      style={{ width: 'auto', padding: '6px 10px', fontSize: '0.8rem' }}
                      value={app.status}
                      onChange={(e) => handleStatusChange(app, e.target.value)}
                      aria-label={`Status for ${app.fullName}`}
                    >
                      <option value="Pending">Pending</option>
                      <option value="Under Review">Under Review</option>
                      <option value="Accepted">Accepted</option>
                      <option value="Rejected">Rejected</option>
                    </select>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <div className="table-actions">
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => setSelectedApp(app)}
                      >
                        <Eye size={14} /> Inspect
                      </button>
                      {app.status === 'Accepted' && !app.onboarded && (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => handleOnboard(app)}
                        >
                          <UserPlus size={14} /> Onboard
                        </button>
                      )}
                      {app.onboarded && <span className="badge badge-black">Onboarded</span>}
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center text-muted" style={{ padding: 32 }}>
                    No applications match your filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Inspect Applicant Modal */}
      <Modal
        isOpen={Boolean(selectedApp)}
        onClose={() => setSelectedApp(null)}
        title={selectedApp ? `${selectedApp.fullName} — ${selectedApp.id}` : ''}
        subtitle={selectedApp ? `${selectedApp.college} • ${selectedApp.yearLevel}` : ''}
        size="lg"
        footer={
          selectedApp && (
            <>
              <button type="button" className="btn btn-outline" onClick={() => setSelectedApp(null)}>
                Close
              </button>
              {selectedApp.status === 'Accepted' && !selectedApp.onboarded && (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => handleOnboard(selectedApp)}
                >
                  <UserPlus size={15} /> Onboard Member
                </button>
              )}
            </>
          )
        }
      >
        {selectedApp && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="flex-gap">
              <span className={`badge ${statusBadge(selectedApp.status)}`}>{selectedApp.status}</span>
              <span className="badge badge-maroon-soft">
                Preferred: {committeeName(selectedApp.preferredCommittee)}
              </span>
              <span className="text-muted" style={{ fontSize: '0.8rem' }}>
                Submitted {selectedApp.submittedAt}
              </span>
            </div>

            <div className="grid-2">
              <div className="card" style={{ padding: 14, background: 'var(--ink-50)' }}>
                <div className="text-muted" style={{ fontSize: '0.74rem' }}>Student ID</div>
                <strong>{selectedApp.studentId}</strong>
              </div>
              <div className="card" style={{ padding: 14, background: 'var(--ink-50)' }}>
                <div className="text-muted" style={{ fontSize: '0.74rem' }}>Contact Details</div>
                <div><strong>{selectedApp.phone}</strong></div>
                <div style={{ fontSize: '0.82rem' }}>{selectedApp.email}</div>
              </div>
            </div>

            <div>
              <strong style={{ display: 'block', marginBottom: 4, fontSize: '0.86rem' }}>
                Relevant Experience & Skills
              </strong>
              <p className="text-muted" style={{ fontSize: '0.88rem' }}>{selectedApp.skills}</p>
            </div>

            <div>
              <strong style={{ display: 'block', marginBottom: 4, fontSize: '0.86rem' }}>
                Reason for Applying
              </strong>
              <p className="text-muted" style={{ fontSize: '0.88rem' }}>{selectedApp.reason}</p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
