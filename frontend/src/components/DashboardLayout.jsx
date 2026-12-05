import React, { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Sun,
  FilePlus2,
  ClipboardList,
  SearchCheck,
  Activity,
  Bell,
  UserCog,
  HelpCircle,
  LogOut,
  Menu,
  X,
  Sprout,
  ShieldCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function DashboardLayout({ children, title, subtitle }) {
  const { user, unreadCount, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const isAdmin = user?.role === 'admin';

  const farmerNav = [
    { to: '/dashboard', label: 'Dashboard Overview', icon: LayoutDashboard, end: true },
    { to: '/schemes', label: 'Solar Schemes', icon: Sun },
    { to: '/apply', label: 'Apply for Scheme', icon: FilePlus2 },
    { to: '/my-applications', label: 'My Applications', icon: ClipboardList },
    { to: '/track', label: 'Track Status', icon: SearchCheck },
    { to: '/monitoring', label: 'Solar Monitoring', icon: Activity },
    { to: '/notifications', label: 'Notifications', icon: Bell, badge: unreadCount },
    { to: '/profile', label: 'Profile & Password', icon: UserCog },
    { to: '/contact', label: 'Help & Support', icon: HelpCircle }
  ];

  const linkClass = ({ isActive }) =>
    `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
      isActive
        ? 'bg-agri-700 text-white shadow-sm'
        : 'text-slate-700 hover:bg-agri-50 hover:text-agri-800'
    }`;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Header */}
      <header className="no-print sticky top-0 z-30 bg-white border-b border-agri-200 px-4 sm:px-6 h-16 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          {!isAdmin && (
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 rounded-lg text-slate-700 hover:bg-agri-50"
              aria-label="Toggle dashboard sidebar"
            >
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          )}
          <Link to="/" className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-agri-700 flex items-center justify-center">
              {isAdmin ? (
                <ShieldCheck className="w-5 h-5 text-sunlight-300" />
              ) : (
                <Sprout className="w-5 h-5 text-sunlight-300" />
              )}
            </div>
            <div>
              <span className="font-bold text-agri-900 text-sm sm:text-base block leading-tight">
                {isAdmin ? 'SolarKisan Nodal Admin' : 'SolarKisan Farmer Portal'}
              </span>
              <span className="text-[11px] text-agri-700 hidden sm:block">
                Government Solar Scheme Awareness &amp; Monitoring
              </span>
            </div>
          </Link>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="hidden sm:inline-block text-xs font-semibold text-agri-700 hover:text-agri-900 px-3 py-1.5 rounded-lg bg-agri-50"
          >
            Public Home
          </Link>
          {!isAdmin && (
            <Link
              to="/notifications"
              className="relative p-2 rounded-xl text-slate-600 hover:bg-agri-50 hover:text-agri-800"
              aria-label="Notifications"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-0.5 right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </Link>
          )}
          <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
            <div className="w-8 h-8 rounded-full bg-sunlight-200 text-agri-900 font-bold text-xs flex items-center justify-center border border-sunlight-400">
              {user?.fullName?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className="hidden md:block text-left leading-tight">
              <p className="text-xs font-bold text-slate-800 max-w-[130px] truncate">{user?.fullName}</p>
              <p className="text-[11px] text-agri-700 capitalize">{user?.role}</p>
            </div>
            <button
              onClick={handleLogout}
              className="p-2 rounded-lg text-slate-500 hover:text-red-700 hover:bg-red-50"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 flex relative">
        {/* Farmer Sidebar */}
        {!isAdmin && (
          <>
            {sidebarOpen && (
              <div
                onClick={() => setSidebarOpen(false)}
                className="fixed inset-0 bg-black/40 z-20 lg:hidden"
              />
            )}
            <aside
              className={`no-print fixed lg:static inset-y-0 left-0 z-30 w-64 bg-white border-r border-agri-200 p-4 flex flex-col justify-between transition-transform duration-200 ${
                sidebarOpen ? 'translate-x-0 top-16' : '-translate-x-full lg:translate-x-0'
              }`}
            >
              <nav className="space-y-1" aria-label="Farmer dashboard menu">
                {farmerNav.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      onClick={() => setSidebarOpen(false)}
                      className={linkClass}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="w-4 h-4 shrink-0" />
                        <span>{item.label}</span>
                      </span>
                      {item.badge > 0 && (
                        <span className="px-2 py-0.5 text-[11px] font-bold rounded-full bg-sunlight-300 text-agri-900">
                          {item.badge}
                        </span>
                      )}
                    </NavLink>
                  );
                })}
              </nav>

              <div className="mt-6 p-3.5 rounded-2xl bg-gradient-to-br from-agri-50 to-sunlight-50 border border-agri-200">
                <p className="text-xs font-bold text-agri-900 mb-1">Need Assistance?</p>
                <p className="text-[11px] text-slate-600 mb-2">
                  Read step-by-step solar guides or contact rural support.
                </p>
                <Link
                  to="/awareness"
                  className="block text-center text-xs font-semibold py-1.5 rounded-lg bg-agri-700 text-white hover:bg-agri-800"
                >
                  Open Awareness Guide
                </Link>
              </div>
            </aside>
          </>
        )}

        {/* Main Content Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {(title || subtitle) && (
            <div className="mb-6">
              {title && <h1 className="text-2xl sm:text-3xl font-extrabold text-agri-900">{title}</h1>}
              {subtitle && <p className="text-sm sm:text-base text-slate-600 mt-1">{subtitle}</p>}
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
