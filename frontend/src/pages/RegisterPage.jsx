import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus, Shield, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';

const FARMER_CATEGORIES = [
  'Marginal Farmer (< 1 Hectare)',
  'Small Farmer (1 - 2 Hectare)',
  'Medium Farmer (2 - 4 Hectare)',
  'Large Farmer (> 4 Hectare)',
  'Tenant / Sharecropper',
  'Farmer Producer Organization (FPO)'
];

const INDIAN_STATES = [
  'Andhra Pradesh',
  'Bihar',
  'Chhattisgarh',
  'Gujarat',
  'Haryana',
  'Karnataka',
  'Madhya Pradesh',
  'Maharashtra',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Tamil Nadu',
  'Telangana',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
  'Other State / UT'
];

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: '',
    mobile: '',
    email: '',
    password: '',
    confirmPassword: '',
    state: 'Gujarat',
    district: '',
    village: '',
    address: '',
    aadhaarNumber: '',
    farmerCategory: FARMER_CATEGORIES[1],
    landOwnershipDetails: 'Self-Owned Agricultural Land',
    totalLandAcres: '2.5'
  });

  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const validate = () => {
    if (!form.fullName.trim()) return 'Please enter farmer full name.';
    if (!/^[6-9]\d{9}$/.test(form.mobile.replace(/\D/g, ''))) {
      return 'Please enter a valid 10-digit Indian mobile number.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      return 'Please enter a valid email address.';
    }
    if (form.password.length < 6 || !/(?=.*[A-Za-z])(?=.*\d)/.test(form.password)) {
      return 'Password must be at least 6 characters long and contain both letters and numbers.';
    }
    if (form.password !== form.confirmPassword) {
      return 'Password and Confirm Password do not match.';
    }
    if (!form.district.trim() || !form.village.trim()) {
      return 'Please enter your District and Village name.';
    }
    if (form.aadhaarNumber.replace(/\D/g, '').length !== 12) {
      return 'Aadhaar number must be exactly 12 digits.';
    }
    if (!form.landOwnershipDetails.trim()) {
      return 'Please enter your land ownership details.';
    }
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErr = validate();
    if (validationErr) {
      setError(validationErr);
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      await register({
        fullName: form.fullName,
        mobile: form.mobile,
        email: form.email,
        password: form.password,
        state: form.state,
        district: form.district,
        village: form.village,
        address: form.address,
        aadhaarNumber: form.aadhaarNumber,
        farmerCategory: form.farmerCategory,
        landOwnershipDetails: form.landOwnershipDetails,
        totalLandAcres: form.totalLandAcres
      });
      navigate('/dashboard');
    } catch (err) {
      setError(err.friendlyMessage || 'Registration failed. Please check your details.');
    } finally {
      setSubmitting(false);
    }
  };

  const maskedPreview = (() => {
    const d = form.aadhaarNumber.replace(/\D/g, '');
    if (d.length < 4) return 'XXXX-XXXX-XXXX';
    return `XXXX-XXXX-${d.slice(-4)}`;
  })();

  return (
    <div className="min-h-screen flex flex-col bg-agri-50">
      <Navbar />

      <main className="flex-1 max-w-3xl mx-auto w-full px-4 sm:px-6 py-10">
        <div className="bg-white rounded-3xl border border-agri-200 shadow-md overflow-hidden">
          <div className="bg-gradient-to-r from-agri-800 to-agri-700 text-white p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-sunlight-300 text-agri-900 flex items-center justify-center">
                <UserPlus className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl font-extrabold">Farmer Registration</h1>
                <p className="text-sm text-agri-100">
                  Create your account to apply for government solar schemes &amp; monitor status
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6" noValidate>
            {error && (
              <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm flex items-start gap-2.5">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-sm font-bold text-slate-800 mb-1">
                  Farmer&apos;s Full Name *
                </label>
                <input
                  name="fullName"
                  type="text"
                  value={form.fullName}
                  onChange={handleChange}
                  placeholder="e.g. Sureshbhai Patel"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1">
                  Mobile Number (10 Digits) *
                </label>
                <input
                  name="mobile"
                  type="tel"
                  maxLength={10}
                  value={form.mobile}
                  onChange={handleChange}
                  placeholder="9876543210"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1">
                  Email Address *
                </label>
                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="farmer@example.com"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1">
                  Password *
                </label>
                <input
                  name="password"
                  type="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Min 6 chars (letters + numbers)"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1">
                  Confirm Password *
                </label>
                <input
                  name="confirmPassword"
                  type="password"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  placeholder="Re-enter password"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1">State *</label>
                <select
                  name="state"
                  value={form.state}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                >
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1">District *</label>
                <input
                  name="district"
                  type="text"
                  value={form.district}
                  onChange={handleChange}
                  placeholder="e.g. Anand"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1">Village *</label>
                <input
                  name="village"
                  type="text"
                  value={form.village}
                  onChange={handleChange}
                  placeholder="e.g. Karamsad"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1">
                  Aadhaar Number (12 Digits) *
                </label>
                <input
                  name="aadhaarNumber"
                  type="password"
                  maxLength={12}
                  value={form.aadhaarNumber}
                  onChange={handleChange}
                  placeholder="Enter 12-digit Aadhaar"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
                  required
                />
                <p className="text-[11px] text-agri-700 mt-1 flex items-center gap-1">
                  <Shield className="w-3.5 h-3.5" /> Stored securely via hash &amp; masked display: {maskedPreview}
                </p>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1">
                  Farmer Category *
                </label>
                <select
                  name="farmerCategory"
                  value={form.farmerCategory}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                >
                  {FARMER_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1">
                  Total Agricultural Land (Acres)
                </label>
                <input
                  name="totalLandAcres"
                  type="number"
                  step="0.1"
                  min="0"
                  value={form.totalLandAcres}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-sm font-bold text-slate-800 mb-1">
                  Land Ownership Details *
                </label>
                <input
                  name="landOwnershipDetails"
                  type="text"
                  value={form.landOwnershipDetails}
                  onChange={handleChange}
                  placeholder="e.g. Self-Owned (7/12 Extract), Joint Family Holding, or Registered Lease"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
                  required
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-sm font-bold text-slate-800 mb-1">
                  Full Residential / Farm Address
                </label>
                <input
                  name="address"
                  type="text"
                  value={form.address}
                  onChange={handleChange}
                  placeholder="House/Plot number, Ward, Landmark"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-xl bg-agri-700 text-white font-bold text-base hover:bg-agri-800 shadow-md flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" /> Creating Farmer Account...
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-5 h-5" /> Register Farmer Account
                </>
              )}
            </button>

            <p className="text-center text-sm text-slate-600">
              Already registered?{' '}
              <Link to="/login" className="text-agri-800 font-bold hover:underline">
                Login to your Dashboard
              </Link>
            </p>
          </form>
        </div>
      </main>

      <Footer />
    </div>
  );
}
