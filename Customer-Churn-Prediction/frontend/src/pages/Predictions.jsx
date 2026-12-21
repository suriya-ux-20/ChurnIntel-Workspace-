import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  User,
  Wifi,
  CreditCard,
  RotateCcw,
  Clock,
  ArrowRight,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import PredictionCard from '../components/PredictionCard';
import RiskBadge from '../components/RiskBadge';
import { predictCustomer, getPredictions } from '../services/api';
import { formatPredictionStatus, formatDateTime } from '../utils/formatters';

const DEFAULT_FORM = {
  customer_id: 'CUS-NEW-101',
  gender: 'Female',
  senior_citizen: 0,
  partner: 'No',
  dependents: 'No',
  phone_service: 'Yes',
  multiple_lines: 'No',
  internet_service: 'Fiber optic',
  online_security: 'No',
  online_backup: 'No',
  device_protection: 'No',
  tech_support: 'No',
  streaming_tv: 'Yes',
  streaming_movies: 'Yes',
  contract: 'Month-to-month',
  paperless_billing: 'Yes',
  payment_method: 'Electronic check',
  tenure: 4,
  monthly_charges: 85.0,
  total_charges: 340.0,
};

const PRESETS = {
  highRisk: {
    label: 'High-Risk Sample',
    tone: 'red',
    data: { ...DEFAULT_FORM, customer_id: 'CUS-DEMO-HIGH' },
  },
  mediumRisk: {
    label: 'Moderate-Risk Sample',
    tone: 'amber',
    data: {
      customer_id: 'CUS-DEMO-MOD',
      gender: 'Male',
      senior_citizen: 1,
      partner: 'No',
      dependents: 'No',
      phone_service: 'Yes',
      multiple_lines: 'Yes',
      internet_service: 'Fiber optic',
      online_security: 'No',
      online_backup: 'Yes',
      device_protection: 'No',
      tech_support: 'No',
      streaming_tv: 'Yes',
      streaming_movies: 'No',
      contract: 'One year',
      paperless_billing: 'Yes',
      payment_method: 'Bank transfer (automatic)',
      tenure: 18,
      monthly_charges: 78.0,
      total_charges: 1404.0,
    },
  },
  lowRisk: {
    label: 'Low-Risk Sample',
    tone: 'green',
    data: {
      customer_id: 'CUS-15512',
      gender: 'Female',
      senior_citizen: 0,
      partner: 'Yes',
      dependents: 'Yes',
      phone_service: 'Yes',
      multiple_lines: 'No',
      internet_service: 'No',
      online_security: 'No internet service',
      online_backup: 'No internet service',
      device_protection: 'No internet service',
      tech_support: 'No internet service',
      streaming_tv: 'No internet service',
      streaming_movies: 'No internet service',
      contract: 'Two year',
      paperless_billing: 'Yes',
      payment_method: 'Bank transfer (automatic)',
      tenure: 72,
      monthly_charges: 23.95,
      total_charges: 1714.78,
    },
  },
};

const INTERNET_ADDONS = [
  'online_security',
  'online_backup',
  'device_protection',
  'tech_support',
  'streaming_tv',
  'streaming_movies',
];

function FieldLabel({ htmlFor, children }) {
  return (
    <label
      htmlFor={htmlFor}
      className="block text-xs font-semibold text-[#14213D] mb-1.5"
    >
      {children}
    </label>
  );
}

const inputClass =
  'w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-xs text-[#14213D] focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 transition-all';

export default function Predictions({ initialSeed, onClearSeed, onNavigateTo }) {
  const [formData, setFormData] = useState({ ...DEFAULT_FORM });
  const [autoTotal, setAutoTotal] = useState(true);
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [recentPredictions, setRecentPredictions] = useState([]);

  const loadRecent = async () => {
    try {
      const res = await getPredictions({ limit: 5 });
      setRecentPredictions(res.data || []);
    } catch {
      // ignore silently in side panel
    }
  };

  useEffect(() => {
    loadRecent();
  }, []);

  useEffect(() => {
    if (initialSeed) {
      const { _stamp, ...rest } = initialSeed;
      setFormData((prev) => ({ ...prev, ...rest }));
      setPrediction(null);
      setError(null);
      setAutoTotal(false);
      if (onClearSeed) onClearSeed();
    }
  }, [initialSeed, onClearSeed]);

  const handleChange = (field, value) => {
    setFormData((prev) => {
      const next = { ...prev, [field]: value };

      // Keep dependent service options consistent with Marshmallow schema
      if (field === 'phone_service' && value === 'No') {
        next.multiple_lines = 'No phone service';
      } else if (field === 'phone_service' && value === 'Yes' && prev.multiple_lines === 'No phone service') {
        next.multiple_lines = 'No';
      }

      if (field === 'internet_service' && value === 'No') {
        INTERNET_ADDONS.forEach((col) => {
          next[col] = 'No internet service';
        });
      } else if (field === 'internet_service' && value !== 'No' && prev.internet_service === 'No') {
        INTERNET_ADDONS.forEach((col) => {
          next[col] = 'No';
        });
      }

      if (autoTotal && (field === 'tenure' || field === 'monthly_charges')) {
        const t = Number(field === 'tenure' ? value : next.tenure) || 0;
        const m = Number(field === 'monthly_charges' ? value : next.monthly_charges) || 0;
        next.total_charges = Math.round(t * m * 100) / 100;
      }

      return next;
    });
  };

  const applyPreset = (presetData) => {
    setFormData({ ...presetData });
    setPrediction(null);
    setError(null);
  };

  const handleReset = () => {
    setFormData({ ...DEFAULT_FORM });
    setPrediction(null);
    setError(null);
    setAutoTotal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    const tenureNum = Number(formData.tenure);
    const monthlyNum = Number(formData.monthly_charges);
    const totalNum = Number(formData.total_charges);

    if (isNaN(tenureNum) || tenureNum < 0 || tenureNum > 100) {
      setError('Tenure must be between 0 and 100 months.');
      return;
    }
    if (isNaN(monthlyNum) || monthlyNum < 0 || monthlyNum > 500) {
      setError('Monthly charges must be between $0 and $500.');
      return;
    }
    if (isNaN(totalNum) || totalNum < 0 || totalNum > 50000) {
      setError('Total charges must be between $0 and $50,000.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        ...formData,
        customer_id: (formData.customer_id || 'CUS-NEW').trim(),
        senior_citizen: Number(formData.senior_citizen),
        tenure: tenureNum,
        monthly_charges: monthlyNum,
        total_charges: totalNum,
      };
      const res = await predictCustomer(payload);
      setPrediction(res.data || res);
      loadRecent();
    } catch (err) {
      setError(err.message || 'Prediction request failed. Please verify the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const noInternet = formData.internet_service === 'No';
  const noPhone = formData.phone_service === 'No';

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#14213D] tracking-tight">
            Customer Churn Prediction
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Submit customer, service, and account attributes to run live ML inference via the trained backend model.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-medium text-slate-500 mr-1">
            Sample Inputs:
          </span>
          {Object.entries(PRESETS).map(([key, preset]) => (
            <button
              key={key}
              type="button"
              onClick={() => applyPreset(preset.data)}
              className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-blue-300 text-xs font-medium text-[#14213D] transition-colors cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Form Column */}
        <form onSubmit={handleSubmit} className="xl:col-span-7 space-y-5">
          {/* Section 1: Customer Information */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            <div className="flex items-center gap-2.5 pb-4 mb-4 border-b border-slate-100">
              <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#2563EB] flex items-center justify-center">
                <User className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#14213D]">Customer Information</h2>
                <p className="text-[11px] text-slate-500">Identifier and demographic attributes</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <FieldLabel htmlFor="customer_id">Customer ID</FieldLabel>
                <input
                  id="customer_id"
                  type="text"
                  value={formData.customer_id}
                  onChange={(e) => handleChange('customer_id', e.target.value)}
                  placeholder="e.g. CUS-10042"
                  className={`${inputClass} font-mono`}
                />
              </div>

              <div>
                <FieldLabel htmlFor="gender">Gender</FieldLabel>
                <select
                  id="gender"
                  value={formData.gender}
                  onChange={(e) => handleChange('gender', e.target.value)}
                  className={inputClass}
                >
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                </select>
              </div>

              <div>
                <FieldLabel htmlFor="senior_citizen">Senior Citizen</FieldLabel>
                <select
                  id="senior_citizen"
                  value={formData.senior_citizen}
                  onChange={(e) => handleChange('senior_citizen', Number(e.target.value))}
                  className={inputClass}
                >
                  <option value={0}>No</option>
                  <option value={1}>Yes</option>
                </select>
              </div>

              <div>
                <FieldLabel htmlFor="partner">Partner</FieldLabel>
                <select
                  id="partner"
                  value={formData.partner}
                  onChange={(e) => handleChange('partner', e.target.value)}
                  className={inputClass}
                >
                  <option value="No">No</option>
                  <option value="Yes">Yes</option>
                </select>
              </div>

              <div>
                <FieldLabel htmlFor="dependents">Dependents</FieldLabel>
                <select
                  id="dependents"
                  value={formData.dependents}
                  onChange={(e) => handleChange('dependents', e.target.value)}
                  className={inputClass}
                >
                  <option value="No">No</option>
                  <option value="Yes">Yes</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 2: Service Information */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            <div className="flex items-center gap-2.5 pb-4 mb-4 border-b border-slate-100">
              <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#2563EB] flex items-center justify-center">
                <Wifi className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#14213D]">Service Information</h2>
                <p className="text-[11px] text-slate-500">Subscribed phone, internet, security, and streaming services</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <FieldLabel htmlFor="phone_service">Phone Service</FieldLabel>
                <select
                  id="phone_service"
                  value={formData.phone_service}
                  onChange={(e) => handleChange('phone_service', e.target.value)}
                  className={inputClass}
                >
                  <option value="Yes">Yes</option>
                  <option value="No">No</option>
                </select>
              </div>

              <div>
                <FieldLabel htmlFor="multiple_lines">Multiple Lines</FieldLabel>
                <select
                  id="multiple_lines"
                  value={formData.multiple_lines}
                  disabled={noPhone}
                  onChange={(e) => handleChange('multiple_lines', e.target.value)}
                  className={`${inputClass} disabled:bg-slate-100 disabled:text-slate-500`}
                >
                  <option value="No">No</option>
                  <option value="Yes">Yes</option>
                  <option value="No phone service">No phone service</option>
                </select>
              </div>

              <div>
                <FieldLabel htmlFor="internet_service">Internet Service</FieldLabel>
                <select
                  id="internet_service"
                  value={formData.internet_service}
                  onChange={(e) => handleChange('internet_service', e.target.value)}
                  className={inputClass}
                >
                  <option value="Fiber optic">Fiber optic</option>
                  <option value="DSL">DSL</option>
                  <option value="No">No</option>
                </select>
              </div>

              {[
                { id: 'online_security', label: 'Online Security' },
                { id: 'online_backup', label: 'Online Backup' },
                { id: 'device_protection', label: 'Device Protection' },
                { id: 'tech_support', label: 'Tech Support' },
                { id: 'streaming_tv', label: 'Streaming TV' },
                { id: 'streaming_movies', label: 'Streaming Movies' },
              ].map((svc) => (
                <div key={svc.id}>
                  <FieldLabel htmlFor={svc.id}>{svc.label}</FieldLabel>
                  <select
                    id={svc.id}
                    value={formData[svc.id]}
                    disabled={noInternet}
                    onChange={(e) => handleChange(svc.id, e.target.value)}
                    className={`${inputClass} disabled:bg-slate-100 disabled:text-slate-500`}
                  >
                    <option value="No">No</option>
                    <option value="Yes">Yes</option>
                    <option value="No internet service">No internet service</option>
                  </select>
                </div>
              ))}
            </div>
          </div>

          {/* Section 3: Account Information */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            <div className="flex items-center justify-between gap-2 pb-4 mb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#2563EB] flex items-center justify-center">
                  <CreditCard className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-[#14213D]">Account Information</h2>
                  <p className="text-[11px] text-slate-500">Contract terms, billing preferences, and charges</p>
                </div>
              </div>

              <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoTotal}
                  onChange={(e) => setAutoTotal(e.target.checked)}
                  className="rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB]"
                />
                Auto-calc Total
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <FieldLabel htmlFor="contract">Contract Type</FieldLabel>
                <select
                  id="contract"
                  value={formData.contract}
                  onChange={(e) => handleChange('contract', e.target.value)}
                  className={inputClass}
                >
                  <option value="Month-to-month">Month-to-month</option>
                  <option value="One year">One year</option>
                  <option value="Two year">Two year</option>
                </select>
              </div>

              <div>
                <FieldLabel htmlFor="paperless_billing">Paperless Billing</FieldLabel>
                <select
                  id="paperless_billing"
                  value={formData.paperless_billing}
                  onChange={(e) => handleChange('paperless_billing', e.target.value)}
                  className={inputClass}
                >
                  <option value="Yes">Yes</option>
                  <option value="No">No</option>
                </select>
              </div>

              <div>
                <FieldLabel htmlFor="payment_method">Payment Method</FieldLabel>
                <select
                  id="payment_method"
                  value={formData.payment_method}
                  onChange={(e) => handleChange('payment_method', e.target.value)}
                  className={inputClass}
                >
                  <option value="Electronic check">Electronic check</option>
                  <option value="Mailed check">Mailed check</option>
                  <option value="Bank transfer (automatic)">Bank transfer (automatic)</option>
                  <option value="Credit card (automatic)">Credit card (automatic)</option>
                </select>
              </div>

              <div>
                <FieldLabel htmlFor="tenure">Tenure (months)</FieldLabel>
                <input
                  id="tenure"
                  type="number"
                  min="0"
                  max="100"
                  step="1"
                  value={formData.tenure}
                  onChange={(e) => handleChange('tenure', e.target.value)}
                  className={`${inputClass} font-mono`}
                />
              </div>

              <div>
                <FieldLabel htmlFor="monthly_charges">Monthly Charges ($)</FieldLabel>
                <input
                  id="monthly_charges"
                  type="number"
                  min="0"
                  max="500"
                  step="0.01"
                  value={formData.monthly_charges}
                  onChange={(e) => handleChange('monthly_charges', e.target.value)}
                  className={`${inputClass} font-mono`}
                />
              </div>

              <div>
                <FieldLabel htmlFor="total_charges">Total Charges ($)</FieldLabel>
                <input
                  id="total_charges"
                  type="number"
                  min="0"
                  max="50000"
                  step="0.01"
                  value={formData.total_charges}
                  onChange={(e) => {
                    setAutoTotal(false);
                    handleChange('total_charges', e.target.value);
                  }}
                  className={`${inputClass} font-mono`}
                />
              </div>
            </div>

            {error && (
              <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 flex items-start gap-2 text-xs text-red-700">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold shadow-sm transition-colors disabled:opacity-60 cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Running Prediction...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Predict Churn
                  </>
                )}
              </button>
            </div>
          </div>
        </form>

        {/* Right Result & Recent History Column */}
        <div className="xl:col-span-5 space-y-5 xl:sticky xl:top-20">
          {prediction ? (
            <PredictionCard
              prediction={prediction}
              onReset={() => setPrediction(null)}
              onViewHistory={onNavigateTo ? () => onNavigateTo('history') : undefined}
            />
          ) : (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
              <div className="w-14 h-14 rounded-2xl bg-blue-50 text-[#2563EB] flex items-center justify-center mx-auto mb-4">
                <Sparkles className="w-7 h-7" />
              </div>
              <h3 className="text-base font-bold text-[#14213D]">
                Ready for Live Inference
              </h3>
              <p className="text-xs text-slate-500 mt-1.5 max-w-xs mx-auto leading-relaxed">
                Complete the customer, service, and account fields and click{' '}
                <strong className="text-[#14213D]">Predict Churn</strong> to receive real-time probability, risk tier, and retention actions.
              </p>
              <div className="mt-6 grid grid-cols-2 gap-2 text-[11px] text-left">
                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                  <span className="font-semibold text-emerald-700 block">Low Risk</span>
                  <span className="text-slate-500 font-mono">&lt; 30% prob.</span>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                  <span className="font-semibold text-amber-700 block">Medium Risk</span>
                  <span className="text-slate-500 font-mono">30% – 60%</span>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                  <span className="font-semibold text-orange-700 block">High Risk</span>
                  <span className="text-slate-500 font-mono">60% – 80%</span>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                  <span className="font-semibold text-red-700 block">Critical Risk</span>
                  <span className="text-slate-500 font-mono">&gt; 80% prob.</span>
                </div>
              </div>
            </div>
          )}

          {/* Compact Recent Predictions */}
          <div className="bg-white border border-slate-200 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-slate-400" />
                <h4 className="text-xs font-bold text-[#14213D] uppercase tracking-wide">
                  Recent Predictions
                </h4>
              </div>
              {onNavigateTo && (
                <button
                  onClick={() => onNavigateTo('history')}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#2563EB] hover:text-[#1D4ED8] cursor-pointer"
                >
                  View All
                  <ArrowRight className="w-3 h-3" />
                </button>
              )}
            </div>
            {recentPredictions.length === 0 ? (
              <p className="p-5 text-xs text-slate-500 text-center">
                No predictions recorded yet. Run your first prediction above.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {recentPredictions.map((p) => (
                  <div
                    key={p.id}
                    className="px-5 py-3 flex items-center justify-between gap-3 text-xs hover:bg-slate-50 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="font-mono font-semibold text-[#14213D] truncate">
                        {p.customer_id}
                      </p>
                      <p className="text-[10px] text-slate-500 truncate">
                        {formatPredictionStatus(p.prediction)} · {formatDateTime(p.created_at)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2.5 shrink-0">
                      <span className="font-mono font-bold text-[#14213D]">
                        {(p.churn_probability * 100).toFixed(1)}%
                      </span>
                      <RiskBadge riskLevel={p.risk_level} size="xs" showDot={false} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
