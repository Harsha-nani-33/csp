import React, { useEffect, useState, useCallback } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from 'recharts';
import {
  Users,
  ClipboardList,
  Sun,
  Bell,
  PlusCircle,
  Search,
  Eye,
  CheckCircle2,
  MessageSquareWarning,
  Loader2,
  X
} from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import StatusBadge from '../components/StatusBadge';
import ApplicationProgressTracker from '../components/ApplicationProgressTracker';
import api, { getDocumentStreamUrl } from '../services/api';

const TABS = [
  { id: 'overview', label: 'Overview & Stats', icon: Sun },
  { id: 'applications', label: 'Manage Applications', icon: ClipboardList },
  { id: 'farmers', label: 'Registered Farmers', icon: Users },
  { id: 'publish', label: 'Schemes & Announcements', icon: PlusCircle },
  { id: 'notify', label: 'Send Notifications', icon: Bell },
  { id: 'inquiries', label: 'Support Inquiries', icon: MessageSquareWarning }
];

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState('overview');
  const [statsData, setStatsData] = useState(null);
  const [applications, setApplications] = useState([]);
  const [farmers, setFarmers] = useState([]);
  const [inquiries, setInquiries] = useState([]);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const [selectedAppBundle, setSelectedAppBundle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');

  // Status update state
  const [statusForm, setStatusForm] = useState({
    status: 'Document Verification',
    verificationRemarks: '',
    rejectionReason: '',
    requestedDocumentsText: '',
    expectedNextStep: '',
    scheduledInstallationDate: ''
  });

  // Installation update state
  const [instForm, setInstForm] = useState({
    installationStatus: 'Site Survey Scheduled',
    completionPercentage: 40,
    panelCapacityKw: 3,
    pumpCapacityHp: 0,
    installerAgency: '',
    maintenanceStatus: 'Pending Commissioning',
    iotDeviceId: ''
  });

  // Publish scheme state
  const [schemeForm, setSchemeForm] = useState({
    shortTitle: '',
    name: '',
    level: 'State',
    ministryOrAgency: '',
    stateName: '',
    category: 'State Solar Subsidy',
    description: '',
    subsidyInfo: '',
    officialWebsiteUrl: 'https://mnre.gov.in/'
  });

  // Publish announcement state
  const [annForm, setAnnForm] = useState({
    title: '',
    summary: '',
    category: 'Awareness Drive',
    officialLink: '',
    notifyFarmers: true
  });

  // Notification state
  const [notifForm, setNotifForm] = useState({
    recipientUserId: 'ALL',
    type: 'Government Announcement',
    title: '',
    message: '',
    relatedApplicationRef: ''
  });

  const loadCoreData = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, appsRes, farmersRes, inqRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/applications', { params: { search: searchQuery, status: statusFilter } }),
        api.get('/admin/farmers'),
        api.get('/admin/inquiries')
      ]);
      setStatsData(statsRes.data);
      setApplications(appsRes.data.applications || []);
      setFarmers(farmersRes.data.farmers || []);
      setInquiries(inqRes.data.inquiries || []);
    } catch {
      // handled gracefully
    } finally {
      setLoading(false);
    }
  }, [searchQuery, statusFilter]);

  useEffect(() => {
    const t = setTimeout(loadCoreData, 200);
    return () => clearTimeout(t);
  }, [loadCoreData]);

  const openInspectApp = async (appId) => {
    setFeedback('');
    try {
      const res = await api.get(`/applications/${appId}`);
      setSelectedAppBundle(res.data);
      const app = res.data.application;
      setStatusForm({
        status: app.status,
        verificationRemarks: app.verificationRemarks || '',
        rejectionReason: app.rejectionReason || '',
        requestedDocumentsText: (app.requestedDocuments || []).join(', '),
        expectedNextStep: app.expectedNextStep || '',
        scheduledInstallationDate: app.scheduledInstallationDate
          ? new Date(app.scheduledInstallationDate).toISOString().slice(0, 10)
          : ''
      });
      if (res.data.installation) {
        const inst = res.data.installation;
        setInstForm({
          installationStatus: inst.installationStatus,
          completionPercentage: inst.completionPercentage,
          panelCapacityKw: inst.panelCapacityKw,
          pumpCapacityHp: inst.pumpCapacityHp,
          installerAgency: inst.installerAgency || '',
          maintenanceStatus: inst.maintenanceStatus || 'Pending Commissioning',
          iotDeviceId: inst.iotDeviceId || ''
        });
      }
    } catch (err) {
      setFeedback(err.friendlyMessage || 'Could not load application details.');
    }
  };

  const handleStatusSave = async (e) => {
    e.preventDefault();
    if (!selectedAppBundle?.application?._id) return;
    try {
      const payload = {
        status: statusForm.status,
        verificationRemarks: statusForm.verificationRemarks,
        rejectionReason: statusForm.rejectionReason,
        requestedDocuments: statusForm.requestedDocumentsText
          ? statusForm.requestedDocumentsText.split(',').map((s) => s.trim()).filter(Boolean)
          : [],
        expectedNextStep: statusForm.expectedNextStep,
        scheduledInstallationDate: statusForm.scheduledInstallationDate || undefined
      };
      await api.patch(`/admin/applications/${selectedAppBundle.application._id}/status`, payload);
      setFeedback(
        `Status updated to "${statusForm.status}". Farmer dashboard and notifications have been updated.`
      );
      await openInspectApp(selectedAppBundle.application._id);
      await loadCoreData();
    } catch (err) {
      setFeedback(err.friendlyMessage || 'Failed to update status.');
    }
  };

  const handleDocVerify = async (docId, verificationStatus) => {
    await api.patch(`/admin/documents/${docId}/verify`, { verificationStatus });
    setFeedback(`Document marked as ${verificationStatus}.`);
    await openInspectApp(selectedAppBundle.application._id);
  };

  const handleInstallationSave = async (e) => {
    e.preventDefault();
    if (!selectedAppBundle?.installation?._id) return;
    try {
      await api.patch(`/admin/installations/${selectedAppBundle.installation._id}`, instForm);
      setFeedback('Solar installation progress & capacity updated.');
      await openInspectApp(selectedAppBundle.application._id);
      await loadCoreData();
    } catch (err) {
      setFeedback(err.friendlyMessage || 'Failed to update installation.');
    }
  };

  const handlePublishScheme = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/schemes', {
        ...schemeForm,
        eligibilityCriteria: ['Registered farmers and eligible rural households in the state'],
        requiredDocuments: ['Aadhaar Card', 'Land Ownership Record', 'Bank Passbook'],
        benefits: ['Government subsidy support for clean solar energy'],
        applicationProcedure: ['Apply online via SolarKisan Portal with required documents']
      });
      setFeedback('New government solar scheme published and farmers notified!');
      setSchemeForm({
        shortTitle: '',
        name: '',
        level: 'State',
        ministryOrAgency: '',
        stateName: '',
        category: 'State Solar Subsidy',
        description: '',
        subsidyInfo: '',
        officialWebsiteUrl: 'https://mnre.gov.in/'
      });
      loadCoreData();
    } catch (err) {
      setFeedback(err.friendlyMessage || 'Failed to publish scheme.');
    }
  };

  const handlePublishAnnouncement = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/announcements', annForm);
      setFeedback('Awareness announcement published successfully.');
      setAnnForm({
        title: '',
        summary: '',
        category: 'Awareness Drive',
        officialLink: '',
        notifyFarmers: true
      });
    } catch (err) {
      setFeedback(err.friendlyMessage || 'Failed to publish announcement.');
    }
  };

  const handleSendNotification = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/admin/notifications', notifForm);
      setFeedback(res.data.message);
      setNotifForm({
        recipientUserId: 'ALL',
        type: 'Government Announcement',
        title: '',
        message: '',
        relatedApplicationRef: ''
      });
    } catch (err) {
      setFeedback(err.friendlyMessage || 'Failed to send notification.');
    }
  };

  const stats = statsData?.stats || {};

  return (
    <DashboardLayout
      title="Nodal Admin Verification & Monitoring Portal"
      subtitle="Verify farmer documents, approve/reject applications, schedule solar installations, and publish official schemes."
    >
      {/* Tab Navigation */}
      <div className="flex flex-wrap gap-2 mb-6">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-colors ${
                active
                  ? 'bg-agri-800 text-white shadow-sm'
                  : 'bg-white text-slate-700 border border-agri-200 hover:bg-agri-50'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {feedback && (
        <div className="mb-5 p-4 rounded-2xl bg-agri-50 border border-agri-300 text-agri-900 text-sm font-semibold flex items-center justify-between">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-agri-700" /> {feedback}
          </span>
          <button onClick={() => setFeedback('')} className="text-slate-500 hover:text-slate-800">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {loading && !statsData ? (
        <div className="py-20 flex justify-center text-agri-800">
          <Loader2 className="w-8 h-8 animate-spin" />
        </div>
      ) : (
        <>
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-2xl border border-agri-200 p-5 shadow-sm">
                  <p className="text-xs font-bold uppercase text-slate-500">Registered Farmers</p>
                  <p className="text-3xl font-extrabold text-agri-900 mt-1">{stats.totalFarmers || 0}</p>
                </div>
                <div className="bg-white rounded-2xl border border-agri-200 p-5 shadow-sm">
                  <p className="text-xs font-bold uppercase text-slate-500">Total Applications</p>
                  <p className="text-3xl font-extrabold text-agri-800 mt-1">{stats.total || 0}</p>
                </div>
                <div className="bg-white rounded-2xl border border-sunlight-300 p-5 shadow-sm">
                  <p className="text-xs font-bold uppercase text-slate-500">Pending Review</p>
                  <p className="text-3xl font-extrabold text-amber-700 mt-1">
                    {(stats.submitted || 0) + (stats.verification || 0) + (stats.underReview || 0)}
                  </p>
                </div>
                <div className="bg-white rounded-2xl border border-agri-300 p-5 shadow-sm">
                  <p className="text-xs font-bold uppercase text-slate-500">Active Solar Capacity</p>
                  <p className="text-3xl font-extrabold text-agri-700 mt-1">
                    {stats.totalInstalledCapacityKw || 0} kW
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-3xl border border-agri-200 p-6 shadow-sm">
                  <h2 className="text-base font-extrabold text-agri-900 mb-4">
                    Applications by Status
                  </h2>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={statsData?.statusChart || []}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                        <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Bar dataKey="value" fill="#15803d" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-white rounded-3xl border border-agri-200 p-6 shadow-sm">
                  <h2 className="text-base font-extrabold text-agri-900 mb-4">
                    Applications by District
                  </h2>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={statsData?.districtChart || []}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="district" tick={{ fontSize: 11 }} />
                        <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Bar dataKey="applications" fill="#eab308" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: MANAGE APPLICATIONS */}
          {activeTab === 'applications' && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-agri-200 p-4 flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by Application ID, Farmer Name, District, or Village..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                >
                  <option value="All">All Statuses</option>
                  <option value="Submitted">Submitted</option>
                  <option value="Document Verification">Document Verification</option>
                  <option value="Documents Requested">Documents Requested</option>
                  <option value="Under Review">Under Review</option>
                  <option value="Approved">Approved</option>
                  <option value="Rejected">Rejected</option>
                  <option value="Installation Scheduled">Installation Scheduled</option>
                  <option value="Installation Completed">Installation Completed</option>
                </select>
              </div>

              <div className="bg-white rounded-3xl border border-agri-200 shadow-sm overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-agri-50 border-b border-agri-200 text-xs uppercase text-agri-900">
                      <th className="py-3 px-4 font-bold">App ID</th>
                      <th className="py-3 px-4 font-bold">Farmer &amp; Location</th>
                      <th className="py-3 px-4 font-bold">Scheme &amp; System</th>
                      <th className="py-3 px-4 font-bold">Status</th>
                      <th className="py-3 px-4 font-bold">Installation</th>
                      <th className="py-3 px-4 font-bold text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {applications.map((app) => (
                      <tr key={app._id} className="hover:bg-agri-50/40">
                        <td className="py-3.5 px-4 font-extrabold text-agri-900">{app.applicationId}</td>
                        <td className="py-3.5 px-4">
                          <p className="font-bold text-slate-900">{app.personalInfo?.farmerName}</p>
                          <p className="text-xs text-slate-500">
                            {app.personalInfo?.village}, {app.personalInfo?.district}, {app.personalInfo?.state}
                          </p>
                        </td>
                        <td className="py-3.5 px-4">
                          <p className="font-semibold text-slate-800">{app.schemeName}</p>
                          <p className="text-xs text-slate-500">
                            {app.solarDetails?.systemType} ({app.solarDetails?.estimatedCapacity})
                          </p>
                        </td>
                        <td className="py-3.5 px-4">
                          <StatusBadge status={app.status} />
                        </td>
                        <td className="py-3.5 px-4 text-xs font-semibold text-slate-700">
                          {app.installation
                            ? `${app.installation.completionPercentage}% (${app.installation.installationStatus})`
                            : '-'}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            onClick={() => openInspectApp(app._id)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-agri-700 text-white text-xs font-bold hover:bg-agri-800"
                          >
                            <Eye className="w-3.5 h-3.5" /> Verify &amp; Update
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Application Inspection & Update Panel */}
              {selectedAppBundle && (
                <div className="bg-white rounded-3xl border-2 border-agri-400 p-6 sm:p-8 shadow-lg space-y-6">
                  <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
                    <div>
                      <span className="text-xs font-bold uppercase text-agri-700">
                        Application Review Workspace
                      </span>
                      <h3 className="text-2xl font-extrabold text-agri-900">
                        {selectedAppBundle.application.applicationId} —{' '}
                        {selectedAppBundle.application.personalInfo.farmerName}
                      </h3>
                      <p className="text-xs text-slate-600">
                        {selectedAppBundle.application.schemeName} • Survey No:{' '}
                        {selectedAppBundle.application.agriculturalInfo.surveyNumber}
                      </p>
                    </div>
                    <button
                      onClick={() => setSelectedAppBundle(null)}
                      className="p-2 rounded-xl text-slate-500 hover:bg-slate-100"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <ApplicationProgressTracker
                    currentStage={selectedAppBundle.application.stageIndex}
                    status={selectedAppBundle.application.status}
                  />

                  {/* Uploaded Documents Verification */}
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                    <h4 className="text-sm font-extrabold text-agri-900">
                      Uploaded Farmer Documents ({selectedAppBundle.documents.length})
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {selectedAppBundle.documents.map((doc) => (
                        <div
                          key={doc._id}
                          className="bg-white p-3.5 rounded-xl border border-slate-200 flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-slate-900 truncate">{doc.label}</p>
                            <p className="text-[11px] text-slate-500 truncate">{doc.originalName}</p>
                            <div className="mt-1">
                              <StatusBadge status={doc.verificationStatus} />
                            </div>
                          </div>
                          <div className="flex flex-col gap-1.5 shrink-0">
                            <a
                              href={getDocumentStreamUrl(doc._id)}
                              target="_blank"
                              rel="noreferrer"
                              className="text-center px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 text-[11px] font-bold hover:bg-slate-200"
                            >
                              Open File
                            </a>
                            <div className="flex gap-1">
                              <button
                                onClick={() => handleDocVerify(doc._id, 'Verified')}
                                className="px-2 py-1 rounded-lg bg-agri-100 text-agri-800 text-[11px] font-bold hover:bg-agri-200"
                              >
                                Verify
                              </button>
                              <button
                                onClick={() => handleDocVerify(doc._id, 'Reupload Required')}
                                className="px-2 py-1 rounded-lg bg-red-100 text-red-800 text-[11px] font-bold hover:bg-red-200"
                              >
                                Flag
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Forms: Status Decision & Installation Progress */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <form
                      onSubmit={handleStatusSave}
                      className="p-5 rounded-2xl bg-agri-50/70 border border-agri-200 space-y-3"
                    >
                      <h4 className="text-base font-extrabold text-agri-900">
                        Update Application Status &amp; Decision
                      </h4>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          New Application Status
                        </label>
                        <select
                          value={statusForm.status}
                          onChange={(e) => setStatusForm({ ...statusForm, status: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                        >
                          <option value="Submitted">Submitted (Stage 1)</option>
                          <option value="Document Verification">Document Verification (Stage 2)</option>
                          <option value="Documents Requested">
                            Request Additional Documents (Stage 2)
                          </option>
                          <option value="Under Review">Application Under Review (Stage 3)</option>
                          <option value="Approved">Approve Application (Stage 4)</option>
                          <option value="Rejected">Reject Application (Stage 4)</option>
                          <option value="Installation Scheduled">
                            Schedule Solar Installation (Stage 5)
                          </option>
                          <option value="Installation Completed">
                            Installation Completed (Stage 6)
                          </option>
                        </select>
                      </div>

                      {statusForm.status === 'Rejected' && (
                        <div>
                          <label className="block text-xs font-bold text-red-800 mb-1">
                            Rejection Reason *
                          </label>
                          <input
                            type="text"
                            required
                            value={statusForm.rejectionReason}
                            onChange={(e) =>
                              setStatusForm({ ...statusForm, rejectionReason: e.target.value })
                            }
                            placeholder="Explain why the application was rejected"
                            className="w-full px-3 py-2 rounded-xl border border-red-300 text-sm bg-white"
                          />
                        </div>
                      )}

                      {statusForm.status === 'Documents Requested' && (
                        <div>
                          <label className="block text-xs font-bold text-orange-900 mb-1">
                            Requested Additional Documents (comma separated)
                          </label>
                          <input
                            type="text"
                            value={statusForm.requestedDocumentsText}
                            onChange={(e) =>
                              setStatusForm({
                                ...statusForm,
                                requestedDocumentsText: e.target.value
                              })
                            }
                            placeholder="e.g. Updated 7/12 Extract, Clear Bank Passbook"
                            className="w-full px-3 py-2 rounded-xl border border-orange-300 text-sm bg-white"
                          />
                        </div>
                      )}

                      {statusForm.status === 'Installation Scheduled' && (
                        <div>
                          <label className="block text-xs font-bold text-agri-900 mb-1">
                            Scheduled Installation Date
                          </label>
                          <input
                            type="date"
                            value={statusForm.scheduledInstallationDate}
                            onChange={(e) =>
                              setStatusForm({
                                ...statusForm,
                                scheduledInstallationDate: e.target.value
                              })
                            }
                            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                          />
                        </div>
                      )}

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Verification Remarks
                        </label>
                        <textarea
                          rows={2}
                          value={statusForm.verificationRemarks}
                          onChange={(e) =>
                            setStatusForm({ ...statusForm, verificationRemarks: e.target.value })
                          }
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Expected Next Step
                        </label>
                        <input
                          type="text"
                          value={statusForm.expectedNextStep}
                          onChange={(e) =>
                            setStatusForm({ ...statusForm, expectedNextStep: e.target.value })
                          }
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full py-2.5 rounded-xl bg-agri-700 text-white font-bold text-sm hover:bg-agri-800"
                      >
                        Save Status &amp; Notify Farmer
                      </button>
                    </form>

                    {selectedAppBundle.installation && (
                      <form
                        onSubmit={handleInstallationSave}
                        className="p-5 rounded-2xl bg-sunlight-50 border border-sunlight-300 space-y-3"
                      >
                        <h4 className="text-base font-extrabold text-agri-900">
                          Solar Installation &amp; Monitoring Controls
                        </h4>
                        <div className="grid grid-cols-2 gap-3 text-sm">
                          <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1">
                              Installation Status
                            </label>
                            <select
                              value={instForm.installationStatus}
                              onChange={(e) =>
                                setInstForm({ ...instForm, installationStatus: e.target.value })
                              }
                              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                            >
                              <option value="Pending Approval">Pending Approval</option>
                              <option value="Site Survey Scheduled">Site Survey Scheduled</option>
                              <option value="Installation Scheduled">Installation Scheduled</option>
                              <option value="Installation In Progress">
                                Installation In Progress
                              </option>
                              <option value="Completed & Active">Completed &amp; Active</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1">
                              Completion (%)
                            </label>
                            <input
                              type="number"
                              min="0"
                              max="100"
                              value={instForm.completionPercentage}
                              onChange={(e) =>
                                setInstForm({
                                  ...instForm,
                                  completionPercentage: Number(e.target.value)
                                })
                              }
                              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1">
                              Panel Capacity (kW)
                            </label>
                            <input
                              type="number"
                              step="0.1"
                              value={instForm.panelCapacityKw}
                              onChange={(e) =>
                                setInstForm({
                                  ...instForm,
                                  panelCapacityKw: Number(e.target.value)
                                })
                              }
                              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1">
                              Maintenance Status
                            </label>
                            <select
                              value={instForm.maintenanceStatus}
                              onChange={(e) =>
                                setInstForm({ ...instForm, maintenanceStatus: e.target.value })
                              }
                              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                            >
                              <option value="Pending Commissioning">Pending Commissioning</option>
                              <option value="Optimal Performance">Optimal Performance</option>
                              <option value="Panel Cleaning Recommended">
                                Panel Cleaning Recommended
                              </option>
                              <option value="Scheduled Inspection">Scheduled Inspection</option>
                            </select>
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            Empanelled Installer Agency
                          </label>
                          <input
                            type="text"
                            value={instForm.installerAgency}
                            onChange={(e) =>
                              setInstForm({ ...instForm, installerAgency: e.target.value })
                            }
                            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                          />
                        </div>

                        <button
                          type="submit"
                          className="w-full py-2.5 rounded-xl bg-sunlight-400 text-agri-900 font-bold text-sm hover:bg-sunlight-300"
                        >
                          Update Installation Progress
                        </button>
                      </form>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: REGISTERED FARMERS */}
          {activeTab === 'farmers' && (
            <div className="bg-white rounded-3xl border border-agri-200 shadow-sm overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-agri-50 border-b border-agri-200 text-xs uppercase text-agri-900">
                    <th className="py-3.5 px-4 font-bold">Farmer Name</th>
                    <th className="py-3.5 px-4 font-bold">Contact</th>
                    <th className="py-3.5 px-4 font-bold">Village / District / State</th>
                    <th className="py-3.5 px-4 font-bold">Category &amp; Land</th>
                    <th className="py-3.5 px-4 font-bold">Masked Aadhaar</th>
                    <th className="py-3.5 px-4 font-bold">Apps</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {farmers.map((f) => (
                    <tr key={f._id}>
                      <td className="py-3.5 px-4 font-bold text-slate-900">{f.fullName}</td>
                      <td className="py-3.5 px-4 text-xs text-slate-600">
                        <div>{f.mobile}</div>
                        <div>{f.email}</div>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-700">
                        {f.profile
                          ? `${f.profile.village}, ${f.profile.district}, ${f.profile.state}`
                          : '-'}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-700">
                        <div>{f.profile?.farmerCategory}</div>
                        <div className="text-slate-500">{f.profile?.totalLandAcres} Acres</div>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs text-agri-800">
                        {f.profile?.aadhaarMasked || 'XXXX-XXXX-XXXX'}
                      </td>
                      <td className="py-3.5 px-4 font-extrabold text-agri-900">
                        {f.applicationCount}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* TAB 4: PUBLISH SCHEMES & ANNOUNCEMENTS */}
          {activeTab === 'publish' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <form
                onSubmit={handlePublishScheme}
                className="bg-white rounded-3xl border border-agri-200 p-6 shadow-sm space-y-3"
              >
                <h2 className="text-lg font-extrabold text-agri-900">
                  Publish New Government Solar Scheme
                </h2>
                <input
                  type="text"
                  required
                  placeholder="Short Title (e.g. Gujarat SKY Solar Feeder Scheme)"
                  value={schemeForm.shortTitle}
                  onChange={(e) => setSchemeForm({ ...schemeForm, shortTitle: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="Official Full Scheme Name"
                  value={schemeForm.name}
                  onChange={(e) => setSchemeForm({ ...schemeForm, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={schemeForm.level}
                    onChange={(e) => setSchemeForm({ ...schemeForm, level: e.target.value })}
                    className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    <option value="Central">Central Scheme</option>
                    <option value="State">State Scheme</option>
                  </select>
                  <select
                    value={schemeForm.category}
                    onChange={(e) => setSchemeForm({ ...schemeForm, category: e.target.value })}
                    className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    <option value="State Solar Subsidy">State Solar Subsidy</option>
                    <option value="Solar Irrigation Pump">Solar Irrigation Pump</option>
                    <option value="Rooftop Solar">Rooftop Solar</option>
                    <option value="Agricultural Solar Plant">Agricultural Solar Plant</option>
                  </select>
                </div>
                <input
                  type="text"
                  required
                  placeholder="Ministry / State Nodal Agency"
                  value={schemeForm.ministryOrAgency}
                  onChange={(e) =>
                    setSchemeForm({ ...schemeForm, ministryOrAgency: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
                <textarea
                  rows={2}
                  required
                  placeholder="Scheme Description"
                  value={schemeForm.description}
                  onChange={(e) => setSchemeForm({ ...schemeForm, description: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
                <textarea
                  rows={2}
                  required
                  placeholder="Accurate Subsidy Information (cite official circular)"
                  value={schemeForm.subsidyInfo}
                  onChange={(e) => setSchemeForm({ ...schemeForm, subsidyInfo: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
                <input
                  type="url"
                  required
                  placeholder="Official Government Website URL"
                  value={schemeForm.officialWebsiteUrl}
                  onChange={(e) =>
                    setSchemeForm({ ...schemeForm, officialWebsiteUrl: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-agri-700 text-white font-bold text-sm hover:bg-agri-800"
                >
                  Publish Scheme &amp; Notify Farmers
                </button>
              </form>

              <form
                onSubmit={handlePublishAnnouncement}
                className="bg-white rounded-3xl border border-agri-200 p-6 shadow-sm space-y-3 h-fit"
              >
                <h2 className="text-lg font-extrabold text-agri-900">
                  Create Awareness Announcement
                </h2>
                <input
                  type="text"
                  required
                  placeholder="Announcement Title"
                  value={annForm.title}
                  onChange={(e) => setAnnForm({ ...annForm, title: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
                <select
                  value={annForm.category}
                  onChange={(e) => setAnnForm({ ...annForm, category: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                >
                  <option value="Awareness Drive">Awareness Drive</option>
                  <option value="Scheme Update">Scheme Update</option>
                  <option value="Subsidy Deadline">Subsidy Deadline</option>
                  <option value="Technical Advisory">Technical Advisory</option>
                </select>
                <textarea
                  rows={4}
                  required
                  placeholder="Announcement summary for Home & Awareness pages..."
                  value={annForm.summary}
                  onChange={(e) => setAnnForm({ ...annForm, summary: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={annForm.notifyFarmers}
                    onChange={(e) => setAnnForm({ ...annForm, notifyFarmers: e.target.checked })}
                  />
                  Also send alert to all registered farmers
                </label>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-sunlight-400 text-agri-900 font-bold text-sm hover:bg-sunlight-300"
                >
                  Publish Announcement
                </button>
              </form>
            </div>
          )}

          {/* TAB 5: SEND NOTIFICATIONS */}
          {activeTab === 'notify' && (
            <form
              onSubmit={handleSendNotification}
              className="max-w-2xl bg-white rounded-3xl border border-agri-200 p-6 sm:p-8 shadow-sm space-y-4"
            >
              <h2 className="text-lg font-extrabold text-agri-900">
                Send Notification / Alert to Farmers
              </h2>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Recipient</label>
                <select
                  value={notifForm.recipientUserId}
                  onChange={(e) => setNotifForm({ ...notifForm, recipientUserId: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                >
                  <option value="ALL">All Registered Farmers (Broadcast)</option>
                  {farmers.map((f) => (
                    <option key={f._id} value={f._id}>
                      {f.fullName} ({f.profile?.village}, {f.profile?.district})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Alert Type</label>
                <select
                  value={notifForm.type}
                  onChange={(e) => setNotifForm({ ...notifForm, type: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                >
                  <option value="Government Announcement">Government Announcement</option>
                  <option value="New Government Scheme">New Government Scheme</option>
                  <option value="Missing Document Alert">Missing Document Alert</option>
                  <option value="Maintenance Reminder">Maintenance Reminder</option>
                  <option value="Solar Installation Schedule">Solar Installation Schedule</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Title</label>
                <input
                  type="text"
                  required
                  value={notifForm.title}
                  onChange={(e) => setNotifForm({ ...notifForm, title: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Message</label>
                <textarea
                  rows={3}
                  required
                  value={notifForm.message}
                  onChange={(e) => setNotifForm({ ...notifForm, message: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-agri-700 text-white font-bold text-sm hover:bg-agri-800"
              >
                Send Notification
              </button>
            </form>
          )}

          {/* TAB 6: SUPPORT INQUIRIES */}
          {activeTab === 'inquiries' && (
            <div className="bg-white rounded-3xl border border-agri-200 p-6 shadow-sm space-y-4">
              <h2 className="text-lg font-extrabold text-agri-900">
                Farmer Helpdesk &amp; Reported Problems
              </h2>
              {inquiries.length === 0 ? (
                <p className="text-sm text-slate-500 py-8 text-center">No support inquiries submitted yet.</p>
              ) : (
                <div className="space-y-3">
                  {inquiries.map((inq) => (
                    <div key={inq._id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                        <span className="text-xs font-extrabold text-agri-800">
                          {inq.ticketNumber} • {inq.inquiryType}
                        </span>
                        <span className="text-xs text-slate-500">
                          {new Date(inq.createdAt).toLocaleString('en-IN')}
                        </span>
                      </div>
                      <h3 className="font-bold text-slate-900 text-sm">{inq.subject}</h3>
                      <p className="text-xs text-slate-700 mt-1">{inq.message}</p>
                      <p className="text-[11px] text-slate-500 mt-2">
                        From: {inq.name} ({inq.mobile}, {inq.email})
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </DashboardLayout>
  );
}
