import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from 'recharts';
import {
  Sun,
  Zap,
  IndianRupee,
  Wrench,
  Leaf,
  Cpu,
  Info,
  Loader2
} from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import StatusBadge from '../components/StatusBadge';
import api from '../services/api';

export default function MonitoringPage() {
  const [data, setData] = useState(null);
  const [selectedId, setSelectedId] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchMonitoring = async (instId = '') => {
    setLoading(true);
    try {
      const res = await api.get('/monitoring', {
        params: instId ? { installationId: instId } : {}
      });
      setData(res.data);
      if (res.data.activeInstallation?._id) {
        setSelectedId(res.data.activeInstallation._id);
      }
    } catch {
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMonitoring();
  }, []);

  const handleSelectInstallation = (id) => {
    setSelectedId(id);
    fetchMonitoring(id);
  };

  const inst = data?.activeInstallation;
  const summary = data?.summary || {};

  return (
    <DashboardLayout
      title="Solar Installation & Energy Monitoring"
      subtitle="Track installation completion, solar capacity, daily/monthly power generation, savings, and maintenance health."
    >
      {loading ? (
        <div className="py-20 flex justify-center text-agri-800">
          <Loader2 className="w-8 h-8 animate-spin" />
        </div>
      ) : !inst ? (
        <div className="bg-white rounded-3xl border border-agri-200 p-12 text-center shadow-sm">
          <Sun className="w-12 h-12 text-sunlight-400 mx-auto mb-3" />
          <h2 className="text-xl font-bold text-slate-800">No Solar Installations Found</h2>
          <p className="text-sm text-slate-600 mt-1">
            Apply for a solar subsidy scheme to begin tracking installation progress and solar output.
          </p>
          <Link
            to="/apply"
            className="inline-block mt-4 px-5 py-2.5 rounded-xl bg-agri-700 text-white font-bold text-sm"
          >
            Apply for Solar Scheme
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Prototype & IoT Architecture Banner */}
          <div className="p-4 rounded-2xl bg-sunlight-50 border border-sunlight-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 text-xs sm:text-sm text-amber-950">
              <Info className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <div>
                <span className="inline-block px-2 py-0.5 rounded bg-sunlight-300 text-agri-900 font-extrabold text-[11px] mr-2">
                  {inst.isSimulatedData ? 'SIMULATED PROTOTYPE DATA' : 'LIVE IOT SENSOR TELEMETRY'}
                </span>
                <span>{data.prototypeNotice}</span>
              </div>
            </div>
            {data.installations.length > 1 && (
              <select
                value={selectedId}
                onChange={(e) => handleSelectInstallation(e.target.value)}
                aria-label="Select Solar Installation"
                className="px-3 py-2 rounded-xl border border-agri-300 bg-white text-xs font-bold text-agri-900 shrink-0"
              >
                {data.installations.map((item) => (
                  <option key={item._id} value={item._id}>
                    {item.applicationRef} — {item.systemType} ({item.installationStatus})
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Top Monitoring Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl border border-agri-200 p-5 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase text-slate-500">Solar Capacity</span>
                <Sun className="w-5 h-5 text-amber-500" />
              </div>
              <p className="text-2xl font-extrabold text-agri-900">
                {inst.panelCapacityKw} kW
                {inst.pumpCapacityHp > 0 && (
                  <span className="text-sm font-bold text-slate-600 ml-1.5">
                    ({inst.pumpCapacityHp} HP)
                  </span>
                )}
              </p>
              <p className="text-xs text-slate-500 mt-1">{inst.systemType}</p>
            </div>

            <div className="bg-white rounded-2xl border border-agri-200 p-5 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase text-slate-500">
                  Daily Generation (Sim.)
                </span>
                <Zap className="w-5 h-5 text-agri-600" />
              </div>
              <p className="text-2xl font-extrabold text-agri-800">{summary.dailyEnergyKwh} kWh</p>
              <p className="text-xs text-slate-500 mt-1">
                Monthly: <strong>{summary.monthlyEnergyKwh} kWh</strong>
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-sunlight-300 p-5 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase text-slate-500">
                  Total Generated (Sim.)
                </span>
                <Leaf className="w-5 h-5 text-agri-700" />
              </div>
              <p className="text-2xl font-extrabold text-agri-900">{summary.totalEnergyKwh} kWh</p>
              <p className="text-xs text-agri-700 font-semibold mt-1">
                CO2 Avoided: ~{summary.totalCo2SavedKg} kg
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-agri-300 p-5 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase text-slate-500">Est. Power Savings</span>
                <IndianRupee className="w-5 h-5 text-agri-700" />
              </div>
              <p className="text-2xl font-extrabold text-agri-900">
                ₹{(summary.estimatedSavingsInr || 0).toLocaleString('en-IN')}
              </p>
              <p className="text-xs text-slate-500 mt-1">Cumulative prototype estimate</p>
            </div>
          </div>

          {/* Installation Completion & Maintenance Health */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white rounded-3xl border border-agri-200 p-6 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-extrabold text-agri-900">
                    Installation Progress &amp; Hardware Details
                  </h2>
                  <p className="text-xs text-slate-500">
                    Application: {inst.applicationRef} • {inst.schemeName}
                  </p>
                </div>
                <StatusBadge status={inst.installationStatus} />
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold text-agri-900 mb-1.5">
                  <span>Completion Progress</span>
                  <span>{inst.completionPercentage}%</span>
                </div>
                <div className="w-full h-4 rounded-full bg-agri-50 border border-agri-200 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-agri-600 to-agri-500 rounded-full transition-all"
                    style={{ width: `${inst.completionPercentage}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-2">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-slate-500 block">Empanelled Installer</span>
                  <strong className="text-slate-900">{inst.installerAgency}</strong>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-slate-500 block">Inverter / Controller</span>
                  <strong className="text-slate-900">{inst.inverterModel}</strong>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 bg-white rounded-3xl border border-agri-200 p-6 shadow-sm space-y-4">
              <h2 className="text-lg font-extrabold text-agri-900 flex items-center gap-2">
                <Wrench className="w-5 h-5 text-agri-700" /> Maintenance &amp; IoT Readiness
              </h2>
              <div className="p-4 rounded-2xl bg-agri-50 border border-agri-200 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700">Maintenance Status</span>
                <span className="px-3 py-1 rounded-full bg-white text-agri-800 text-xs font-extrabold border border-agri-200">
                  {inst.maintenanceStatus}
                </span>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 font-semibold text-slate-700">
                  <Cpu className="w-4 h-4 text-agri-700" /> IoT Gateway ID
                </span>
                <code className="font-bold text-agri-900">
                  {inst.iotDeviceId || 'Ready for IoT Pairing'}
                </code>
              </div>
              {inst.nextMaintenanceDate && (
                <p className="text-xs text-slate-600">
                  Next scheduled checkup:{' '}
                  <strong>{new Date(inst.nextMaintenanceDate).toLocaleDateString('en-IN')}</strong>
                </p>
              )}
            </div>
          </div>

          {/* Charts */}
          {data.dailyRecords.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-3xl border border-agri-200 p-6 shadow-sm">
                <h3 className="text-base font-extrabold text-agri-900 mb-1">
                  Daily Solar Energy Generation (kWh) — Simulated
                </h3>
                <p className="text-xs text-slate-500 mb-4">Last 14 days solar output trend</p>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data.dailyRecords}>
                      <defs>
                        <linearGradient id="solarArea" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#16a34a" stopOpacity={0.35} />
                          <stop offset="95%" stopColor="#16a34a" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Area
                        type="monotone"
                        dataKey="energyGeneratedKwh"
                        name="Generated (kWh)"
                        stroke="#15803d"
                        strokeWidth={2.5}
                        fill="url(#solarArea)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-white rounded-3xl border border-agri-200 p-6 shadow-sm">
                <h3 className="text-base font-extrabold text-agri-900 mb-1">
                  Monthly Generation &amp; Electricity Savings (₹) — Simulated
                </h3>
                <p className="text-xs text-slate-500 mb-4">6-month generation vs estimated savings</p>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.monthlyRecords}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar
                        dataKey="energyGeneratedKwh"
                        name="Energy (kWh)"
                        fill="#16a34a"
                        radius={[6, 6, 0, 0]}
                      />
                      <Bar
                        dataKey="estimatedSavingsInr"
                        name="Savings (₹)"
                        fill="#facc15"
                        radius={[6, 6, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-3xl border border-agri-200 p-8 text-center text-sm text-slate-600">
              Energy generation graphs will automatically populate once your solar installation reaches{' '}
              <strong>Completed &amp; Active</strong> status.
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
