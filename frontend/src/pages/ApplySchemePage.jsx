import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  FilePlus2,
  Upload,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  Send,
  Download,
  Printer,
  SearchCheck,
  Loader2
} from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import ConfirmModal from '../components/ConfirmModal';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { downloadApplicationReceiptPDF } from '../utils/pdfReceipt';

const INITIAL_DOCS = {
  identityProof: null,
  landOwnershipDocument: null,
  addressProof: null,
  bankPassbook: null,
  farmerRegistrationCertificate: null
};

export default function ApplySchemePage() {
  const { user, profile, refreshNotificationsCount } = useAuth();
  const [searchParams] = useSearchParams();

  const preselectedScheme = searchParams.get('scheme') || '';
  const preselectedSchemeId = searchParams.get('schemeId') || '';

  const [schemes, setSchemes] = useState([]);
  const [selectedSchemeId, setSelectedSchemeId] = useState(preselectedSchemeId);
  const [schemeName, setSchemeName] = useState(preselectedScheme);

  const [personalInfo, setPersonalInfo] = useState({
    farmerName: user?.fullName || '',
    mobile: user?.mobile || '',
    email: user?.email || '',
    address: profile?.address || '',
    state: profile?.state || '',
    district: profile?.district || '',
    village: profile?.village || ''
  });

  const [agriculturalInfo, setAgriculturalInfo] = useState({
    landOwnershipDetails: profile?.landOwnershipDetails || 'Self-Owned Agricultural Land',
    surveyNumber: '',
    totalAgriculturalLand: profile?.totalLandAcres ? `${profile.totalLandAcres} Acres` : '',
    typeOfFarming: '',
    irrigationRequirements: ''
  });

  const [solarDetails, setSolarDetails] = useState({
    systemType: 'Solar Water Pump',
    solarWaterPumpDetails: '',
    solarPanelInstallationDetails: '',
    agriculturalSolarPowerRequirements: '',
    estimatedCapacity: '',
    installationLocation: ''
  });

  const [docs, setDocs] = useState(INITIAL_DOCS);
  const [error, setError] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submittedResult, setSubmittedResult] = useState(null);

  useEffect(() => {
    api
      .get('/schemes')
      .then((res) => {
        const list = res.data.schemes || [];
        setSchemes(list);
        if (!schemeName && list.length > 0) {
          setSelectedSchemeId(list[0]._id);
          setSchemeName(list[0].shortTitle);
        } else if (preselectedScheme && list.length > 0) {
          const match = list.find(
            (s) => s.shortTitle === preselectedScheme || s._id === preselectedSchemeId
          );
          if (match) {
            setSelectedSchemeId(match._id);
            setSchemeName(match.shortTitle);
          }
        }
      })
      .catch(() => {});
  }, [preselectedScheme, preselectedSchemeId, schemeName]);

  const handleSchemeSelect = (e) => {
    const id = e.target.value;
    setSelectedSchemeId(id);
    const found = schemes.find((s) => s._id === id);
    setSchemeName(found ? found.shortTitle : '');
  };

  const handleFileChange = (key, file) => {
    setDocs((prev) => ({ ...prev, [key]: file || null }));
    setError('');
  };

  const validateBeforeConfirm = (e) => {
    e.preventDefault();
    setError('');

    if (!schemeName) return setError('Please select a Government Solar Scheme.');
    for (const key of ['farmerName', 'mobile', 'email', 'address', 'state', 'district', 'village']) {
      if (!personalInfo[key]?.trim()) {
        return setError(`Please complete Personal Information (${key}).`);
      }
    }
    if (!/^[6-9]\d{9}$/.test(personalInfo.mobile.replace(/\D/g, ''))) {
      return setError('Please enter a valid 10-digit mobile number.');
    }
    for (const key of [
      'landOwnershipDetails',
      'surveyNumber',
      'totalAgriculturalLand',
      'typeOfFarming',
      'irrigationRequirements'
    ]) {
      if (!agriculturalInfo[key]?.trim()) {
        return setError(`Please complete Agricultural Information (${key}).`);
      }
    }
    for (const key of [
      'systemType',
      'agriculturalSolarPowerRequirements',
      'estimatedCapacity',
      'installationLocation'
    ]) {
      if (!solarDetails[key]?.trim()) {
        return setError(`Please complete Solar Installation Details (${key}).`);
      }
    }
    if (!docs.identityProof || !docs.landOwnershipDocument || !docs.addressProof || !docs.bankPassbook) {
      return setError(
        'Please upload all 4 mandatory documents: Identity Proof, Land Ownership Document, Address Proof, and Bank Passbook.'
      );
    }

    setConfirmOpen(true);
  };

  const handleConfirmedSubmit = async () => {
    setSubmitting(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('schemeId', selectedSchemeId);
      formData.append('schemeName', schemeName);
      formData.append('personalInfo', JSON.stringify(personalInfo));
      formData.append('agriculturalInfo', JSON.stringify(agriculturalInfo));
      formData.append('solarDetails', JSON.stringify(solarDetails));

      Object.entries(docs).forEach(([key, file]) => {
        if (file) formData.append(key, file);
      });

      const res = await api.post('/applications', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setConfirmOpen(false);
      setSubmittedResult(res.data);
      refreshNotificationsCount();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setConfirmOpen(false);
      setError(err.friendlyMessage || 'Failed to submit application. Please verify all inputs.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setAgriculturalInfo({
      landOwnershipDetails: profile?.landOwnershipDetails || '',
      surveyNumber: '',
      totalAgriculturalLand: '',
      typeOfFarming: '',
      irrigationRequirements: ''
    });
    setSolarDetails({
      systemType: 'Solar Water Pump',
      solarWaterPumpDetails: '',
      solarPanelInstallationDetails: '',
      agriculturalSolarPowerRequirements: '',
      estimatedCapacity: '',
      installationLocation: ''
    });
    setDocs(INITIAL_DOCS);
    setError('');
  };

  if (submittedResult) {
    const app = submittedResult.application;
    return (
      <DashboardLayout
        title="Application Confirmation"
        subtitle="Your solar subsidy application is securely saved in our database."
      >
        <div className="max-w-3xl mx-auto bg-white rounded-3xl border-2 border-agri-300 shadow-lg overflow-hidden">
          <div className="bg-agri-700 text-white p-6 sm:p-8 text-center">
            <CheckCircle2 className="w-14 h-14 text-sunlight-300 mx-auto mb-3" />
            <h2 className="text-2xl font-extrabold">
              Your Solar Scheme Application Has Been Submitted Successfully!
            </h2>
            <p className="text-sm text-agri-100 mt-1">
              Keep your Application ID safe for tracking verification and installation progress.
            </p>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            <div className="p-5 rounded-2xl bg-sunlight-50 border border-sunlight-300 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase text-amber-800">
                  Generated Application Reference ID
                </p>
                <p className="text-2xl sm:text-3xl font-extrabold text-agri-900 tracking-wide">
                  {app.applicationId}
                </p>
              </div>
              <div className="text-left sm:text-right">
                <p className="text-xs font-semibold text-slate-600">Submission Date</p>
                <p className="text-sm font-bold text-slate-900">
                  {new Date(app.submittedAt).toLocaleString('en-IN')}
                </p>
                <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full bg-agri-100 text-agri-800 text-xs font-bold">
                  Status: {app.status}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                <p className="text-xs font-bold uppercase text-agri-800">Applicant &amp; Scheme</p>
                <p><strong>Scheme:</strong> {app.schemeName}</p>
                <p><strong>Farmer:</strong> {app.personalInfo.farmerName}</p>
                <p><strong>Village/Dist:</strong> {app.personalInfo.village}, {app.personalInfo.district}</p>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                <p className="text-xs font-bold uppercase text-agri-800">Solar System Details</p>
                <p><strong>System Type:</strong> {app.solarDetails.systemType}</p>
                <p><strong>Capacity:</strong> {app.solarDetails.estimatedCapacity}</p>
                <p><strong>Survey No:</strong> {app.agriculturalInfo.surveyNumber}</p>
              </div>
            </div>

            <div className="no-print flex flex-wrap items-center gap-3 pt-2">
              <Link
                to={`/track/${app.applicationId}`}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-agri-700 text-white font-bold text-sm hover:bg-agri-800"
              >
                <SearchCheck className="w-4 h-4" /> View Application Status
              </Link>
              <button
                type="button"
                onClick={() => downloadApplicationReceiptPDF(app)}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-sunlight-300 text-agri-900 font-bold text-sm hover:bg-sunlight-200"
              >
                <Download className="w-4 h-4" /> Download Receipt (PDF)
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-xl border border-slate-300 text-slate-700 font-bold text-sm hover:bg-slate-50"
              >
                <Printer className="w-4 h-4" /> Print Details
              </button>
              <Link
                to="/dashboard"
                className="ml-auto text-sm font-bold text-agri-700 hover:underline"
              >
                Back to Dashboard
              </Link>
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title="Solar Scheme Online Application Form"
      subtitle="Complete all sections and upload clear scanned copies or photos of your required documents."
    >
      <form onSubmit={validateBeforeConfirm} className="space-y-6 max-w-4xl">
        {error && (
          <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-sm flex items-start gap-2.5">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Scheme Selection */}
        <section className="bg-white rounded-3xl border border-agri-200 p-6 shadow-sm">
          <h2 className="text-lg font-extrabold text-agri-900 mb-3 flex items-center gap-2">
            <FilePlus2 className="w-5 h-5 text-agri-700" /> Select Government Solar Scheme
          </h2>
          <select
            value={selectedSchemeId}
            onChange={handleSchemeSelect}
            className="w-full px-4 py-3 rounded-xl border border-agri-300 bg-agri-50/40 font-semibold text-sm text-agri-900"
          >
            {schemes.map((s) => (
              <option key={s._id} value={s._id}>
                {s.shortTitle} ({s.level} Scheme)
              </option>
            ))}
          </select>
        </section>

        {/* 1. Personal Information */}
        <section className="bg-white rounded-3xl border border-agri-200 p-6 shadow-sm space-y-4">
          <h2 className="text-lg font-extrabold text-agri-900 border-b border-agri-100 pb-2">
            1. Personal Information
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Farmer Name *</label>
              <input
                type="text"
                value={personalInfo.farmerName}
                onChange={(e) => setPersonalInfo({ ...personalInfo, farmerName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Mobile Number *</label>
              <input
                type="tel"
                maxLength={10}
                value={personalInfo.mobile}
                onChange={(e) => setPersonalInfo({ ...personalInfo, mobile: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Email *</label>
              <input
                type="email"
                value={personalInfo.email}
                onChange={(e) => setPersonalInfo({ ...personalInfo, email: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">State *</label>
              <input
                type="text"
                value={personalInfo.state}
                onChange={(e) => setPersonalInfo({ ...personalInfo, state: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">District *</label>
              <input
                type="text"
                value={personalInfo.district}
                onChange={(e) => setPersonalInfo({ ...personalInfo, district: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Village *</label>
              <input
                type="text"
                value={personalInfo.village}
                onChange={(e) => setPersonalInfo({ ...personalInfo, village: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                required
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">Full Address *</label>
              <input
                type="text"
                value={personalInfo.address}
                onChange={(e) => setPersonalInfo({ ...personalInfo, address: e.target.value })}
                placeholder="Plot / House No., Gram Panchayat Road"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                required
              />
            </div>
          </div>
        </section>

        {/* 2. Agricultural Information */}
        <section className="bg-white rounded-3xl border border-agri-200 p-6 shadow-sm space-y-4">
          <h2 className="text-lg font-extrabold text-agri-900 border-b border-agri-100 pb-2">
            2. Agricultural Information
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Land Ownership Details *
              </label>
              <input
                type="text"
                value={agriculturalInfo.landOwnershipDetails}
                onChange={(e) =>
                  setAgriculturalInfo({ ...agriculturalInfo, landOwnershipDetails: e.target.value })
                }
                placeholder="e.g. Self-Owned 7/12 Extract"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Survey / Gat / Khasra Number *
              </label>
              <input
                type="text"
                value={agriculturalInfo.surveyNumber}
                onChange={(e) =>
                  setAgriculturalInfo({ ...agriculturalInfo, surveyNumber: e.target.value })
                }
                placeholder="e.g. SY-214/B"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Total Agricultural Land *
              </label>
              <input
                type="text"
                value={agriculturalInfo.totalAgriculturalLand}
                onChange={(e) =>
                  setAgriculturalInfo({ ...agriculturalInfo, totalAgriculturalLand: e.target.value })
                }
                placeholder="e.g. 4.5 Acres"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Type of Farming *</label>
              <input
                type="text"
                value={agriculturalInfo.typeOfFarming}
                onChange={(e) =>
                  setAgriculturalInfo({ ...agriculturalInfo, typeOfFarming: e.target.value })
                }
                placeholder="e.g. Wheat, Cotton & Vegetables"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                required
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Irrigation Requirements *
              </label>
              <input
                type="text"
                value={agriculturalInfo.irrigationRequirements}
                onChange={(e) =>
                  setAgriculturalInfo({
                    ...agriculturalInfo,
                    irrigationRequirements: e.target.value
                  })
                }
                placeholder="e.g. 5 hours daily drip irrigation from 120 ft borewell"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                required
              />
            </div>
          </div>
        </section>

        {/* 3. Solar Installation Details */}
        <section className="bg-white rounded-3xl border border-agri-200 p-6 shadow-sm space-y-4">
          <h2 className="text-lg font-extrabold text-agri-900 border-b border-agri-100 pb-2">
            3. Solar Installation Details
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Type of Solar System Required *
              </label>
              <select
                value={solarDetails.systemType}
                onChange={(e) => setSolarDetails({ ...solarDetails, systemType: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option value="Solar Water Pump">Solar Water Pump</option>
                <option value="Solar Panel Installation (Rooftop)">
                  Solar Panel Installation (Rooftop)
                </option>
                <option value="Agricultural Solar Power Plant">Agricultural Solar Power Plant</option>
                <option value="Hybrid Solar System">Hybrid Solar System</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Estimated Capacity Required (kW / HP) *
              </label>
              <input
                type="text"
                value={solarDetails.estimatedCapacity}
                onChange={(e) =>
                  setSolarDetails({ ...solarDetails, estimatedCapacity: e.target.value })
                }
                placeholder="e.g. 5 HP / 4.8 kW or 3 kW"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Solar Water Pump Details (if applicable)
              </label>
              <input
                type="text"
                value={solarDetails.solarWaterPumpDetails}
                onChange={(e) =>
                  setSolarDetails({ ...solarDetails, solarWaterPumpDetails: e.target.value })
                }
                placeholder="e.g. 5 HP DC Submersible Pump"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Solar Panel Installation Details
              </label>
              <input
                type="text"
                value={solarDetails.solarPanelInstallationDetails}
                onChange={(e) =>
                  setSolarDetails({
                    ...solarDetails,
                    solarPanelInstallationDetails: e.target.value
                  })
                }
                placeholder="e.g. Ground-mounted / Concrete rooftop"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Agricultural Solar Power Requirements *
              </label>
              <input
                type="text"
                value={solarDetails.agriculturalSolarPowerRequirements}
                onChange={(e) =>
                  setSolarDetails({
                    ...solarDetails,
                    agriculturalSolarPowerRequirements: e.target.value
                  })
                }
                placeholder="e.g. Borewell irrigation & farmhouse power"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Installation Location *
              </label>
              <input
                type="text"
                value={solarDetails.installationLocation}
                onChange={(e) =>
                  setSolarDetails({ ...solarDetails, installationLocation: e.target.value })
                }
                placeholder="e.g. East Field Borewell / Farmhouse Roof"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                required
              />
            </div>
          </div>
        </section>

        {/* 4. Document Upload */}
        <section className="bg-white rounded-3xl border border-agri-200 p-6 shadow-sm space-y-4">
          <div className="border-b border-agri-100 pb-2">
            <h2 className="text-lg font-extrabold text-agri-900 flex items-center gap-2">
              <Upload className="w-5 h-5 text-agri-700" /> 4. Document Upload (PDF, JPG, PNG up to 10 MB)
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { key: 'identityProof', label: 'Identity Proof (Aadhaar / Voter ID) *', required: true },
              {
                key: 'landOwnershipDocument',
                label: 'Land Ownership Document (7/12, Khatauni) *',
                required: true
              },
              { key: 'addressProof', label: 'Address Proof / Electricity Bill *', required: true },
              { key: 'bankPassbook', label: 'Bank Passbook Copy *', required: true },
              {
                key: 'farmerRegistrationCertificate',
                label: 'Farmer Registration Certificate (Optional)',
                required: false
              }
            ].map((field) => (
              <div
                key={field.key}
                className="p-4 rounded-2xl border border-dashed border-agri-300 bg-agri-50/40"
              >
                <label className="block text-xs font-bold text-agri-900 mb-2">
                  {field.label}
                </label>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,.webp,.txt"
                  onChange={(e) => handleFileChange(field.key, e.target.files?.[0])}
                  className="block w-full text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-agri-700 file:text-white file:font-semibold hover:file:bg-agri-800"
                />
                {docs[field.key] && (
                  <p className="text-[11px] text-agri-800 font-semibold mt-1.5">
                    Selected: {docs[field.key].name}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-slate-300 bg-white text-slate-700 font-bold text-sm hover:bg-slate-50"
          >
            <RotateCcw className="w-4 h-4" /> Reset Form
          </button>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-agri-700 text-white font-bold text-base hover:bg-agri-800 shadow-md disabled:opacity-60"
          >
            {submitting ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Send className="w-5 h-5 text-sunlight-300" />
            )}
            <span>Submit Application</span>
          </button>
        </div>
      </form>

      <ConfirmModal
        open={confirmOpen}
        title="Confirm Solar Scheme Submission"
        message={`Submit your application for "${schemeName}" (${solarDetails.systemType}, ${solarDetails.estimatedCapacity}) with ${Object.values(docs).filter(Boolean).length} uploaded documents?`}
        confirmText="Yes, Submit Application"
        onConfirm={handleConfirmedSubmit}
        onCancel={() => setConfirmOpen(false)}
        loading={submitting}
      />
    </DashboardLayout>
  );
}
