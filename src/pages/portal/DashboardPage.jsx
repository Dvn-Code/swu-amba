import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Clock,
  Calendar,
  CheckCircle2,
  XCircle,
  ClipboardList,
  Users,
  ArrowRight,
  Pin,
  Award,
  Camera,
  MapPin,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import StatCard from '../../components/StatCard';
import Modal from '../../components/Modal';
import { useApp } from '../../context/AppContext';

export default function DashboardPage() {
  const {
    currentUser,
    isAdviser,
    isAdminOrAbove,
    canReviewLoa,
    canApproveDuty,
    canViewAllDuties,
    users,
    events,
    announcements,
    dutyRecords,
    tasks,
    applications,
    committees,
    orgSettings,
    updateDutyStatus,
    requestConfirm,
  } = useApp();

  const [reviewRecord, setReviewRecord] = useState(null);
  const [flagTarget, setFlagTarget] = useState(null);
  const [flagReason, setFlagReason] = useState('');

  if (!currentUser) return null;

  const myCommittee = committees.find((c) => c.id === currentUser.committeeId);
  const myDuties = dutyRecords.filter((d) => d.userId === currentUser.id);
  const myVerifiedHours = myDuties
    .filter((d) => d.status === 'Completed')
    .reduce((sum, d) => sum + d.hours, 0);
  const myPendingHours = myDuties
    .filter((d) => d.status === 'Pending')
    .reduce((sum, d) => sum + d.hours, 0);
  const targetPct = Math.min(100, Math.round((myVerifiedHours / orgSettings.semesterTargetHours) * 100));
  const committeeName = (id) => committees.find((c) => c.id === id)?.shortName || 'General';

  const upcomingEvents = events.filter((e) => e.status !== 'Completed').slice(0, 4);
  const relevantAnnouncements = announcements
    .filter((a) => {
      if (a.committeeId === 'loa-reviewers') return canReviewLoa;
      return isAdminOrAbove || a.committeeId === 'all' || a.committeeId === currentUser.committeeId;
    })
    .slice(0, 4);

  const myTasks = isAdminOrAbove
    ? tasks.filter((t) => t.status !== 'Completed').slice(0, 5)
    : tasks
        .filter(
          (t) =>
            t.committeeId === currentUser.committeeId ||
            t.assignedTo.toLowerCase() === currentUser.fullName.toLowerCase()
        )
        .slice(0, 5);

  // Chart data in strict Maroon & Black palette
  const committeeChartData = committees.map((c) => {
    const hrs = dutyRecords
      .filter((d) => d.committeeId === c.id && d.status === 'Completed')
      .reduce((s, d) => s + d.hours, 0);
    const pending = dutyRecords
      .filter((d) => d.committeeId === c.id && d.status === 'Pending')
      .reduce((s, d) => s + d.hours, 0);
    return { name: c.shortName, Verified: Number(hrs.toFixed(1)), Pending: Number(pending.toFixed(1)) };
  });

  const personalChartData = myDuties
    .filter((d) => d.status === 'Completed')
    .slice(0, 6)
    .reverse()
    .map((d) => ({
      name: d.date.slice(5),
      Hours: d.hours,
    }));

  const pendingDuties = dutyRecords.filter((d) => d.status === 'Pending');
  const pendingApps = applications.filter((a) => a.status === 'Pending' || a.status === 'Under Review');
  const activeAmbassadors = users.filter((u) => u.status === 'Active').length;
  const totalOrgHours = dutyRecords
    .filter((d) => d.status === 'Completed')
    .reduce((sum, d) => sum + d.hours, 0);

  return (
    <div className="portal-page">
      {/* Header Row */}
      <div className="page-head-row">
        <div className="page-head-copy">
          <span className="section-eyebrow">
            {isAdviser
              ? 'Marketing Department • Adviser Control'
              : isAdminOrAbove
              ? 'CORE Executive Overview'
              : 'Student Ambassador Dashboard'}
          </span>
          <h1>Welcome back, {currentUser.fullName.split(' ')[0]}</h1>
          <p className="text-muted">
            {currentUser.position}
            {isAdviser
              ? ' • Marketing Department'
              : myCommittee
              ? ` • ${myCommittee.name}`
              : ' • Executive Oversight'}{' '}
            • {orgSettings.academicYear}
          </p>
        </div>

        <div className="page-head-actions">
          {isAdviser ? (
            <>
              <Link to="/portal/users" className="btn btn-primary">
                <Users size={15} /> Manage Accounts
              </Link>
              <Link to="/portal/duty" className="btn btn-outline">
                Monitor Duty Logs
              </Link>
            </>
          ) : (
            <Link to="/portal/duty" className="btn btn-primary">
              <Camera size={15} /> Submit Duty Hours
            </Link>
          )}
        </div>
      </div>

      {/* KPI Row */}
      {canViewAllDuties ? (
        <div className="grid-4">
          <StatCard
            label="Active Members"
            value={activeAmbassadors}
            meta={`${users.length} total accounts`}
            icon={Users}
            accent="maroon"
            stagger={0}
          />
          <StatCard
            label="Accepted Org Hours"
            value={`${totalOrgHours.toFixed(1)}h`}
            meta={`${pendingDuties.length} logs pending review`}
            icon={Clock}
            accent="dark"
            stagger={1}
          />
          <StatCard
            label="Upcoming Events"
            value={upcomingEvents.length}
            meta="Scheduled campus activities"
            icon={Calendar}
            accent="maroon"
            stagger={2}
          />
          <StatCard
            label="Open Applications"
            value={pendingApps.length}
            meta={`${applications.length} total submissions`}
            icon={ClipboardList}
            accent="dark"
            stagger={3}
          />
        </div>
      ) : (
        <div className="grid-4">
          <StatCard
            label="My Accepted Hours"
            value={`${myVerifiedHours.toFixed(1)}h`}
            meta={`${targetPct}% of ${orgSettings.semesterTargetHours}h semester target`}
            icon={Clock}
            accent="maroon"
            stagger={0}
          />
          <StatCard
            label="My Pending Review"
            value={`${myPendingHours.toFixed(1)}h`}
            meta={`${myDuties.filter((d) => d.status === 'Pending').length} submitted shift(s)`}
            icon={CheckCircle2}
            accent="dark"
            stagger={1}
          />
          <StatCard
            label="Assigned Tasks"
            value={myTasks.filter((t) => t.status !== 'Completed').length}
            meta={myCommittee ? myCommittee.name : 'General'}
            icon={ClipboardList}
            accent="maroon"
            stagger={2}
          />
          <StatCard
            label="Upcoming Events"
            value={upcomingEvents.length}
            meta="Campus deployments & trainings"
            icon={Calendar}
            accent="dark"
            stagger={3}
          />
        </div>
      )}

      {/* Personal Duty Progress Bar for all non-Adviser members */}
      {!isAdviser && !canViewAllDuties && (
        <div className="card card-hover stagger-item" style={{ '--stagger': 4 }}>
          <div className="flex-between" style={{ marginBottom: 10 }}>
            <div className="flex-gap">
              <Award size={18} className="text-maroon" />
              <strong>Semester Duty Hour Progress ({orgSettings.academicYear})</strong>
            </div>
            <span style={{ fontWeight: 800, color: 'var(--maroon-800)' }}>
              {myVerifiedHours.toFixed(1)} / {orgSettings.semesterTargetHours} hrs ({targetPct}%)
            </span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${targetPct}%` }} />
          </div>
          <div className="flex-between" style={{ marginTop: 10, fontSize: '0.82rem' }}>
            <span className="text-muted">
              Committee: <strong>{myCommittee?.name || 'Unassigned'}</strong> • ID: {currentUser.studentId}
            </span>
            {myCommittee && (
              <Link to={`/portal/committees/${myCommittee.id}`} className="text-maroon" style={{ fontWeight: 700 }}>
                Go to {myCommittee.shortName} Dashboard &rarr;
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Chart + Verification / Recent Duties */}
      <div className="grid-split-60-40">
        <div className="card stagger-item" style={{ '--stagger': 4.5 }}>
          <div className="card-header">
            <div>
              <h2 className="card-title">
                {canViewAllDuties ? 'Duty Hours by Committee' : 'My Accepted Duty Hours Trend'}
              </h2>
              <p className="card-subtitle">
                {canViewAllDuties
                  ? 'Accepted vs. pending service hours across all four committees'
                  : 'Your latest accepted organizational shifts (private view)'}
              </p>
            </div>
            <span className="badge badge-neutral">{canViewAllDuties ? 'Executive View' : 'Private View'}</span>
          </div>

          <div style={{ width: '100%', height: 250 }}>
            <ResponsiveContainer width="100%" height="100%">
              {canViewAllDuties ? (
                <BarChart data={committeeChartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4E4E8" />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#2C2C33' }} />
                  <YAxis tick={{ fontSize: 12, fill: '#666672' }} />
                  <Tooltip
                    contentStyle={{
                      background: '#09090B',
                      border: 'none',
                      borderRadius: 10,
                      color: '#FFFFFF',
                      fontSize: 12,
                    }}
                  />
                  <Bar dataKey="Verified" fill="#4A0812" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="Pending" fill="#121215" radius={[6, 6, 0, 0]} />
                </BarChart>
              ) : (
                <BarChart
                  data={personalChartData.length ? personalChartData : [{ name: 'No Logs', Hours: 0 }]}
                  margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4E4E8" />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#2C2C33' }} />
                  <YAxis tick={{ fontSize: 12, fill: '#666672' }} />
                  <Tooltip
                    contentStyle={{
                      background: '#09090B',
                      border: 'none',
                      borderRadius: 10,
                      color: '#FFFFFF',
                      fontSize: 12,
                    }}
                  />
                  <Bar dataKey="Hours" fill="#4A0812" radius={[6, 6, 0, 0]} />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card stagger-item" style={{ '--stagger': 5.2 }}>
          <div className="card-header">
            <div>
              <h2 className="card-title">
                {canViewAllDuties ? 'Pending Duty Approvals' : 'My Recent Duty Records'}
              </h2>
              <p className="card-subtitle">
                {canViewAllDuties ? 'Inspect proof and accept or flag shift submissions' : 'Only visible to you and executive approvers'}
              </p>
            </div>
            <Link to="/portal/duty" className="btn btn-ghost btn-sm">
              View All <ArrowRight size={14} />
            </Link>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {(canViewAllDuties ? pendingDuties : myDuties).slice(0, 4).map((d) => (
              <div key={d.id} className="task-row">
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{d.activity}</div>
                  <div className="text-muted" style={{ fontSize: '0.78rem' }}>
                    {canViewAllDuties ? `${d.userName} • ` : ''}
                    {d.date} • {d.hours}h
                  </div>
                </div>
                {canApproveDuty ? (
                  <div className="table-actions">
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => setReviewRecord(d)}
                    >
                      Accept
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => {
                        setFlagTarget(d);
                        setFlagReason('');
                      }}
                    >
                      Flag
                    </button>
                  </div>
                ) : (
                  <span className={`badge ${d.status === 'Completed' ? 'badge-maroon' : d.status === 'Rejected' ? 'badge-black' : 'badge-neutral'}`}>
                    {d.status === 'Completed' ? 'Accepted' : d.status === 'Rejected' ? 'Flagged' : d.status}
                  </span>
                )}
              </div>
            ))}
            {(canViewAllDuties ? pendingDuties : myDuties).length === 0 && (
              <div className="empty-state" style={{ padding: 24 }}>
                {canViewAllDuties ? 'All submitted duty hours have been reviewed.' : 'No duty records yet.'}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tasks + Upcoming Events + Announcements */}
      <div className="grid-3">
        <div className="card stagger-item" style={{ '--stagger': 6 }}>
          <div className="card-header">
            <h2 className="card-title">Assigned Tasks</h2>
            <span className="badge badge-maroon-soft">{myTasks.length}</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {myTasks.map((t) => (
              <div key={t.id} className="task-row">
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.86rem' }}>{t.title}</div>
                  <div className="text-muted" style={{ fontSize: '0.76rem' }}>
                    {t.assignedTo} • Due {t.dueDate}
                  </div>
                </div>
                <span className={`badge ${t.status === 'Completed' ? 'badge-black' : t.priority === 'High' ? 'badge-maroon' : 'badge-neutral'}`}>
                  {t.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="card stagger-item" style={{ '--stagger': 6.8 }}>
          <div className="card-header">
            <h2 className="card-title">Upcoming Events</h2>
            <Link to="/portal/events" className="btn btn-ghost btn-sm">Calendar &rarr;</Link>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {upcomingEvents.map((ev) => (
              <div key={ev.id} className="task-row">
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.86rem' }}>{ev.title}</div>
                  <div className="text-muted" style={{ fontSize: '0.76rem' }}>
                    {ev.date} • {ev.location}
                  </div>
                </div>
                <span className={`badge ${ev.status === 'Ongoing' ? 'badge-maroon' : 'badge-neutral'}`}>
                  {ev.status === 'Ongoing' && <span className="live-indicator live-indicator-light" />}
                  {ev.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="card stagger-item" style={{ '--stagger': 7.6 }}>
          <div className="card-header">
            <h2 className="card-title">Announcements</h2>
            <Link to="/portal/events" className="btn btn-ghost btn-sm">All &rarr;</Link>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {relevantAnnouncements.map((a) => (
              <div key={a.id} style={{ paddingBottom: 10, borderBottom: '1px solid var(--ink-100)' }}>
                <div className="flex-between" style={{ marginBottom: 4 }}>
                  <span className="badge badge-outline">{a.audience}</span>
                  {a.pinned && <Pin size={13} className="text-maroon" />}
                </div>
                <div style={{ fontWeight: 700, fontSize: '0.86rem', marginBottom: 3 }}>{a.title}</div>
                <p className="text-muted" style={{ fontSize: '0.78rem' }}>{a.content}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Proof Review Popup Modal */}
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
                  <button
                    type="button"
                    className="btn btn-dark"
                    onClick={() => {
                      const rec = reviewRecord;
                      setReviewRecord(null);
                      setFlagTarget(rec);
                      setFlagReason('');
                    }}
                  >
                    <XCircle size={15} /> Flag
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={async () => {
                      const ok = await requestConfirm({
                        title: 'Accept Duty Hours?',
                        message: `Are you sure you want to accept and credit ${reviewRecord.hours}h to ${reviewRecord.userName}?`,
                        confirmLabel: 'Yes, Accept Hours',
                      });
                      if (!ok) return;
                      updateDutyStatus(reviewRecord.id, 'Completed');
                      setReviewRecord(null);
                    }}
                  >
                    <CheckCircle2 size={15} /> Confirm & Accept ({reviewRecord.hours}h)
                  </button>
                </>
              )}
            </>
          )
        }
      >
        {reviewRecord && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="flex-between">
              <span className="badge badge-maroon-soft">{committeeName(reviewRecord.committeeId)}</span>
              <strong style={{ color: 'var(--maroon-800)' }}>{reviewRecord.hours} hrs</strong>
            </div>
            <div className="flex-gap text-muted" style={{ fontSize: '0.82rem', gap: 14 }}>
              <span className="flex-gap" style={{ gap: 5 }}><MapPin size={14} className="text-maroon" /> {reviewRecord.location}</span>
              <span className="flex-gap" style={{ gap: 5 }}><Clock size={14} className="text-maroon" /> {reviewRecord.startTime} – {reviewRecord.endTime}</span>
            </div>
            {reviewRecord.proofImage ? (
              <div className="proof-preview-frame">
                <img src={reviewRecord.proofImage} alt={`Proof for ${reviewRecord.activity}`} />
              </div>
            ) : (
              <div className="photo-placeholder light" style={{ minHeight: 170 }}>
                <span className="slot-tag">DEMO RECORD PROOF</span>
                <Camera size={26} className="text-maroon" />
                <strong style={{ fontSize: '0.92rem' }}>
                  {reviewRecord.proofFileName || 'Sample Proof Attachment'}
                </strong>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Flag Reason Modal */}
      <Modal
        isOpen={Boolean(flagTarget)}
        onClose={() => setFlagTarget(null)}
        title={flagTarget ? `Flag Duty Hours — ${flagTarget.userName}` : 'Flag Duty Hours'}
        subtitle={flagTarget ? `${flagTarget.activity} (${flagTarget.hours}h)` : ''}
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!flagTarget || !flagReason.trim()) return;
            const ok = await requestConfirm({
              title: 'Flag Duty Submission?',
              message: `Are you sure you want to flag ${flagTarget.userName}'s ${flagTarget.hours}h submission?`,
              confirmLabel: 'Yes, Flag Submission',
              tone: 'danger',
            });
            if (!ok) return;
            if (updateDutyStatus(flagTarget.id, 'Rejected', flagReason.trim())) {
              setFlagTarget(null);
              setFlagReason('');
            }
          }}
        >
          <div className="form-group">
            <label>Reason for Flagging <span className="req">*</span></label>
            <textarea
              className="textarea"
              rows={3}
              required
              placeholder="Explain why this duty record is being flagged..."
              value={flagReason}
              onChange={(e) => setFlagReason(e.target.value)}
            />
          </div>
          <div className="flex-gap" style={{ justifyContent: 'flex-end', marginTop: 14 }}>
            <button type="button" className="btn btn-outline" onClick={() => setFlagTarget(null)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-dark">
              <XCircle size={15} /> Confirm Flag
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
