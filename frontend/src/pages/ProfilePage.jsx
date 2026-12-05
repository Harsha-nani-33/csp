import React, { useState } from 'react';
import { UserCog, KeyRound, ShieldCheck, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function ProfilePage() {
  const { user, profile, updateUserState } = useAuth();

  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    mobile: user?.mobile || '',
    state: profile?.state || '',
    district: profile?.district || '',
    village: profile?.village || '',
    address: profile?.address || '',
    farmerCategory: profile?.farmerCategory || 'Small Farmer (1 - 2 Hectare)',
    landOwnershipDetails: profile?.landOwnershipDetails || '',
    totalLandAcres: profile?.totalLandAcres || 0
  });

  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [profileMsg, setProfileMsg] = useState({ type: '', text: '' });
  const [pwMsg, setPwMsg] = useState({ type: '', text: '' });
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPw, setSavingPw] = useState(false);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg({ type: '', text: '' });
    try {
      const res = await api.put('/auth/profile', form);
      updateUserState(res.data.user, res.data.profile);
      setProfileMsg({ type: 'success', text: res.data.message });
    } catch (err) {
      setProfileMsg({ type: 'error', text: err.friendlyMessage || 'Failed to update profile.' });
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPwMsg({ type: '', text: '' });
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      return setPwMsg({ type: 'error', text: 'New password and confirmation do not match.' });
    }
    setSavingPw(true);
    try {
      const res = await api.put('/auth/change-password', {
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword
      });
      setPwMsg({ type: 'success', text: res.data.message });
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setPwMsg({ type: 'error', text: err.friendlyMessage || 'Password change failed.' });
    } finally {
      setSavingPw(false);
    }
  };

  return (
    <DashboardLayout
      title="Farmer Profile & Security"
      subtitle="Keep your village, agricultural land details, and account password up to date."
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 max-w-6xl">
        {/* Profile Form */}
        <form
          onSubmit={handleProfileSave}
          className="lg:col-span-7 bg-white rounded-3xl border border-agri-200 p-6 shadow-sm space-y-4"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-lg font-extrabold text-agri-900 flex items-center gap-2">
              <UserCog className="w-5 h-5 text-agri-700" /> Personal &amp; Farm Details
            </h2>
            {profile?.aadhaarMasked && (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-agri-50 border border-agri-200 text-xs font-bold text-agri-800">
                <ShieldCheck className="w-3.5 h-3.5" /> Aadhaar: {profile.aadhaarMasked}
              </span>
            )}
          </div>

          {profileMsg.text && (
            <div
              className={`p-3 rounded-xl text-xs sm:text-sm flex items-center gap-2 ${
                profileMsg.type === 'success'
                  ? 'bg-agri-50 text-agri-900 border border-agri-200'
                  : 'bg-red-50 text-red-800 border border-red-200'
              }`}
            >
              {profileMsg.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{profileMsg.text}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
              <input
                type="text"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Mobile Number</label>
              <input
                type="tel"
                maxLength={10}
                value={form.mobile}
                onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">State</label>
              <input
                type="text"
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">District</label>
              <input
                type="text"
                value={form.district}
                onChange={(e) => setForm({ ...form, district: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Village</label>
              <input
                type="text"
                value={form.village}
                onChange={(e) => setForm({ ...form, village: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Total Land (Acres)</label>
              <input
                type="number"
                step="0.1"
                value={form.totalLandAcres}
                onChange={(e) => setForm({ ...form, totalLandAcres: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">Land Ownership Details</label>
              <input
                type="text"
                value={form.landOwnershipDetails}
                onChange={(e) => setForm({ ...form, landOwnershipDetails: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">Address</label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={savingProfile}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-agri-700 text-white font-bold text-sm hover:bg-agri-800 disabled:opacity-60"
          >
            {savingProfile && <Loader2 className="w-4 h-4 animate-spin" />}
            Save Profile Changes
          </button>
        </form>

        {/* Change Password */}
        <form
          onSubmit={handlePasswordChange}
          className="lg:col-span-5 bg-white rounded-3xl border border-agri-200 p-6 shadow-sm space-y-4 h-fit"
        >
          <h2 className="text-lg font-extrabold text-agri-900 flex items-center gap-2 border-b border-slate-100 pb-3">
            <KeyRound className="w-5 h-5 text-amber-600" /> Change Password
          </h2>

          {pwMsg.text && (
            <div
              className={`p-3 rounded-xl text-xs sm:text-sm ${
                pwMsg.type === 'success'
                  ? 'bg-agri-50 text-agri-900 border border-agri-200'
                  : 'bg-red-50 text-red-800 border border-red-200'
              }`}
            >
              {pwMsg.text}
            </div>
          )}

          <div className="space-y-3 text-sm">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Current Password</label>
              <input
                type="password"
                required
                value={pwForm.currentPassword}
                onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">New Password</label>
              <input
                type="password"
                required
                value={pwForm.newPassword}
                onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                placeholder="Min 6 chars with letters & numbers"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Confirm New Password
              </label>
              <input
                type="password"
                required
                value={pwForm.confirmPassword}
                onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={savingPw}
            className="w-full py-2.5 rounded-xl bg-sunlight-400 text-agri-900 font-bold text-sm hover:bg-sunlight-300 disabled:opacity-60"
          >
            {savingPw ? 'Updating Password...' : 'Update Password'}
          </button>
        </form>
      </div>
    </DashboardLayout>
  );
}
