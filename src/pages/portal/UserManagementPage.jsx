import React, { useState, useRef } from 'react';
import { Search, UserPlus, Shield, Power, Edit3, Users, Trash2, Upload, X } from 'lucide-react';
import Modal from '../../components/Modal';
import StatCard from '../../components/StatCard';
import { useApp } from '../../context/AppContext';
import { compressImageFile } from '../../utils/imageUpload';
import {
  ROLES,
  ROLE_LABELS,
  AMBASSADOR_RANKS,
  AMBASSADOR_HIERARCHY,
  getRankBadgeClass,
} from '../../data/mockAccounts';
import { SWU_COLLEGES, YEAR_LEVELS } from '../../data/mockData';

const EMPTY_NEW_USER = {
  fullName: '',
  username: '',
  email: '',
  studentId: '',
  role: ROLES.AMBASSADOR,
  position: 'Probationary Student Ambassador',
  ambassadorRank: AMBASSADOR_RANKS.PROBATIONARY,
  committeeId: 'events',
  college: 'College of Information Technology',
  yearLevel: '1st Year',
  phone: '',
};

export default function UserManagementPage() {
  const {
    users,
    committees,
    isSuperAdmin,
    createUser,
    updateUser,
    toggleUserStatus,
    deleteUser,
    addToast,
    requestConfirm,
  } = useApp();

  const editPhotoInputRef = useRef(null);

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [rankFilter, setRankFilter] = useState('all');
  const [committeeFilter, setCommitteeFilter] = useState('all');
  const [addModal, setAddModal] = useState(false);
  const [newUser, setNewUser] = useState(EMPTY_NEW_USER);
  const [editingUser, setEditingUser] = useState(null);

  const filtered = users.filter((u) => {
    const matchRole = roleFilter === 'all' || u.role === roleFilter;
    const matchRank =
      rankFilter === 'all' ||
      (rankFilter === 'none' ? !u.ambassadorRank : u.ambassadorRank === rankFilter);
    const matchComm =
      committeeFilter === 'all' ||
      (committeeFilter === 'none' ? !u.committeeId : u.committeeId === committeeFilter);
    const q = search.trim().toLowerCase();
    const matchQ =
      !q ||
      u.fullName.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.studentId.toLowerCase().includes(q) ||
      u.position.toLowerCase().includes(q) ||
      (u.ambassadorRank || '').toLowerCase().includes(q);
    return matchRole && matchRank && matchComm && matchQ;
  });

  const committeeName = (id) => committees.find((c) => c.id === id)?.shortName || 'Unassigned';

  const handleCreate = async (e) => {
    e.preventDefault();
    const ok = await requestConfirm({
      title: 'Add New Member?',
      message: `Are you sure you want to add ${newUser.fullName} (${newUser.position}) to the organization?`,
      confirmLabel: 'Yes, Add Member',
    });
    if (!ok) return;
    const safeRole = isSuperAdmin ? newUser.role : ROLES.AMBASSADOR;
    createUser({
      ...newUser,
      role: safeRole,
      username:
        newUser.username ||
        newUser.fullName.toLowerCase().replace(/[^a-z0-9]+/g, '.').replace(/^\.|\.$/g, ''),
    });
    setAddModal(false);
    setNewUser(EMPTY_NEW_USER);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editingUser) return;
    const ok = await requestConfirm({
      title: 'Save Account Changes?',
      message: `Are you sure you want to update ${editingUser.fullName}'s profile, rank, or permissions?`,
      confirmLabel: 'Yes, Save Changes',
    });
    if (!ok) return;
    const updates = {
      position: editingUser.position,
      ambassadorRank: editingUser.ambassadorRank || null,
      committeeId: editingUser.committeeId || null,
      college: editingUser.college,
      yearLevel: editingUser.yearLevel,
      avatarImage: editingUser.avatarImage || null,
    };
    if (isSuperAdmin && editingUser.role !== ROLES.SUPER_ADMIN) {
      updates.role = editingUser.role;
    }
    updateUser(editingUser.id, updates);
    setEditingUser(null);
  };

  const handleToggleStatus = async (u) => {
    const actionWord = u.status === 'Active' ? 'deactivate' : 'activate';
    const ok = await requestConfirm({
      title: `${u.status === 'Active' ? 'Deactivate' : 'Activate'} Account?`,
      message: `Are you sure you want to ${actionWord} ${u.fullName}'s account?`,
      confirmLabel: `Yes, ${u.status === 'Active' ? 'Deactivate' : 'Activate'}`,
      tone: u.status === 'Active' ? 'danger' : 'default',
    });
    if (ok) toggleUserStatus(u.id);
  };

  const handleRemoveUser = async (u) => {
    const ok = await requestConfirm({
      title: 'Remove Member Permanently?',
      message: `Are you sure you want to delete ${u.fullName} (${u.position}) from the organization directory? This action cannot be undone.`,
      confirmLabel: 'Yes, Remove Member',
      tone: 'danger',
    });
    if (ok) deleteUser(u.id);
  };

  return (
    <div className="portal-page">
      <div className="page-head-row">
        <div className="page-head-copy">
          <span className="section-eyebrow">Directory & Access Control</span>
          <h1>User & Account Management</h1>
          <p className="text-muted">
            {isSuperAdmin
              ? 'Full oversight over officer roles, ambassador ranks, committees, and account status.'
              : 'Manage ambassador records, committee assignments, and member activation.'}
          </p>
        </div>
        <div className="page-head-actions">
          <button type="button" className="btn btn-primary" onClick={() => setAddModal(true)}>
            <UserPlus size={16} /> Add Member
          </button>
        </div>
      </div>

      <div className="grid-4">
        <StatCard label="Total Accounts" value={users.length} icon={Users} accent="maroon" stagger={0} />
        <StatCard
          label="Officers"
          value={users.filter((u) => u.role === ROLES.SUPER_ADMIN || u.role === ROLES.ADMIN).length}
          icon={Shield}
          accent="dark"
          stagger={1}
        />
        <StatCard
          label="Active Ambassadors"
          value={users.filter((u) => u.role === ROLES.AMBASSADOR && u.status === 'Active').length}
          icon={Users}
          accent="maroon"
          stagger={2}
        />
        <StatCard
          label="Inactive Accounts"
          value={users.filter((u) => u.status !== 'Active').length}
          icon={Power}
          accent="dark"
          stagger={3}
        />
      </div>

      <div className="card">
        <div className="filter-toolbar">
          <div className="filter-controls">
            <select
              className="select"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              aria-label="Filter by role"
            >
              <option value="all">All Roles</option>
              <option value={ROLES.SUPER_ADMIN}>Super Admin</option>
              <option value={ROLES.ADMIN}>Officers (Admin)</option>
              <option value={ROLES.AMBASSADOR}>Ambassadors</option>
            </select>
            <select
              className="select"
              value={rankFilter}
              onChange={(e) => setRankFilter(e.target.value)}
              aria-label="Filter by ambassador rank"
            >
              <option value="all">All Ranks</option>
              {AMBASSADOR_HIERARCHY.map((h) => (
                <option key={h.rank} value={h.rank}>{h.shortLabel}</option>
              ))}
              <option value="none">Marketing Staff</option>
            </select>
            <select
              className="select"
              value={committeeFilter}
              onChange={(e) => setCommitteeFilter(e.target.value)}
              aria-label="Filter by committee"
            >
              <option value="all">All Committees</option>
              {committees.map((c) => (
                <option key={c.id} value={c.id}>{c.shortName}</option>
              ))}
            </select>
          </div>
          <div className="search-input-wrap filter-search">
            <Search size={15} />
            <input
              className="input"
              placeholder="Search name, ID, email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Member</th>
                <th>Position</th>
                <th>Rank</th>
                <th>Committee</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody key={`${roleFilter}-${rankFilter}-${committeeFilter}-${search}`}>
              {filtered.map((u, rowIdx) => {
                const canToggle =
                  u.role !== ROLES.SUPER_ADMIN && (isSuperAdmin || u.role === ROLES.AMBASSADOR);
                const canEdit = isSuperAdmin || u.role === ROLES.AMBASSADOR;

                return (
                  <tr key={u.id} style={{ '--row-index': rowIdx }}>
                    <td>
                      <div className="member-cell">
                        <div className="avatar-circle avatar-circle-dark" style={{ width: 36, height: 36, fontSize: '0.74rem' }}>
                          {u.avatarImage ? (
                            <img src={u.avatarImage} alt={u.fullName} />
                          ) : (
                            u.initials
                          )}
                        </div>
                        <div className="member-cell-info">
                          <div className="member-cell-name">{u.fullName}</div>
                          <div className="member-cell-meta">{u.studentId} • {u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <span
                        className={`badge ${
                          u.role === ROLES.SUPER_ADMIN
                            ? 'badge-maroon'
                            : u.role === ROLES.ADMIN
                            ? 'badge-black'
                            : 'badge-neutral'
                        }`}
                      >
                        {u.position}
                      </span>
                      <div className="text-muted" style={{ fontSize: '0.72rem', marginTop: 4 }}>
                        {ROLE_LABELS[u.role]}
                      </div>
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <span
                        className={`badge ${
                          u.ambassadorRank ? getRankBadgeClass(u.ambassadorRank) : 'badge-outline'
                        }`}
                      >
                        {u.ambassadorRank || 'Marketing Staff'}
                      </span>
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <span className="badge badge-outline">{committeeName(u.committeeId)}</span>
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <span className={`badge ${u.status === 'Active' ? 'badge-maroon-soft' : 'badge-neutral'}`}>
                        {u.status}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div className="table-actions">
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          disabled={!canEdit}
                          onClick={() => setEditingUser({ ...u })}
                        >
                          <Edit3 size={14} /> Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          disabled={!canToggle}
                          onClick={() => handleToggleStatus(u)}
                          title={u.status === 'Active' ? 'Deactivate account' : 'Activate account'}
                        >
                          <Power size={14} /> {u.status === 'Active' ? 'Deactivate' : 'Activate'}
                        </button>
                        {isSuperAdmin && u.role !== ROLES.SUPER_ADMIN && (
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            onClick={() => handleRemoveUser(u)}
                            title="Remove account"
                            style={{ color: 'var(--maroon-700)', padding: '7px 9px' }}
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center text-muted" style={{ padding: 32 }}>
                    No accounts match your filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Member Modal */}
      <Modal isOpen={addModal} onClose={() => setAddModal(false)} title="Add Organization Member" size="lg">
        <form onSubmit={handleCreate}>
          <div className="form-grid" style={{ marginBottom: 14 }}>
            <div className="form-group">
              <label>Full Name <span className="req">*</span></label>
              <input
                className="input"
                required
                value={newUser.fullName}
                onChange={(e) => setNewUser({ ...newUser, fullName: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Student ID <span className="req">*</span></label>
              <input
                className="input"
                required
                placeholder="05-2526-00000"
                value={newUser.studentId}
                onChange={(e) => setNewUser({ ...newUser, studentId: e.target.value })}
              />
            </div>
          </div>
          <div className="form-grid" style={{ marginBottom: 14 }}>
            <div className="form-group">
              <label>Email Address <span className="req">*</span></label>
              <input
                type="email"
                className="input"
                required
                value={newUser.email}
                onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Mobile Number</label>
              <input
                className="input"
                value={newUser.phone}
                onChange={(e) => setNewUser({ ...newUser, phone: e.target.value })}
              />
            </div>
          </div>
          <div className="form-grid" style={{ marginBottom: 14 }}>
            <div className="form-group">
              <label>College</label>
              <select
                className="select"
                value={newUser.college}
                onChange={(e) => setNewUser({ ...newUser, college: e.target.value })}
              >
                {SWU_COLLEGES.map((col) => <option key={col} value={col}>{col}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Year Level</label>
              <select
                className="select"
                value={newUser.yearLevel}
                onChange={(e) => setNewUser({ ...newUser, yearLevel: e.target.value })}
              >
                {YEAR_LEVELS.map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
          </div>
          <div className="form-grid" style={{ marginBottom: 14 }}>
            <div className="form-group">
              <label>Committee Assignment</label>
              <select
                className="select"
                value={newUser.committeeId}
                onChange={(e) => setNewUser({ ...newUser, committeeId: e.target.value })}
              >
                {committees.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Position Title</label>
              <input
                className="input"
                value={newUser.position}
                onChange={(e) => setNewUser({ ...newUser, position: e.target.value })}
              />
            </div>
          </div>
          <div className="form-group">
            <label>Ambassador Rank</label>
            <select
              className="select"
              value={newUser.ambassadorRank || ''}
              onChange={(e) => setNewUser({ ...newUser, ambassadorRank: e.target.value || null })}
            >
              {AMBASSADOR_HIERARCHY.map((h) => (
                <option key={h.rank} value={h.rank}>{h.rank} — {h.criteria}</option>
              ))}
              <option value="">None (Marketing Staff / Adviser)</option>
            </select>
          </div>
          {isSuperAdmin && (
            <div className="form-group">
              <label>Access Role (Super Admin Control)</label>
              <select
                className="select"
                value={newUser.role}
                onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
              >
                <option value={ROLES.AMBASSADOR}>Student Ambassador</option>
                <option value={ROLES.ADMIN}>Administrator (CORE Officer)</option>
              </select>
            </div>
          )}
          <div className="flex-gap" style={{ justifyContent: 'flex-end', marginTop: 16 }}>
            <button type="button" className="btn btn-outline" onClick={() => setAddModal(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Create Account</button>
          </div>
        </form>
      </Modal>

      {/* Edit Member Modal */}
      <Modal
        isOpen={Boolean(editingUser)}
        onClose={() => setEditingUser(null)}
        title={editingUser ? `Edit ${editingUser.fullName}` : ''}
      >
        {editingUser && (
          <form onSubmit={handleEditSubmit}>
            {isSuperAdmin && (
              <div className="form-group">
                <label>Profile / Officer Portrait Photo</label>
                <div className="flex-gap">
                  <div className="avatar-circle avatar-circle-dark" style={{ width: 52, height: 52, fontSize: '1rem' }}>
                    {editingUser.avatarImage ? (
                      <img src={editingUser.avatarImage} alt={editingUser.fullName} />
                    ) : (
                      editingUser.initials
                    )}
                  </div>
                  <input
                    ref={editPhotoInputRef}
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      e.target.value = '';
                      if (!file) return;
                      try {
                        const dataUrl = await compressImageFile(file, { maxDim: 560, quality: 0.84 });
                        setEditingUser((prev) => ({ ...prev, avatarImage: dataUrl }));
                      } catch (err) {
                        addToast(err?.message || 'Unable to process image.', 'dark');
                      }
                    }}
                  />
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => editPhotoInputRef.current?.click()}
                  >
                    <Upload size={13} /> {editingUser.avatarImage ? 'Replace Photo' : 'Upload Photo'}
                  </button>
                  {editingUser.avatarImage && (
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => setEditingUser((prev) => ({ ...prev, avatarImage: null }))}
                    >
                      <X size={13} /> Remove
                    </button>
                  )}
                </div>
              </div>
            )}
            <div className="form-group">
              <label>Position Title</label>
              <input
                className="input"
                value={editingUser.position}
                onChange={(e) => setEditingUser({ ...editingUser, position: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Ambassador Rank</label>
              <select
                className="select"
                value={editingUser.ambassadorRank || ''}
                onChange={(e) => setEditingUser({ ...editingUser, ambassadorRank: e.target.value || null })}
              >
                {AMBASSADOR_HIERARCHY.map((h) => (
                  <option key={h.rank} value={h.rank}>{h.rank}</option>
                ))}
                <option value="">None (Marketing Staff / Adviser)</option>
              </select>
            </div>
            <div className="form-group">
              <label>Committee Assignment</label>
              <select
                className="select"
                value={editingUser.committeeId || ''}
                onChange={(e) => setEditingUser({ ...editingUser, committeeId: e.target.value })}
              >
                <option value="">None (Organization-Wide)</option>
                {committees.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            {isSuperAdmin && editingUser.role !== ROLES.SUPER_ADMIN && (
              <div className="form-group">
                <label>System Role Permission (President Exclusive)</label>
                <select
                  className="select"
                  value={editingUser.role}
                  onChange={(e) => setEditingUser({ ...editingUser, role: e.target.value })}
                >
                  <option value={ROLES.AMBASSADOR}>Student Ambassador</option>
                  <option value={ROLES.ADMIN}>Administrator (CORE Officer)</option>
                </select>
              </div>
            )}
            <div className="flex-gap" style={{ justifyContent: 'flex-end', marginTop: 16 }}>
              <button type="button" className="btn btn-outline" onClick={() => setEditingUser(null)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Save Changes</button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
