import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import ProtectedRoute, { ROLES } from './components/ProtectedRoute';
import PortalLayout from './components/PortalLayout';
import ToastContainer from './components/ToastContainer';
import ConfirmModal from './components/ConfirmModal';
import IntroSplash from './components/IntroSplash';
import { InteractiveEffects, ScrollProgressBar, BackToTopButton } from './components/MotionPrimitives';

import LandingPage from './pages/public/LandingPage';
import AboutPage from './pages/public/AboutPage';
import PublicEventsPage from './pages/public/PublicEventsPage';
import RosterPage from './pages/public/RosterPage';
import ApplyPage from './pages/public/ApplyPage';
import ContactPage from './pages/public/ContactPage';
import LoginPage from './pages/public/LoginPage';

import DashboardPage from './pages/portal/DashboardPage';
import DutyTrackerPage from './pages/portal/DutyTrackerPage';
import EventsPage from './pages/portal/EventsPage';
import CommitteeDashboardPage from './pages/portal/CommitteeDashboardPage';
import ApplicationsAdminPage from './pages/portal/ApplicationsAdminPage';
import UserManagementPage from './pages/portal/UserManagementPage';
import SettingsPage from './pages/portal/SettingsPage';
import ProfilePage from './pages/portal/ProfilePage';
import LoaPage from './pages/portal/LoaPage';

function RouteTransitionEffects() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);

  const isPortal = pathname.startsWith('/portal');

  return (
    <>
      <div key={`route-bar-${pathname}`} className="route-transition-bar" aria-hidden="true" />
      {!isPortal && <ScrollProgressBar />}
      {!isPortal && <BackToTopButton />}
    </>
  );
}

export default function App() {
  const [showIntro, setShowIntro] = useState(() => {
    if (typeof window === 'undefined') return false;
    return !window.location.pathname.startsWith('/portal');
  });

  return (
    <AppProvider>
      <BrowserRouter>
        {showIntro && <IntroSplash onComplete={() => setShowIntro(false)} />}
        <InteractiveEffects />
        <RouteTransitionEffects />
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/events-postings" element={<PublicEventsPage />} />
          <Route path="/officers" element={<RosterPage />} />
          <Route path="/roster" element={<Navigate to="/officers" replace />} />
          <Route path="/apply" element={<ApplyPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/login" element={<LoginPage />} />

          {/* Authenticated Role-Based Portal */}
          <Route
            path="/portal"
            element={
              <ProtectedRoute>
                <PortalLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/portal/dashboard" replace />} />
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="duty" element={<DutyTrackerPage />} />
            <Route path="loa" element={<LoaPage />} />
            <Route path="events" element={<EventsPage />} />
            <Route path="committees/:committeeId" element={<CommitteeDashboardPage />} />
            <Route path="profile" element={<ProfilePage />} />

            {/* CORE Admin + Super Admin */}
            <Route
              path="applications"
              element={
                <ProtectedRoute allowedRoles={[ROLES.SUPER_ADMIN, ROLES.ADMIN]}>
                  <ApplicationsAdminPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="users"
              element={
                <ProtectedRoute allowedRoles={[ROLES.SUPER_ADMIN, ROLES.ADMIN]}>
                  <UserManagementPage />
                </ProtectedRoute>
              }
            />

            {/* Super Admin (President) Only */}
            <Route
              path="settings"
              element={
                <ProtectedRoute allowedRoles={[ROLES.SUPER_ADMIN]}>
                  <SettingsPage />
                </ProtectedRoute>
              }
            />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <ToastContainer />
        <ConfirmModal />
      </BrowserRouter>
    </AppProvider>
  );
}
