import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import SchemesPage from './pages/SchemesPage';
import AwarenessPage from './pages/AwarenessPage';
import ContactHelpPage from './pages/ContactHelpPage';
import RegisterPage from './pages/RegisterPage';
import LoginPage from './pages/LoginPage';
import AdminLoginPage from './pages/AdminLoginPage';
import TrackStatusPage from './pages/TrackStatusPage';

import FarmerDashboardPage from './pages/FarmerDashboardPage';
import ApplySchemePage from './pages/ApplySchemePage';
import ApplicationsHistoryPage from './pages/ApplicationsHistoryPage';
import NotificationsPage from './pages/NotificationsPage';
import MonitoringPage from './pages/MonitoringPage';
import ProfilePage from './pages/ProfilePage';
import AdminDashboardPage from './pages/AdminDashboardPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/schemes" element={<SchemesPage />} />
          <Route path="/awareness" element={<AwarenessPage />} />
          <Route path="/contact" element={<ContactHelpPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/track" element={<TrackStatusPage />} />
          <Route path="/track/:applicationId" element={<TrackStatusPage />} />

          {/* Protected Farmer Routes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute role="farmer">
                <FarmerDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/apply"
            element={
              <ProtectedRoute role="farmer">
                <ApplySchemePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-applications"
            element={
              <ProtectedRoute role="farmer">
                <ApplicationsHistoryPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/notifications"
            element={
              <ProtectedRoute role="farmer">
                <NotificationsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/monitoring"
            element={
              <ProtectedRoute role="farmer">
                <MonitoringPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute role="farmer">
                <ProfilePage />
              </ProtectedRoute>
            }
          />

          {/* Protected Admin Routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute role="admin">
                <AdminDashboardPage />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
