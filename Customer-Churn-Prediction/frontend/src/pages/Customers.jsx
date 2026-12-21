import React, { useState, useEffect, useCallback } from 'react';
import { Download, Sparkles } from 'lucide-react';
import CustomerTable from '../components/CustomerTable';
import CustomerDetailModal from '../components/CustomerDetailModal';
import { ErrorState } from '../components/LoadingState';
import { getCustomers } from '../services/api';

export default function Customers({
  initialSearch = '',
  onNavigateTo,
  onLoadInPredictor,
}) {
  const defaultPerPage = (() => {
    try {
      const saved = Number(localStorage.getItem('churnintel_per_page'));
      return [10, 20, 50].includes(saved) ? saved : 20;
    } catch {
      return 20;
    }
  })();

  const [customersData, setCustomersData] = useState({
    customers: [],
    pagination: {},
  });
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    page: 1,
    per_page: defaultPerPage,
    search: initialSearch,
    risk: '',
    contract: '',
    churn_status: '',
    sort_by: 'customer_id',
    sort_dir: 'asc',
  });

  useEffect(() => {
    setFilters((prev) => ({
      ...prev,
      search: initialSearch,
      page: 1,
    }));
  }, [initialSearch]);

  const fetchCustomerList = useCallback(async (params) => {
    setLoading(true);
    setError(null);
    try {
      const res = await getCustomers(params);
      setCustomersData(res.data || res);
    } catch (err) {
      setError(err.message || 'Failed to load customers.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCustomerList(filters);
  }, [filters, fetchCustomerList]);

  const handleFilterUpdate = (updates) => {
    setFilters((prev) => ({ ...prev, ...updates }));
  };

  const exportCSV = () => {
    if (!customersData.customers?.length) return;
    const headers = [
      'Customer ID',
      'Gender',
      'Senior Citizen',
      'Partner',
      'Dependents',
      'Tenure',
      'Contract',
      'Internet Service',
      'Payment Method',
      'Monthly Charges',
      'Total Charges',
      'Churn Probability',
      'Risk Level',
      'Prediction',
    ];
    const rows = customersData.customers.map((c) => [
      c.customer_id,
      c.gender,
      c.senior_citizen,
      c.partner,
      c.dependents,
      c.tenure,
      `"${c.contract}"`,
      `"${c.internet_service}"`,
      `"${c.payment_method}"`,
      c.monthly_charges,
      c.total_charges,
      `${(c.churn_probability * 100).toFixed(1)}%`,
      c.risk_level,
      `"${c.prediction}"`,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `customers_page_${filters.page}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#14213D] tracking-tight">
            Customer Management
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Browse customer accounts, filter by churn status or risk tier, and inspect full profiles.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={exportCSV}
            disabled={!customersData.customers?.length}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-[#14213D] hover:bg-slate-50 disabled:opacity-50 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>

          <button
            onClick={() => onNavigateTo('predictions')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Predict New Customer
          </button>
        </div>
      </div>

      {error && (
        <ErrorState message={error} onRetry={() => fetchCustomerList(filters)} />
      )}

      <CustomerTable
        customers={customersData.customers}
        pagination={customersData.pagination}
        loading={loading}
        onPageChange={(page) => handleFilterUpdate({ page })}
        onFilterChange={handleFilterUpdate}
        onSelectCustomer={setSelectedCustomer}
        searchQuery={filters.search}
        selectedRisk={filters.risk}
        selectedContract={filters.contract}
        selectedStatus={filters.churn_status}
        sortBy={filters.sort_by}
        sortDir={filters.sort_dir}
      />

      <CustomerDetailModal
        customer={selectedCustomer}
        onClose={() => setSelectedCustomer(null)}
        onSimulate={onLoadInPredictor}
      />
    </div>
  );
}
