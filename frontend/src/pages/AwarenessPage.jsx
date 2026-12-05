import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sun,
  Zap,
  Droplets,
  Leaf,
  Wrench,
  ShieldAlert,
  Calculator,
  Megaphone,
  ArrowRight
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import api from '../services/api';

export default function AwarenessPage() {
  const [announcements, setAnnouncements] = useState([]);
  const [monthlyBill, setMonthlyBill] = useState(2500);
  const [pumpHours, setPumpHours] = useState(4);

  useEffect(() => {
    api
      .get('/schemes/announcements/latest')
      .then((res) => setAnnouncements(res.data.announcements || []))
      .catch(() => {});
  }, []);

  const estimatedAnnualElectricitySavings = Math.round(monthlyBill * 0.78 * 12);
  const estimatedDieselSavedPerYear = Math.round(pumpHours * 1.1 * 220 * 92);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1">
        {/* Banner */}
        <section className="bg-gradient-to-br from-agri-800 via-agri-700 to-agri-900 text-white py-14">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sunlight-300 text-agri-900 text-xs font-bold">
                <Sun className="w-4 h-4" /> Rural Solar Education &amp; Awareness
              </span>
              <h1 className="text-3xl sm:text-4xl font-extrabold leading-tight">
                Why Should Farmers Choose Solar Energy?
              </h1>
              <p className="text-agri-100 text-base sm:text-lg leading-relaxed">
                Solar energy turns free sunlight into dependable daytime electricity for irrigation pumps, rural homes, and farm equipment — cutting diesel costs and protecting the environment.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  to="/schemes"
                  className="px-5 py-2.5 rounded-xl bg-sunlight-400 text-agri-900 font-bold text-sm hover:bg-sunlight-300"
                >
                  Explore Govt. Schemes
                </Link>
                <Link
                  to="/apply"
                  className="px-5 py-2.5 rounded-xl border border-agri-400 text-white font-semibold text-sm hover:bg-agri-700"
                >
                  Apply Now
                </Link>
              </div>
            </div>
            <div className="lg:col-span-5">
              <img
                src="/images/solar-irrigation-pump.svg"
                alt="Solar irrigation pump delivering water to green farm crops"
                className="w-full rounded-2xl shadow-xl border-2 border-agri-500"
              />
            </div>
          </div>
        </section>

        {/* What is Solar Energy & How Panels Work */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div className="bg-white rounded-3xl border border-agri-200 p-7 shadow-sm space-y-4">
              <h2 className="text-2xl font-extrabold text-agri-900 flex items-center gap-2">
                <Zap className="w-6 h-6 text-amber-500" /> What Is Solar Energy &amp; How Do Solar Panels Work?
              </h2>
              <p className="text-slate-700 leading-relaxed">
                <strong>Solar energy</strong> is clean light and heat energy from the sun. Solar Photovoltaic (PV) panels contain silicon cells that directly convert sunlight into electricity (Direct Current / DC) without burning any fuel.
              </p>
              <p className="text-slate-700 leading-relaxed">
                An <strong>inverter or solar pump controller</strong> converts that power to run submersible water pumps, home lights, fans, chaff cutters, or export extra electricity into the village power grid via net-metering.
              </p>
            </div>

            <div className="bg-white rounded-3xl border border-agri-200 p-4 shadow-sm">
              <img
                src="/images/solar-how-it-works.svg"
                alt="Diagram showing Sunlight to Solar Panels to Inverter to Farm Use"
                className="w-full rounded-2xl"
              />
            </div>
          </div>

          {/* Agriculture & Irrigation Benefits */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-2xl border border-agri-200 p-6 shadow-sm">
              <Droplets className="w-8 h-8 text-sky-600 mb-3" />
              <h3 className="text-lg font-bold text-agri-900 mb-2">Solar-Powered Irrigation Systems</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Solar water pumps work automatically from morning to evening whenever sunlight shines. Farmers no longer need to wake up at 2 AM for unstable night-time rural power or haul heavy diesel cans.
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-agri-200 p-6 shadow-sm">
              <Sun className="w-8 h-8 text-amber-500 mb-3" />
              <h3 className="text-lg font-bold text-agri-900 mb-2">Benefits in Agriculture</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Consistent daytime water improves crop yield, pairs smoothly with drip/sprinkler irrigation, powers dairy chillers or grain mills, and lets farmers sell surplus power under PM-KUSUM.
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-agri-200 p-6 shadow-sm">
              <Leaf className="w-8 h-8 text-agri-700 mb-3" />
              <h3 className="text-lg font-bold text-agri-900 mb-2">Environmental Benefits</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                A single 5 HP solar pump avoids over 3–4 tonnes of carbon dioxide emissions each year compared to diesel pumps, eliminating oil spills, engine noise, and exhaust smoke on farms.
              </p>
            </div>
          </div>

          {/* Interactive Savings Estimator */}
          <div className="bg-gradient-to-br from-sunlight-50 to-agri-50 rounded-3xl border border-sunlight-300 p-7 sm:p-9 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-11 h-11 rounded-xl bg-agri-700 text-white flex items-center justify-center">
                <Calculator className="w-6 h-6 text-sunlight-300" />
              </div>
              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-agri-900">
                  How Solar Energy Reduces Electricity &amp; Diesel Expenses
                </h2>
                <p className="text-xs sm:text-sm text-slate-600">
                  Illustrative estimator for rural awareness (actual savings depend on sunlight, tariff, &amp; crop cycle)
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-6">
              <div className="space-y-5 bg-white rounded-2xl p-5 border border-agri-200">
                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1">
                    Current Monthly Household / Farm Electricity Bill: ₹{monthlyBill}
                  </label>
                  <input
                    type="range"
                    min="500"
                    max="10000"
                    step="250"
                    value={monthlyBill}
                    onChange={(e) => setMonthlyBill(Number(e.target.value))}
                    className="w-full accent-agri-700"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1">
                    Daily Diesel Pump Usage Replaced by Solar: {pumpHours} Hours/Day
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="8"
                    step="1"
                    value={pumpHours}
                    onChange={(e) => setPumpHours(Number(e.target.value))}
                    className="w-full accent-agri-700"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-white rounded-2xl p-5 border border-agri-200 flex flex-col justify-center">
                  <p className="text-xs font-bold uppercase text-agri-700">Est. Annual Power Bill Savings</p>
                  <p className="text-3xl font-extrabold text-agri-900 mt-1">
                    ₹{estimatedAnnualElectricitySavings.toLocaleString('en-IN')}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">With rooftop solar &amp; net-metering</p>
                </div>
                <div className="bg-white rounded-2xl p-5 border border-sunlight-400 flex flex-col justify-center">
                  <p className="text-xs font-bold uppercase text-amber-800">Est. Annual Diesel Savings</p>
                  <p className="text-3xl font-extrabold text-agri-900 mt-1">
                    ₹{estimatedDieselSavedPerYear.toLocaleString('en-IN')}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">Across ~220 sunny irrigation days/yr</p>
                </div>
              </div>
            </div>
          </div>

          {/* Maintenance & Safety Precautions */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-3xl border border-agri-200 p-7 shadow-sm">
              <div className="flex items-center gap-2.5 mb-4">
                <Wrench className="w-6 h-6 text-agri-700" />
                <h2 className="text-xl font-extrabold text-agri-900">Solar Panel Maintenance Tips</h2>
              </div>
              <ul className="space-y-2.5 text-sm text-slate-700">
                <li>• Clean dust, pollen, and bird droppings gently every 10–15 days using clean soft water and a soft cloth or sponge.</li>
                <li>• Always wash panels early morning or late evening when panels are cool — never spray cold water on hot midday glass.</li>
                <li>• Trim nearby tree branches so shadows do not block sunlight on panels.</li>
                <li>• Periodically inspect mounting bolts and wiring conduits after heavy storms.</li>
              </ul>
            </div>

            <div className="bg-red-50/60 rounded-3xl border border-red-200 p-7 shadow-sm">
              <div className="flex items-center gap-2.5 mb-4">
                <ShieldAlert className="w-6 h-6 text-red-700" />
                <h2 className="text-xl font-extrabold text-red-900">Solar Energy Safety Precautions</h2>
              </div>
              <ul className="space-y-2.5 text-sm text-slate-800">
                <li>• Never touch DC junction boxes, inverter terminals, or damaged cables with bare or wet hands.</li>
                <li>• Turn OFF the DC isolator and AC breaker before any repair or electrical inspection.</li>
                <li>• Do not walk, stand, or place heavy farm tools on solar panel glass surfaces.</li>
                <li>• Always use an authorized solar technician for earthing, lightning arrestor checks, and inverter servicing.</li>
              </ul>
            </div>
          </div>

          {/* Admin Awareness Announcements */}
          {announcements.length > 0 && (
            <div className="bg-white rounded-3xl border border-agri-200 p-7 shadow-sm">
              <div className="flex items-center justify-between flex-wrap gap-3 mb-5">
                <h2 className="text-xl font-extrabold text-agri-900 flex items-center gap-2">
                  <Megaphone className="w-5 h-5 text-agri-700" /> Awareness Drives &amp; Official Advisories
                </h2>
                <Link to="/apply" className="inline-flex items-center gap-1 text-sm font-bold text-agri-700 hover:underline">
                  Ready to Apply? <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {announcements.map((a) => (
                  <div key={a._id} className="p-4 rounded-2xl bg-agri-50 border border-agri-100">
                    <span className="text-[11px] font-bold text-agri-800 uppercase">{a.category}</span>
                    <h3 className="font-bold text-slate-900 text-sm mt-1">{a.title}</h3>
                    <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{a.summary}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
