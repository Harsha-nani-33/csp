import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Clock,
  CheckCircle2,
  XCircle,
  Sun,
  Bell,
  Megaphone,
  ArrowRight,
  Activity,
  FilePlus2,
  Loader2
} from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import ApplicationProgressTracker from '../components/ApplicationProgressTracker';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function FarmerDashboardPage() {
  const { user, profile, refreshNotificationsCount } = useAuth();
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, approved: 0, rejected: 0 });
  const [notifications, setNotifications] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [monitoring, setMonitoring] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [appsRes, notifRes, annRes, monRes] = await Promise.all([
          api.get('/applications/my'),
          api.get('/notifications'),
          api.get('/schemes/announcements/latest'),
          api.get('/monitoring')
        ]);
        setApplications(appsRes.data.applications || []);
        setStats(appsRes.data.stats || { total: 0, pending: 0, approved: 0, rejected: 0 });
        setNotifications((notifRes.data.notifications || []).slice(0, 4));
        setAnnouncements((annRes.data.announcements || []).slice(0, 3));
        setMonitoring(monRes.data);
        refreshNotificationsCount();
      } catch {
        // handled cleanly with empty states
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, [refreshNotificationsCount]);

  const latestApp = applications[0] || null;
  const activeInstallation = monitoring?.activeInstallation || null;

  return (
    <DashboardLayout
      title={`Welcome, ${user?.fullName || 'Farmer'}!`}
      subtitle={
        profile
          ? `${profile.village}, ${profile.district}, ${profile.state} • ${profile.farmerCategory} • Aadhaar: ${profile.aadhaarMasked}`
          : 'Manage your government solar subsidy applications and monitor clean energy generation.'
      }
    >
      {loading ? (
        <div className="py-20 flex flex-col items-center text-agri-800 gap-2">
          <Loader2 className="w-8 h-8 animate-spin" />
          <p className="text-sm font-semibold">Loading your Farmer Dashboard...</p>
        </div>
      ) : (
        <div className="space-y-7">
          {/* Quick CTA Banner */}
          <div className="rounded-2xl bg-gradient-to-r from-agri-800 to-agri-700 text-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold">
                Ready to Apply for a Solar Pump or Rooftop Panel?
              </h2>
              <p className="text-xs sm:text-sm text-agri-100 mt-1">
                Submit a new application under PM-KUSUM, PM Surya Ghar, or State Solar Subsidy Schemes.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                to="/apply"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sunlight-300 text-agri-900 font-bold text-sm hover:bg-sunlight-200"
              >
                <FilePlus2 className="w-4 h-4" /> Apply New Scheme
              </Link>
              <Link
                to="/track"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 text-white font-semibold text-sm hover:bg-white/20 border border-white/20"
              >
                Track Status
              </Link>
            </div>
          </div>

          {/* 4 Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl border border-agri-200 p-5 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase text-slate-500">Total Submitted</p>
                <p className="text-3xl font-extrabold text-agri-900 mt-1">{stats.total}</p>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-agri-100 text-agri-700 flex items-center justify-center">
                <FileText className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-sunlight-300 p-5 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase text-slate-500">Pending / Review</p>
                <p className="text-3xl font-extrabold text-amber-700 mt-1">{stats.pending}</p>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-sunlight-100 text-amber-700 flex items-center justify-center">
                <Clock className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-agri-300 p-5 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase text-slate-500">Approved / Active</p>
                <p className="text-3xl font-extrabold text-agri-700 mt-1">{stats.approved}</p>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-agri-100 text-agri-700 flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-red-200 p-5 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase text-slate-500">Rejected</p>
                <p className="text-3xl font-extrabold text-red-700 mt-1">{stats.rejected}</p>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-700 flex items-center justify-center">
                <XCircle className="w-6 h-6" />
              </div>
            </div>
          </div>

          {/* Application Progress Tracker */}
          <div className="bg-white rounded-3xl border border-agri-200 p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="text-lg font-extrabold text-agri-900">
                  Latest Application Progress Tracker
                </h2>
                {latestApp ? (
                  <p className="text-xs text-slate-600 mt-0.5">
                    Application ID: <strong>{latestApp.applicationId}</strong> • {latestApp.schemeName}
                  </p>
                ) : (
                  <p className="text-xs text-slate-500 mt-0.5">No applications submitted yet.</p>
                )}
              </div>
              {latestApp && (
                <div className="flex items-center gap-3">
                  <StatusBadge status={latestApp.status} />
                  <Link
                    to={`/track/${latestApp.applicationId}`}
                    className="text-xs font-bold text-agri-700 hover:underline inline-flex items-center gap-1"
                  >
                    Full Timeline <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              )}
            </div>

            {latestApp ? (
              <>
                <ApplicationProgressTracker
                  currentStage={latestApp.stageIndex}
                  status={latestApp.status}
                />
                <div className="mt-4 p-3.5 rounded-xl bg-agri-50 border border-agri-100 text-xs sm:text-sm text-slate-700">
                  <strong className="text-agri-900">Remarks:</strong> {latestApp.verificationRemarks}
                </div>
              </>
            ) : (
              <div className="p-8 text-center rounded-2xl bg-slate-50 border border-dashed border-slate-300">
                <p className="text-sm font-semibold text-slate-700">
                  You have not submitted a solar scheme application yet.
                </p>
                <Link
                  to="/apply"
                  className="inline-block mt-3 px-4 py-2 rounded-xl bg-agri-700 text-white text-xs font-bold"
                >
                  Start Your First Application
                </Link>
              </div>
            )}
          </div>

          {/* Solar Installation Status + Notifications */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 bg-white rounded-3xl border border-agri-200 p-6 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-extrabold text-agri-900 flex items-center gap-2">
                    <Sun className="w-5 h-5 text-amber-500" /> Solar Installation Status
                  </h2>
                  <Link to="/monitoring" className="text-xs font-bold text-agri-700 hover:underline">
                    Open Monitor
                  </Link>
                </div>

                {activeInstallation ? (
                  <div className="space-y-4">
                    <div className="p-4 rounded-2xl bg-gradient-to-br from-agri-50 to-sunlight-50 border border-agri-200">
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-xs font-bold text-agri-900">
                          {activeInstallation.systemType}
                        </span>
                        <StatusBadge status={activeInstallation.installationStatus} />
                      </div>
                      <p className="text-xs text-slate-600 mb-3">
                        Ref: {activeInstallation.applicationRef} • Capacity:{' '}
                        <strong>{activeInstallation.panelCapacityKw} kW</strong>
                      </p>
                      <div className="w-full bg-white rounded-full h-3 border border-agri-200 overflow-hidden">
                        <div
                          className="bg-agri-600 h-full rounded-full transition-all"
                          style={{ width: `${activeInstallation.completionPercentage}%` }}
                        />
                      </div>
                      <p className="text-right text-xs font-bold text-agri-800 mt-1">
                        {activeInstallation.completionPercentage}% Complete
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                        <p className="text-[11px] font-semibold text-slate-500">Latest Daily Output (Sim.)</p>
                        <p className="text-lg font-extrabold text-agri-900">
                          {monitoring?.summary?.dailyEnergyKwh || 0} kWh
                        </p>
                      </div>
                      <div className="p-3.5 rounded-xl bg-sunlight-50 border border-sunlight-200">
                        <p className="text-[11px] font-semibold text-amber-800">Est. Total Savings</p>
                        <p className="text-lg font-extrabold text-agri-900">
                          ₹{(monitoring?.summary?.estimatedSavingsInr || 0).toLocaleString('en-IN')}
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-slate-500 py-6">
                    No solar installation records yet. Apply for a scheme to track installation progress.
                  </p>
                )}
              </div>

              <Link
                to="/monitoring"
                className="mt-5 w-full py-2.5 rounded-xl bg-agri-700 text-white text-xs font-bold text-center hover:bg-agri-800 flex items-center justify-center gap-2"
              >
                <Activity className="w-4 h-4" /> View Solar Generation Charts
              </Link>
            </div>

            <div className="lg:col-span-7 bg-white rounded-3xl border border-agri-200 p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-extrabold text-agri-900 flex items-center gap-2">
                  <Bell className="w-5 h-5 text-agri-700" /> Latest Notifications
                </h2>
                <Link to="/notifications" className="text-xs font-bold text-agri-700 hover:underline">
                  View All Alerts
                </Link>
              </div>

              {notifications.length === 0 ? (
                <p className="text-sm text-slate-500 py-8 text-center">No notifications yet.</p>
              ) : (
                <div className="space-y-3">
                  {notifications.map((n) => (
                    <div
                      key={n._id}
                      className={`p-3.5 rounded-2xl border ${
                        n.isRead
                          ? 'bg-white border-slate-200'
                          : 'bg-sunlight-50 border-sunlight-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-agri-100 text-agri-800">
                          {n.type}
                        </span>
                        <span className="text-[11px] text-slate-500">
                          {new Date(n.createdAt).toLocaleDateString('en-IN')}
                        </span>
                      </div>
                      <h3 className="text-sm font-bold text-slate-900">{n.title}</h3>
                      <p className="text-xs text-slate-600 mt-0.5">{n.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Government Scheme Updates */}
          <div className="bg-white rounded-3xl border border-agri-200 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-extrabold text-agri-900 flex items-center gap-2">
                <Megaphone className="w-5 h-5 text-amber-600" /> Government Scheme Updates
              </h2>
              <Link to="/schemes" className="text-xs font-bold text-agri-700 hover:underline">
                Explore All Schemes
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {announcements.map((ann) => (
                <div key={ann._id} className="p-4 rounded-2xl bg-agri-50 border border-agri-100">
                  <span className="text-[11px] font-bold text-agri-800">{ann.category}</span>
                  <h3 className="text-sm font-bold text-slate-900 mt-1">{ann.title}</h3>
                  <p className="text-xs text-slate-600 mt-1.5 line-clamp-3">{ann.summary}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
