import React, { useState, useEffect, useCallback } from 'react';
import {
  Users,
  UserX,
  AlertTriangle,
  ShieldCheck,
  TrendingDown,
  DollarSign,
  RefreshCw,
  Sparkles,
  ArrowRight,
  Calendar,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import StatCard from '../components/StatCard';
import ChartCard from '../components/ChartCard';
import RiskBadge from '../components/RiskBadge';
import CustomerDetailModal from '../components/CustomerDetailModal';
import {
  SkeletonCard,
  SkeletonChart,
  SkeletonTable,
  ErrorState,
  CHART_TOOLTIP_STYLE,
} from '../components/LoadingState';
import {
  getDashboardStats,
  getChurnAnalytics,
  getRiskDistribution,
  getContractAnalytics,
  getHighRiskCustomers,
} from '../services/api';
import { formatCurrency, formatNumber, formatPercent } from '../utils/formatters';

export default function AdminDashboard({ onNavigateTo, onLoadInPredictor }) {
  const [stats, setStats] = useState(null);
  const [churnData, setChurnData] = useState(null);
  const [riskDist, setRiskDist] = useState([]);
  const [contracts, setContracts] = useState([]);
  const [highRiskList, setHighRiskList] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const loadDashboard = useCallback(async () => {
    setRefreshing(true);
    setError(null);
    try {
      const [statsRes, churnRes, riskRes, contractsRes, hrRes] = await Promise.all([
        getDashboardStats(),
        getChurnAnalytics(),
        getRiskDistribution(),
        getContractAnalytics(),
        getHighRiskCustomers(8),
      ]);
      setStats(statsRes.data || statsRes);
      setChurnData(churnRes.data || churnRes);
      setRiskDist(riskRes.data || riskRes);
      setContracts(contractsRes.data || contractsRes);
      setHighRiskList(hrRes.data || hrRes);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard data.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const currentDate = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const distribution = churnData?.distribution || [];
  const tenureTrends = churnData?.tenure_trends || [];
  const totalCount = stats?.total_customers?.value || 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#14213D] tracking-tight">
            Customer Churn Dashboard
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time portfolio health, risk segmentation, and high-priority churn alerts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs font-mono text-slate-600">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            {currentDate}
          </span>
          <button
            onClick={loadDashboard}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-[#14213D] hover:bg-slate-50 transition-colors disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            onClick={() => onNavigateTo('predictions')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            New Prediction
          </button>
        </div>
      </div>

      {error && <ErrorState message={error} onRetry={loadDashboard} />}

      {/* KPI Grid (All required KPIs) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {loading || !stats ? (
          Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
        ) : (
          <>
            <StatCard
              title="Total Customers"
              value={stats.total_customers?.formatted}
              subtitle={stats.total_customers?.subtitle}
              icon={Users}
              accent="navy"
              onClick={() => onNavigateTo('customers')}
            />
            <StatCard
              title="Predicted Churn Customers"
              value={stats.predicted_churn_customers?.formatted}
              subtitle={stats.predicted_churn_customers?.subtitle}
              icon={UserX}
              accent="red"
              onClick={() => onNavigateTo('customers')}
            />
            <StatCard
              title="Customers at Risk"
              value={stats.high_risk_customers?.formatted}
              subtitle={stats.high_risk_customers?.subtitle}
              icon={AlertTriangle}
              accent="orange"
              onClick={() => onNavigateTo('retention')}
            />
            <StatCard
              title="Customer Retention Rate"
              value={stats.retention_rate?.formatted}
              subtitle={stats.retention_rate?.subtitle}
              icon={ShieldCheck}
              accent="green"
            />
            <StatCard
              title="Churn Rate"
              value={stats.churn_rate?.formatted}
              subtitle={stats.churn_rate?.subtitle}
              icon={TrendingDown}
              accent="red"
              onClick={() => onNavigateTo('analytics')}
            />
            <StatCard
              title="Monthly Revenue at Risk"
              value={stats.revenue_at_risk?.formatted}
              subtitle={`${stats.revenue_at_risk?.annual_formatted} · ${stats.revenue_at_risk?.subtitle}`}
              icon={DollarSign}
              accent="amber"
              onClick={() => onNavigateTo('retention')}
            />
          </>
        )}
      </div>

      {/* Primary Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <ChartCard
          title="Churn vs Retained Distribution"
          subtitle="Overall historical outcome across the active customer dataset"
          className="lg:col-span-5"
        >
          {loading || distribution.length === 0 ? (
            <SkeletonChart />
          ) : (
            <div className="flex flex-col h-full">
              <div className="h-[220px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={distribution}
                      dataKey="count"
                      nameKey="name"
                      innerRadius={58}
                      outerRadius={88}
                      paddingAngle={3}
                      strokeWidth={0}
                    >
                      {distribution.map((entry, idx) => (
                        <Cell key={idx} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={CHART_TOOLTIP_STYLE}
                      formatter={(val, name) => [
                        `${formatNumber(val)} (${
                          totalCount ? ((val / totalCount) * 100).toFixed(1) : 0
                        }%)`,
                        name,
                      ]}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                {distribution.map((item) => (
                  <div key={item.name} className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-2 text-slate-600 font-medium">
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      {item.name}
                    </span>
                    <span className="font-mono font-bold text-[#14213D]">
                      {formatNumber(item.count)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </ChartCard>

        <ChartCard
          title="Customer Segmentation by Risk Tier"
          subtitle="Account count and monthly revenue exposure across ML probability tiers"
          className="lg:col-span-7"
          action={
            <button
              onClick={() => onNavigateTo('retention')}
              className="text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] cursor-pointer"
            >
              View Playbooks →
            </button>
          }
        >
          {loading || riskDist.length === 0 ? (
            <SkeletonChart />
          ) : (
            <div className="space-y-4">
              <div className="h-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={riskDist} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis
                      dataKey="risk_level"
                      tick={{ fontSize: 12, fill: '#334155' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 11, fill: '#64748B' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={CHART_TOOLTIP_STYLE}
                      formatter={(val) => [formatNumber(val), 'Customers']}
                    />
                    <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={56}>
                      {riskDist.map((entry, idx) => (
                        <Cell key={idx} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-slate-100">
                {riskDist.map((tier) => (
                  <div key={tier.risk_level} className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-600">
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: tier.color }}
                      />
                      {tier.risk_level}
                    </div>
                    <p className="text-sm font-bold font-mono text-[#14213D] mt-0.5">
                      {formatNumber(tier.count)}
                    </p>
                    <p className="text-[10px] text-slate-500 font-mono">
                      Avg {tier.avg_probability}% prob
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </ChartCard>
      </div>

      {/* Secondary Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard
          title="Churn Rate by Tenure Cohort"
          subtitle="Track how customer loyalty strengthens across lifecycle months"
        >
          {loading || tenureTrends.length === 0 ? (
            <SkeletonChart />
          ) : (
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={tenureTrends} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="tenure_cohort"
                    tick={{ fontSize: 11, fill: '#475569' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    unit="%"
                    tick={{ fontSize: 11, fill: '#64748B' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={CHART_TOOLTIP_STYLE}
                    formatter={(val, name) => [
                      formatPercent(val),
                      name === 'churn_rate' ? 'Actual Churn Rate' : 'Avg ML Probability',
                    ]}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Line
                    type="monotone"
                    dataKey="churn_rate"
                    name="Actual Churn Rate"
                    stroke="#DC2626"
                    strokeWidth={2.5}
                    dot={{ r: 4, fill: '#DC2626' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="avg_probability"
                    name="Avg ML Probability"
                    stroke="#2563EB"
                    strokeWidth={2}
                    strokeDasharray="5 5"
                    dot={{ r: 3, fill: '#2563EB' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </ChartCard>

        <ChartCard
          title="Churn by Contract Type"
          subtitle="Compare churned vs retained customer counts across contract commitments"
        >
          {loading || contracts.length === 0 ? (
            <SkeletonChart />
          ) : (
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={contracts} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="contract"
                    tick={{ fontSize: 11, fill: '#475569' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#64748B' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Bar
                    dataKey="active"
                    name="Retained"
                    fill="#10B981"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={42}
                  />
                  <Bar
                    dataKey="churned"
                    name="Churned"
                    fill="#DC2626"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={42}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </ChartCard>
      </div>

      {/* High-Risk Priority Customers Table */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-[#14213D]">
              Priority High-Risk Accounts
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Top customers ranked by ML churn probability and monthly billing value.
            </p>
          </div>
          <button
            onClick={() => onNavigateTo('customers')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] cursor-pointer"
          >
            View All Customers
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {loading ? (
          <SkeletonTable rows={5} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wide font-semibold">
                <tr>
                  <th className="px-6 py-3">Customer ID</th>
                  <th className="px-4 py-3">Contract</th>
                  <th className="px-4 py-3">Tenure</th>
                  <th className="px-4 py-3">Internet</th>
                  <th className="px-4 py-3 text-right">Monthly Charges</th>
                  <th className="px-4 py-3 text-right">Churn Prob.</th>
                  <th className="px-6 py-3 text-right">Risk Level</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {highRiskList.map((cust) => (
                  <tr
                    key={cust.customer_id}
                    onClick={() => setSelectedCustomer(cust)}
                    className="hover:bg-blue-50/40 transition-colors cursor-pointer"
                  >
                    <td className="px-6 py-3.5 font-mono font-semibold text-[#2563EB]">
                      {cust.customer_id}
                    </td>
                    <td className="px-4 py-3.5 text-slate-700">{cust.contract}</td>
                    <td className="px-4 py-3.5 font-mono text-slate-600">{cust.tenure} mo</td>
                    <td className="px-4 py-3.5 text-slate-700">{cust.internet_service}</td>
                    <td className="px-4 py-3.5 font-mono font-medium text-[#14213D] text-right">
                      {formatCurrency(cust.monthly_charges)}
                    </td>
                    <td className="px-4 py-3.5 font-mono font-bold text-red-600 text-right">
                      {(cust.churn_probability * 100).toFixed(1)}%
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <RiskBadge riskLevel={cust.risk_level} size="xs" />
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
