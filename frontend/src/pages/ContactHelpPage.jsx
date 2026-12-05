import React, { useState } from 'react';
import {
  Phone,
  Mail,
  ExternalLink,
  Send,
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  Loader2
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import api from '../services/api';

export default function ContactHelpPage() {
  const [form, setForm] = useState({
    name: '',
    mobile: '',
    email: '',
    inquiryType: 'General Inquiry',
    subject: '',
    message: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSuccessMsg('');
    setErrorMsg('');
    try {
      const res = await api.post('/contact', form);
      setSuccessMsg(res.data.message);
      setForm({
        name: '',
        mobile: '',
        email: '',
        inquiryType: 'General Inquiry',
        subject: '',
        message: ''
      });
    } catch (err) {
      setErrorMsg(err.friendlyMessage || 'Failed to submit inquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-agri-900">Contact &amp; Farmer Help Center</h1>
          <p className="text-slate-600 mt-1">
            Get support for solar scheme eligibility, document uploads, or report a technical issue.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Contact & Report a Problem Form */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-agri-200 p-6 sm:p-8 shadow-sm">
            <h2 className="text-xl font-extrabold text-agri-900 mb-2">
              Send an Inquiry or Report a Problem
            </h2>
            <p className="text-sm text-slate-600 mb-6">
              Select &ldquo;Report a Problem&rdquo; if you face issues uploading documents or viewing your application status.
            </p>

            {successMsg && (
              <div className="mb-5 p-4 rounded-xl bg-agri-50 border border-agri-300 text-agri-900 text-sm flex items-start gap-2">
                <CheckCircle2 className="w-5 h-5 text-agri-700 shrink-0 mt-0.5" />
                <span className="font-semibold">{successMsg}</span>
              </div>
            )}

            {errorMsg && (
              <div className="mb-5 p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
                    placeholder="Your name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1">Mobile Number *</label>
                  <input
                    type="tel"
                    required
                    value={form.mobile}
                    onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
                    placeholder="10-digit mobile"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
                    placeholder="you@example.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1">Support Category</label>
                  <select
                    value={form.inquiryType}
                    onChange={(e) => setForm({ ...form, inquiryType: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    <option value="General Inquiry">General Inquiry</option>
                    <option value="Application Help">Application Help</option>
                    <option value="Technical Support">Technical Support</option>
                    <option value="Report a Problem">Report a Problem</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1">Subject *</label>
                <input
                  type="text"
                  required
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
                  placeholder="Briefly describe your question or problem"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1">Message / Details *</label>
                <textarea
                  rows={4}
                  required
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
                  placeholder="Include your Application ID (if any), district, and issue details..."
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-agri-700 text-white font-bold text-sm hover:bg-agri-800 disabled:opacity-60"
              >
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                <span>Submit Support Request</span>
              </button>
            </form>
          </div>

          {/* Helpline, Official Links & Quick FAQ */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-3xl border border-sunlight-300 p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-2 text-amber-800">
                <AlertTriangle className="w-5 h-5" />
                <span className="text-xs font-extrabold uppercase tracking-wider">
                  Demo Support Contact Details
                </span>
              </div>
              <p className="text-xs text-slate-600">
                The phone and email below are clearly labelled prototype/demo support details for testing this application.
              </p>
              <div className="space-y-3 text-sm text-slate-800">
                <div className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-agri-700" />
                  <span><strong>Demo Helpline:</strong> 1800-180-3333 (Mon–Sat, 9 AM–6 PM)</span>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-agri-700" />
                  <span><strong>Demo Email:</strong> support@solarkisan-demo.gov.in</span>
                </div>
              </div>
            </div>

            <div className="bg-agri-900 text-white rounded-3xl p-6 shadow-sm space-y-3">
              <h3 className="font-extrabold text-lg text-sunlight-300">
                Official Government Solar Portals
              </h3>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <a
                    href="https://mnre.gov.in/"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-sunlight-300"
                  >
                    Ministry of New &amp; Renewable Energy (MNRE) <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </li>
                <li>
                  <a
                    href="https://pmkusum.mnre.gov.in/"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-sunlight-300"
                  >
                    PM-KUSUM Official Portal <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </li>
                <li>
                  <a
                    href="https://pmsuryaghar.gov.in/"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-sunlight-300"
                  >
                    PM Surya Ghar: Muft Bijli Yojana Portal <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </li>
              </ul>
            </div>

            <div className="bg-white rounded-3xl border border-agri-200 p-6 shadow-sm space-y-3">
              <h3 className="font-extrabold text-agri-900 flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-agri-700" /> Quick Troubleshooting
              </h3>
              <ul className="text-xs sm:text-sm text-slate-600 space-y-2">
                <li>• <strong>Upload failing?</strong> Ensure files are PDF, JPG, PNG, or WEBP and under 10 MB.</li>
                <li>• <strong>Forgot Application ID?</strong> Log into your Farmer Dashboard &rarr; My Applications.</li>
                <li>• <strong>Missing Document Alert?</strong> Open My Applications to upload the requested additional document directly.</li>
              </ul>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
