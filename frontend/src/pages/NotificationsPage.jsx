import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck, Check, Loader2 } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function NotificationsPage() {
  const { refreshNotificationsCount } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data.notifications || []);
      setUnreadCount(res.data.unreadCount || 0);
      refreshNotificationsCount();
    } catch {
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  }, [refreshNotificationsCount]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const markRead = async (id) => {
    await api.patch(`/notifications/${id}/read`);
    loadNotifications();
  };

  const markAllRead = async () => {
    await api.patch('/notifications/read-all');
    loadNotifications();
  };

  const visible =
    filter === 'unread' ? notifications.filter((n) => !n.isRead) : notifications;

  return (
    <DashboardLayout
      title="Notifications & Alerts"
      subtitle="Stay updated on scheme launches, document verification, approval decisions, and maintenance reminders."
    >
      <div className="bg-white rounded-3xl border border-agri-200 p-5 sm:p-7 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-2 rounded-xl text-xs font-bold ${
                filter === 'all'
                  ? 'bg-agri-700 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              All ({notifications.length})
            </button>
            <button
              onClick={() => setFilter('unread')}
              className={`px-4 py-2 rounded-xl text-xs font-bold ${
                filter === 'unread'
                  ? 'bg-sunlight-400 text-agri-900'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Unread ({unreadCount})
            </button>
          </div>

          {unreadCount > 0 && (
            <button
              onClick={markAllRead}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-agri-300 text-agri-800 text-xs font-bold hover:bg-agri-50"
            >
              <CheckCheck className="w-4 h-4" /> Mark All Read
            </button>
          )}
        </div>

        {loading ? (
          <div className="py-12 flex justify-center text-agri-700">
            <Loader2 className="w-7 h-7 animate-spin" />
          </div>
        ) : visible.length === 0 ? (
          <div className="py-12 text-center text-slate-500">
            <Bell className="w-10 h-10 mx-auto text-slate-300 mb-2" />
            <p className="font-semibold">No notifications in this view.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {visible.map((n) => (
              <div
                key={n._id}
                className={`p-4 sm:p-5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  n.isRead
                    ? 'bg-white border-slate-200'
                    : 'bg-sunlight-50 border-sunlight-300 shadow-sm'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {!n.isRead && (
                      <span className="w-2.5 h-2.5 rounded-full bg-agri-600" title="Unread" />
                    )}
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-agri-100 text-agri-800">
                      {n.type}
                    </span>
                    <span className="text-xs text-slate-500">
                      {new Date(n.createdAt).toLocaleString('en-IN')}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900">{n.title}</h3>
                  <p className="text-sm text-slate-700">{n.message}</p>
                  {n.relatedApplicationRef && (
                    <Link
                      to={`/track/${n.relatedApplicationRef}`}
                      className="inline-block text-xs font-bold text-agri-700 hover:underline pt-1"
                    >
                      Track Application {n.relatedApplicationRef} &rarr;
                    </Link>
                  )}
                </div>

                {!n.isRead && (
                  <button
                    onClick={() => markRead(n._id)}
                    className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white border border-agri-300 text-agri-800 text-xs font-bold hover:bg-agri-50"
                  >
                    <Check className="w-3.5 h-3.5" /> Mark Read
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
