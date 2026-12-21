/**
 * Formatting helpers for numbers, currency, dates, risk indicators, and retention logic.
 */

export const formatCurrency = (amount, decimals = 2) => {
  if (amount === undefined || amount === null || isNaN(amount)) return '$0.00';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(amount);
};

export const formatNumber = (num) => {
  if (num === undefined || num === null || isNaN(num)) return '0';
  return new Intl.NumberFormat('en-US').format(num);
};

export const formatPercent = (val, decimals = 1) => {
  if (val === undefined || val === null || isNaN(val)) return '0.0%';
  return `${Number(val).toFixed(decimals)}%`;
};

export const formatDateTime = (value) => {
  if (!value) return '—';
  const normalized = value.includes('T') ? value : value.replace(' ', 'T') + 'Z';
  const date = new Date(normalized);
  if (isNaN(date.getTime())) return value;
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const formatPredictionStatus = (prediction) => {
  if (!prediction) return 'Unknown';
  const lower = String(prediction).toLowerCase();
  if (lower.includes('churn')) return 'Likely to Churn';
  return 'Likely to Stay';
};

export const getRiskTheme = (riskLevel) => {
  const normalized = (riskLevel || '').toLowerCase();
  switch (normalized) {
    case 'low':
      return {
        label: 'Low Risk',
        shortLabel: 'Low',
        badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        dot: 'bg-emerald-500',
        text: 'text-emerald-700',
        accent: 'text-emerald-600',
        border: 'border-emerald-200',
        bg: 'bg-emerald-500',
        softBg: 'bg-emerald-50',
        fill: '#10B981',
      };
    case 'medium':
      return {
        label: 'Medium Risk',
        shortLabel: 'Medium',
        badge: 'bg-amber-50 text-amber-700 border-amber-200',
        dot: 'bg-amber-500',
        text: 'text-amber-700',
        accent: 'text-amber-600',
        border: 'border-amber-200',
        bg: 'bg-amber-500',
        softBg: 'bg-amber-50',
        fill: '#F59E0B',
      };
    case 'high':
      return {
        label: 'High Risk',
        shortLabel: 'High',
        badge: 'bg-orange-50 text-orange-700 border-orange-200',
        dot: 'bg-orange-500',
        text: 'text-orange-700',
        accent: 'text-orange-600',
        border: 'border-orange-200',
        bg: 'bg-orange-500',
        softBg: 'bg-orange-50',
        fill: '#F97316',
      };
    case 'critical':
      return {
        label: 'Critical Risk',
        shortLabel: 'Critical',
        badge: 'bg-red-50 text-red-700 border-red-200',
        dot: 'bg-red-600',
        text: 'text-red-700',
        accent: 'text-red-600',
        border: 'border-red-200',
        bg: 'bg-red-600',
        softBg: 'bg-red-50',
        fill: '#DC2626',
      };
    default:
      return {
        label: 'Unknown',
        shortLabel: 'Unknown',
        badge: 'bg-slate-100 text-slate-600 border-slate-200',
        dot: 'bg-slate-400',
        text: 'text-slate-600',
        accent: 'text-slate-500',
        border: 'border-slate-200',
        bg: 'bg-slate-400',
        softBg: 'bg-slate-50',
        fill: '#64748B',
      };
  }
};

/**
 * Derive tailored retention actions from real customer attributes.
 */
export const getAttributeRecommendations = (customer) => {
  if (!customer) return [];
  const actions = [];
  const contract = String(customer.contract || '').toLowerCase();
  const payment = String(customer.payment_method || '').toLowerCase();
  const internet = String(customer.internet_service || '').toLowerCase();
  const tech = String(customer.tech_support || '').toLowerCase();
  const sec = String(customer.online_security || '').toLowerCase();
  const tenure = Number(customer.tenure || 0);
  const monthly = Number(customer.monthly_charges || 0);

  if (contract.includes('month')) {
    actions.push({
      title: 'Offer Contract Upgrade',
      detail: 'Propose a 1-year or 2-year term with a loyalty discount to reduce switching risk.',
      tag: 'Contract',
    });
  }
  if (payment.includes('electronic check')) {
    actions.push({
      title: 'Migrate to Auto-Pay',
      detail: 'Offer a small monthly credit to move from Electronic Check to automatic bank or card billing.',
      tag: 'Billing',
    });
  }
  if (internet.includes('fiber') && tech === 'no') {
    actions.push({
      title: 'Add Tech Support Bundle',
      detail: 'Include complimentary Tech Support trial for this high-bandwidth Fiber optic account.',
      tag: 'Service',
    });
  }
  if (sec === 'no' && internet !== 'no') {
    actions.push({
      title: 'Bundle Online Security',
      detail: 'Reinforce perceived plan value with Online Security protection add-on.',
      tag: 'Value',
    });
  }
  if (tenure <= 6) {
    actions.push({
      title: 'Early Lifecycle Check-in',
      detail: 'Schedule a proactive onboarding call during the first 6 months to confirm satisfaction.',
      tag: 'Onboarding',
    });
  }
  if (monthly >= 80 && contract.includes('month')) {
    actions.push({
      title: 'Plan Cost Review',
      detail: 'Review service usage to ensure the customer feels strong ROI on their monthly bill.',
      tag: 'Pricing',
    });
  }

  if (actions.length === 0) {
    actions.push({
      title: 'Maintain Standard Engagement',
      detail: 'Keep regular quarterly check-ins and recognize account loyalty.',
      tag: 'Retention',
    });
  }
  return actions;
};
