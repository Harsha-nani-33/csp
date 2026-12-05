import React from 'react';
import { Link } from 'react-router-dom';
import { Sprout, Sun, Users, ShieldCheck, ArrowRight } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1">
        <section className="bg-gradient-to-r from-agri-800 to-agri-700 text-white py-14">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center space-y-4">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sunlight-300 text-agri-900 text-xs font-bold">
              <Sprout className="w-4 h-4" /> About Our Mission
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold">
              Connecting Rural India &amp; Farmers to Clean Solar Subsidies
            </h1>
            <p className="text-agri-100 max-w-3xl mx-auto text-base sm:text-lg">
              The Government Solar Scheme Awareness and Monitoring Application simplifies renewable energy access for farmers, panchayats, and village households.
            </p>
          </div>
        </section>

        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div className="space-y-5">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-agri-900">
              Built for Simplicity, Transparency, and Rural Impact
            </h2>
            <p className="text-slate-700 leading-relaxed">
              Many farmers in rural and village areas miss out on government solar irrigation and rooftop subsidy schemes due to scattered information, complex paperwork, and lack of visibility into verification stages.
            </p>
            <p className="text-slate-700 leading-relaxed">
              Our platform brings accurate Central and State solar scheme guidelines, step-by-step online applications, instant Application Reference tracking, automated farmer notifications, and live solar monitoring together in one easy-to-use portal.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-2xl bg-white border border-agri-200 shadow-sm">
                <Sun className="w-6 h-6 text-amber-500 mb-2" />
                <h3 className="font-bold text-agri-900 text-sm">Accurate Guidance</h3>
                <p className="text-xs text-slate-600 mt-1">
                  Clearly distinguishes Central (MNRE) &amp; State Nodal subsidies with official references.
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-white border border-agri-200 shadow-sm">
                <ShieldCheck className="w-6 h-6 text-agri-700 mb-2" />
                <h3 className="font-bold text-agri-900 text-sm">End-to-End Tracking</h3>
                <p className="text-xs text-slate-600 mt-1">
                  Transparent 6-stage progress tracker from submission to installation &amp; generation.
                </p>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                to="/schemes"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-agri-700 text-white font-bold text-sm hover:bg-agri-800"
              >
                Explore Solar Schemes <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/awareness"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sunlight-300 text-agri-900 font-bold text-sm hover:bg-sunlight-200"
              >
                <Users className="w-4 h-4" /> Solar Awareness Guide
              </Link>
            </div>
          </div>

          <div className="rounded-3xl overflow-hidden shadow-lg border-4 border-white bg-white">
            <img
              src="/images/village-rooftop-solar.svg"
              alt="Rural village house with rooftop solar installation"
              className="w-full h-auto"
            />
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
