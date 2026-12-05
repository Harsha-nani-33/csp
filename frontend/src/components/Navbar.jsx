import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Sun,
  Sprout,
  Bell,
  Menu,
  X,
  User,
  LogOut,
  ShieldCheck,
  LayoutDashboard
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, unreadCount, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? 'bg-agri-700 text-white shadow-sm'
        : 'text-slate-700 hover:bg-agri-50 hover:text-agri-800'
    }`;

  return (
    <header className="no-print sticky top-0 z-40 bg-white border-b border-agri-200 shadow-sm">
      {/* Official Government-style Top Utility Strip */}
      <div className="bg-agri-900 text-sunlight-100 text-xs py-1.5 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sprout className="w-3.5 h-3.5 text-sunlight-300" />
            <span>
              Government Solar Scheme Awareness and Monitoring Application — Rural &amp; Farmer Renewable Energy Portal
            </span>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/track" className="hover:text-sunlight-300 underline underline-offset-2">
              Track Application Status
            </Link>
            <Link to="/admin/login" className="flex items-center gap-1 hover:text-sunlight-300">
              <ShieldCheck className="w-3.5 h-3.5" />
              Admin Portal
            </Link>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-agri-700 to-agri-600 flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
              <Sun className="w-6 h-6 text-sunlight-300" />
            </div>
            <div className="leading-tight">
              <span className="block text-sm sm:text-base font-extrabold text-agri-900 tracking-tight">
                SolarKisan Portal
              </span>
              <span className="hidden sm:block text-[11px] font-medium text-agri-700">
                Govt. Solar Scheme &amp; Monitoring
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/about" className={navLinkClass}>
              About Us
            </NavLink>
            <NavLink to="/schemes" className={navLinkClass}>
              Solar Schemes
            </NavLink>
            <NavLink to="/#how-to-apply" className="px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-agri-50 hover:text-agri-800">
              How to Apply
            </NavLink>
            <NavLink to="/awareness" className={navLinkClass}>
              Awareness
            </NavLink>
            <NavLink to="/contact" className={navLinkClass}>
              Contact Us
            </NavLink>
          </nav>

          {/* Right Auth / Profile Controls */}
          <div className="hidden lg:flex items-center gap-2.5">
            {user ? (
              <>
                {user.role === 'farmer' && (
                  <Link
                    to="/notifications"
                    aria-label="Notifications"
                    className="relative p-2 rounded-lg text-slate-600 hover:bg-agri-50 hover:text-agri-800"
                  >
                    <Bell className="w-5 h-5" />
                    {unreadCount > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center">
                        {unreadCount > 9 ? '9+' : unreadCount}
                      </span>
                    )}
                  </Link>
                )}
                <Link
                  to={user.role === 'admin' ? '/admin' : '/dashboard'}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-agri-700 text-white text-sm font-semibold hover:bg-agri-800 transition-colors shadow-sm"
                >
                  <LayoutDashboard className="w-4 h-4 text-sunlight-300" />
                  <span>{user.role === 'admin' ? 'Admin Panel' : 'Dashboard'}</span>
                </Link>
                <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
                  <Link
                    to={user.role === 'admin' ? '/admin' : '/profile'}
                    className="flex items-center gap-1.5 text-sm font-medium text-slate-700 hover:text-agri-800"
                  >
                    <User className="w-4 h-4 text-agri-700" />
                    <span className="max-w-[110px] truncate">{user.fullName}</span>
                  </Link>
                  <button
                    onClick={handleLogout}
                    title="Logout"
                    className="p-2 rounded-lg text-slate-500 hover:text-red-700 hover:bg-red-50 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-agri-800 border border-agri-300 hover:bg-agri-50 transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 rounded-xl text-sm font-semibold bg-sunlight-400 text-agri-900 hover:bg-sunlight-300 shadow-sm transition-colors"
                >
                  Register
                </Link>
              </>
            )}
          </div>

          {/* Mobile Hamburger */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-2 rounded-lg text-slate-700 hover:bg-agri-50"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {mobileOpen && (
        <div className="lg:hidden bg-white border-t border-agri-100 px-4 py-3 space-y-1.5 shadow-lg">
          <NavLink to="/" end onClick={() => setMobileOpen(false)} className={`block ${navLinkClass({ isActive: false })}`}>
            Home
          </NavLink>
          <NavLink to="/about" onClick={() => setMobileOpen(false)} className={`block ${navLinkClass({ isActive: false })}`}>
            About Us
          </NavLink>
          <NavLink to="/schemes" onClick={() => setMobileOpen(false)} className={`block ${navLinkClass({ isActive: false })}`}>
            Solar Schemes
          </NavLink>
          <a href="/#how-to-apply" onClick={() => setMobileOpen(false)} className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-agri-50">
            How to Apply
          </a>
          <NavLink to="/awareness" onClick={() => setMobileOpen(false)} className={`block ${navLinkClass({ isActive: false })}`}>
            Awareness
          </NavLink>
          <NavLink to="/track" onClick={() => setMobileOpen(false)} className={`block ${navLinkClass({ isActive: false })}`}>
            Track Status
          </NavLink>
          <NavLink to="/contact" onClick={() => setMobileOpen(false)} className={`block ${navLinkClass({ isActive: false })}`}>
            Contact Us
          </NavLink>

          <div className="pt-2 border-t border-slate-200 flex flex-col gap-2">
            {user ? (
              <>
                <Link
                  to={user.role === 'admin' ? '/admin' : '/dashboard'}
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center py-2.5 rounded-xl bg-agri-700 text-white font-semibold text-sm"
                >
                  Open {user.role === 'admin' ? 'Admin Panel' : 'Farmer Dashboard'}
                </Link>
                <button
                  onClick={handleLogout}
                  className="w-full text-center py-2 rounded-xl border border-red-200 text-red-700 font-semibold text-sm"
                >
                  Logout ({user.fullName})
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="text-center py-2.5 rounded-xl border border-agri-300 text-agri-800 font-semibold text-sm"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="text-center py-2.5 rounded-xl bg-sunlight-400 text-agri-900 font-semibold text-sm"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
