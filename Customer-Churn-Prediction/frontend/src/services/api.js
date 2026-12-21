/**
 * Centralized API client for Customer Churn Prediction platform.
 * Communicates with the Flask REST backend via Axios.
 */

import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

function formatErrorValue(value) {
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) return value.map(formatErrorValue).join(', ');
  if (value && typeof value === 'object') {
    return Object.entries(value)
      .map(([k, v]) => `${k}: ${formatErrorValue(v)}`)
      .join(' | ');
  }
  return String(value ?? '');
}

// Response interceptor for consistent, human-readable error extraction
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const payload = error.response?.data;
    const detailMsg = payload?.details ? formatErrorValue(payload.details) : '';
    const rawBase =
      payload?.error ??
      payload?.message ??
      error.message ??
      'An unexpected network error occurred.';
    const baseMsg = formatErrorValue(rawBase);
    return Promise.reject(new Error(detailMsg ? `${baseMsg} (${detailMsg})` : baseMsg));
  }
);

export const getHealth = () => api.get('/health');

export const getConfigInfo = () => api.get('/config/info');

export const getDashboardStats = () => api.get('/dashboard/stats');

export const getCustomers = (params = {}) => api.get('/customers', { params });

export const getCustomerById = (customerId) => api.get(`/customers/${customerId}`);

export const getHighRiskCustomers = (limit = 10) =>
  api.get('/customers/high-risk', { params: { limit } });

export const getChurnAnalytics = () => api.get('/analytics/churn');

export const getRiskDistribution = () => api.get('/analytics/risk-distribution');

export const getContractAnalytics = () => api.get('/analytics/contracts');

export const getSegmentAnalytics = () => api.get('/analytics/segments');

export const getDemographicsAnalytics = () => api.get('/analytics/demographics');

export const getChargesAnalytics = () => api.get('/analytics/charges');

export const getServicesAnalytics = () => api.get('/analytics/services');

export const getRetentionInsights = () => api.get('/analytics/retention-insights');

export const getModelMetrics = () => api.get('/model/metrics');

export const predictCustomer = (customerData) => api.post('/predict', customerData);

export const predictBatch = (customers) => api.post('/predict/batch', { customers });

export const getPredictions = (params = {}) => {
  if (typeof params === 'number') {
    return api.get('/predictions', { params: { limit: params } });
  }
  return api.get('/predictions', { params });
};

export default api;
