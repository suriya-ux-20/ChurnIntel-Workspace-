import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Lightbulb,
  RotateCcw,
  ShieldAlert,
  ArrowRight,
} from 'lucide-react';
import RiskBadge from './RiskBadge';
import {
  formatPredictionStatus,
  getRiskTheme,
} from '../utils/formatters';

export default function PredictionCard({ prediction, onReset, onViewHistory }) {
  if (!prediction) return null;

  const prob =
    prediction.churn_probability !== undefined
      ? prediction.churn_probability <= 1
        ? prediction.churn_probability * 100
        : prediction.churn_probability
      : prediction.churn_percentage || 0;

  const isChurn =
    String(prediction.prediction || '').toLowerCase().includes('churn') || prob >= 50;
  const statusLabel = formatPredictionStatus(prediction.prediction);
  const theme = getRiskTheme(prediction.risk_level);
  const retentionProb = Math.max(0, 100 - prob);

  return (
    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
      {/* Verdict Header Banner */}
      <div
        className={`px-6 py-5 border-b flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
          isChurn
            ? 'bg-red-50/70 border-red-200'
            : 'bg-emerald-50/70 border-emerald-200'
        }`}
      >
        <div className="flex items-center gap-3.5">
          <div
            className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
              isChurn
                ? 'bg-red-100 text-red-700 border border-red-200'
                : 'bg-emerald-100 text-emerald-700 border border-emerald-200'
            }`}
          >
            {isChurn ? (
              <AlertTriangle className="w-6 h-6" />
            ) : (
              <CheckCircle2 className="w-6 h-6" />
            )}
          </div>
          <div>
            <p className="text-[11px] font-mono uppercase tracking-wider text-slate-500">
              Prediction Result · {prediction.customer_id || 'NEW-CUS'}
            </p>
            <h3
              className={`text-2xl font-extrabold tracking-tight ${
                isChurn ? 'text-red-700' : 'text-emerald-700'
              }`}
            >
              {statusLabel}
            </h3>
          </div>
        </div>
        <RiskBadge riskLevel={prediction.risk_level} size="lg" />
      </div>

      {/* Metrics Row */}
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Churn Probability
            </p>
            <p className={`mt-1.5 text-3xl font-extrabold font-mono tabular-nums ${theme.text}`}>
              {prob.toFixed(1)}%
            </p>
            <div className="mt-2.5 w-full h-2 rounded-full bg-slate-200 overflow-hidden">
              <div
                className={`h-full rounded-full ${theme.bg} transition-all duration-500`}
                style={{ width: `${Math.min(100, prob)}%` }}
              />
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Retention Likelihood
            </p>
            <p className="mt-1.5 text-3xl font-extrabold font-mono tabular-nums text-[#14213D]">
              {retentionProb.toFixed(1)}%
            </p>
            <p className="mt-2 text-[11px] text-slate-500">
              Complement of predicted churn score
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Risk Classification
            </p>
            <p className={`mt-1.5 text-2xl font-bold ${theme.text}`}>
              {prediction.risk_level} Risk
            </p>
            <p className="mt-2 text-[11px] text-slate-500">
              {prediction.prediction_id
                ? `Saved as Record #${prediction.prediction_id}`
                : 'Live ML Inference'}
            </p>
          </div>
        </div>

        {/* Recommended Retention Action */}
        <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#2563EB] text-white flex items-center justify-center shrink-0 mt-0.5">
            <Lightbulb className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wide text-[#14213D]">
              Recommended Retention Action
            </h4>
            <p className="text-sm text-slate-700 mt-1 leading-relaxed">
              {prediction.recommendation}
            </p>
          </div>
        </div>

        {/* Contributing Risk Factors */}
        {Array.isArray(prediction.risk_factors) && prediction.risk_factors.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-3">
              <ShieldAlert className="w-4 h-4 text-[#14213D]" />
              <h4 className="text-xs font-bold uppercase tracking-wide text-[#14213D]">
                Key Contributing Factors
              </h4>
            </div>
            <ul className="space-y-2">
              {prediction.risk_factors.map((factor, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700"
                >
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 mt-1 ${
                      isChurn ? 'bg-orange-500' : 'bg-emerald-500'
                    }`}
                  />
                  <span>{factor}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Footer Actions */}
        <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={onReset}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-[#14213D] hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Form
          </button>

          {onViewHistory && (
            <button
              onClick={onViewHistory}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] cursor-pointer"
            >
              View Prediction History
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
