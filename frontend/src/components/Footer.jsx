import React from 'react';
import { Link } from 'react-router-dom';
import { Sun, Phone, Mail, MapPin, ExternalLink } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="no-print bg-agri-900 text-slate-200 border-t-4 border-sunlight-400 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-9 h-9 rounded-xl bg-agri-700 flex items-center justify-center">
                <Sun className="w-5 h-5 text-sunlight-300" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">SolarKisan Portal</h3>
                <p className="text-xs text-agri-200">Govt. Solar Scheme &amp; Monitoring</p>
              </div>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">
              Digital platform connecting Indian farmers and rural households with official solar subsidy schemes, online application tracking, and clean energy monitoring.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-bold text-sunlight-300 uppercase tracking-wider mb-3">
              Quick Links
            </h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/schemes" className="hover:text-sunlight-300">Government Solar Schemes</Link></li>
              <li><Link to="/apply" className="hover:text-sunlight-300">Apply for Solar Subsidy</Link></li>
              <li><Link to="/track" className="hover:text-sunlight-300">Track Application Status</Link></li>
              <li><Link to="/awareness" className="hover:text-sunlight-300">Solar Energy Awareness</Link></li>
              <li><Link to="/contact" className="hover:text-sunlight-300">Help &amp; Support</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold text-sunlight-300 uppercase tracking-wider mb-3">
              Official Govt. Portals
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <a
                  href="https://mnre.gov.in/"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-sunlight-300"
                >
                  MNRE Official Website <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </li>
              <li>
                <a
                  href="https://pmkusum.mnre.gov.in/"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-sunlight-300"
                >
                  PM-KUSUM National Portal <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </li>
              <li>
                <a
                  href="https://pmsuryaghar.gov.in/"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-sunlight-300"
                >
                  PM Surya Ghar Portal <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </li>
              <li>
                <Link to="/admin/login" className="hover:text-sunlight-300">
                  Nodal Admin Login
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold text-sunlight-300 uppercase tracking-wider mb-3">
              Support Contact (Demo)
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li className="flex items-start gap-2">
                <Phone className="w-4 h-4 text-sunlight-300 shrink-0 mt-0.5" />
                <span>1800-180-3333 (Demo Helpline Label — verify local DISCOM/MNRE number)</span>
              </li>
              <li className="flex items-start gap-2">
                <Mail className="w-4 h-4 text-sunlight-300 shrink-0 mt-0.5" />
                <span>support@solarkisan-demo.gov.in (Demo)</span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-sunlight-300 shrink-0 mt-0.5" />
                <span>Rural Solar Facilitation Cell, Krishi Bhawan Block (Prototype)</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-agri-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <p>
            © {new Date().getFullYear()} Government Solar Scheme Awareness and Monitoring Application. Prototype educational &amp; civic digital platform.
          </p>
          <p>Verify latest subsidy circulars on official MNRE &amp; State Nodal portals.</p>
        </div>
      </div>
    </footer>
  );
}
