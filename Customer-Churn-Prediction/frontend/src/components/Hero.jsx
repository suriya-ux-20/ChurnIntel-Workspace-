import React from 'react';
import {
  ArrowRight,
  LayoutDashboard,
  CheckCircle2,
  AlertTriangle,
  Users,
  TrendingDown,
  ShieldCheck,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from 'recharts';
import { formatPercent } from '../utils/formatters';

export default function Hero({
  stats,
  contracts = [],
  modelMetrics,
  onGetStarted,
  onExploreDashboard,
}) {
  const accuracy = modelMetrics?.evaluation?.accuracy
    ? `${(modelMetrics.evaluation.accuracy * 100).toFixed(1)}%`
    : '—';
  const rocAuc = modelMetrics?.evaluation?.roc_auc
    ? modelMetrics.evaluation.roc_auc.toFixed(3)
    : '—';

  const barColors = ['#DC2626', '#F97316', '#10B981'];

  return (
    <section className="relative bg-white border-b border-slate-200 overflow-hidden">
      {/* Subtle enterprise grid pattern */}
      <div
        className="absolute inset-0 opacity-[0.035] pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(to right, #14213D 1px, transparent 1px), linear-gradient(to bottom, #14213D 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Column */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-[#2563EB] text-xs font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB]" />
              Enterprise ML Retention Platform
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[52px] font-extrabold text-[#14213D] tracking-tight leading-[1.1]">
              Predict Customer Churn.{' '}
              <span className="text-[#2563EB]">Retain Your Customers.</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
              An enterprise analytics and machine learning platform that identifies at-risk subscribers early, explains key churn drivers, and recommends targeted retention strategies backed by real customer data.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={onGetStarted}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer"
              >
                Get Started
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={onExploreDashboard}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-white hover:bg-slate-50 text-[#14213D] border border-slate-300 text-sm font-semibold transition-colors cursor-pointer"
              >
                <LayoutDashboard className="w-4 h-4 text-[#2563EB]" />
                Explore Dashboard
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-3 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Live {modelMetrics?.best_model_name || 'ML'} Model
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Accuracy: <strong className="text-[#14213D] font-mono">{accuracy}</strong>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                ROC-AUC: <strong className="text-[#14213D] font-mono">{rocAuc}</strong>
              </span>
            </div>
          </div>

          {/* Right Column: Live Dashboard Preview */}
          <div className="lg:col-span-6">
            <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] shadow-xl overflow-hidden">
              {/* Mock Browser Chrome */}
              <div className="h-10 px-4 bg-[#14213D] flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-400/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
                </div>
                <span className="text-[11px] font-mono text-slate-300">
                  churnintel / dashboard
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] font-mono text-emerald-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  LIVE
                </span>
              </div>

              {/* Real Live Data Preview */}
              <div className="p-5 space-y-4">
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-white border border-slate-200 rounded-xl p-3.5">
                    <div className="flex items-center justify-between text-slate-500">
                      <span className="text-[10px] font-semibold uppercase tracking-wide">
                        Customers
                      </span>
                      <Users className="w-3.5 h-3.5 text-[#2563EB]" />
                    </div>
                    <p className="mt-1.5 text-lg font-bold font-mono text-[#14213D] tabular-nums">
                      {stats?.total_customers?.formatted || '—'}
                    </p>
                  </div>

                  <div className="bg-white border border-slate-200 rounded-xl p-3.5">
                    <div className="flex items-center justify-between text-slate-500">
                      <span className="text-[10px] font-semibold uppercase tracking-wide">
                        Retention
                      </span>
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    </div>
                    <p className="mt-1.5 text-lg font-bold font-mono text-emerald-700 tabular-nums">
                      {stats?.retention_rate?.formatted || '—'}
                    </p>
                  </div>

                  <div className="bg-white border border-slate-200 rounded-xl p-3.5">
                    <div className="flex items-center justify-between text-slate-500">
                      <span className="text-[10px] font-semibold uppercase tracking-wide">
                        At Risk
                      </span>
                      <AlertTriangle className="w-3.5 h-3.5 text-orange-500" />
                    </div>
                    <p className="mt-1.5 text-lg font-bold font-mono text-orange-600 tabular-nums">
                      {stats?.high_risk_customers?.formatted || '—'}
                    </p>
                  </div>
                </div>

                {/* Live Churn by Contract Chart */}
                <div className="bg-white border border-slate-200 rounded-xl p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="text-xs font-bold text-[#14213D]">
                        Churn Rate by Contract Term
                      </p>
                      <p className="text-[10px] text-slate-500">
                        Live data from backend SQLite dataset
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-50 text-red-700 text-[10px] font-semibold">
                      <TrendingDown className="w-3 h-3" />
                      {stats?.churn_rate?.formatted || '—'} Overall
                    </span>
                  </div>

                  <div className="h-[170px] w-full">
                    {contracts.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={contracts}
                          margin={{ top: 8, right: 8, left: -24, bottom: 0 }}
                        >
                          <XAxis
                            dataKey="contract"
                            tick={{ fontSize: 11, fill: '#475569' }}
                            axisLine={false}
                            tickLine={false}
                          />
                          <YAxis
                            tick={{ fontSize: 10, fill: '#64748B' }}
                            axisLine={false}
                            tickLine={false}
                            unit="%"
                          />
                          <Tooltip
                            formatter={(val) => [formatPercent(val), 'Churn Rate']}
                            contentStyle={{
                              backgroundColor: '#FFFFFF',
                              border: '1px solid #E2E8F0',
                              borderRadius: '8px',
                              fontSize: '12px',
                            }}
                          />
                          <Bar dataKey="churn_rate" radius={[6, 6, 0, 0]} maxBarSize={52}>
                            {contracts.map((_, idx) => (
                              <Cell
                                key={idx}
                                fill={barColors[idx % barColors.length]}
                              />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="h-full flex items-center justify-center text-xs text-slate-400">
                        Loading live analytics preview...
                      </div>
                    )}
                  </div>
                </div>

                {/* Risk Legend Strip */}
                <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-white border border-slate-200 text-[11px]">
                  <span className="font-medium text-slate-600">Risk Tiers</span>
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                      Low
                    </span>
                    <span className="inline-flex items-center gap-1 text-amber-700 font-medium">
                      <span className="w-2 h-2 rounded-full bg-amber-500" />
                      Medium
                    </span>
                    <span className="inline-flex items-center gap-1 text-orange-700 font-medium">
                      <span className="w-2 h-2 rounded-full bg-orange-500" />
                      High
                    </span>
                    <span className="inline-flex items-center gap-1 text-red-700 font-medium">
                      <span className="w-2 h-2 rounded-full bg-red-600" />
                      Critical
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
