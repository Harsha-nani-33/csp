import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, AlertCircle, Loader2, Sparkles, Lock } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';

export default function AdminLoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await login({ identifier, password, expectedRole: 'admin' });
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.friendlyMessage || 'Admin authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemoAdmin = () => {
    setIdentifier('admin@solarportal.gov.in');
    setPassword('Admin@123');
    setError('');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-100">
      <Navbar />

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full bg-white rounded-3xl border border-agri-300 shadow-xl overflow-hidden">
          <div className="bg-agri-900 text-white p-6 text-center border-b-4 border-sunlight-400">
            <div className="w-12 h-12 rounded-2xl bg-agri-700 flex items-center justify-center mx-auto mb-3">
              <ShieldCheck className="w-7 h-7 text-sunlight-300" />
            </div>
            <h1 className="text-2xl font-extrabold">Nodal Officer Admin Login</h1>
            <p className="text-xs text-agri-200 mt-1">
              Verify applications, manage installations, publish schemes &amp; alerts
            </p>
          </div>

          <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-5">
            {error && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm flex items-start gap-2">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-sm font-bold text-slate-800 mb-1">Admin Email</label>
              <input
                type="email"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="admin@solarportal.gov.in"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-800 mb-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-agri-900 text-white font-bold text-sm hover:bg-agri-800 flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
              <span>{loading ? 'Verifying...' : 'Sign In to Admin Dashboard'}</span>
            </button>

            <div className="p-4 rounded-2xl bg-sunlight-50 border border-sunlight-300 text-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-agri-900 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-amber-600" /> Demo Admin Account
                </span>
                <button
                  type="button"
                  onClick={fillDemoAdmin}
                  className="px-2.5 py-1 rounded-lg bg-sunlight-300 text-agri-900 font-bold hover:bg-sunlight-200"
                >
                  Auto-Fill Admin
                </button>
              </div>
              <p className="text-slate-700">
                Email: <code>admin@solarportal.gov.in</code> | Password: <code>Admin@123</code>
              </p>
            </div>

            <p className="text-center text-xs text-slate-500">
              Looking for Farmer Login?{' '}
              <Link to="/login" className="text-agri-800 font-bold hover:underline">
                Switch to Farmer Login
              </Link>
            </p>
          </form>
        </div>
      </main>

      <Footer />
    </div>
  );
}
