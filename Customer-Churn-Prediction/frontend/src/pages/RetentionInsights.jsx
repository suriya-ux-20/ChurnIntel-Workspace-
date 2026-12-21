import React, { useState, useEffect, useCallback } from 'react';
import {
  AlertTriangle,
  DollarSign,
  FileText,
  Wifi,
  Lightbulb,
  ArrowRight,
  RefreshCw,
  Sparkles,
  Users,
  ShieldCheck,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';
import StatCard from '../components/StatCard';
import ChartCard from '../components/ChartCard';
import RiskBadge from '../components/RiskBadge';
import CustomerDetailModal from '../components/CustomerDetailModal';
import {
  SkeletonCard,
  SkeletonTable,
  SkeletonChart,
  ErrorState,
  CHART_TOOLTIP_STYLE,
} from '../components/LoadingState';
import { getRetentionInsights } from '../services/api';
import { formatCurrency, formatNumber, formatPercent } from '../utils/formatters';

export default function RetentionInsights({ onNavigateTo, onLoadInPredictor }) {
  const [data, setData] = useState(null);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadInsights = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getRetentionInsights();
      setData(res.data || res);
    } catch (err) {
      setError(err.message || 'Failed to load retention insights.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInsights();
  }, [loadInsights]);

  const summary = data?.summary || {};
  const segments = data?.segments || [];
  const contractComp = data?.contract_comparison || [];
  const immediateCustomers = data?.immediate_attention_customers || [];

  const priorityBadge = (priority) => {
    if (priority === 'Critical') return 'bg-red-50 text-red-700 border-red-200';
    if (priority === 'High') return 'bg-orange-50 text-orange-700 border-orange-200';
    return 'bg-amber-50 text-amber-700 border-amber-200';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#14213D] tracking-tight">
            Retention Insights & Recommendations
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Prioritized high-risk segments, contract upgrade opportunities, and immediate outreach lists built from live data.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={loadInsights}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-[#14213D] hover:bg-slate-50 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            onClick={() => onNavigateTo('predictions')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Simulate Retention Offer
          </button>
        </div>
      </div>

      {error && <ErrorState message={error} onRetry={loadInsights} />}

      {/* Summary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {loading || !data ? (
          Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)
        ) : (
          <>
            <StatCard
              title="Immediate Attention"
              value={formatNumber(summary.immediate_attention_count)}
              subtitle={`Avg ${summary.avg_high_risk_probability}% churn probability`}
              icon={AlertTriangle}
              accent="red"
            />
            <StatCard
              title="Monthly Revenue at Risk"
              value={formatCurrency(summary.mrr_at_risk, 0)}
              subtitle={`${formatCurrency(summary.annual_revenue_at_risk, 0)} annualized`}
              icon={DollarSign}
              accent="orange"
            />
            <StatCard
              title="Contract Upgrade Targets"
              value={formatNumber(summary.contract_upgrade_candidates)}
              subtitle={`Of ${formatNumber(summary.total_mtm_customers)} month-to-month`}
              icon={FileText}
              accent="blue"
            />
            <StatCard
              title="Fiber Without Tech Support"
              value={formatNumber(summary.fiber_no_support_count)}
              subtitle="Strong service bundling opportunity"
              icon={Wifi}
              accent="amber"
            />
          </>
        )}
      </div>

      {/* High-Risk Segments & Strategies */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Lightbulb className="w-4 h-4 text-[#2563EB]" />
          <h2 className="text-sm font-bold text-[#14213D]">
            High-Risk Customer Segments & Suggested Strategies
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {loading
            ? Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)
            : segments.map((seg) => (
                <div
                  key={seg.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex flex-col justify-between gap-4 hover:border-blue-300 transition-colors"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full bg-blue-50 text-[#2563EB] border border-blue-100">
                        {seg.category}
                      </span>
                      <span
                        className={`text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full border ${priorityBadge(
                          seg.priority
                        )}`}
                      >
                        {seg.priority}
                      </span>
                    </div>

                    <h3 className="text-sm font-bold text-[#14213D]">{seg.title}</h3>
                    <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                      {seg.strategy}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 grid grid-cols-3 gap-2 text-center">
                    <div className="p-2 rounded-lg bg-slate-50">
                      <span className="text-[10px] text-slate-500 block">Accounts</span>
                      <span className="font-mono font-bold text-xs text-[#14213D]">
                        {formatNumber(seg.customer_count)}
                      </span>
                    </div>
                    <div className="p-2 rounded-lg bg-slate-50">
                      <span className="text-[10px] text-slate-500 block">Churn %</span>
                      <span className="font-mono font-bold text-xs text-red-600">
                        {seg.churn_rate}%
                      </span>
                    </div>
                    <div className="p-2 rounded-lg bg-slate-50">
                      <span className="text-[10px] text-slate-500 block">MRR</span>
                      <span className="font-mono font-bold text-xs text-[#14213D]">
                        {formatCurrency(seg.monthly_revenue, 0)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
        </div>
      </div>

      {/* Contract Upgrade Impact & Engagement Playbook */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <ChartCard
          title="Contract Upgrade Opportunity"
          subtitle="Observed churn rate drops sharply when moving customers off month-to-month contracts"
          className="lg:col-span-6"
        >
          {loading || contractComp.length === 0 ? (
            <SkeletonChart />
          ) : (
            <div className="h-[240px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={contractComp} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="contract" tick={{ fontSize: 11, fill: '#334155' }} axisLine={false} tickLine={false} />
                  <YAxis unit="%" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={CHART_TOOLTIP_STYLE}
                    formatter={(val) => [formatPercent(val), 'Observed Churn Rate']}
                  />
                  <Bar dataKey="churn_rate" radius={[6, 6, 0, 0]} maxBarSize={56}>
                    {contractComp.map((c, idx) => (
                      <Cell
                        key={idx}
                        fill={
                          c.contract === 'Month-to-month'
                            ? '#DC2626'
                            : c.contract === 'One year'
                            ? '#F59E0B'
                            : '#10B981'
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </ChartCard>

        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-[#14213D]">
              Customer Engagement Suggestions
            </h3>
            <p className="text-xs text-slate-500 mt-0.5 mb-4">
              Targeted outreach programs aligned with the model's top churn drivers.
            </p>
            <div className="space-y-3">
              {[
                {
                  icon: ShieldCheck,
                  title: '30 / 60 / 90-Day Onboarding Program',
                  desc: 'Prioritize early-lifecycle customers (0–6 months tenure) with setup guidance and satisfaction check-ins.',
                },
                {
                  icon: FileText,
                  title: 'Annual Contract Migration Offers',
                  desc: 'Target high-risk month-to-month subscribers with loyalty discounts or bundled service perks.',
                },
                {
                  icon: Wifi,
                  title: 'Support & Security Bundling',
                  desc: 'Pair high-bandwidth Fiber optic plans with Tech Support and Online Security trials to reduce service friction.',
                },
                {
                  icon: Users,
                  title: 'Auto-Pay Migration Incentive',
                  desc: 'Encourage Electronic Check payers to switch to automatic bank transfer or credit card billing.',
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="flex items-start gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200"
                  >
                    <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-[#2563EB] shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-[#14213D]">{item.title}</h4>
                      <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Immediate Attention Customer Table */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[#14213D]">
              Customers Requiring Immediate Attention
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Top 15 accounts sorted by churn probability and monthly recurring charges.
            </p>
          </div>
          <button
            onClick={() => onNavigateTo('customers')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] cursor-pointer"
          >
            Open Customer Directory
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {loading ? (
          <SkeletonTable rows={6} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wide font-semibold">
                <tr>
                  <th className="px-6 py-3">Customer ID</th>
                  <th className="px-4 py-3">Contract</th>
                  <th className="px-4 py-3">Payment Method</th>
                  <th className="px-4 py-3">Tenure</th>
                  <th className="px-4 py-3 text-right">Monthly</th>
                  <th className="px-4 py-3 text-right">Churn Prob.</th>
                  <th className="px-4 py-3">Risk</th>
                  <th className="px-6 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {immediateCustomers.map((c) => (
                  <tr
                    key={c.customer_id}
                    onClick={() => setSelectedCustomer(c)}
                    className="hover:bg-blue-50/40 transition-colors cursor-pointer"
                  >
                    <td className="px-6 py-3.5 font-mono font-semibold text-[#2563EB]">
                      {c.customer_id}
                    </td>
                    <td className="px-4 py-3.5 text-slate-700">{c.contract}</td>
                    <td className="px-4 py-3.5 text-slate-600">{c.payment_method}</td>
                    <td className="px-4 py-3.5 font-mono text-slate-600">{c.tenure} mo</td>
                    <td className="px-4 py-3.5 font-mono font-medium text-[#14213D] text-right">
                      {formatCurrency(c.monthly_charges)}
                    </td>
                    <td className="px-4 py-3.5 font-mono font-bold text-red-600 text-right">
                      {(c.churn_probability * 100).toFixed(1)}%
                    </td>
                    <td className="px-4 py-3.5">
                      <RiskBadge riskLevel={c.risk_level} size="xs" />
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onLoadInPredictor && onLoadInPredictor(c);
                        }}
                        className="px-2.5 py-1 rounded-md bg-blue-50 text-[#2563EB] hover:bg-[#2563EB] hover:text-white text-[11px] font-semibold transition-colors cursor-pointer"
                      >
                        Simulate
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <CustomerDetailModal
        customer={selectedCustomer}
        onClose={() => setSelectedCustomer(null)}
        onSimulate={onLoadInPredictor}
      />
    </div>
  );
}
