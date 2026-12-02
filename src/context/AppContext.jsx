import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { INITIAL_ACCOUNTS, ROLES, AMBASSADOR_RANKS, authenticateDemoUser } from '../data/mockAccounts';
import {
  COMMITTEES,
  INITIAL_EVENTS,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_DUTY_RECORDS,
  INITIAL_TASKS,
  INITIAL_APPLICATIONS,
  INITIAL_LOA_REQUESTS,
  INITIAL_ORG_SETTINGS,
} from '../data/mockData';

const STORAGE_KEY = 'swu_phinma_ambassador_platform_v8';
const AppContext = createContext(null);

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function calculateHoursFromTimes(startTime, endTime) {
  if (!startTime || !endTime) return 0;
  const [sh, sm] = String(startTime).split(':').map(Number);
  const [eh, em] = String(endTime).split(':').map(Number);
  if ([sh, sm, eh, em].some(Number.isNaN)) return 0;
  const diffMin = eh * 60 + em - (sh * 60 + sm);
  if (diffMin <= 0) return 0;
  return Number((diffMin / 60).toFixed(2));
}

export function AppProvider({ children }) {
  const saved = loadState();

  const [users, setUsers] = useState(saved?.users || INITIAL_ACCOUNTS);
  const [events, setEvents] = useState(saved?.events || INITIAL_EVENTS);
  const [announcements, setAnnouncements] = useState(saved?.announcements || INITIAL_ANNOUNCEMENTS);
  const [dutyRecords, setDutyRecords] = useState(saved?.dutyRecords || INITIAL_DUTY_RECORDS);
  const [tasks, setTasks] = useState(saved?.tasks || INITIAL_TASKS);
  const [applications, setApplications] = useState(saved?.applications || INITIAL_APPLICATIONS);
  const [loaRequests, setLoaRequests] = useState(saved?.loaRequests || INITIAL_LOA_REQUESTS);
  const [orgSettings, setOrgSettings] = useState(saved?.orgSettings || INITIAL_ORG_SETTINGS);
  const [dutyResetHistory, setDutyResetHistory] = useState(saved?.dutyResetHistory || []);
  const [currentUserId, setCurrentUserId] = useState(saved?.currentUserId || null);
  const [toasts, setToasts] = useState([]);
  const [confirmDialog, setConfirmDialog] = useState(null);
  const confirmResolverRef = useRef(null);

  const requestConfirm = useCallback((options = {}) => {
    return new Promise((resolve) => {
      confirmResolverRef.current = resolve;
      setConfirmDialog({
        title: options.title || 'Are you sure?',
        message: options.message || 'Please confirm this action to avoid accidental changes.',
        confirmLabel: options.confirmLabel || 'Yes, Confirm',
        cancelLabel: options.cancelLabel || 'Cancel',
        tone: options.tone || 'default',
      });
    });
  }, []);

  const resolveConfirm = useCallback((accepted) => {
    setConfirmDialog(null);
    if (confirmResolverRef.current) {
      confirmResolverRef.current(Boolean(accepted));
      confirmResolverRef.current = null;
    }
  }, []);

  const currentUser = users.find((u) => u.id === currentUserId) || null;

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          users,
          events,
          announcements,
          dutyRecords,
          tasks,
          applications,
          loaRequests,
          orgSettings,
          dutyResetHistory,
          currentUserId,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [users, events, announcements, dutyRecords, tasks, applications, loaRequests, orgSettings, dutyResetHistory, currentUserId]);

  const addToast = useCallback((message, variant = 'dark') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, variant }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const login = (identifier, password) => {
    const res = authenticateDemoUser(users, identifier, password);
    if (res.ok) {
      setCurrentUserId(res.user.id);
      addToast(`Signed in as ${res.user.fullName} (${res.user.position})`, 'maroon');
    }
    return res;
  };

  const quickLoginById = (userId) => {
    const target = users.find((u) => u.id === userId);
    if (!target || target.status !== 'Active') {
      addToast('Unable to sign into an inactive account.', 'dark');
      return false;
    }
    setCurrentUserId(target.id);
    addToast(`Signed in as ${target.fullName} (${target.position})`, 'maroon');
    return true;
  };

  const logout = () => {
    setCurrentUserId(null);
    addToast('Signed out of the Student Ambassador Portal.');
  };

  const addManualDuty = (payload) => {
    if (!currentUser) return false;
    if (currentUser.isAdviser || currentUser.isDutyExempt) {
      addToast('Marketing Adviser accounts are exempt from duty hours.', 'dark');
      return false;
    }
    const autoHours = calculateHoursFromTimes(payload.startTime, payload.endTime);
    if (autoHours <= 0) {
      addToast('End time must be later than start time.', 'dark');
      return false;
    }
    const record = {
      id: `duty-${Date.now()}`,
      userId: currentUser.id,
      userName: currentUser.fullName,
      committeeId: payload.committeeId || currentUser.committeeId || 'events',
      activity: payload.activity,
      location: payload.location,
      date: payload.date,
      startTime: payload.startTime,
      endTime: payload.endTime,
      hours: autoHours,
      status: 'Pending',
      verifiedBy: null,
      proofImage: payload.proofImage || null,
      proofFileName: payload.proofFileName || null,
      notes: payload.notes || '',
    };
    setDutyRecords((prev) => [record, ...prev]);
    addToast(
      `Submitted ${autoHours}h as Pending — hours will only credit after Adviser, President, VP, or Secretary approval.`,
      'maroon'
    );
    return true;
  };

  const updateDutyStatus = (dutyId, status, flagReason = '') => {
    if (!currentUser) return false;
    const isAuthorizedApprover =
      currentUser.role === ROLES.SUPER_ADMIN ||
      currentUser.isAdviser ||
      ['President', 'Vice-President', 'Secretary', 'Student Ambassador Adviser'].includes(
        currentUser.position
      );
    if (!isAuthorizedApprover) {
      addToast('Only the Adviser, President, Vice-President, or Secretary can approve or flag duty hours.', 'dark');
      return false;
    }
    if (status === 'Rejected' && !String(flagReason || '').trim()) {
      addToast('Please provide a reason before flagging duty hours.', 'dark');
      return false;
    }
    setDutyRecords((prev) =>
      prev.map((d) =>
        d.id === dutyId
          ? {
              ...d,
              status,
              verifiedBy:
                status === 'Completed' || status === 'Rejected' ? currentUser.fullName : null,
              flagReason: status === 'Rejected' ? String(flagReason).trim() : null,
            }
          : d
      )
    );
    const label = status === 'Completed' ? 'Accepted' : status === 'Rejected' ? 'Flagged' : status;
    addToast(`Duty record marked as ${label}.`, status === 'Completed' ? 'maroon' : 'dark');
    return true;
  };

  const saveEvent = (eventData) => {
    if (eventData.id) {
      setEvents((prev) => prev.map((e) => (e.id === eventData.id ? { ...e, ...eventData } : e)));
      addToast(`Updated event "${eventData.title}".`, 'maroon');
    } else {
      setEvents((prev) => [{ ...eventData, id: `evt-${Date.now()}` }, ...prev]);
      addToast(`Published event "${eventData.title}".`, 'maroon');
    }
  };

  const deleteEvent = (eventId) => {
    setEvents((prev) => prev.filter((e) => e.id !== eventId));
    addToast('Event deleted.');
  };

  const createAnnouncement = (data) => {
    const committeeObj = COMMITTEES.find((c) => c.id === data.committeeId);
    const created = {
      id: `ann-${Date.now()}`,
      title: data.title,
      committeeId: data.committeeId || 'all',
      audience: committeeObj ? committeeObj.name : 'All Committees',
      author: currentUser ? `${currentUser.fullName} (${currentUser.position})` : 'CORE Officer',
      date: new Date().toISOString().slice(0, 10),
      pinned: Boolean(data.pinned),
      content: data.content,
    };
    setAnnouncements((prev) => [created, ...prev]);
    addToast('Announcement published.', 'maroon');
  };

  const togglePinAnnouncement = (id) => {
    setAnnouncements((prev) => prev.map((a) => (a.id === id ? { ...a, pinned: !a.pinned } : a)));
  };

  const deleteAnnouncement = (id) => {
    setAnnouncements((prev) => prev.filter((a) => a.id !== id));
    addToast('Announcement deleted.');
  };

  const canCurrentUserManageTasks = () =>
    Boolean(
      currentUser &&
        (currentUser.role === ROLES.SUPER_ADMIN ||
          currentUser.role === ROLES.ADMIN ||
          currentUser.isCommitteeHead)
    );

  const createTask = (taskData) => {
    if (!canCurrentUserManageTasks()) {
      addToast('Only Officers and Committee Heads can assign tasks.', 'dark');
      return;
    }
    setTasks((prev) => [{ id: `tsk-${Date.now()}`, status: 'To Do', ...taskData }, ...prev]);
    addToast(`Task added: "${taskData.title}".`, 'maroon');
  };

  const updateTaskStatus = (taskId, status) => {
    if (!canCurrentUserManageTasks()) {
      addToast('Only Officers and Committee Heads can update tasks.', 'dark');
      return;
    }
    setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, status } : t)));
    addToast(`Task marked ${status}.`);
  };

  const deleteTask = (taskId) => {
    if (!canCurrentUserManageTasks()) {
      addToast('Only Officers and Committee Heads can delete tasks.', 'dark');
      return;
    }
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
    addToast('Task removed.');
  };

  const submitApplication = (formData) => {
    if (!orgSettings.recruitmentOpen) {
      addToast('Student Ambassador applications are currently closed.', 'dark');
      return null;
    }
    const refId = `SWU-2026-${Math.floor(500 + Math.random() * 499)}`;
    const newApp = {
      id: refId,
      fullName: formData.fullName,
      studentId: formData.studentId,
      college: formData.college,
      yearLevel: formData.yearLevel,
      phone: formData.phone,
      email: formData.email,
      preferredCommittee: formData.preferredCommittee,
      skills: formData.skills,
      reason: formData.reason,
      status: 'Pending',
      submittedAt: new Date().toISOString().slice(0, 10),
      onboarded: false,
    };
    setApplications((prev) => [newApp, ...prev]);
    addToast(`Application ${refId} submitted!`, 'maroon');
    return newApp;
  };

  const updateApplicationStatus = (appId, status) => {
    setApplications((prev) => prev.map((a) => (a.id === appId ? { ...a, status } : a)));
    addToast(`Application ${appId} set to ${status}.`, status === 'Accepted' ? 'maroon' : 'dark');
  };

  const onboardApplicant = (appId) => {
    const app = applications.find((a) => a.id === appId);
    if (!app || app.onboarded) return;
    const initials = app.fullName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((s) => s[0].toUpperCase())
      .join('');
    const username = app.fullName.toLowerCase().replace(/[^a-z0-9]+/g, '.').replace(/^\.|\.$/g, '');
    const newUser = {
      id: `usr-${Date.now()}`,
      username,
      email: app.email,
      fullName: app.fullName,
      initials: initials || 'SA',
      studentId: app.studentId,
      role: ROLES.AMBASSADOR,
      position: 'Probationary Student Ambassador',
      ambassadorRank: AMBASSADOR_RANKS.PROBATIONARY,
      committeeId: app.preferredCommittee || 'events',
      college: app.college,
      yearLevel: app.yearLevel,
      phone: app.phone,
      status: 'Active',
      joinedDate: new Date().toISOString().slice(0, 10),
      quote: 'Proud to represent Southwestern University PHINMA.',
    };
    setUsers((prev) => [...prev, newUser]);
    setApplications((prev) => prev.map((a) => (a.id === appId ? { ...a, onboarded: true, status: 'Accepted' } : a)));
    addToast(`${app.fullName} onboarded as a Probationary Student Ambassador.`, 'maroon');
  };

  const createUser = (userData) => {
    const initials = userData.fullName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((s) => s[0].toUpperCase())
      .join('');
    const created = {
      id: `usr-${Date.now()}`,
      initials: initials || 'SA',
      status: 'Active',
      ambassadorRank: AMBASSADOR_RANKS.PROBATIONARY,
      joinedDate: new Date().toISOString().slice(0, 10),
      quote: 'Representing the Cobra Spirit with excellence.',
      ...userData,
    };
    setUsers((prev) => [...prev, created]);
    addToast(`Created account for ${created.fullName}.`, 'maroon');
  };

  const updateUser = (userId, updates) => {
    setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, ...updates } : u)));
    addToast('Account updated.', 'maroon');
  };

  const toggleUserStatus = (userId) => {
    const target = users.find((u) => u.id === userId);
    if (!target) return;
    if (target.role === ROLES.SUPER_ADMIN) {
      addToast('Super Admin accounts cannot be deactivated.', 'dark');
      return;
    }
    const next = target.status === 'Active' ? 'Inactive' : 'Active';
    setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, status: next } : u)));
    addToast(`${target.fullName} is now ${next}.`);
  };

  const deleteUser = (userId) => {
    const target = users.find((u) => u.id === userId);
    if (!target) return;
    if (target.role === ROLES.SUPER_ADMIN) {
      addToast('Super Admin accounts cannot be removed.', 'dark');
      return;
    }
    setUsers((prev) => prev.filter((u) => u.id !== userId));
    addToast(`Removed ${target.fullName} from the organization.`, 'dark');
  };

  const updateOrgSettings = (updates) => {
    setOrgSettings((prev) => ({ ...prev, ...updates }));
    addToast('Organization settings updated.', 'maroon');
  };

  const setRecruitmentOpen = (isOpen) => {
    if (!currentUser || currentUser.role !== ROLES.SUPER_ADMIN) {
      addToast('Only Super Admins can open or close Student Ambassador applications.', 'dark');
      return false;
    }
    setOrgSettings((prev) => ({
      ...prev,
      recruitmentOpen: Boolean(isOpen),
      recruitmentUpdatedBy: currentUser.fullName,
      recruitmentUpdatedAt: new Date().toISOString().slice(0, 10),
    }));
    addToast(
      isOpen
        ? 'Student Ambassador applications are now OPEN.'
        : 'Student Ambassador applications have been CLOSED.',
      isOpen ? 'maroon' : 'dark'
    );
    return true;
  };

  const resetDutyHours = ({ scope = 'semester', nextSemester, nextAcademicYear, note = '' } = {}) => {
    if (!currentUser || currentUser.role !== ROLES.SUPER_ADMIN) {
      addToast('Only Super Admins can reset duty hours.', 'dark');
      return false;
    }

    const totalVerified = dutyRecords
      .filter((d) => d.status === 'Completed')
      .reduce((sum, d) => sum + Number(d.hours || 0), 0);

    const prevSem = orgSettings.currentSemester || '1st Semester';
    const prevAY = orgSettings.academicYear || 'AY 2026–2027';

    const resolvedSem =
      nextSemester ||
      (scope === 'year'
        ? '1st Semester'
        : prevSem === '1st Semester'
        ? '2nd Semester'
        : '1st Semester');

    const bumpAcademicYear = (ayStr) => {
      const m = String(ayStr).match(/(\d{4})\D+(\d{4})/);
      if (m) return `AY ${Number(m[1]) + 1}–${Number(m[2]) + 1}`;
      return ayStr;
    };

    const resolvedAY =
      nextAcademicYear || (scope === 'year' ? bumpAcademicYear(prevAY) : prevAY);

    const nowIso = new Date().toISOString().slice(0, 10);
    const archiveEntry = {
      id: `rst-${Date.now()}`,
      scope: scope === 'year' ? 'Per Academic Year' : 'Per Semester',
      previousPeriod: `${prevAY} • ${prevSem}`,
      nextPeriod: `${resolvedAY} • ${resolvedSem}`,
      clearedCount: dutyRecords.length,
      archivedVerifiedHours: Number(totalVerified.toFixed(1)),
      resetBy: `${currentUser.fullName} (${currentUser.position})`,
      resetAt: nowIso,
      note: note.trim(),
    };

    setDutyResetHistory((prev) => [archiveEntry, ...prev]);
    setDutyRecords([]);
    setOrgSettings((prev) => ({
      ...prev,
      currentSemester: resolvedSem,
      academicYear: resolvedAY,
      dutyResetCycle: scope,
      lastDutyResetAt: nowIso,
    }));
    addToast(
      `Duty hours reset (${archiveEntry.scope}) for ${resolvedAY} • ${resolvedSem}.`,
      'maroon'
    );
    return true;
  };

  const submitLoaRequest = (payload) => {
    if (!currentUser) return null;
    const id = `LOA-2026-${Math.floor(200 + Math.random() * 799)}`;
    const today = new Date().toISOString().slice(0, 10);
    const entry = {
      id,
      userId: currentUser.id,
      userName: currentUser.fullName,
      committeeId: currentUser.committeeId || 'events',
      position: currentUser.position || 'Student Ambassador',
      category: payload.category || 'Personal',
      startDate: payload.startDate,
      endDate: payload.endDate,
      reason: payload.reason.trim(),
      attachmentImage: payload.attachmentImage || null,
      attachmentName: payload.attachmentName || null,
      status: 'Pending',
      submittedAt: today,
      decidedBy: null,
      decidedAt: null,
      reviewNote: '',
    };
    setLoaRequests((prev) => [entry, ...prev]);

    // Announce automatically to Secretary, President, Vice-President & Adviser
    const notice = {
      id: `ann-loa-${Date.now()}`,
      title: `LOA Request: ${currentUser.fullName} (${payload.startDate} to ${payload.endDate})`,
      audience: 'Adviser, President, VP & Secretary',
      committeeId: 'loa-reviewers',
      author: `${currentUser.fullName} (${currentUser.position})`,
      date: today,
      pinned: false,
      content: `${payload.category} — ${payload.reason.trim()}`,
    };
    setAnnouncements((prev) => [notice, ...prev]);
    addToast('LOA sent & announced to Adviser, President, VP, and Secretary.', 'maroon');
    return entry;
  };

  const reviewLoaRequest = (loaId, decision, reviewNote = '') => {
    if (!currentUser) return false;
    if (decision === 'Declined' && !String(reviewNote || '').trim()) {
      addToast('Please provide a reason when declining an LOA request.', 'dark');
      return false;
    }
    const today = new Date().toISOString().slice(0, 10);
    setLoaRequests((prev) =>
      prev.map((item) =>
        item.id === loaId
          ? {
              ...item,
              status: decision,
              decidedBy: `${currentUser.fullName} (${currentUser.position})`,
              decidedAt: today,
              reviewNote: String(reviewNote || '').trim(),
            }
          : item
      )
    );
    addToast(
      `LOA ${loaId} ${decision.toLowerCase()}.`,
      decision === 'Accepted' ? 'maroon' : 'dark'
    );
    return true;
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setUsers(INITIAL_ACCOUNTS);
    setEvents(INITIAL_EVENTS);
    setAnnouncements(INITIAL_ANNOUNCEMENTS);
    setDutyRecords(INITIAL_DUTY_RECORDS);
    setTasks(INITIAL_TASKS);
    setApplications(INITIAL_APPLICATIONS);
    setLoaRequests(INITIAL_LOA_REQUESTS);
    setOrgSettings(INITIAL_ORG_SETTINGS);
    setDutyResetHistory([]);
    addToast('Demo data reset to defaults.', 'maroon');
  };

  const isSuperAdmin = currentUser?.role === ROLES.SUPER_ADMIN;
  const isAdviser = Boolean(currentUser?.isAdviser || currentUser?.isDutyExempt);
  const isAdminOrAbove =
    currentUser?.role === ROLES.SUPER_ADMIN || currentUser?.role === ROLES.ADMIN;
  const canReviewLoa = Boolean(
    currentUser &&
      (currentUser.role === ROLES.SUPER_ADMIN ||
        currentUser.isAdviser ||
        ['President', 'Vice-President', 'Secretary', 'Student Ambassador Adviser'].includes(
          currentUser.position
        ))
  );
  const canApproveDuty = canReviewLoa;
  const canViewAllDuties = canReviewLoa;
  const canManageTasks = Boolean(
    currentUser && (isAdminOrAbove || currentUser.isCommitteeHead)
  );

  return (
    <AppContext.Provider
      value={{
        users,
        events,
        announcements,
        dutyRecords,
        tasks,
        applications,
        loaRequests,
        orgSettings,
        dutyResetHistory,
        committees: COMMITTEES,
        currentUser,
        isSuperAdmin,
        isAdviser,
        isAdminOrAbove,
        canReviewLoa,
        canApproveDuty,
        canViewAllDuties,
        canManageTasks,
        toasts,
        addToast,
        dismissToast,
        confirmDialog,
        requestConfirm,
        resolveConfirm,
        login,
        quickLoginById,
        logout,
        addManualDuty,
        updateDutyStatus,
        saveEvent,
        deleteEvent,
        createAnnouncement,
        togglePinAnnouncement,
        deleteAnnouncement,
        createTask,
        updateTaskStatus,
        deleteTask,
        submitApplication,
        updateApplicationStatus,
        onboardApplicant,
        createUser,
        updateUser,
        toggleUserStatus,
        deleteUser,
        submitLoaRequest,
        reviewLoaRequest,
        resetDutyHours,
        updateOrgSettings,
        setRecruitmentOpen,
        resetDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
