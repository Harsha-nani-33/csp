import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Search, Calendar, Clock, AlertCircle, Printer, Loader2 } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ApplicationProgressTracker from '../components/ApplicationProgressTracker';
import StatusBadge from '../components/StatusBadge';
import api from '../services/api';

export default function TrackStatusPage() {
  const { applicationId: paramId } = useParams();
  const navigate = useNavigate();

  const [queryId, setQueryId] = useState(paramId || '');
  const [tracking, setTracking] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const performLookup = useCallback(async (refId) => {
    const clean = String(refId || '').trim();
    if (!clean) return;
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/applications/track/${encodeURIComponent(clean)}`);
      setTracking(res.data.tracking);
    } catch (err) {
      setTracking(null);
      setError(err.friendlyMessage || 'Application ID not found.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (paramId) {
      setQueryId(paramId);
      performLookup(paramId);
    }
  }, [paramId, performLookup]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (!queryId.trim()) {
      setError('Please enter your Application ID (e.g. SOLAR-2026-104281).');
      return;
    }
    navigate(`/track/${encodeURIComponent(queryId.trim().toUpperCase())}`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {/* Search Header */}
        <div className="bg-gradient-to-r from-agri-800 to-agri-700 text-white rounded-3xl p-7 sm:p-9 shadow-md">
          <h1 className="text-2xl sm:text-3xl font-extrabold">
            Track Your Solar Scheme Application Status
          </h1>
          <p className="text-sm text-agri-100 mt-1 mb-5">
            Enter your unique Application Reference ID to view real-time verification progress and complete history.
          </p>

          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3 max-w-2xl">
            <input
              type="text"
              value={queryId}
              onChange={(e) => setQueryId(e.target.value)}
              placeholder="Enter Application ID (e.g. SOLAR-2026-104281 or SOLAR-2026-209415)"
              className="flex-1 px-4 py-3 rounded-xl text-slate-900 font-semibold text-sm focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-sunlight-400 text-agri-900 font-bold text-sm hover:bg-sunlight-300"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              <span>Check Status</span>
            </button>
          </form>

          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-agri-100">
            <span>Try Demo IDs:</span>
            {['SOLAR-2026-104281', 'SOLAR-2026-209415', 'SOLAR-2026-318502'].map((demoId) => (
              <button
                key={demoId}
                type="button"
                onClick={() => navigate(`/track/${demoId}`)}
                className="px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 font-mono font-semibold text-sunlight-200"
              >
                {demoId}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-sm flex items-start gap-2.5">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {tracking && (
          <div className="space-y-6">
            {/* Summary Card */}
            <div className="bg-white rounded-3xl border border-agri-200 p-6 sm:p-8 shadow-sm space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <span className="text-xs font-bold uppercase text-agri-700">
                    Application Reference ID
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-agri-900">
                    {tracking.applicationId}
                  </h2>
                  <p className="text-sm text-slate-600 mt-0.5">{tracking.schemeName}</p>
                </div>

                <div className="flex items-center gap-3">
                  <StatusBadge status={tracking.currentStatus} />
                  <button
                    onClick={() => window.print()}
                    className="no-print inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50"
                  >
                    <Printer className="w-4 h-4" /> Print
                  </button>
                </div>
              </div>

              {/* 6-Stage Progress Tracker */}
              <ApplicationProgressTracker
                currentStage={tracking.stageIndex}
                status={tracking.currentStatus}
              />

              {/* Key Tracking Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                <div className="p-4 rounded-2xl bg-agri-50/70 border border-agri-100">
                  <p className="text-xs font-semibold text-slate-500">Applicant Name</p>
                  <p className="font-bold text-slate-900 mt-0.5">{tracking.applicantName}</p>
                  <p className="text-xs text-slate-600">
                    {tracking.village}, {tracking.district}
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-agri-50/70 border border-agri-100">
                  <p className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" /> Application Date
                  </p>
                  <p className="font-bold text-slate-900 mt-0.5">
                    {new Date(tracking.submittedAt).toLocaleDateString('en-IN')}
                  </p>
                  <p className="text-xs text-slate-600">{tracking.systemType}</p>
                </div>
                <div className="p-4 rounded-2xl bg-sunlight-50 border border-sunlight-200">
                  <p className="text-xs font-semibold text-amber-800 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> Last Updated Date
                  </p>
                  <p className="font-bold text-slate-900 mt-0.5">
                    {new Date(tracking.lastUpdatedAt).toLocaleString('en-IN')}
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <p className="text-xs font-semibold text-slate-500">Estimated Capacity</p>
                  <p className="font-bold text-slate-900 mt-0.5">{tracking.estimatedCapacity}</p>
                  {tracking.scheduledInstallationDate && (
                    <p className="text-xs text-agri-700 font-semibold">
                      Scheduled: {new Date(tracking.scheduledInstallationDate).toLocaleDateString('en-IN')}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <p className="text-xs font-bold uppercase text-agri-800 mb-1">
                    Verification Remarks
                  </p>
                  <p className="text-slate-700">{tracking.verificationRemarks}</p>
                  {tracking.rejectionReason && (
                    <p className="text-red-700 font-semibold mt-2">
                      Rejection Reason: {tracking.rejectionReason}
                    </p>
                  )}
                </div>
                <div className="p-4 rounded-2xl bg-sunlight-50 border border-sunlight-200">
                  <p className="text-xs font-bold uppercase text-amber-900 mb-1">
                    Expected Next Step
                  </p>
                  <p className="text-slate-800">{tracking.expectedNextStep}</p>
                </div>
              </div>
            </div>

            {/* Complete Application History Timeline */}
            <div className="bg-white rounded-3xl border border-agri-200 p-6 sm:p-8 shadow-sm">
              <h3 className="text-lg font-extrabold text-agri-900 mb-5">
                Complete Application History
              </h3>
              <ol className="relative border-l-2 border-agri-300 ml-3 space-y-6">
                {(tracking.history || []).map((entry) => (
                  <li key={entry._id} className="ml-6">
                    <span className="absolute -left-2.5 w-5 h-5 rounded-full bg-agri-700 border-4 border-agri-100" />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-extrabold text-agri-900">
                        Stage {entry.stageNumber}: {entry.stageTitle} ({entry.status})
                      </p>
                      <span className="text-xs text-slate-500">
                        {new Date(entry.changedAt).toLocaleString('en-IN')}
                      </span>
                    </div>
                    <p className="text-sm text-slate-700 mt-1">{entry.remarks}</p>
                    <p className="text-xs text-slate-500 mt-1">
                      Updated by: {entry.updatedByName} ({entry.updatedByRole})
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
