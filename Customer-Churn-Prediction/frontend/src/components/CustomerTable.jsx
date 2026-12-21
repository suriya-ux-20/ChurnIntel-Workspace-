import React from 'react';
import {
  Search,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  X,
  Eye,
} from 'lucide-react';
import RiskBadge from './RiskBadge';
import { SkeletonTable, EmptyState } from './LoadingState';
import { formatCurrency, formatPredictionStatus } from '../utils/formatters';

export default function CustomerTable({
  customers = [],
  pagination = {},
  loading = false,
  onPageChange,
  onFilterChange,
  onSelectCustomer,
  searchQuery = '',
  selectedRisk = '',
  selectedContract = '',
  selectedStatus = '',
  sortBy = 'customer_id',
  sortDir = 'asc',
}) {
  const handleSort = (column) => {
    const newDir = sortBy === column && sortDir === 'asc' ? 'desc' : 'asc';
    onFilterChange({ sort_by: column, sort_dir: newDir });
  };

  const SortHeader = ({ column, label, align = 'left' }) => (
    <th
      onClick={() => handleSort(column)}
      className={`px-4 py-3 cursor-pointer select-none hover:text-[#14213D] transition-colors whitespace-nowrap ${
        align === 'right' ? 'text-right' : 'text-left'
      }`}
    >
      <span className={`inline-flex items-center gap-1 ${align === 'right' ? 'flex-row-reverse' : ''}`}>
        {label}
        <ArrowUpDown
          className={`w-3 h-3 ${
            sortBy === column ? 'text-[#2563EB]' : 'text-slate-400'
          }`}
        />
      </span>
    </th>
  );

  const page = pagination.page || 1;
  const totalPages = pagination.total_pages || 1;
  const total = pagination.total || 0;

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
      {/* Filter Toolbar */}
      <div className="p-4 sm:p-5 border-b border-slate-200 bg-slate-50/70 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onFilterChange({ search: e.target.value, page: 1 })}
            placeholder="Search ID, internet service, contract, or payment..."
            className="w-full pl-9 pr-8 py-2 bg-white border border-slate-200 rounded-lg text-xs text-[#14213D] placeholder-slate-400 focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100"
          />
          {searchQuery && (
            <button
              onClick={() => onFilterChange({ search: '', page: 1 })}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#14213D] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <select
            value={selectedStatus}
            onChange={(e) => onFilterChange({ churn_status: e.target.value, page: 1 })}
            className="bg-white border border-slate-200 text-[#14213D] rounded-lg px-3 py-2 focus:outline-none focus:border-[#2563EB]"
          >
            <option value="">All Churn Statuses</option>
            <option value="churn">Likely to Churn</option>
            <option value="stay">Likely to Stay</option>
          </select>

          <select
            value={selectedRisk}
            onChange={(e) => onFilterChange({ risk: e.target.value, page: 1 })}
            className="bg-white border border-slate-200 text-[#14213D] rounded-lg px-3 py-2 focus:outline-none focus:border-[#2563EB]"
          >
            <option value="">All Risk Levels</option>
            <option value="Low">Low Risk</option>
            <option value="Medium">Medium Risk</option>
            <option value="High">High Risk</option>
            <option value="Critical">Critical Risk</option>
          </select>

          <select
            value={selectedContract}
            onChange={(e) => onFilterChange({ contract: e.target.value, page: 1 })}
            className="bg-white border border-slate-200 text-[#14213D] rounded-lg px-3 py-2 focus:outline-none focus:border-[#2563EB]"
          >
            <option value="">All Contracts</option>
            <option value="Month-to-month">Month-to-month</option>
            <option value="One year">One year</option>
            <option value="Two year">Two year</option>
          </select>
        </div>
      </div>

      {/* Data Table */}
      {loading ? (
        <SkeletonTable rows={8} />
      ) : customers.length === 0 ? (
        <EmptyState
          title="No matching customers"
          description="Try adjusting your search query or clearing the active filters."
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wide font-semibold">
              <tr>
                <SortHeader column="customer_id" label="Customer ID" />
                <th className="px-4 py-3 whitespace-nowrap">Details</th>
                <SortHeader column="contract" label="Contract" />
                <SortHeader column="tenure" label="Tenure" align="right" />
                <SortHeader column="monthly_charges" label="Monthly" align="right" />
                <th className="px-4 py-3 whitespace-nowrap">Prediction Status</th>
                <SortHeader column="churn_probability" label="Prob." align="right" />
                <SortHeader column="risk_level" label="Risk Level" align="right" />
                <th className="px-4 py-3 text-right whitespace-nowrap">View</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {customers.map((c) => {
                const isChurn =
                  String(c.prediction || '').toLowerCase().includes('churn') ||
                  c.churn_probability >= 0.5;
                return (
                  <tr
                    key={c.customer_id}
                    onClick={() => onSelectCustomer && onSelectCustomer(c)}
                    className="hover:bg-blue-50/40 transition-colors cursor-pointer"
                  >
                    <td className="px-4 py-3.5 font-mono font-semibold text-[#2563EB] whitespace-nowrap">
                      {c.customer_id}
                    </td>
                    <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap">
                      {c.gender} · {c.internet_service}
                    </td>
                    <td className="px-4 py-3.5 text-slate-700 whitespace-nowrap">
                      {c.contract}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-slate-600 text-right whitespace-nowrap">
                      {c.tenure} mo
                    </td>
                    <td className="px-4 py-3.5 font-mono font-medium text-[#14213D] text-right whitespace-nowrap">
                      {formatCurrency(c.monthly_charges)}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span
                        className={`inline-flex px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                          isChurn
                            ? 'bg-red-50 text-red-700'
                            : 'bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        {formatPredictionStatus(c.prediction)}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-mono font-bold text-[#14213D] text-right whitespace-nowrap">
                      {(c.churn_probability * 100).toFixed(1)}%
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <RiskBadge riskLevel={c.risk_level} size="xs" />
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectCustomer && onSelectCustomer(c);
                        }}
                        className="p-1.5 rounded-md text-slate-500 hover:text-[#2563EB] hover:bg-blue-50 transition-colors cursor-pointer"
                        title="Inspect customer details"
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

      {/* Pagination Footer */}
      <div className="px-5 py-3.5 border-t border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
        <span>
          Showing page <strong className="text-[#14213D] font-mono">{page}</strong> of{' '}
          <strong className="text-[#14213D] font-mono">{totalPages}</strong> (
          <strong className="text-[#14213D] font-mono">{total.toLocaleString()}</strong> total customers)
        </span>
        <div className="flex items-center gap-2">
          <button
            disabled={page <= 1 || loading}
            onClick={() => onPageChange(page - 1)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-slate-200 font-medium text-[#14213D] hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            Previous
          </button>
          <button
            disabled={page >= totalPages || loading}
            onClick={() => onPageChange(page + 1)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-slate-200 font-medium text-[#14213D] hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
          >
            Next
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
