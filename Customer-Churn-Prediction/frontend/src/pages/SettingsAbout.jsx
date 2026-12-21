import React, { useState, useEffect, useCallback } from 'react';
import {
  CheckCircle2,
  XCircle,
  Cpu,
  Database,
  ShieldCheck,
  Server,
  RefreshCw,
  Sliders,
  Mail,
  Info,
} from 'lucide-react';
import { getHealth, getConfigInfo, getModelMetrics } from '../services/api';
import { formatNumber } from '../utils/formatters';

export default function SettingsAbout({ onNavigateTo }) {
  const [health, setHealth] = useState(null);
  const [config, setConfig] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [perPage, setPerPage] = useState(() => {
    try {
      return localStorage.getItem('churnintel_per_page') || '20';
    } catch {
      return '20';
    }
  });
  const [savedNotice, setSavedNotice] = useState(false);

  const loadInfo = useCallback(async () => {
    setLoading(true);
    const [hRes, cRes, mRes] = await Promise.allSettled([
      getHealth(),
      getConfigInfo(),
      getModelMetrics(),
    ]);
    if (hRes.status === 'fulfilled') setHealth(hRes.value.data || hRes.value);
    else setHealth(null);
    if (cRes.status === 'fulfilled') setConfig(cRes.value.data || cRes.value);
    if (mRes.status === 'fulfilled') setMetrics(mRes.value.data || mRes.value);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadInfo();
  }, [loadInfo]);

  const handleSavePerPage = (val) => {
    setPerPage(val);
    try {
      localStorage.setItem('churnintel_per_page', val);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2000);
    } catch {
      // ignore storage errors
    }
  };

  const thresholds = config?.risk_thresholds || { low: 0.3, medium: 0.6, high: 0.8 };
  const ev = metrics?.evaluation || {};

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#14213D] tracking-tight">
            Settings & About Platform
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            System health diagnostics, active ML model configuration, risk thresholds, and display preferences.
          </p>
        </div>

        <button
          onClick={loadInfo}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-[#14213D] hover:bg-slate-50 cursor-pointer self-start"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Check System Status
        </button>
      </div>

      {/* Live Health & Active Config */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-blue-50 text-[#2563EB] flex items-center justify-center">
                <Server className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#14213D]">Backend Service Status</h2>
                <p className="text-[11px] text-slate-500">Live connection check to Flask REST API</p>
              </div>
            </div>
            {health ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" /> Operational
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
                <XCircle className="w-3.5 h-3.5" /> Unavailable
              </span>
            )}
          </div>

          <div className="divide-y divide-slate-100 text-xs">
            <div className="py-2.5 flex justify-between">
              <span className="text-slate-500">Service Name</span>
              <span className="font-semibold text-[#14213D]">
                {health?.service || 'Customer Churn Prediction API'}
              </span>
            </div>
            <div className="py-2.5 flex justify-between">
              <span className="text-slate-500">API Version</span>
              <span className="font-mono font-semibold text-[#14213D]">
                v{config?.api_version || health?.version || '1.0.0'}
              </span>
            </div>
            <div className="py-2.5 flex justify-between">
              <span className="text-slate-500">Database Engine</span>
              <span className="font-semibold text-[#14213D]">{config?.database || 'SQLite3'}</span>
            </div>
            <div className="py-2.5 flex justify-between">
              <span className="text-slate-500">ML Model Loaded</span>
              <span className="font-semibold text-emerald-700">
                {config?.model_ready === false ? 'No' : 'Ready for Inference'}
              </span>
            </div>
          </div>
        </div>

        {/* Display Preferences */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-slate-100 text-[#14213D] flex items-center justify-center">
              <Sliders className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#14213D]">Workspace Preferences</h2>
              <p className="text-[11px] text-slate-500">Saved locally in your browser</p>
            </div>
          </div>

          <div className="space-y-4 pt-2">
            <div>
              <label className="block text-xs font-semibold text-[#14213D] mb-1.5">
                Default Customers Per Page
              </label>
              <select
                value={perPage}
                onChange={(e) => handleSavePerPage(e.target.value)}
                className="w-full max-w-xs px-3 py-2 rounded-lg bg-white border border-slate-300 text-xs text-[#14213D] focus:outline-none focus:border-[#2563EB]"
              >
                <option value="10">10 rows per page</option>
                <option value="20">20 rows per page</option>
                <option value="50">50 rows per page</option>
              </select>
              {savedNotice && (
                <p className="text-[11px] text-emerald-700 font-medium mt-1.5">
                  Preference saved.
                </p>
              )}
            </div>

            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600">
              <strong className="text-[#14213D] block mb-1">API Proxy Endpoints</strong>
              <p className="font-mono text-[11px]">
                GET /api/dashboard/stats · POST /api/predict · GET /api/customers · GET /api/analytics/*
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Risk Thresholds (Read-only from backend config) */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
          <div>
            <h2 className="text-sm font-bold text-[#14213D]">
              Active Risk Classification Thresholds
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Configured on the Flask backend (`config.py`) to classify model probabilities consistently.
            </p>
          </div>
          <button
            onClick={() => onNavigateTo('model-performance')}
            className="text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] cursor-pointer"
          >
            View Full Model Metrics →
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
            <span className="text-xs font-bold text-emerald-700">Low Risk</span>
            <p className="text-xl font-bold font-mono text-emerald-800 mt-1">
              &lt; {(thresholds.low * 100).toFixed(0)}%
            </p>
            <p className="text-[11px] text-emerald-700/80 mt-1">Strong retention stability</p>
          </div>
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200">
            <span className="text-xs font-bold text-amber-700">Medium Risk</span>
            <p className="text-xl font-bold font-mono text-amber-800 mt-1">
              {(thresholds.low * 100).toFixed(0)}% – {(thresholds.medium * 100).toFixed(0)}%
            </p>
            <p className="text-[11px] text-amber-700/80 mt-1">Periodic check-in advised</p>
          </div>
          <div className="p-4 rounded-xl bg-orange-50 border border-orange-200">
            <span className="text-xs font-bold text-orange-700">High Risk</span>
            <p className="text-xl font-bold font-mono text-orange-800 mt-1">
              {(thresholds.medium * 100).toFixed(0)}% – {(thresholds.high * 100).toFixed(0)}%
            </p>
            <p className="text-[11px] text-orange-700/80 mt-1">Proactive outreach needed</p>
          </div>
          <div className="p-4 rounded-xl bg-red-50 border border-red-200">
            <span className="text-xs font-bold text-red-700">Critical Risk</span>
            <p className="text-xl font-bold font-mono text-red-800 mt-1">
              &gt; {(thresholds.high * 100).toFixed(0)}%
            </p>
            <p className="text-[11px] text-red-700/80 mt-1">Immediate retention action</p>
          </div>
        </div>
      </div>

      {/* About Platform & Tech Stack */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-5">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-[#14213D] text-white flex items-center justify-center">
            <Info className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[#14213D]">About ChurnIntel</h2>
            <p className="text-[11px] text-slate-500">Enterprise Customer Churn Prediction & Retention Analytics Platform</p>
          </div>
        </div>

        <p className="text-xs text-slate-600 leading-relaxed max-w-3xl">
          ChurnIntel combines an existing Scikit-Learn churn classification pipeline (
          <strong className="text-[#14213D]">
            {metrics?.best_model_name || 'Logistic Regression'}
          </strong>
          , accuracy{' '}
          <strong className="font-mono text-[#14213D]">
            {ev.accuracy ? `${(ev.accuracy * 100).toFixed(2)}%` : '—'}
          </strong>
          , ROC-AUC{' '}
          <strong className="font-mono text-[#14213D]">
            {ev.roc_auc ? ev.roc_auc.toFixed(4) : '—'}
          </strong>
          , trained on{' '}
          <strong className="font-mono text-[#14213D]">
            {formatNumber(metrics?.sample_size || 7043)}
          </strong>{' '}
          records) with a modular Flask REST API, SQLite persistence, and a responsive React SaaS analytics interface.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <Cpu className="w-4 h-4 text-[#2563EB] mb-2" />
            <h3 className="text-xs font-bold text-[#14213D]">Machine Learning</h3>
            <p className="text-[11px] text-slate-600 mt-1">
              Scikit-Learn, Pandas, NumPy, Joblib serialized artifacts (`churn_model.pkl`, `preprocessor.pkl`).
            </p>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <Database className="w-4 h-4 text-[#2563EB] mb-2" />
            <h3 className="text-xs font-bold text-[#14213D]">Backend & Storage</h3>
            <p className="text-[11px] text-slate-600 mt-1">
              Python Flask 3 blueprints, Marshmallow input validation, SQLite3 database, PyTest suite.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <ShieldCheck className="w-4 h-4 text-[#2563EB] mb-2" />
            <h3 className="text-xs font-bold text-[#14213D]">Frontend UI</h3>
            <p className="text-[11px] text-slate-600 mt-1">
              React 19, Vite, Tailwind CSS v4, Recharts interactive charts, Lucide icons, Axios API client.
            </p>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500">
          <span>Developed by <strong className="text-[#14213D]">Suriyakumar P</strong> · Tenkasi</span>
          <a
            href="mailto:kumaransuriy@gmail.com"
            className="inline-flex items-center gap-1.5 text-[#2563EB] font-medium hover:underline"
          >
            <Mail className="w-3.5 h-3.5" />
            kumaransuriy@gmail.com
          </a>
        </div>
      </div>
    </div>
  );
}
