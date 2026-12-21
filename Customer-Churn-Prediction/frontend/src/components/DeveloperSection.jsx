import React, { useState } from 'react';
import {
  CheckCircle2,
  Server,
  Cpu,
  Database,
  ShieldCheck,
  Mail,
  MapPin,
} from 'lucide-react';

export default function DeveloperSection() {
  const [imageError, setImageError] = useState(false);

  const highlights = [
    {
      icon: Server,
      title: 'Flask REST Backend',
      desc: 'Modular blueprint architecture serving analytics, customer queries, and real-time inference endpoints.',
    },
    {
      icon: Cpu,
      title: 'Trained ML Pipeline',
      desc: 'Scikit-Learn classification pipeline comparing Logistic Regression, Random Forest, and Gradient Boosting.',
    },
    {
      icon: Database,
      title: 'SQLite Telemetry Layer',
      desc: 'Persistent customer records and prediction history supporting fast search, filtering, and aggregation.',
    },
    {
      icon: ShieldCheck,
      title: 'Schema Validation',
      desc: 'Strict Marshmallow input validation ensuring clean numeric bounds and categorical integrity.',
    },
  ];

  return (
    <section id="developer" className="py-16 lg:py-20 bg-[#F8FAFC] border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-10 shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-4 flex flex-col items-center lg:items-start text-center lg:text-left">
              <div className="w-28 h-28 rounded-2xl overflow-hidden border border-slate-200 bg-[#14213D] flex items-center justify-center mb-4 shadow-sm">
                {!imageError ? (
                  <img
                    src="/suriya-pic.png"
                    alt="Suriyakumar P"
                    className="w-full h-full object-cover"
                    onError={() => setImageError(true)}
                  />
                ) : (
                  <span className="text-2xl font-bold font-mono text-white">SP</span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <h3 className="text-xl font-bold text-[#14213D]">Suriyakumar P</h3>
                <CheckCircle2 className="w-4 h-4 text-[#2563EB]" />
              </div>
              <p className="text-xs font-semibold text-[#2563EB] mt-0.5">
                Platform Architect & Developer
              </p>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed max-w-xs">
                Focused on building reliable full-stack machine learning applications, predictive analytics interfaces, and scalable backend services.
              </p>

              <div className="mt-3 space-y-2 text-xs text-slate-600">
                <div className="flex items-center justify-center lg:justify-start gap-2">
                  <MapPin className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                  <span>Tenkasi</span>
                </div>
                <div className="flex items-center justify-center lg:justify-start gap-2">
                  <Mail className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                  <a
                    href="mailto:kumaransuriy@gmail.com"
                    className="text-[#14213D] font-medium hover:text-[#2563EB] hover:underline break-all"
                  >
                    kumaransuriy@gmail.com
                  </a>
                </div>
              </div>

              <a
                href="mailto:kumaransuriy@gmail.com"
                className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-[#14213D] transition-colors"
              >
                <Mail className="w-3.5 h-3.5 text-[#2563EB]" />
                Contact Developer
              </a>
            </div>

            <div className="lg:col-span-8 lg:border-l lg:border-slate-200 lg:pl-8">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                Engineering Architecture
              </p>
              <h4 className="text-lg font-bold text-[#14213D] mt-1 mb-5">
                Built for Real-World Academic & Enterprise Demonstration
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {highlights.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.title}
                      className="p-4 rounded-xl bg-slate-50 border border-slate-200"
                    >
                      <div className="flex items-center gap-2.5 mb-1.5">
                        <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-[#2563EB]">
                          <Icon className="w-4 h-4" />
                        </div>
                        <h5 className="text-xs font-bold text-[#14213D]">{item.title}</h5>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
