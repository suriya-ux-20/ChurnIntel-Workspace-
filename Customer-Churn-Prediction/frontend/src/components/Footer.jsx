import React from 'react';
import { Activity, Mail, MapPin, ShieldCheck, Database, Cpu } from 'lucide-react';

export default function Footer({ setActivePage }) {
  const nav = (page) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="w-full bg-[#14213D] text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/10">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#2563EB] flex items-center justify-center text-white">
                <Activity className="w-4 h-4" />
              </div>
              <div>
                <span className="text-base font-bold text-white tracking-tight block leading-none">
                  ChurnIntel
                </span>
                <span className="text-[10px] font-mono text-slate-400 block mt-0.5">
                  Customer Retention Platform
                </span>
              </div>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed max-w-xs">
              Enterprise customer churn prediction and retention analytics powered by calibrated machine learning and structured subscriber telemetry.
            </p>
          </div>

          {/* Platform Links */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white mb-4">
              Platform
            </h4>
            <ul className="space-y-2.5 text-xs">
              {[
                { label: 'Churn Dashboard', page: 'dashboard' },
                { label: 'Churn Prediction', page: 'predictions' },
                { label: 'Customer Analytics', page: 'analytics' },
                { label: 'Customer Management', page: 'customers' },
                { label: 'Retention Insights', page: 'retention' },
                { label: 'Prediction History', page: 'history' },
              ].map((item) => (
                <li key={item.page}>
                  <button
                    onClick={() => nav(item.page)}
                    className="text-slate-400 hover:text-white transition-colors cursor-pointer"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Architecture */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white mb-4">
              Architecture
            </h4>
            <ul className="space-y-3 text-xs text-slate-400">
              <li className="flex items-center gap-2">
                <Cpu className="w-4 h-4 text-blue-400 shrink-0" />
                <span>Scikit-Learn ML Pipeline</span>
              </li>
              <li className="flex items-center gap-2">
                <Database className="w-4 h-4 text-blue-400 shrink-0" />
                <span>Flask REST API & SQLite3</span>
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-blue-400 shrink-0" />
                <span>Marshmallow Input Validation</span>
              </li>
              <li>
                <button
                  onClick={() => nav('model-performance')}
                  className="text-blue-400 hover:text-blue-300 font-medium transition-colors cursor-pointer"
                >
                  View Model Metrics & ROC →
                </button>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white mb-4">
              Contact & About
            </h4>
            <ul className="space-y-3 text-xs text-slate-400">
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-blue-400 shrink-0" />
                <a
                  href="mailto:kumaransuriy@gmail.com"
                  className="hover:text-white transition-colors"
                >
                  kumaransuriy@gmail.com
                </a>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-blue-400 shrink-0" />
                <span>Tenkasi</span>
              </li>
              <li className="pt-1">
                <button
                  onClick={() => nav('settings')}
                  className="text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  Platform Settings & System Info
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-400">
          <p>
            © {new Date().getFullYear()} ChurnIntel — Customer Churn Prediction Platform. Developed by Suriyakumar P.
          </p>
          <p className="font-mono text-slate-500">
            Powered by Flask · React · Scikit-Learn
          </p>
        </div>
      </div>
    </footer>
  );
}
