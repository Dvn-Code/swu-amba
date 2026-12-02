import React, { useState } from 'react';
import { useParams, Navigate } from 'react-router-dom';
import {
  Users,
  CheckSquare,
  Clock,
  Calendar,
  Plus,
  Megaphone,
  Trash2,
  MapPin,
} from 'lucide-react';
import StatCard from '../../components/StatCard';
import Modal from '../../components/Modal';
import PhotoPlaceholder from '../../components/PhotoPlaceholder';
import { useApp } from '../../context/AppContext';

export default function CommitteeDashboardPage() {
  const { committeeId } = useParams();
  const {
    currentUser,
    isAdminOrAbove,
    canViewAllDuties,
    canManageTasks,
    committees,
    users,
    tasks,
    events,
    announcements,
    dutyRecords,
    createTask,
    updateTaskStatus,
    deleteTask,
    createAnnouncement,
    requestConfirm,
  } = useApp();

  const [taskModal, setTaskModal] = useState(false);
  const [annModal, setAnnModal] = useState(false);
  const [taskForm, setTaskForm] = useState({
    title: '',
    assignedTo: '',
    dueDate: '2026-12-12',
    priority: 'High',
    notes: '',
  });
  const [annForm, setAnnForm] = useState({ title: '', content: '', pinned: false });

  const committee = committees.find((c) => c.id === committeeId);
  if (!committee) return <Navigate to="/portal/dashboard" replace />;

  // Enforce role restriction: Student Ambassadors only see their own committee
  if (!isAdminOrAbove && currentUser?.committeeId !== committee.id) {
    return <Navigate to={`/portal/committees/${currentUser.committeeId || 'events'}`} replace />;
  }

  const members = users.filter((u) => u.committeeId === committee.id);
  const committeeTasks = tasks.filter((t) => t.committeeId === committee.id);
  const completedTasks = committeeTasks.filter((t) => t.status === 'Completed').length;
  const taskProgress = committeeTasks.length ? Math.round((completedTasks / committeeTasks.length) * 100) : 0;

  const committeeEvents = events.filter((e) => e.committees.includes(committee.id));
  const allCommitteeDuties = dutyRecords.filter((d) => d.committeeId === committee.id);
  // Privacy rule: only Adviser, President, Vice-President, and Secretary can view other ambassadors' duty hours
  const visibleCommitteeDuties = canViewAllDuties
    ? allCommitteeDuties
    : allCommitteeDuties.filter((d) => d.userId === currentUser.id);
  const committeeHours = visibleCommitteeDuties
    .filter((d) => d.status === 'Completed')
    .reduce((sum, d) => sum + d.hours, 0);

  const committeeAnnouncements = announcements.filter(
    (a) => a.committeeId === committee.id || a.committeeId === 'all'
  );

  const handleTaskSubmit = async (e) => {
    e.preventDefault();
    const ok = await requestConfirm({
      title: 'Assign Committee Task?',
      message: `Are you sure you want to add and assign "${taskForm.title}"?`,
      confirmLabel: 'Yes, Assign Task',
    });
    if (!ok) return;
    createTask({
      ...taskForm,
      committeeId: committee.id,
      assignedTo: taskForm.assignedTo || members[0]?.fullName || currentUser.fullName,
    });
    setTaskModal(false);
    setTaskForm({ title: '', assignedTo: '', dueDate: '2026-12-12', priority: 'High', notes: '' });
  };

  const handleTaskStatusChange = async (task, nextStatus) => {
    const ok = await requestConfirm({
      title: 'Update Task Status?',
      message: `Are you sure you want to mark "${task.title}" as ${nextStatus}?`,
      confirmLabel: 'Yes, Update Status',
    });
    if (ok) updateTaskStatus(task.id, nextStatus);
  };

  const handleDeleteTask = async (task) => {
    const ok = await requestConfirm({
      title: 'Delete Task?',
      message: `Are you sure you want to permanently delete "${task.title}"?`,
      confirmLabel: 'Yes, Delete Task',
      tone: 'danger',
    });
    if (ok) deleteTask(task.id);
  };

  const handleAnnSubmit = async (e) => {
    e.preventDefault();
    const ok = await requestConfirm({
      title: 'Post Committee Notice?',
      message: `Are you sure you want to post "${annForm.title}" to ${committee.name}?`,
      confirmLabel: 'Yes, Post Notice',
    });
    if (!ok) return;
    createAnnouncement({ ...annForm, committeeId: committee.id });
    setAnnModal(false);
    setAnnForm({ title: '', content: '', pinned: false });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      {/* Committee Banner */}
      <div className="committee-hero stagger-item" style={{ '--stagger': 0 }}>
        <div style={{ maxWidth: 680 }}>
          <span className="badge badge-dark-glass">
            Committee Code: {committee.code} • Overseer: {committee.overseerPosition}
          </span>
          <h1>{committee.name}</h1>
          <p style={{ color: 'rgba(255,255,255,0.78)', fontSize: '0.9rem', marginBottom: 8 }}>
            {committee.description}
          </p>
          <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.68)' }}>
            Meeting Schedule: {committee.meetingSchedule}
          </div>
        </div>
        {canManageTasks && (
          <div className="flex-gap">
            <button type="button" className="btn btn-outline-light" onClick={() => setAnnModal(true)}>
              <Megaphone size={15} /> Committee Notice
            </button>
            <button type="button" className="btn btn-white" onClick={() => setTaskModal(true)}>
              <Plus size={15} /> Assign Task
            </button>
          </div>
        )}
      </div>

      {/* KPI Row */}
      <div className="grid-4">
        <StatCard
          label="Assigned Members"
          value={members.length}
          meta={`${members.filter((m) => m.status === 'Active').length} active`}
          icon={Users}
          accent="maroon"
          stagger={0}
        />
        <StatCard
          label="Task Completion"
          value={`${taskProgress}%`}
          meta={`${completedTasks} of ${committeeTasks.length} completed`}
          icon={CheckSquare}
          accent="dark"
          stagger={1}
        />
        <StatCard
          label={canViewAllDuties ? 'Accepted Committee Hours' : 'My Committee Hours'}
          value={`${committeeHours.toFixed(1)}h`}
          meta={`${visibleCommitteeDuties.length} ${canViewAllDuties ? 'total shifts' : 'personal shift(s)'}`}
          icon={Clock}
          accent="maroon"
          stagger={2}
        />
        <StatCard
          label="Committee Events"
          value={committeeEvents.length}
          meta="Assigned deployments"
          icon={Calendar}
          accent="dark"
          stagger={3}
        />
      </div>

      {/* Task Progress & Visual Slot */}
      <div className="grid-split-65-35">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Tasks & Responsibilities</h2>
              <p className="card-subtitle">
                {canManageTasks
                  ? 'Track and update progress across assigned committee deliverables'
                  : 'View assigned committee deliverables (read-only for members)'}
              </p>
            </div>
            <div className="flex-gap" style={{ gap: 6 }}>
              {!canManageTasks && <span className="badge badge-outline">View Only</span>}
              <span className="badge badge-maroon">{taskProgress}% Done</span>
            </div>
          </div>

          <div className="progress-track" style={{ marginBottom: 18 }}>
            <div className="progress-fill" style={{ width: `${taskProgress}%` }} />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {committeeTasks.map((t) => (
              <div key={t.id} className="task-row">
                <div style={{ flex: 1 }}>
                  <div className="flex-gap" style={{ marginBottom: 4 }}>
                    <strong style={{ fontSize: '0.9rem' }}>{t.title}</strong>
                    <span className={`badge ${t.priority === 'High' ? 'badge-maroon' : 'badge-neutral'}`}>
                      {t.priority}
                    </span>
                  </div>
                  <div className="text-muted" style={{ fontSize: '0.78rem', marginBottom: 4 }}>
                    Assigned to: <strong>{t.assignedTo}</strong> • Due {t.dueDate}
                  </div>
                  {t.notes && <div className="text-muted" style={{ fontSize: '0.78rem' }}>{t.notes}</div>}
                </div>
                <div className="flex-gap">
                  {canManageTasks ? (
                    <>
                      <select
                        className="select"
                        style={{ width: 'auto', padding: '6px 10px', fontSize: '0.8rem' }}
                        value={t.status}
                        onChange={(e) => handleTaskStatusChange(t, e.target.value)}
                        aria-label={`Status for ${t.title}`}
                      >
                        <option value="To Do">To Do</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                      </select>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => handleDeleteTask(t)}
                        aria-label="Delete task"
                      >
                        <Trash2 size={14} />
                      </button>
                    </>
                  ) : (
                    <span
                      className={`badge ${
                        t.status === 'Completed'
                          ? 'badge-black'
                          : t.status === 'In Progress'
                          ? 'badge-maroon'
                          : 'badge-neutral'
                      }`}
                    >
                      {t.status}
                    </span>
                  )}
                </div>
              </div>
            ))}
            {committeeTasks.length === 0 && (
              <div className="empty-state">No tasks assigned to this committee yet.</div>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <PhotoPlaceholder
            tag={committee.code}
            title={committee.bannerLabel}
            dimensions="1200 × 400 px"
            style={{ minHeight: 165 }}
          />
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Assigned Members</h2>
              <span className="badge badge-black">{members.length}</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {members.map((m) => (
                <div key={m.id} className="flex-between" style={{ paddingBottom: 10, borderBottom: '1px solid var(--ink-100)' }}>
                  <div className="flex-gap">
                    <div className="avatar-circle avatar-circle-dark" style={{ width: 34, height: 34, fontSize: '0.74rem' }}>
                      {m.initials}
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.86rem' }}>{m.fullName}</div>
                      <div className="text-muted" style={{ fontSize: '0.74rem' }}>
                        {m.position} • {m.college}
                      </div>
                    </div>
                  </div>
                  <span className={`badge ${m.status === 'Active' ? 'badge-maroon-soft' : 'badge-neutral'}`}>
                    {m.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Upcoming Committee Activities + Duty Tracking + Announcements */}
      <div className="grid-3">
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Upcoming Activities</h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {committeeEvents.map((ev) => (
              <div key={ev.id} className="task-row" style={{ flexDirection: 'column', gap: 4 }}>
                <div className="flex-between" style={{ width: '100%' }}>
                  <strong style={{ fontSize: '0.88rem' }}>{ev.title}</strong>
                  <span className="badge badge-neutral">{ev.status}</span>
                </div>
                <div className="text-muted flex-gap" style={{ fontSize: '0.76rem' }}>
                  <Calendar size={13} /> {ev.date} • <MapPin size={13} /> {ev.location}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">
              {canViewAllDuties ? 'Committee Duty Logs' : 'My Committee Duty Logs'}
            </h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {visibleCommitteeDuties.slice(0, 5).map((d) => (
              <div key={d.id} className="task-row">
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.84rem' }}>
                    {canViewAllDuties ? d.userName : d.activity}
                  </div>
                  <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                    {canViewAllDuties ? `${d.activity} (${d.hours}h)` : `${d.date} • ${d.hours}h`}
                  </div>
                </div>
                <span className={`badge ${d.status === 'Completed' ? 'badge-maroon' : d.status === 'Rejected' ? 'badge-black' : 'badge-neutral'}`}>
                  {d.status === 'Completed' ? 'Accepted' : d.status === 'Rejected' ? 'Flagged' : d.status}
                </span>
              </div>
            ))}
            {visibleCommitteeDuties.length === 0 && (
              <div className="empty-state" style={{ padding: 20 }}>
                {canViewAllDuties ? 'No duty logs for this committee.' : 'You have no duty logs in this committee yet.'}
              </div>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Committee Updates</h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {committeeAnnouncements.slice(0, 4).map((a) => (
              <div key={a.id} style={{ paddingBottom: 10, borderBottom: '1px solid var(--ink-100)' }}>
                <div className="flex-between" style={{ marginBottom: 4 }}>
                  <span className="badge badge-outline">{a.audience}</span>
                  <span className="text-muted" style={{ fontSize: '0.74rem' }}>{a.date}</span>
                </div>
                <div style={{ fontWeight: 700, fontSize: '0.86rem' }}>{a.title}</div>
                <p className="text-muted" style={{ fontSize: '0.78rem', marginTop: 2 }}>{a.content}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Assign Task Modal */}
      <Modal
        isOpen={taskModal}
        onClose={() => setTaskModal(false)}
        title={`Assign Task — ${committee.name}`}
      >
        <form onSubmit={handleTaskSubmit}>
          <div className="form-group">
            <label>Task Title <span className="req">*</span></label>
            <input
              className="input"
              required
              value={taskForm.title}
              onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
              placeholder="Enter task deliverable"
            />
          </div>
          <div className="form-grid" style={{ marginBottom: 14 }}>
            <div className="form-group">
              <label>Assign To</label>
              <select
                className="select"
                value={taskForm.assignedTo}
                onChange={(e) => setTaskForm({ ...taskForm, assignedTo: e.target.value })}
              >
                <option value="">Select committee member</option>
                {members.map((m) => (
                  <option key={m.id} value={m.fullName}>{m.fullName}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Due Date</label>
              <input
                type="date"
                className="input"
                value={taskForm.dueDate}
                onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })}
              />
            </div>
          </div>
          <div className="form-group">
            <label>Priority</label>
            <select
              className="select"
              value={taskForm.priority}
              onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}
            >
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>
          <div className="form-group">
            <label>Instructions / Notes</label>
            <textarea
              className="textarea"
              rows={3}
              value={taskForm.notes}
              onChange={(e) => setTaskForm({ ...taskForm, notes: e.target.value })}
            />
          </div>
          <div className="flex-gap" style={{ justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-outline" onClick={() => setTaskModal(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Assign Task</button>
          </div>
        </form>
      </Modal>

      {/* Committee Announcement Modal */}
      <Modal
        isOpen={annModal}
        onClose={() => setAnnModal(false)}
        title={`Post Notice — ${committee.name}`}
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
            <label>Message <span className="req">*</span></label>
            <textarea
              className="textarea"
              rows={4}
              required
              value={annForm.content}
              onChange={(e) => setAnnForm({ ...annForm, content: e.target.value })}
            />
          </div>
          <div className="flex-gap" style={{ justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-outline" onClick={() => setAnnModal(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Post Notice</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
