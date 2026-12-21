import React, { useState, useEffect } from 'react';
import {
  ArrowRight,
  Cpu,
  ShieldAlert,
  BarChart3,
  Users,
  Lightbulb,
  History,
  Database,
  CheckCircle2,
  Target,
  TrendingUp,
  Layers,
} from 'lucide-react';
import Hero from '../components/Hero';
import DeveloperSection from '../components/DeveloperSection';
import Footer from '../components/Footer';
import {
  getDashboardStats,
  getContractAnalytics,
  getModelMetrics,
} from '../services/api';

export default function LandingPage({ setActivePage }) {
  const [stats, setStats] = useState(null);
  const [contracts, setContracts] = useState([]);
  const [modelMetrics, setModelMetrics] = useState(null);

  useEffect(() => {
    Promise.allSettled([
      getDashboardStats(),
      getContractAnalytics(),
      getModelMetrics(),
    ]).then(([sRes, cRes, mRes]) => {
      if (sRes.status === 'fulfilled') setStats(sRes.value.data || sRes.value);
      if (cRes.status === 'fulfilled') setContracts(cRes.value.data || cRes.value);
      if (mRes.status === 'fulfilled') setModelMetrics(mRes.value.data || mRes.value);
    });
  }, []);

  const statItems = [
    {
      label: 'Customer Records Analyzed',
      value: stats?.total_customers?.formatted || '—',
      sub: 'Seeded SQLite dataset',
    },
    {
      label: 'Model Accuracy',
      value: modelMetrics?.evaluation?.accuracy
        ? `${(modelMetrics.evaluation.accuracy * 100).toFixed(1)}%`
        : '—',
      sub: modelMetrics?.best_model_name || 'Champion classifier',
    },
    {
      label: 'Customer Retention Rate',
      value: stats?.retention_rate?.formatted || '—',
      sub: 'Across active cohort',
    },
    {
      label: 'High-Risk Revenue Tracked',
      value: stats?.revenue_at_risk?.annual_formatted || '—',
      sub: 'Annualized exposure (MRR × 12)',
    },
  ];

  const howItWorks = [
    {
      step: '01',
      icon: Database,
      title: 'Ingest Customer Profile',
      desc: 'Collect structured demographic, service subscription, contract, and billing data via the UI or REST API.',
    },
    {
      step: '02',
      icon: Cpu,
      title: 'Run ML Inference',
      desc: 'Your trained Scikit-Learn preprocessor and classifier compute calibrated churn probability in real time.',
    },
    {
      step: '03',
      icon: ShieldAlert,
      title: 'Classify Risk Tier',
      desc: 'Assign each account to Low, Medium, High, or Critical risk using transparent probability thresholds.',
    },
    {
      step: '04',
      icon: Lightbulb,
      title: 'Act on Retention Insights',
      desc: 'Review attribute-specific recommendations such as contract upgrades, support bundling, or auto-pay migration.',
    },
  ];

  const features = [
    {
      icon: BarChart3,
      title: 'Executive Churn Dashboard',
      desc: 'Track total customers, predicted churn, at-risk accounts, retention rate, and revenue exposure from one workspace.',
      page: 'dashboard',
    },
    {
      icon: Cpu,
      title: 'Live Churn Prediction',
      desc: 'Evaluate individual customers across Customer, Service, and Account attributes with instant probability and risk scoring.',
      page: 'predictions',
    },
    {
      icon: Layers,
      title: 'Deep Customer Analytics',
      desc: 'Analyze churn by contract, gender, tenure, payment method, monthly charges, service adoption, and risk tier.',
      page: 'analytics',
    },
    {
      icon: Users,
      title: 'Customer Management',
      desc: 'Search, filter, sort, export, and inspect full profiles with direct handoff to the prediction simulator.',
      page: 'customers',
    },
    {
      icon: Lightbulb,
      title: 'Retention Insights',
      desc: 'Surface high-risk segments, contract upgrade candidates, and customers needing immediate attention.',
      page: 'retention',
    },
    {
      icon: History,
      title: 'Prediction History',
      desc: 'Audit every prediction saved in the database with filtering, sorting, probability review, and CSV export.',
      page: 'history',
    },
  ];

  const benefits = [
    'Preserve existing trained ML model accuracy and preprocessing pipeline.',
    'Replace reactive churn reporting with proactive, risk-tiered intervention.',
    'Explain every prediction with concrete account and billing risk factors.',
    'Empower business teams to test retention scenarios before outreach.',
  ];

  return (
    <div className="bg-[#F8FAFC] text-[#14213D]">
      {/* Hero */}
      <Hero
        stats={stats}
        contracts={contracts}
        modelMetrics={modelMetrics}
        onGetStarted={() => setActivePage('predictions')}
        onExploreDashboard={() => setActivePage('dashboard')}
      />

      {/* Key Platform Statistics */}
      <section className="bg-[#14213D] text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {statItems.map((item) => (
              <div key={item.label} className="space-y-1">
                <p className="text-2xl sm:text-3xl font-bold font-mono tracking-tight text-white tabular-nums">
                  {item.value}
                </p>
                <p className="text-xs font-semibold text-blue-300">{item.label}</p>
                <p className="text-[11px] text-slate-400">{item.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About the Platform */}
      <section id="about" className="py-16 lg:py-20 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                About the Platform
              </p>
              <h2 className="text-3xl font-extrabold tracking-tight text-[#14213D]">
                From Single Prediction Form to Enterprise Retention Suite
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                ChurnIntel transforms raw subscriber telemetry into structured, decision-ready intelligence. Built on top of a validated Flask REST API and Scikit-Learn classification model, it connects every chart, table, and recommendation directly to live backend data—never mock figures.
              </p>
              <ul className="space-y-2.5 pt-2">
                {benefits.map((b) => (
                  <li key={b} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                {
                  icon: Target,
                  title: 'Calibrated Risk Scoring',
                  desc: 'Four risk tiers (Low, Medium, High, Critical) mapped directly to backend probability thresholds.',
                },
                {
                  icon: TrendingUp,
                  title: 'Revenue Impact Visibility',
                  desc: 'Quantify exact monthly and annual recurring revenue exposed within high-risk customer segments.',
                },
                {
                  icon: Database,
                  title: 'Real SQLite Persistence',
                  desc: 'Every manual and batch prediction is recorded for auditing, review, and team follow-up.',
                },
                {
                  icon: ShieldAlert,
                  title: 'Actionable Playbooks',
                  desc: 'Recommendations reflect actual customer contract, payment, tenure, and support attributes.',
                },
              ].map((card) => {
                const Icon = card.icon;
                return (
                  <div
                    key={card.title}
                    className="p-5 rounded-xl bg-[#F8FAFC] border border-slate-200 hover:border-blue-200 transition-colors"
                  >
                    <div className="w-9 h-9 rounded-lg bg-blue-50 text-[#2563EB] flex items-center justify-center mb-3">
                      <Icon className="w-4 h-4" />
                    </div>
                    <h3 className="text-sm font-bold text-[#14213D]">{card.title}</h3>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">{card.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-16 lg:py-20 bg-[#F8FAFC] border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
              How It Works
            </p>
            <h2 className="text-3xl font-extrabold tracking-tight text-[#14213D] mt-1">
              Four-Step Predictive Retention Workflow
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              Every customer evaluation follows a transparent, end-to-end machine learning pipeline.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {howItWorks.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="bg-white border border-slate-200 rounded-xl p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 rounded-lg bg-[#14213D] text-white flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-mono font-bold text-slate-400">
                      STEP {item.step}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-[#14213D]">{item.title}</h3>
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Benefits & Key Features */}
      <section id="features" className="py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                Platform Modules
              </p>
              <h2 className="text-3xl font-extrabold tracking-tight text-[#14213D] mt-1">
                Everything You Need to Understand and Reduce Churn
              </h2>
            </div>
            <button
              onClick={() => setActivePage('dashboard')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] hover:text-[#1D4ED8] cursor-pointer shrink-0"
            >
              Open Full Workspace
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feat) => {
              const Icon = feat.icon;
              return (
                <button
                  key={feat.title}
                  onClick={() => setActivePage(feat.page)}
                  className="group text-left bg-white border border-slate-200 rounded-xl p-6 hover:border-blue-300 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
                >
                  <div>
                    <div className="w-10 h-10 rounded-lg bg-blue-50 text-[#2563EB] flex items-center justify-center mb-4 group-hover:bg-[#2563EB] group-hover:text-white transition-colors">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-base font-bold text-[#14213D]">{feat.title}</h3>
                    <p className="text-xs text-slate-600 mt-2 leading-relaxed">{feat.desc}</p>
                  </div>
                  <div className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB]">
                    Open module
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Developer & Architecture */}
      <DeveloperSection />

      {/* Bottom CTA Band */}
      <section className="py-16 bg-white border-t border-slate-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#14213D] tracking-tight">
            Ready to Run Live Churn Predictions?
          </h2>
          <p className="text-sm text-slate-600 max-w-xl mx-auto">
            Launch the interactive dashboard to explore real-time analytics or evaluate an individual customer profile with the trained ML classifier.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              onClick={() => setActivePage('predictions')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Get Started
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => setActivePage('dashboard')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-white hover:bg-slate-50 text-[#14213D] border border-slate-300 text-sm font-semibold transition-colors cursor-pointer"
            >
              Explore Dashboard
            </button>
          </div>
        </div>
      </section>

      <Footer setActivePage={setActivePage} />
    </div>
  );
}
