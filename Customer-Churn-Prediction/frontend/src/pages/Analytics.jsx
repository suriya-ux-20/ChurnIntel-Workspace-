import React, { useState, useEffect, useCallback } from 'react';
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
import { RefreshCw, Cpu, BarChart3 } from 'lucide-react';
import ChartCard from '../components/ChartCard';
import {
  SkeletonChart,
  SkeletonCard,
  ErrorState,
  CHART_TOOLTIP_STYLE,
} from '../components/LoadingState';
import {
  getChurnAnalytics,
  getContractAnalytics,
  getSegmentAnalytics,
  getDemographicsAnalytics,
  getChargesAnalytics,
  getServicesAnalytics,
  getRiskDistribution,
  getModelMetrics,
} from '../services/api';
import { formatCurrency, formatNumber, formatPercent } from '../utils/formatters';

export default function Analytics({ defaultTab = 'churn' }) {
  const [activeTab, setActiveTab] = useState(defaultTab);
  const [churnData, setChurnData] = useState(null);
  const [contracts, setContracts] = useState([]);
  const [segments, setSegments] = useState(null);
  const [demographics, setDemographics] = useState(null);
  const [charges, setCharges] = useState(null);
  const [services, setServices] = useState([]);
  const [riskDist, setRiskDist] = useState([]);
  const [modelMetrics, setModelMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [cRes, ctRes, sRes, dRes, chRes, svRes, rRes, mRes] = await Promise.all([
        getChurnAnalytics(),
        getContractAnalytics(),
        getSegmentAnalytics(),
        getDemographicsAnalytics(),
        getChargesAnalytics(),
        getServicesAnalytics(),
        getRiskDistribution(),
        getModelMetrics(),
      ]);
      setChurnData(cRes.data || cRes);
      setContracts(ctRes.data || ctRes);
      setSegments(sRes.data || sRes);
      setDemographics(dRes.data || dRes);
      setCharges(chRes.data || chRes);
      const svData = svRes.data || svRes;
      setServices(svData.services || []);
      setRiskDist(rRes.data || rRes);
      setModelMetrics(mRes.data || mRes);
    } catch (err) {
      setError(err.message || 'Failed to load analytics data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const distribution = churnData?.distribution || [];
  const tenureTrends = churnData?.tenure_trends || [];
  const genderData = demographics?.by_gender || [];
  const paymentData = segments?.by_payment_method || [];
  const internetData = segments?.by_internet_service || [];
  const chargeBands = charges?.bands || [];
  const chargeStatus = charges?.by_status || [];

  const ev = modelMetrics?.evaluation || {};
  const cm = ev.confusion_matrix || {};
  const rocCurve = ev.roc_curve || [];
  const importances = (ev.feature_importances || []).slice(0, 12).map((f) => ({
    ...f,
    label: f.feature.replace(/_/g, ' '),
    absVal: Math.abs(f.importance),
    fill: f.importance >= 0 ? '#DC2626' : '#10B981',
  }));
  const comparison = modelMetrics?.model_comparison || {};

  return (
    <div className="space-y-6">
      {/* Header & Tabs */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#14213D] tracking-tight">
            {activeTab === 'model' ? 'ML Model Performance' : 'Customer Analytics'}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            {activeTab === 'model'
              ? 'Evaluation metrics, ROC curve, confusion matrix, and feature coefficients from the active trained model.'
              : 'Comprehensive churn breakdowns across contract, demographics, tenure, billing, services, and risk tiers.'}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="inline-flex p-1 rounded-lg bg-slate-200/70 border border-slate-200 text-xs">
            <button
              onClick={() => setActiveTab('churn')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md font-semibold transition-all cursor-pointer ${
                activeTab === 'churn'
                  ? 'bg-white text-[#14213D] shadow-sm'
                  : 'text-slate-600 hover:text-[#14213D]'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              Churn Analytics
            </button>
            <button
              onClick={() => setActiveTab('model')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md font-semibold transition-all cursor-pointer ${
                activeTab === 'model'
                  ? 'bg-white text-[#14213D] shadow-sm'
                  : 'text-slate-600 hover:text-[#14213D]'
              }`}
            >
              <Cpu className="w-3.5 h-3.5" />
              Model Performance
            </button>
          </div>

          <button
            onClick={loadAll}
            className="p-2 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-[#14213D] hover:bg-slate-50 cursor-pointer"
            title="Refresh Analytics"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {error && <ErrorState message={error} onRetry={loadAll} />}

      {activeTab === 'churn' ? (
        <div className="space-y-6">
          {/* 1. Overall Churn Distribution & 2. Churn by Contract Type */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ChartCard
              title="1. Overall Churn Distribution"
              subtitle="Share of retained vs churned accounts across the entire dataset"
            >
              {loading || distribution.length === 0 ? (
                <SkeletonChart />
              ) : (
                <div className="h-[260px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={distribution}
                        dataKey="count"
                        nameKey="name"
                        innerRadius={62}
                        outerRadius={95}
                        paddingAngle={3}
                        label={({ name, percent }) =>
                          `${name} ${(percent * 100).toFixed(1)}%`
                        }
                      >
                        {distribution.map((e, i) => (
                          <Cell key={i} fill={e.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={CHART_TOOLTIP_STYLE}
                        formatter={(val) => [formatNumber(val), 'Customers']}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </ChartCard>

            <ChartCard
              title="2. Churn by Contract Type"
              subtitle="Churn rate (%) comparing month-to-month vs multi-year commitments"
            >
              {loading || contracts.length === 0 ? (
                <SkeletonChart />
              ) : (
                <div className="h-[260px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={contracts} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                      <XAxis dataKey="contract" tick={{ fontSize: 11, fill: '#334155' }} axisLine={false} tickLine={false} />
                      <YAxis unit="%" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                      <Tooltip
                        contentStyle={CHART_TOOLTIP_STYLE}
                        formatter={(val) => [formatPercent(val), 'Churn Rate']}
                      />
                      <Bar dataKey="churn_rate" radius={[6, 6, 0, 0]} maxBarSize={56}>
                        {contracts.map((c, idx) => (
                          <Cell
                            key={idx}
                            fill={
                              c.churn_rate >= 30
                                ? '#DC2626'
                                : c.churn_rate >= 15
                                ? '#F97316'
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
          </div>

          {/* 3. Churn by Gender (+ Demographics) & 4. Churn by Tenure */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ChartCard
              title="3. Churn by Gender & Demographics"
              subtitle="Gender churn breakdown alongside senior citizen, partner, and dependent segments"
            >
              {loading || genderData.length === 0 ? (
                <SkeletonChart />
              ) : (
                <div className="space-y-4">
                  <div className="h-[190px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={genderData} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                        <XAxis dataKey="segment" tick={{ fontSize: 12, fill: '#334155' }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                        <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                        <Legend wrapperStyle={{ fontSize: '11px' }} />
                        <Bar dataKey="retained" name="Retained" fill="#10B981" radius={[4, 4, 0, 0]} maxBarSize={48} />
                        <Bar dataKey="churned" name="Churned" fill="#DC2626" radius={[4, 4, 0, 0]} maxBarSize={48} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-[11px]">
                    {[
                      ...(demographics?.by_senior_citizen || []),
                      ...(demographics?.by_dependents || []),
                    ].map((d) => (
                      <div key={d.segment} className="p-2 rounded-lg bg-slate-50 border border-slate-200">
                        <span className="text-slate-500 block truncate">{d.segment}</span>
                        <span className="font-mono font-bold text-[#14213D]">
                          {d.churn_rate}% churn
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </ChartCard>

            <ChartCard
              title="4. Churn by Tenure Cohort"
              subtitle="Customer churn rate (%) across tenure duration brackets"
            >
              {loading || tenureTrends.length === 0 ? (
                <SkeletonChart />
              ) : (
                <div className="h-[260px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={tenureTrends} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                      <XAxis dataKey="tenure_cohort" tick={{ fontSize: 11, fill: '#334155' }} axisLine={false} tickLine={false} />
                      <YAxis unit="%" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                      <Tooltip
                        contentStyle={CHART_TOOLTIP_STYLE}
                        formatter={(val, name) => [
                          formatPercent(val),
                          name === 'churn_rate' ? 'Actual Churn' : 'Avg ML Prob.',
                        ]}
                      />
                      <Legend wrapperStyle={{ fontSize: '11px' }} />
                      <Line type="monotone" dataKey="churn_rate" name="Actual Churn %" stroke="#DC2626" strokeWidth={2.5} dot={{ r: 4 }} />
                      <Line type="monotone" dataKey="avg_probability" name="Avg ML Prob. %" stroke="#2563EB" strokeWidth={2} strokeDasharray="5 5" dot={{ r: 3 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
            </ChartCard>
          </div>

          {/* 5. Churn by Payment Method & 6. Monthly Charges Analysis */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ChartCard
              title="5. Churn by Payment Method"
              subtitle="Electronic check vs automatic payment churn rate comparison"
            >
              {loading || paymentData.length === 0 ? (
                <SkeletonChart />
              ) : (
                <div className="h-[260px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={paymentData}
                      layout="vertical"
                      margin={{ top: 5, right: 24, left: 20, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                      <XAxis type="number" unit="%" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                      <YAxis type="category" dataKey="segment" width={145} tick={{ fontSize: 11, fill: '#334155' }} axisLine={false} tickLine={false} />
                      <Tooltip
                        contentStyle={CHART_TOOLTIP_STYLE}
                        formatter={(val) => [formatPercent(val), 'Churn Rate']}
                      />
                      <Bar dataKey="churn_rate" radius={[0, 6, 6, 0]} maxBarSize={26}>
                        {paymentData.map((p, idx) => (
                          <Cell
                            key={idx}
                            fill={p.churn_rate >= 30 ? '#DC2626' : '#2563EB'}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </ChartCard>

            <ChartCard
              title="6. Monthly Charges Analysis"
              subtitle="Churn rate (%) across monthly billing bands and status averages"
            >
              {loading || chargeBands.length === 0 ? (
                <SkeletonChart />
              ) : (
                <div className="space-y-4">
                  <div className="h-[200px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chargeBands} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                        <XAxis dataKey="band" tick={{ fontSize: 11, fill: '#334155' }} axisLine={false} tickLine={false} />
                        <YAxis unit="%" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                        <Tooltip
                          contentStyle={CHART_TOOLTIP_STYLE}
                          formatter={(val) => [formatPercent(val), 'Churn Rate']}
                        />
                        <Bar dataKey="churn_rate" fill="#2563EB" radius={[6, 6, 0, 0]} maxBarSize={44} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                    {chargeStatus.map((cs) => (
                      <div key={cs.status} className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                        <span className="text-slate-500 font-medium">{cs.status} Avg Bill</span>
                        <p className="font-mono font-bold text-[#14213D] mt-0.5">
                          {formatCurrency(cs.avg_monthly)}/mo · {cs.avg_tenure} mo tenure
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </ChartCard>
          </div>

          {/* 7. Customer Service Usage Analysis & 8. Customer Risk Segmentation */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <ChartCard
              title="7. Customer Service Usage Analysis"
              subtitle="Churn rate (%) for customers with vs without each subscribed service or add-on"
              className="lg:col-span-7"
            >
              {loading || services.length === 0 ? (
                <SkeletonChart height={300} />
              ) : (
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={services}
                      margin={{ top: 10, right: 16, left: -16, bottom: 32 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                      <XAxis
                        dataKey="service"
                        tick={{ fontSize: 10, fill: '#334155' }}
                        angle={-25}
                        textAnchor="end"
                        interval={0}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis unit="%" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                      <Tooltip
                        contentStyle={CHART_TOOLTIP_STYLE}
                        formatter={(val) => formatPercent(val)}
                      />
                      <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '14px' }} />
                      <Bar dataKey="with_service_churn_rate" name="With Service (Yes)" fill="#2563EB" radius={[4, 4, 0, 0]} maxBarSize={18} />
                      <Bar dataKey="without_service_churn_rate" name="Without Service (No)" fill="#F97316" radius={[4, 4, 0, 0]} maxBarSize={18} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </ChartCard>

            <ChartCard
              title="8. Customer Risk Segmentation"
              subtitle="Risk tiers with monthly revenue exposure & internet segment churn"
              className="lg:col-span-5"
            >
              {loading || riskDist.length === 0 ? (
                <SkeletonChart height={300} />
              ) : (
                <div className="space-y-4">
                  <div className="h-[190px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={riskDist} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                        <XAxis dataKey="risk_level" tick={{ fontSize: 11, fill: '#334155' }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                        <Tooltip
                          contentStyle={CHART_TOOLTIP_STYLE}
                          formatter={(val) => [formatNumber(val), 'Customers']}
                        />
                        <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={48}>
                          {riskDist.map((r, i) => (
                            <Cell key={i} fill={r.color} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="pt-3 border-t border-slate-100">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-2">
                      By Internet Service
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      {internetData.map((item) => (
                        <div key={item.segment} className="p-2 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                          <span className="text-slate-500 block truncate">{item.segment}</span>
                          <span className="font-mono font-bold text-[#14213D]">
                            {item.churn_rate}%
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </ChartCard>
          </div>
        </div>
      ) : (
        /* Model Performance Tab */
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            {loading || !modelMetrics ? (
              Array.from({ length: 5 }).map((_, i) => <SkeletonCard key={i} />)
            ) : (
              [
                { label: 'Champion Model', value: modelMetrics.best_model_name, mono: false },
                { label: 'Accuracy', value: `${((ev.accuracy || 0) * 100).toFixed(2)}%`, mono: true },
                { label: 'Precision', value: `${((ev.precision || 0) * 100).toFixed(2)}%`, mono: true },
                { label: 'Recall', value: `${((ev.recall || 0) * 100).toFixed(2)}%`, mono: true },
                { label: 'ROC-AUC', value: (ev.roc_auc || 0).toFixed(4), mono: true },
              ].map((kpi) => (
                <div key={kpi.label} className="bg-white border border-slate-200 rounded-xl p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    {kpi.label}
                  </p>
                  <p className={`mt-2 text-xl font-bold text-[#14213D] ${kpi.mono ? 'font-mono tabular-nums' : ''}`}>
                    {kpi.value}
                  </p>
                </div>
              ))
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ChartCard
              title="ROC Curve"
              subtitle={`True Positive Rate vs False Positive Rate (AUC = ${(ev.roc_auc || 0).toFixed(4)})`}
            >
              {loading || rocCurve.length === 0 ? (
                <SkeletonChart />
              ) : (
                <div className="h-[260px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={rocCurve} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="fpr" type="number" domain={[0, 1]} tick={{ fontSize: 11, fill: '#64748B' }} />
                      <YAxis dataKey="tpr" type="number" domain={[0, 1]} tick={{ fontSize: 11, fill: '#64748B' }} />
                      <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                      <Line type="monotone" dataKey="tpr" name="Model ROC" stroke="#2563EB" strokeWidth={2.5} dot={false} />
                      <Line type="linear" dataKey="fpr" name="Random Baseline" stroke="#94A3B8" strokeDasharray="5 5" dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
            </ChartCard>

            <ChartCard
              title="Confusion Matrix"
              subtitle={`Test set evaluation (${formatNumber(modelMetrics?.test_size || 0)} held-out samples)`}
            >
              <div className="grid grid-cols-2 gap-4 h-full content-center py-4">
                <div className="p-5 rounded-xl bg-emerald-50 border border-emerald-200 text-center">
                  <p className="text-[11px] font-semibold uppercase text-emerald-700">True Negative</p>
                  <p className="text-3xl font-extrabold font-mono text-emerald-800 mt-1">
                    {cm.true_negative ?? '—'}
                  </p>
                  <p className="text-[11px] text-emerald-700/80 mt-1">Correctly retained</p>
                </div>
                <div className="p-5 rounded-xl bg-amber-50 border border-amber-200 text-center">
                  <p className="text-[11px] font-semibold uppercase text-amber-700">False Positive</p>
                  <p className="text-3xl font-extrabold font-mono text-amber-800 mt-1">
                    {cm.false_positive ?? '—'}
                  </p>
                  <p className="text-[11px] text-amber-700/80 mt-1">False alarm</p>
                </div>
                <div className="p-5 rounded-xl bg-orange-50 border border-orange-200 text-center">
                  <p className="text-[11px] font-semibold uppercase text-orange-700">False Negative</p>
                  <p className="text-3xl font-extrabold font-mono text-orange-800 mt-1">
                    {cm.false_negative ?? '—'}
                  </p>
                  <p className="text-[11px] text-orange-700/80 mt-1">Missed churn</p>
                </div>
                <div className="p-5 rounded-xl bg-blue-50 border border-blue-200 text-center">
                  <p className="text-[11px] font-semibold uppercase text-blue-700">True Positive</p>
                  <p className="text-3xl font-extrabold font-mono text-blue-800 mt-1">
                    {cm.true_positive ?? '—'}
                  </p>
                  <p className="text-[11px] text-blue-700/80 mt-1">Correctly flagged</p>
                </div>
              </div>
            </ChartCard>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <ChartCard
              title="Top Feature Coefficients"
              subtitle="Positive values increase churn risk (red); negative values promote retention (green)"
              className="lg:col-span-7"
            >
              {loading || importances.length === 0 ? (
                <SkeletonChart height={300} />
              ) : (
                <div className="h-[320px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={importances} layout="vertical" margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                      <XAxis type="number" tick={{ fontSize: 11, fill: '#64748B' }} />
                      <YAxis type="category" dataKey="label" width={165} tick={{ fontSize: 10, fill: '#334155' }} axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                      <Bar dataKey="importance" radius={[0, 4, 4, 0]} maxBarSize={20}>
                        {importances.map((e, i) => (
                          <Cell key={i} fill={e.fill} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </ChartCard>

            <ChartCard
              title="Model Benchmark Comparison"
              subtitle="Cross-algorithm comparison recorded during training pipeline"
              className="lg:col-span-5"
            >
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 text-slate-500 uppercase text-[10px]">
                    <tr>
                      <th className="py-2.5 pr-2">Model</th>
                      <th className="py-2.5 px-2 text-right">Acc.</th>
                      <th className="py-2.5 px-2 text-right">F1</th>
                      <th className="py-2.5 pl-2 text-right">AUC</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono">
                    {Object.entries(comparison).map(([name, m]) => {
                      const isBest = name === modelMetrics?.best_model_name;
                      return (
                        <tr key={name} className={isBest ? 'bg-blue-50/70' : ''}>
                          <td className="py-3 pr-2 font-sans font-semibold text-[#14213D]">
                            {name}
                            {isBest && (
                              <span className="ml-2 px-1.5 py-0.5 rounded bg-[#2563EB] text-white text-[9px] uppercase">
                                Active
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-2 text-right">{(m.accuracy * 100).toFixed(1)}%</td>
                          <td className="py-3 px-2 text-right">{(m.f1_score * 100).toFixed(1)}%</td>
                          <td className="py-3 pl-2 text-right font-bold">{m.roc_auc.toFixed(3)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className="mt-4 pt-4 border-t border-slate-100 text-[11px] text-slate-500 space-y-1">
                <p>Total Dataset: <strong className="font-mono text-[#14213D]">{formatNumber(modelMetrics?.sample_size || 0)}</strong></p>
                <p>Training Split: <strong className="font-mono text-[#14213D]">{formatNumber(modelMetrics?.train_size || 0)}</strong></p>
                <p>Test Split: <strong className="font-mono text-[#14213D]">{formatNumber(modelMetrics?.test_size || 0)}</strong></p>
              </div>
            </ChartCard>
          </div>
        </div>
      )}
    </div>
  );
}
