import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { LogIn, Sprout, AlertCircle, Loader2, Sparkles } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || '/dashboard';

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!identifier.trim() || !password) {
      setError('Please enter your Email or Mobile Number and Password.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await login({ identifier, password, expectedRole: 'farmer' });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.friendlyMessage || 'Invalid login credentials.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = () => {
    setIdentifier('ramesh.patel@demo.gov.in');
    setPassword('Farmer@123');
    setError('');
  };

  return (
    <div className="min-h-screen flex flex-col bg-agri-50">
      <Navbar />

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full bg-white rounded-3xl border border-agri-200 shadow-lg overflow-hidden">
          <div className="bg-gradient-to-r from-agri-800 to-agri-700 text-white p-6 text-center">
            <div className="w-12 h-12 rounded-2xl bg-sunlight-300 text-agri-900 flex items-center justify-center mx-auto mb-3">
              <Sprout className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-extrabold">Farmer Login</h1>
            <p className="text-sm text-agri-100 mt-1">
              Access your solar applications, notifications &amp; energy monitor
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
              <label className="block text-sm font-bold text-slate-800 mb-1">
                Email Address or 10-Digit Mobile Number
              </label>
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="ramesh.patel@demo.gov.in or 9876543210"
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
                placeholder="Enter your password"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-agri-700 text-white font-bold text-sm hover:bg-agri-800 flex items-center justify-center gap-2 shadow-sm disabled:opacity-60"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" />}
              <span>{loading ? 'Signing In...' : 'Login to Farmer Dashboard'}</span>
            </button>

            {/* Demo Farmer Helper */}
            <div className="p-4 rounded-2xl bg-sunlight-50 border border-sunlight-300 text-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-agri-900 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-amber-600" /> Demo Farmer Account
                </span>
                <button
                  type="button"
                  onClick={fillDemo}
                  className="px-2.5 py-1 rounded-lg bg-sunlight-300 text-agri-900 font-bold hover:bg-sunlight-200"
                >
                  Auto-Fill Demo
                </button>
              </div>
              <p className="text-slate-700">
                Email: <code>ramesh.patel@demo.gov.in</code> | Password: <code>Farmer@123</code>
              </p>
            </div>

            <div className="text-center text-sm text-slate-600 space-y-1.5 pt-2 border-t border-slate-100">
              <p>
                New farmer?{' '}
                <Link to="/register" className="text-agri-800 font-bold hover:underline">
                  Create Farmer Account
                </Link>
              </p>
              <p className="text-xs">
                Government Nodal Officer?{' '}
                <Link to="/admin/login" className="text-slate-800 font-semibold underline">
                  Go to Admin Portal Login
                </Link>
              </p>
            </div>
          </form>
        </div>
      </main>

      <Footer />
    </div>
  );
}
