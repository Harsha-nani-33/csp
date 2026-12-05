import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Filter,
  ExternalLink,
  CheckCircle2,
  FileText,
  ArrowRight,
  Sun,
  Info,
  Loader2
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import api from '../services/api';

export default function SchemesPage() {
  const [schemes, setSchemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [level, setLevel] = useState('All');
  const [category, setCategory] = useState('All');

  useEffect(() => {
    const fetchSchemes = async () => {
      setLoading(true);
      try {
        const res = await api.get('/schemes', { params: { level, category, search } });
        setSchemes(res.data.schemes || []);
      } catch {
        setSchemes([]);
      } finally {
        setLoading(false);
      }
    };
    const timer = setTimeout(fetchSchemes, 200);
    return () => clearTimeout(timer);
  }, [level, category, search]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
        {/* Page Header */}
        <div className="bg-gradient-to-r from-agri-800 to-agri-700 text-white rounded-3xl p-7 sm:p-10 mb-8 shadow-md">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sunlight-300 text-agri-900 text-xs font-bold mb-3">
              <Sun className="w-4 h-4" /> Central &amp; State Government Programs
            </span>
            <h1 className="text-2xl sm:text-4xl font-extrabold">
              Government Solar Energy Schemes for Farmers &amp; Villages
            </h1>
            <p className="text-agri-100 mt-2 text-sm sm:text-base">
              Review verified eligibility criteria, required documents, official subsidy norms, and direct government portal links before applying.
            </p>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="bg-white rounded-2xl border border-agri-200 p-4 sm:p-5 mb-8 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <div className="md:col-span-6 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search schemes (e.g., PM-KUSUM, Surya Ghar, Pump, Rooftop)..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-agri-600 focus:outline-none"
            />
          </div>

          <div className="md:col-span-3 flex items-center gap-2">
            <Filter className="w-4 h-4 text-agri-700 shrink-0" />
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              aria-label="Filter by Government Level"
              className="w-full py-2.5 px-3 rounded-xl border border-slate-300 text-sm bg-white"
            >
              <option value="All">All Levels (Central &amp; State)</option>
              <option value="Central">Central Government Schemes</option>
              <option value="State">State-Level Schemes</option>
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label="Filter by Scheme Category"
              className="w-full py-2.5 px-3 rounded-xl border border-slate-300 text-sm bg-white"
            >
              <option value="All">All Categories</option>
              <option value="Agricultural Solar Plant">Agricultural Solar Plant</option>
              <option value="Solar Irrigation Pump">Solar Irrigation Pump</option>
              <option value="Rooftop Solar">Rooftop Solar</option>
              <option value="State Solar Subsidy">State Solar Subsidy</option>
            </select>
          </div>
        </div>

        {/* Accuracy Notice */}
        <div className="mb-6 p-4 rounded-2xl bg-sunlight-50 border border-sunlight-300 flex items-start gap-3 text-xs sm:text-sm text-amber-950">
          <Info className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
          <p>
            <strong>Official Reference Note:</strong> Central Financial Assistance (CFA) figures shown below follow published Ministry of New &amp; Renewable Energy (MNRE) norms. State-level top-up subsidies vary by state and farmer category — always verify current circulars on the linked official government portals.
          </p>
        </div>

        {loading ? (
          <div className="py-16 flex flex-col items-center text-agri-800 gap-2">
            <Loader2 className="w-8 h-8 animate-spin" />
            <p className="text-sm font-semibold">Loading government solar schemes...</p>
          </div>
        ) : schemes.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
            <p className="text-lg font-bold text-slate-800">No matching solar schemes found</p>
            <p className="text-sm text-slate-600 mt-1">Try clearing your search or selecting "All Levels".</p>
          </div>
        ) : (
          <div className="space-y-8">
            {schemes.map((scheme) => (
              <article
                key={scheme._id}
                className="bg-white rounded-3xl border border-agri-200 shadow-sm overflow-hidden"
              >
                <div className="p-6 sm:p-8 border-b border-agri-100 bg-gradient-to-r from-agri-50/70 to-sunlight-50/60 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-extrabold ${
                          scheme.level === 'Central'
                            ? 'bg-agri-700 text-white'
                            : 'bg-sunlight-300 text-agri-900 border border-sunlight-500'
                        }`}
                      >
                        {scheme.level} Government Scheme
                      </span>
                      <span className="px-3 py-1 rounded-full text-xs font-semibold bg-white border border-agri-200 text-agri-800">
                        {scheme.category}
                      </span>
                      <span className="text-xs text-slate-600 font-medium">
                        {scheme.stateName}
                      </span>
                    </div>
                    <h2 className="text-xl sm:text-2xl font-extrabold text-agri-900">
                      {scheme.name}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600 mt-1 font-medium">
                      Implementing Agency: {scheme.ministryOrAgency}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    <a
                      href={scheme.officialWebsiteUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-agri-300 bg-white text-agri-800 text-sm font-bold hover:bg-agri-50"
                    >
                      Official Website <ExternalLink className="w-4 h-4" />
                    </a>
                    <Link
                      to={`/apply?scheme=${encodeURIComponent(scheme.shortTitle)}&schemeId=${scheme._id}`}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-agri-700 text-white text-sm font-bold hover:bg-agri-800 shadow-sm"
                    >
                      Apply Now <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>

                <div className="p-6 sm:p-8 space-y-6">
                  <p className="text-slate-700 leading-relaxed">{scheme.description}</p>

                  {/* Subsidy Highlight Box */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-sunlight-50 border border-sunlight-300">
                    <h3 className="text-sm font-extrabold text-agri-900 uppercase tracking-wide mb-1.5">
                      Subsidy Information &amp; Financial Assistance
                    </h3>
                    <p className="text-sm text-slate-800 leading-relaxed">{scheme.subsidyInfo}</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h3 className="text-sm font-extrabold text-agri-900 uppercase tracking-wide mb-3 flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-agri-700" /> Eligibility Criteria
                      </h3>
                      <ul className="space-y-2 text-sm text-slate-700">
                        {(scheme.eligibilityCriteria || []).map((item) => (
                          <li key={item} className="flex items-start gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-agri-600 mt-2 shrink-0" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h3 className="text-sm font-extrabold text-agri-900 uppercase tracking-wide mb-3 flex items-center gap-2">
                        <FileText className="w-4 h-4 text-agri-700" /> Required Documents
                      </h3>
                      <ul className="space-y-2 text-sm text-slate-700">
                        {(scheme.requiredDocuments || []).map((doc) => (
                          <li key={doc} className="flex items-start gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-sunlight-500 mt-2 shrink-0" />
                            <span>{doc}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-100">
                    <div>
                      <h3 className="text-sm font-extrabold text-agri-900 uppercase tracking-wide mb-3">
                        Key Benefits
                      </h3>
                      <ul className="space-y-2 text-sm text-slate-700">
                        {(scheme.benefits || []).map((b) => (
                          <li key={b} className="flex items-start gap-2">
                            <CheckCircle2 className="w-4 h-4 text-agri-600 shrink-0 mt-0.5" />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h3 className="text-sm font-extrabold text-agri-900 uppercase tracking-wide mb-3">
                        Application Procedure
                      </h3>
                      <ol className="space-y-2 text-sm text-slate-700 list-decimal list-inside">
                        {(scheme.applicationProcedure || []).map((step) => (
                          <li key={step} className="leading-relaxed">
                            {step}
                          </li>
                        ))}
                      </ol>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
