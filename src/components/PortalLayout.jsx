import React, { useState, useEffect } from 'react';
import { NavLink, Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Clock,
  Calendar,
  Package,
  Sparkles,
  Camera,
  ClipboardList,
  Users,
  Settings,
  UserCircle,
  LogOut,
  Menu,
  X,
  Globe,
  Shield,
  Bell,
  FileText,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ROLES } from '../data/mockAccounts';
import ambaEmblem from '../../Images/AMBA-Emblem-Favicon.png';

const COMMITTEE_ICONS = {
  logistics: Package,
  events: Calendar,
  'branding-content': Sparkles,
  documentation: Camera,
};

export default function PortalLayout() {
  const {
    currentUser,
    isSuperAdmin,
    isAdminOrAbove,
    canReviewLoa,
    committees,
    applications,
    dutyRecords,
    loaRequests,
    announcements,
    logout,
  } = useApp();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!sidebarOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setSidebarOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [sidebarOpen]);

  if (!currentUser) return null;

  const pendingApps = applications.filter((a) => a.status === 'Pending' || a.status === 'Under Review').length;
  const pendingDuties = dutyRecords.filter((d) => d.status === 'Pending').length;
  const pendingLoas = loaRequests.filter((r) => r.status === 'Pending').length;

  const visibleAnnouncements = announcements.filter(
    (a) =>
      a.committeeId === 'all' ||
      (a.committeeId === 'loa-reviewers' && canReviewLoa) ||
      (a.committeeId !== 'loa-reviewers' && (isAdminOrAbove || a.committeeId === currentUser.committeeId))
  );

  const visibleCommittees = isAdminOrAbove
    ? committees
    : committees.filter((c) => c.id === currentUser.committeeId);

  const handleSignOut = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="portal-shell">
      <div
        className={`portal-overlay ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={`portal-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <Link to="/" className="brand-lockup" onClick={() => setSidebarOpen(false)}>
            <div className="brand-crest">
              <img src={ambaEmblem} alt="SWU PHINMA Student Ambassadors Emblem" />
            </div>
            <div className="brand-name">
              <strong>SWU PHINMA</strong>
              <span>Ambassador Portal</span>
            </div>
          </Link>
          <button
            type="button"
            className="mobile-menu-btn portal-menu-trigger"
            style={{ background: 'rgba(255,255,255,0.08)', color: '#fff', borderColor: 'rgba(255,255,255,0.16)' }}
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <div>
            <div className="sidebar-group-label">Workspace</div>
            <div className="sidebar-links">
              <NavLink to="/portal/dashboard" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} onClick={() => setSidebarOpen(false)}>
                <LayoutDashboard size={17} />
                <span>Dashboard</span>
              </NavLink>
              <NavLink to="/portal/duty" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} onClick={() => setSidebarOpen(false)}>
                <Clock size={17} />
                <span>Duty & Attendance</span>
                {canReviewLoa && pendingDuties > 0 && <span className="sidebar-count">{pendingDuties}</span>}
              </NavLink>
              <NavLink to="/portal/loa" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} onClick={() => setSidebarOpen(false)}>
                <FileText size={17} />
                <span>Leave of Absence</span>
                {canReviewLoa && pendingLoas > 0 && <span className="sidebar-count">{pendingLoas}</span>}
              </NavLink>
              <NavLink to="/portal/events" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} onClick={() => setSidebarOpen(false)}>
                <Calendar size={17} />
                <span>Events & Bulletins</span>
              </NavLink>
            </div>
          </div>

          <div>
            <div className="sidebar-group-label">{isAdminOrAbove ? 'All Committees' : 'My Committee'}</div>
            <div className="sidebar-links">
              {visibleCommittees.map((comm) => {
                const Icon = COMMITTEE_ICONS[comm.id] || Package;
                return (
                  <NavLink
                    key={comm.id}
                    to={`/portal/committees/${comm.id}`}
                    className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                    onClick={() => setSidebarOpen(false)}
                  >
                    <Icon size={17} />
                    <span>{comm.shortName}</span>
                  </NavLink>
                );
              })}
            </div>
          </div>

          {isAdminOrAbove && (
            <div>
              <div className="sidebar-group-label">CORE Administration</div>
              <div className="sidebar-links">
                <NavLink to="/portal/applications" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} onClick={() => setSidebarOpen(false)}>
                  <ClipboardList size={17} />
                  <span>Applications</span>
                  {pendingApps > 0 && <span className="sidebar-count">{pendingApps}</span>}
                </NavLink>
                <NavLink to="/portal/users" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} onClick={() => setSidebarOpen(false)}>
                  <Users size={17} />
                  <span>User Management</span>
                </NavLink>
                {isSuperAdmin && (
                  <NavLink to="/portal/settings" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} onClick={() => setSidebarOpen(false)}>
                    <Settings size={17} />
                    <span>Org Settings</span>
                  </NavLink>
                )}
              </div>
            </div>
          )}

          <div>
            <div className="sidebar-group-label">Account</div>
            <div className="sidebar-links">
              <NavLink to="/portal/profile" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} onClick={() => setSidebarOpen(false)}>
                <UserCircle size={17} />
                <span>My Profile</span>
              </NavLink>
              <Link to="/" className="sidebar-link" onClick={() => setSidebarOpen(false)}>
                <Globe size={17} />
                <span>Public Website</span>
              </Link>
            </div>
          </div>
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="avatar-circle">
              {currentUser.avatarImage ? (
                <img src={currentUser.avatarImage} alt={currentUser.fullName} />
              ) : (
                currentUser.initials
              )}
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {currentUser.fullName}
              </div>
              <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.6)' }}>{currentUser.position}</div>
            </div>
          </div>
          <button type="button" className="btn btn-outline-light btn-sm btn-block" onClick={handleSignOut}>
            <LogOut size={14} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <div className="portal-main">
        <header className="portal-topbar">
          <div className="portal-topbar-left">
            <button type="button" className="mobile-menu-btn portal-menu-trigger" onClick={() => setSidebarOpen(true)} aria-label="Open menu">
              <Menu size={20} />
            </button>
            <span
              className={`badge portal-role-badge ${
                currentUser.role === ROLES.SUPER_ADMIN
                  ? 'badge-maroon'
                  : currentUser.role === ROLES.ADMIN
                  ? 'badge-black'
                  : 'badge-maroon-soft'
              }`}
            >
              <Shield size={11} style={{ flexShrink: 0 }} />
              <span className="portal-role-badge-text">
                {currentUser.role === ROLES.SUPER_ADMIN
                  ? currentUser.isAdviser
                    ? 'Super Admin • Marketing Adviser'
                    : `Super Admin • ${currentUser.position}`
                  : currentUser.role === ROLES.ADMIN
                  ? `Officer Admin • ${currentUser.position}`
                  : currentUser.position || 'Student Ambassador'}
              </span>
            </span>
          </div>

          <div className="portal-topbar-right">
            <button type="button" className="btn btn-outline btn-sm notif-bell-btn" onClick={() => setNotifOpen((o) => !o)} aria-label="Announcements">
              <Bell size={15} />
              <span>{visibleAnnouncements.length}</span>
            </button>

            {notifOpen && (
              <div
                className="card modal-enter"
                style={{
                  position: 'absolute',
                  top: 48,
                  right: 0,
                  width: 'min(340px, calc(100vw - 24px))',
                  zIndex: 120,
                  padding: 16,
                  boxShadow: 'var(--shadow-lg)',
                }}
              >
                <div className="flex-between" style={{ marginBottom: 12 }}>
                  <strong style={{ fontSize: '0.88rem' }}>Notifications & Notices</strong>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setNotifOpen(false)} style={{ padding: 4 }}>
                    <X size={14} />
                  </button>
                </div>

                {canReviewLoa && pendingLoas > 0 && (
                  <Link
                    to="/portal/loa"
                    onClick={() => setNotifOpen(false)}
                    className="task-row"
                    style={{ marginBottom: 10, background: 'var(--maroon-50)', borderColor: 'var(--maroon-200)', padding: '10px 12px' }}
                  >
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.82rem', color: 'var(--maroon-900)' }}>
                        {pendingLoas} Pending LOA Request{pendingLoas > 1 ? 's' : ''}
                      </div>
                      <div style={{ fontSize: '0.73rem', color: 'var(--maroon-700)' }}>
                        Awaiting Adviser, President, VP, or Secretary decision
                      </div>
                    </div>
                  </Link>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {visibleAnnouncements.slice(0, 4).map((a) => (
                    <div key={a.id} style={{ paddingBottom: 10, borderBottom: '1px solid var(--ink-100)', fontSize: '0.82rem' }}>
                      <div style={{ fontWeight: 700, color: 'var(--ink-950)' }}>{a.title}</div>
                      <div className="text-muted" style={{ fontSize: '0.74rem', marginTop: 2 }}>
                        {a.audience} • {a.date}
                      </div>
                    </div>
                  ))}
                </div>
                <Link to="/portal/events" className="btn btn-dark btn-sm btn-block" style={{ marginTop: 10 }} onClick={() => setNotifOpen(false)}>
                  Open Bulletin Board
                </Link>
              </div>
            )}
          </div>
        </header>

        <main key={location.pathname} className="portal-content page-transition">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
