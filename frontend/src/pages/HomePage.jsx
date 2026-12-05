import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sun,
  Sprout,
  Droplets,
  IndianRupee,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  Megaphone,
  ChevronDown,
  PhoneCall,
  Mail,
  FileText,
  Activity,
  ExternalLink
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import api from '../services/api';

const FAQS = [
  {
    q: 'Who can apply for solar schemes through this portal?',
    a: 'Indian farmers (small, marginal, medium, large, tenant farmers with valid agreements, and FPOs) as well as rural households with residential electricity meters can explore and apply for eligible Central and State solar subsidy schemes.'
  },
  {
    q: 'How much subsidy is available under PM-KUSUM and PM Surya Ghar?',
    a: 'Under PM-KUSUM, MNRE provides 30% Central Financial Assistance (50% in North-Eastern & hilly states/UTs) plus at least 30% State subsidy for standalone solar pumps up to 7.5 HP. Under PM Surya Ghar: Muft Bijli Yojana, residential rooftops receive ₹30,000/kW up to 2 kW, ₹18,000 for the 3rd kW, capped at ₹78,000.'
  },
  {
    q: 'What documents are needed for a solar scheme application?',
    a: 'Typically you need your Aadhaar Card (identity proof), agricultural land ownership document (7/12 / Khatauni / Patta), address proof or electricity bill, bank passbook copy, and a farmer registration certificate if applicable.'
  },
  {
    q: 'How do I check my application status after submitting?',
    a: 'When you submit your application, a unique Reference ID (like SOLAR-2026-XXXXXX) is generated. Enter it anytime on the Track Status page or check your Farmer Dashboard.'
  }
];

export default function HomePage() {
  const [schemes, setSchemes] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    api
      .get('/schemes')
      .then((res) => setSchemes(res.data.schemes || []))
      .catch(() => {});
    api
      .get('/schemes/announcements/latest')
      .then((res) => setAnnouncements(res.data.announcements || []))
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-agri-50 via-white to-sunlight-100 border-b border-agri-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sunlight-200 text-agri-900 text-xs sm:text-sm font-bold border border-sunlight-400">
                <Sun className="w-4 h-4 text-amber-700" />
                <span>National &amp; State Rural Solar Empowerment Platform</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-agri-900 leading-tight tracking-tight">
                Empowering Farmers Through Solar Energy.
              </h1>

              <p className="text-base sm:text-lg text-slate-700 leading-relaxed">
                Understand Central and State government solar subsidy schemes, apply online for solar irrigation pumps and rooftop panels, track verification in real time, and monitor clean solar generation across your farm and village.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  to="/apply"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-agri-700 text-white font-bold text-base hover:bg-agri-800 shadow-md transition-all"
                >
                  <span>Apply for Solar Scheme</span>
                  <ArrowRight className="w-5 h-5" />
                </Link>
                <Link
                  to="/schemes"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-sunlight-300 text-agri-900 font-bold text-base hover:bg-sunlight-200 border border-sunlight-500 shadow-sm transition-all"
                >
                  <span>Explore Solar Schemes</span>
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-agri-200">
                <div>
                  <p className="text-xl sm:text-2xl font-extrabold text-agri-800">5+ Schemes</p>
                  <p className="text-xs text-slate-600 font-medium">Central &amp; State Solar</p>
                </div>
                <div>
                  <p className="text-xl sm:text-2xl font-extrabold text-agri-800">6 Stages</p>
                  <p className="text-xs text-slate-600 font-medium">Live Status Tracking</p>
                </div>
                <div>
                  <p className="text-xl sm:text-2xl font-extrabold text-agri-800">25 Years</p>
                  <p className="text-xs text-slate-600 font-medium">Clean Solar Output</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative rounded-3xl overflow-hidden shadow-xl border-4 border-white bg-sunlight-50">
                <img
                  src="/images/hero-farmer-solar.svg"
                  alt="Indian farmer standing near solar panels in a green agricultural field"
                  className="w-full h-auto object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Solar Energy Benefits Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-agri-700 bg-agri-50 px-3 py-1 rounded-full border border-agri-200">
              Clean Agriculture Advantage
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-agri-900 mt-3">
              Why Solar Energy Matters for Every Village &amp; Farm
            </h2>
            <p className="text-slate-600 mt-2">
              Reliable daytime electricity transforms irrigation, lowers farming costs, and protects rural livelihoods.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Droplets,
                title: 'Daytime Irrigation Security',
                desc: 'Run 2 HP to 7.5 HP solar water pumps reliably during sunny hours without waiting for night-time grid supply.',
                bg: 'bg-agri-50 border-agri-200'
              },
              {
                icon: IndianRupee,
                title: 'Cut Diesel & Power Bills',
                desc: 'Eliminate recurring diesel pump fuel expenses and lower monthly household electricity bills significantly.',
                bg: 'bg-sunlight-50 border-sunlight-300'
              },
              {
                icon: ShieldCheck,
                title: 'Government Subsidy Support',
                desc: 'Avail Central Financial Assistance under PM-KUSUM & PM Surya Ghar along with applicable State subsidies.',
                bg: 'bg-agri-50 border-agri-200'
              },
              {
                icon: Sprout,
                title: 'Eco-Friendly Rural Growth',
                desc: 'Zero smoke, zero noise pollution, and reduced carbon emissions keep village air and soil healthier.',
                bg: 'bg-sunlight-50 border-sunlight-300'
              }
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className={`rounded-2xl border p-6 ${item.bg} hover:shadow-md transition-shadow`}
                >
                  <div className="w-12 h-12 rounded-xl bg-white shadow-sm flex items-center justify-center text-agri-700 mb-4 border border-agri-100">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-agri-900 mb-2">{item.title}</h3>
                  <p className="text-sm text-slate-700 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Government Solar Scheme Highlights */}
      <section className="py-16 bg-agri-50 border-y border-agri-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-agri-800 bg-sunlight-200 px-3 py-1 rounded-full">
                Official Scheme Directory
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-agri-900 mt-3">
                Government Solar Scheme Highlights
              </h2>
            </div>
            <Link
              to="/schemes"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-agri-800 hover:text-agri-900"
            >
              <span>View All Scheme Details</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {schemes.slice(0, 3).map((scheme) => (
              <div
                key={scheme._id}
                className="bg-white rounded-2xl border border-agri-200 p-6 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                        scheme.level === 'Central'
                          ? 'bg-agri-100 text-agri-800'
                          : 'bg-sunlight-200 text-amber-900'
                      }`}
                    >
                      {scheme.level} Scheme
                    </span>
                    <span className="text-xs font-semibold text-slate-500">{scheme.category}</span>
                  </div>
                  <h3 className="text-lg font-extrabold text-agri-900 mb-2">{scheme.shortTitle}</h3>
                  <p className="text-sm text-slate-600 line-clamp-3 mb-4">{scheme.description}</p>
                  <div className="p-3 rounded-xl bg-sunlight-50 border border-sunlight-200 text-xs text-slate-800 mb-4">
                    <strong className="text-agri-900 block mb-1">Subsidy Reference:</strong>
                    <span className="line-clamp-3">{scheme.subsidyInfo}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                  <a
                    href={scheme.officialWebsiteUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-agri-800"
                  >
                    Official Portal <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <Link
                    to={`/apply?scheme=${encodeURIComponent(scheme.shortTitle)}&schemeId=${scheme._id}`}
                    className="px-4 py-2 rounded-xl bg-agri-700 text-white text-xs font-bold hover:bg-agri-800"
                  >
                    Apply Now
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How to Apply - Step by Step */}
      <section id="how-to-apply" className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-agri-700 bg-agri-50 px-3 py-1 rounded-full border border-agri-200">
              Simple Farmer Workflow
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-agri-900 mt-3">
              How to Apply for a Government Solar Scheme
            </h2>
            <p className="text-slate-600 mt-2">
              Designed for farmers with basic digital knowledge — complete your application in 4 straightforward steps.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                step: '01',
                icon: FileText,
                title: 'Register & Select Scheme',
                desc: 'Create your farmer account with village, land category, and masked Aadhaar details, then pick an eligible scheme.'
              },
              {
                step: '02',
                icon: CheckCircle2,
                title: 'Fill Form & Upload Docs',
                desc: 'Enter survey number, irrigation needs, solar capacity, and upload Identity, Land, Address, and Bank Passbook copies.'
              },
              {
                step: '03',
                icon: ShieldCheck,
                title: 'Track Nodal Verification',
                desc: 'Get an instant unique Application ID (SOLAR-2026-XXXXXX) and follow all 6 verification & approval stages online.'
              },
              {
                step: '04',
                icon: Activity,
                title: 'Install & Monitor Solar',
                desc: 'Once installed and commissioned, monitor daily energy generation, savings, and maintenance alerts from your dashboard.'
              }
            ].map((s) => {
              const Icon = s.icon;
              return (
                <div
                  key={s.step}
                  className="relative rounded-2xl border border-agri-200 bg-white p-6 shadow-sm"
                >
                  <span className="inline-block px-3 py-1 rounded-lg bg-sunlight-300 text-agri-900 text-xs font-extrabold mb-4">
                    STEP {s.step}
                  </span>
                  <Icon className="w-7 h-7 text-agri-700 mb-3" />
                  <h3 className="text-base font-bold text-agri-900 mb-2">{s.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{s.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Latest Government Scheme Announcements */}
      <section className="py-16 bg-sunlight-50 border-y border-sunlight-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5 mb-8">
            <div className="w-10 h-10 rounded-xl bg-sunlight-300 text-agri-900 flex items-center justify-center">
              <Megaphone className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-2xl font-extrabold text-agri-900">
                Latest Government Scheme Announcements
              </h2>
              <p className="text-sm text-slate-600">Official advisories, subsidy drives, and awareness updates</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {announcements.map((ann) => (
              <div
                key={ann._id}
                className="bg-white rounded-2xl border border-sunlight-300 p-5 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-agri-100 text-agri-800">
                      {ann.category}
                    </span>
                    <span className="text-xs text-slate-500">
                      {new Date(ann.publishedAt).toLocaleDateString('en-IN')}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mb-2">{ann.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{ann.summary}</p>
                </div>
                {ann.officialLink && (
                  <a
                    href={ann.officialLink}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-agri-700 hover:underline"
                  >
                    Read Official Reference <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQs & Contact Info */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-agri-900 mb-6">
              Frequently Asked Questions
            </h2>
            <div className="space-y-3">
              {FAQS.map((item, idx) => (
                <div key={item.q} className="rounded-2xl border border-agri-200 overflow-hidden">
                  <button
                    onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-3 bg-agri-50/60 hover:bg-agri-50 font-bold text-agri-900 text-sm sm:text-base"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`w-5 h-5 shrink-0 transition-transform ${
                        openFaq === idx ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {openFaq === idx && (
                    <div className="px-5 py-4 text-sm text-slate-700 bg-white leading-relaxed border-t border-agri-100">
                      {item.a}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-3xl bg-gradient-to-br from-agri-800 to-agri-900 text-white p-7 shadow-lg space-y-5">
              <span className="inline-block px-3 py-1 rounded-full bg-sunlight-300 text-agri-900 text-xs font-bold">
                Farmer Helpdesk (Demo Info)
              </span>
              <h3 className="text-2xl font-extrabold">Need Help With Your Application?</h3>
              <p className="text-sm text-agri-100 leading-relaxed">
                Our support desk assists rural farmers with document checklists, online registration, and status tracking.
              </p>

              <div className="space-y-3 pt-2 text-sm">
                <div className="flex items-center gap-3">
                  <PhoneCall className="w-5 h-5 text-sunlight-300 shrink-0" />
                  <span>Toll-Free Demo Helpline: 1800-180-3333</span>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="w-5 h-5 text-sunlight-300 shrink-0" />
                  <span>support@solarkisan-demo.gov.in</span>
                </div>
              </div>

              <div className="pt-3 flex flex-wrap gap-3">
                <Link
                  to="/contact"
                  className="px-5 py-2.5 rounded-xl bg-sunlight-400 text-agri-900 font-bold text-sm hover:bg-sunlight-300"
                >
                  Open Support Form
                </Link>
                <Link
                  to="/track"
                  className="px-5 py-2.5 rounded-xl border border-agri-400 text-white font-semibold text-sm hover:bg-agri-700"
                >
                  Track Application
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
