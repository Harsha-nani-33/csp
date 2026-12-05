import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ClipboardList,
  Download,
  Printer,
  Eye,
  Upload,
  SearchCheck,
  Loader2,
  X
} from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import StatusBadge from '../components/StatusBadge';
import ApplicationProgressTracker from '../components/ApplicationProgressTracker';
import api, { getDocumentStreamUrl } from '../services/api';
import { downloadApplicationReceiptPDF } from '../utils/pdfReceipt';

export default function ApplicationsHistoryPage() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDetails, setSelectedDetails] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [extraFile, setExtraFile] = useState(null);
  const [uploadingExtra, setUploadingExtra] = useState(false);
  const [message, setMessage] = useState('');

  const fetchApps = async () => {
    setLoading(true);
    try {
      const res = await api.get('/applications/my');
      setApplications(res.data.applications || []);
    } catch {
      setApplications([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApps();
  }, []);

  const openDetail = async (id) => {
    setDetailLoading(true);
    setMessage('');
    try {
      const res = await api.get(`/applications/${id}`);
      setSelectedDetails(res.data);
    } catch {
      setSelectedDetails(null);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleUploadExtra = async (e) => {
    e.preventDefault();
    if (!extraFile || !selectedDetails?.application?._id) return;
    setUploadingExtra(true);
    try {
      const fd = new FormData();
      fd.append('document', extraFile);
      fd.append('label', 'Farmer Requested Follow-up Document');
      await api.post(`/applications/${selectedDetails.application._id}/additional-document`, fd);
      setExtraFile(null);
      setMessage('Additional document uploaded successfully!');
      await openDetail(selectedDetails.application._id);
      await fetchApps();
    } catch (err) {
      setMessage(err.friendlyMessage || 'Failed to upload document.');
    } finally {
      setUploadingExtra(false);
    }
  };

  return (
    <DashboardLayout
      title="My Applications & History"
      subtitle="View submitted solar applications, download PDF receipts, or upload requested documents."
    >
      {loading ? (
        <div className="py-16 flex justify-center text-agri-800">
          <Loader2 className="w-8 h-8 animate-spin" />
        </div>
      ) : applications.length === 0 ? (
        <div className="bg-white rounded-3xl border border-agri-200 p-12 text-center shadow-sm">
          <ClipboardList className="w-12 h-12 text-agri-300 mx-auto mb-3" />
          <h2 className="text-xl font-bold text-slate-800">No Applications Submitted Yet</h2>
          <p className="text-sm text-slate-600 mt-1">
            Apply for PM-KUSUM, PM Surya Ghar, or State Solar schemes to track them here.
          </p>
          <Link
            to="/apply"
            className="inline-block mt-4 px-5 py-2.5 rounded-xl bg-agri-700 text-white font-bold text-sm"
          >
            Submit New Application
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-agri-200 shadow-sm overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-agri-50 border-b border-agri-200 text-xs uppercase text-agri-900">
                  <th className="py-3.5 px-4 font-bold">Application ID</th>
                  <th className="py-3.5 px-4 font-bold">Scheme</th>
                  <th className="py-3.5 px-4 font-bold">System &amp; Capacity</th>
                  <th className="py-3.5 px-4 font-bold">Submitted</th>
                  <th className="py-3.5 px-4 font-bold">Status</th>
                  <th className="py-3.5 px-4 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {applications.map((app) => (
                  <tr key={app._id} className="hover:bg-agri-50/30">
                    <td className="py-4 px-4 font-extrabold text-agri-900">{app.applicationId}</td>
                    <td className="py-4 px-4 font-medium text-slate-800">{app.schemeName}</td>
                    <td className="py-4 px-4 text-slate-600">
                      {app.solarDetails?.systemType} ({app.solarDetails?.estimatedCapacity})
                    </td>
                    <td className="py-4 px-4 text-slate-600">
                      {new Date(app.submittedAt).toLocaleDateString('en-IN')}
                    </td>
                    <td className="py-4 px-4">
                      <StatusBadge status={app.status} />
                    </td>
                    <td className="py-4 px-4 text-right space-x-2 whitespace-nowrap">
                      <button
                        onClick={() => openDetail(app._id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-agri-100 text-agri-900 text-xs font-bold hover:bg-agri-200"
                      >
                        <Eye className="w-3.5 h-3.5" /> Details
                      </button>
                      <Link
                        to={`/track/${app.applicationId}`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-sunlight-200 text-agri-900 text-xs font-bold hover:bg-sunlight-300"
                      >
                        <SearchCheck className="w-3.5 h-3.5" /> Track
                      </Link>
                      <button
                        onClick={() => downloadApplicationReceiptPDF(app)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 text-xs font-bold hover:bg-slate-50"
                      >
                        <Download className="w-3.5 h-3.5" /> PDF
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Selected Application Detailed View */}
          {detailLoading && (
            <div className="p-8 text-center">
              <Loader2 className="w-6 h-6 animate-spin mx-auto text-agri-700" />
            </div>
          )}

          {selectedDetails && !detailLoading && (
            <div className="bg-white rounded-3xl border-2 border-agri-300 p-6 sm:p-8 shadow-md space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <span className="text-xs font-bold uppercase text-agri-700">
                    Application Details
                  </span>
                  <h2 className="text-2xl font-extrabold text-agri-900">
                    {selectedDetails.application.applicationId} — {selectedDetails.application.schemeName}
                  </h2>
                </div>
                <div className="flex items-center gap-2 no-print">
                  <button
                    onClick={() => downloadApplicationReceiptPDF(selectedDetails.application)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sunlight-300 text-agri-900 text-xs font-bold"
                  >
                    <Download className="w-4 h-4" /> Download PDF
                  </button>
                  <button
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 text-slate-700 text-xs font-bold"
                  >
                    <Printer className="w-4 h-4" /> Print
                  </button>
                  <button
                    onClick={() => setSelectedDetails(null)}
                    className="p-2 rounded-xl text-slate-500 hover:bg-slate-100"
                    aria-label="Close details"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <ApplicationProgressTracker
                currentStage={selectedDetails.application.stageIndex}
                status={selectedDetails.application.status}
              />

              {selectedDetails.application.status === 'Documents Requested' && (
                <form
                  onSubmit={handleUploadExtra}
                  className="p-4 rounded-2xl bg-orange-50 border border-orange-300 space-y-3"
                >
                  <p className="text-sm font-bold text-orange-900">
                    Additional Documents Requested by Nodal Officer:
                  </p>
                  <p className="text-xs text-orange-800">
                    {selectedDetails.application.verificationRemarks}
                  </p>
                  <div className="flex flex-wrap items-center gap-3">
                    <input
                      type="file"
                      onChange={(e) => setExtraFile(e.target.files?.[0] || null)}
                      className="text-xs"
                      required
                    />
                    <button
                      type="submit"
                      disabled={uploadingExtra}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-agri-700 text-white text-xs font-bold"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      {uploadingExtra ? 'Uploading...' : 'Upload Requested Document'}
                    </button>
                  </div>
                </form>
              )}

              {message && (
                <div className="p-3 rounded-xl bg-agri-50 border border-agri-200 text-sm text-agri-900 font-semibold">
                  {message}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-sm">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                  <h3 className="font-bold text-agri-900 mb-2">Agricultural &amp; Solar Info</h3>
                  <p><strong>Survey No:</strong> {selectedDetails.application.agriculturalInfo.surveyNumber}</p>
                  <p><strong>Total Land:</strong> {selectedDetails.application.agriculturalInfo.totalAgriculturalLand}</p>
                  <p><strong>Farming Type:</strong> {selectedDetails.application.agriculturalInfo.typeOfFarming}</p>
                  <p><strong>System Type:</strong> {selectedDetails.application.solarDetails.systemType}</p>
                  <p><strong>Estimated Capacity:</strong> {selectedDetails.application.solarDetails.estimatedCapacity}</p>
                  <p><strong>Location:</strong> {selectedDetails.application.solarDetails.installationLocation}</p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <h3 className="font-bold text-agri-900 mb-2">Uploaded Documents</h3>
                  <ul className="space-y-2">
                    {(selectedDetails.documents || []).map((doc) => (
                      <li key={doc._id} className="flex items-center justify-between gap-2 text-xs">
                        <div>
                          <p className="font-bold text-slate-800">{doc.label}</p>
                          <p className="text-slate-500">{doc.originalName}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <StatusBadge status={doc.verificationStatus} />
                          <a
                            href={getDocumentStreamUrl(doc._id)}
                            target="_blank"
                            rel="noreferrer"
                            className="text-agri-700 font-bold hover:underline"
                          >
                            View
                          </a>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
