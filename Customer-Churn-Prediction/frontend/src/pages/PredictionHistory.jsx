import React, { useState, useEffect, useCallback } from 'react';
import {
  Search,
  Download,
  RefreshCw,
  ArrowUpDown,
  History,
  Sparkles,
  X,
  Eye,
} from 'lucide-react';
import RiskBadge from '../components/RiskBadge';
import {
  SkeletonTable,
  EmptyState,
  ErrorState,
} from '../components/LoadingState';
import { getPredictions } from '../services/api';
import {
  formatDateTime,
  formatPredictionStatus,
  formatCurrency,
} from '../utils/formatters';

export default function PredictionHistory({ onNavigateTo, onLoadInPredictor }) {
  const [records, setRecords] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selected, setSelected] = useState(null);
  const [filters, setFilters] = useState({
    search: '',
    risk: '',
    status: '',
    sort_by: 'id',
    sort_dir: 'desc',
    limit: 100,
  });

  const loadHistory = useCallback(async (params) => {
    setLoading(true);
    setError(null);
    try {
      const res = await getPredictions(params);
      setRecords(res.data || []);
      setTotal(res.total !== undefined ? res.total : (res.data || []).length);
    } catch (err) {
      setError(err.message || 'Failed to fetch prediction history.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHistory(filters);
  }, [filters, loadHistory]);

  const handleSort = (col) => {
    setFilters((prev) => ({
      ...prev,
      sort_by: col,
      sort_dir: prev.sort_by === col && prev.sort_dir === 'desc' ? 'asc' : 'desc',
    }));
  };

  const parseInput = (jsonStr) => {
    try {
      return JSON.parse(jsonStr || '{}');
    } catch {
      return {};
    }
  };

  const exportCSV = () => {
    if (!records.length) return;
    const headers = [
      'ID',
      'Customer ID',
      'Date',
      'Churn Status',
      'Probability (%)',
      'Risk Category',
      'Recommendation',
    ];
    const rows = records.map((r) => [
      r.id,
      r.customer_id,
      `"${r.created_at}"`,
      `"${formatPredictionStatus(r.prediction)}"`,
      (r.churn_probability * 100).toFixed(1),
      r.risk_level,
      `"${String(r.recommendation || '').replace(/"/g, '""')}"`,
    ]);
    const csv = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'prediction_history.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const SortHeader = ({ column, label, align = 'left' }) => (
    <th
      onClick={() => handleSort(column)}
      className={`px-4 py-3 cursor-pointer select-none hover:text-[#14213D] whitespace-nowrap ${
        align === 'right' ? 'text-right' : 'text-left'
      }`}
    >
      <span className={`inline-flex items-center gap-1 ${align === 'right' ? 'flex-row-reverse' : ''}`}>
        {label}
        <ArrowUpDown
          className={`w-3 h-3 ${
            filters.sort_by === column ? 'text-[#2563EB]' : 'text-slate-400'
          }`}
        />
      </span>
    </th>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#14213D] tracking-tight">
            Prediction History
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Audit log of previous churn predictions stored in the SQLite database ({total} matching).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => loadHistory(filters)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-[#14213D] hover:bg-slate-50 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            onClick={exportCSV}
            disabled={!records.length}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-[#14213D] hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
          <button
            onClick={() => onNavigateTo('predictions')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            New Prediction
          </button>
        </div>
      </div>

      {error && <ErrorState message={error} onRetry={() => loadHistory(filters)} />}

      <div className="bg-white border border-slate-200 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
        {/* Search & Filter Toolbar */}
        <div className="p-4 sm:p-5 border-b border-slate-200 bg-slate-50/70 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, search: e.target.value }))
              }
              placeholder="Search by Customer ID or recommendation..."
              className="w-full pl-9 pr-8 py-2 bg-white border border-slate-200 rounded-lg text-xs text-[#14213D] placeholder-slate-400 focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100"
            />
            {filters.search && (
              <button
                onClick={() => setFilters((prev) => ({ ...prev, search: '' }))}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#14213D] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <select
              value={filters.status}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, status: e.target.value }))
              }
              className="bg-white border border-slate-200 text-[#14213D] rounded-lg px-3 py-2 focus:outline-none focus:border-[#2563EB]"
            >
              <option value="">All Statuses</option>
              <option value="churn">Likely to Churn</option>
              <option value="stay">Likely to Stay</option>
            </select>

            <select
              value={filters.risk}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, risk: e.target.value }))
              }
              className="bg-white border border-slate-200 text-[#14213D] rounded-lg px-3 py-2 focus:outline-none focus:border-[#2563EB]"
            >
              <option value="">All Risk Categories</option>
              <option value="Low">Low Risk</option>
              <option value="Medium">Medium Risk</option>
              <option value="High">High Risk</option>
              <option value="Critical">Critical Risk</option>
            </select>
          </div>
        </div>

        {loading ? (
          <SkeletonTable rows={6} />
        ) : records.length === 0 ? (
          <EmptyState
            icon={History}
            title="No predictions found"
            description="Run a customer churn prediction to start building your audit history, or clear your current filters."
            action={
              <button
                onClick={() => onNavigateTo('predictions')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Run First Prediction
              </button>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wide font-semibold">
                <tr>
                  <SortHeader column="id" label="#" />
                  <SortHeader column="customer_id" label="Customer ID" />
                  <SortHeader column="created_at" label="Prediction Date" />
                  <SortHeader column="prediction" label="Churn Status" />
                  <SortHeader column="churn_probability" label="Probability" align="right" />
                  <SortHeader column="risk_level" label="Risk Category" />
                  <th className="px-4 py-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {records.map((r) => {
                  const isChurn =
                    String(r.prediction || '').toLowerCase().includes('churn') ||
                    r.churn_probability >= 0.5;
                  return (
                    <tr
                      key={r.id}
                      onClick={() => setSelected(r)}
                      className="hover:bg-blue-50/40 transition-colors cursor-pointer"
                    >
                      <td className="px-4 py-3.5 font-mono text-slate-400">#{r.id}</td>
                      <td className="px-4 py-3.5 font-mono font-semibold text-[#2563EB]">
                        {r.customer_id}
                      </td>
                      <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap">
                        {formatDateTime(r.created_at)}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                            isChurn
                              ? 'bg-red-50 text-red-700'
                              : 'bg-emerald-50 text-emerald-700'
                          }`}
                        >
                          {formatPredictionStatus(r.prediction)}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 font-mono font-bold text-[#14213D] text-right">
                        {(r.churn_probability * 100).toFixed(1)}%
                      </td>
                      <td className="px-4 py-3.5">
                        <RiskBadge riskLevel={r.risk_level} size="xs" />
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelected(r);
                          }}
                          className="p-1.5 rounded-md text-slate-500 hover:text-[#2563EB] hover:bg-blue-50 cursor-pointer"
                          title="View snapshot"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Snapshot Modal */}
      {selected && (() => {
        const input = parseInput(selected.input_data_json);
        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#14213D]/50 backdrop-blur-[2px]"
            onClick={() => setSelected(null)}
          >
            <div
              className="w-full max-w-xl bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-6 py-4 bg-[#14213D] text-white flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-mono uppercase tracking-wider text-slate-300">
                    Prediction Snapshot #{selected.id}
                  </p>
                  <h3 className="text-base font-bold font-mono">{selected.customer_id}</h3>
                </div>
                <button
                  onClick={() => setSelected(null)}
                  className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-4">
                <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div>
                    <p className="text-[11px] font-semibold uppercase text-slate-500">
                      Result
                    </p>
                    <p className="text-lg font-bold text-[#14213D]">
                      {formatPredictionStatus(selected.prediction)} (
                      {(selected.churn_probability * 100).toFixed(1)}%)
                    </p>
                  </div>
                  <RiskBadge riskLevel={selected.risk_level} size="md" />
                </div>

                <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 text-xs text-slate-700 leading-relaxed">
                  <strong className="text-[#14213D] block mb-1">Recommendation</strong>
                  {selected.recommendation}
                </div>

                {Object.keys(input).length > 0 && (
                  <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 border border-slate-200 rounded-xl p-4">
                    <div><span className="text-slate-500">Contract:</span> <strong className="text-[#14213D]">{input.contract}</strong></div>
                    <div><span className="text-slate-500">Tenure:</span> <strong className="text-[#14213D] font-mono">{input.tenure} mo</strong></div>
                    <div><span className="text-slate-500">Internet:</span> <strong className="text-[#14213D]">{input.internet_service}</strong></div>
                    <div><span className="text-slate-500">Payment:</span> <strong className="text-[#14213D]">{input.payment_method}</strong></div>
                    <div><span className="text-slate-500">Monthly:</span> <strong className="text-[#14213D] font-mono">{formatCurrency(input.monthly_charges)}</strong></div>
                    <div><span className="text-slate-500">Tech Support:</span> <strong className="text-[#14213D]">{input.tech_support}</strong></div>
                  </div>
                )}

                <div className="flex items-center justify-between pt-2">
                  <button
                    onClick={() => setSelected(null)}
                    className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Close
                  </button>
                  {onLoadInPredictor && Object.keys(input).length > 0 && (
                    <button
                      onClick={() => {
                        onLoadInPredictor(input);
                        setSelected(null);
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-xs font-semibold text-white cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      Re-run in Predictor
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
