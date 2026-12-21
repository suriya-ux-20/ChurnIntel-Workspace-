import React from 'react';
import {
  X,
  User,
  Wifi,
  CreditCard,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
} from 'lucide-react';
import RiskBadge from './RiskBadge';
import {
  formatCurrency,
  formatPredictionStatus,
  getAttributeRecommendations,
  getRiskTheme,
} from '../utils/formatters';

export default function CustomerDetailModal({ customer, onClose, onSimulate }) {
  if (!customer) return null;

  const probPct =
    customer.churn_probability !== undefined
      ? customer.churn_probability <= 1
        ? customer.churn_probability * 100
        : customer.churn_probability
      : 0;
  const isChurn = probPct >= 50 || String(customer.prediction || '').toLowerCase().includes('churn');
  const theme = getRiskTheme(customer.risk_level);
  const recommendations = getAttributeRecommendations(customer);

  const infoField = (label, value) => (
    <div className="py-2 flex items-center justify-between gap-2 border-b border-slate-100 last:border-0 text-xs">
      <span className="text-slate-500">{label}</span>
      <span className="font-semibold text-[#14213D] text-right">{value ?? '—'}</span>
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#14213D]/50 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 bg-[#14213D] text-white flex items-center justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <p className="text-[10px] font-mono uppercase tracking-wider text-slate-300">
              Customer Profile
            </p>
            <h3 className="text-lg font-bold tracking-tight font-mono truncate">
              {customer.customer_id}
            </h3>
          </div>
          <div className="flex items-center gap-3">
            <RiskBadge riskLevel={customer.risk_level} size="md" />
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              aria-label="Close customer details"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Prediction Summary Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Prediction Status
              </p>
              <div className="mt-1.5 flex items-center gap-2">
                {isChurn ? (
                  <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                )}
                <span
                  className={`text-sm font-bold ${
                    isChurn ? 'text-red-700' : 'text-emerald-700'
                  }`}
                >
                  {formatPredictionStatus(customer.prediction)}
                </span>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Churn Probability
              </p>
              <div className="mt-1 flex items-baseline gap-2">
                <span className={`text-2xl font-bold font-mono tabular-nums ${theme.text}`}>
                  {probPct.toFixed(1)}%
                </span>
              </div>
              <div className="mt-2 h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${theme.bg}`}
                  style={{ width: `${Math.min(100, probPct)}%` }}
                />
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Monthly / Total Charges
              </p>
              <p className="mt-1 text-xl font-bold font-mono text-[#14213D] tabular-nums">
                {formatCurrency(customer.monthly_charges)}
              </p>
              <p className="text-[11px] text-slate-500 font-mono">
                Lifetime: {formatCurrency(customer.total_charges)}
              </p>
            </div>
          </div>

          {/* 3 Organized Attribute Sections */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl border border-slate-200 bg-white">
              <div className="flex items-center gap-2 mb-3 text-[#14213D]">
                <User className="w-4 h-4 text-[#2563EB]" />
                <h4 className="text-xs font-bold uppercase tracking-wide">
                  Customer Info
                </h4>
              </div>
              {infoField('Gender', customer.gender)}
              {infoField('Senior Citizen', Number(customer.senior_citizen) === 1 ? 'Yes' : 'No')}
              {infoField('Partner', customer.partner)}
              {infoField('Dependents', customer.dependents)}
              {customer.churn !== undefined &&
                infoField('Historical Churn', customer.churn)}
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-white">
              <div className="flex items-center gap-2 mb-3 text-[#14213D]">
                <CreditCard className="w-4 h-4 text-[#2563EB]" />
                <h4 className="text-xs font-bold uppercase tracking-wide">
                  Account Info
                </h4>
              </div>
              {infoField('Contract', customer.contract)}
              {infoField('Tenure', `${customer.tenure} months`)}
              {infoField('Paperless Billing', customer.paperless_billing)}
              {infoField('Payment Method', customer.payment_method)}
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-white">
              <div className="flex items-center gap-2 mb-3 text-[#14213D]">
                <Wifi className="w-4 h-4 text-[#2563EB]" />
                <h4 className="text-xs font-bold uppercase tracking-wide">
                  Services
                </h4>
              </div>
              {infoField('Phone Service', customer.phone_service)}
              {infoField('Multiple Lines', customer.multiple_lines)}
              {infoField('Internet Service', customer.internet_service)}
              {infoField('Online Security', customer.online_security)}
              {infoField('Tech Support', customer.tech_support)}
              {infoField('Streaming TV / Movies', `${customer.streaming_tv} / ${customer.streaming_movies}`)}
            </div>
          </div>

          {/* Recommended Retention Actions */}
          <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200">
            <div className="flex items-center gap-2 mb-3">
              <Lightbulb className="w-4 h-4 text-[#2563EB]" />
              <h4 className="text-xs font-bold uppercase tracking-wide text-[#14213D]">
                Recommended Retention Actions
              </h4>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {recommendations.map((rec, i) => (
                <div
                  key={i}
                  className="p-3 rounded-lg bg-white border border-blue-100"
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-xs font-bold text-[#14213D]">
                      {rec.title}
                    </span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-[#2563EB]">
                      {rec.tag}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    {rec.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3 shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            Close
          </button>
          {onSimulate && (
            <button
              onClick={() => {
                onSimulate(customer);
                onClose();
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-xs font-semibold text-white transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Load in Churn Predictor
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
