import React, { useState, useEffect } from 'react';
import { Menu, Search, Sparkles, Bell } from 'lucide-react';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import LandingPage from './pages/LandingPage';
import AdminDashboard from './pages/AdminDashboard';
import Customers from './pages/Customers';
import Predictions from './pages/Predictions';
import Analytics from './pages/Analytics';
import RetentionInsights from './pages/RetentionInsights';
import PredictionHistory from './pages/PredictionHistory';
import SettingsAbout from './pages/SettingsAbout';
import { getHealth } from './services/api';

const PAGE_TITLES = {
  dashboard: 'Churn Dashboard',
  overview: 'Churn Dashboard',
  predictions: 'Customer Churn Prediction',
  analytics: 'Customer Analytics',
  'churn-analysis': 'Customer Analytics',
  'model-performance': 'Model Performance',
  customers: 'Customer Management',
  retention: 'Retention Insights',
  history: 'Prediction History',
  settings: 'Settings / About',
};

const WORKSPACE_PAGES = new Set(Object.keys(PAGE_TITLES));

export default function App() {
  const [currentPage, setCurrentPage] = useState('landing');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [predictorSeed, setPredictorSeed] = useState(null);
  const [apiHealthy, setApiHealthy] = useState(true);

  useEffect(() => {
    let active = true;
    const check = () => {
      getHealth()
        .then(() => active && setApiHealthy(true))
        .catch(() => active && setApiHealthy(false));
    };
    check();
    const timer = setInterval(check, 30000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  const isWorkspace = WORKSPACE_PAGES.has(currentPage);

  const navigateTo = (pageId) => {
    setCurrentPage(pageId);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLoadInPredictor = (customerData) => {
    if (!customerData) return;
    setPredictorSeed({
      customer_id: customerData.customer_id || 'CUS-SIM',
      gender: customerData.gender || 'Male',
      senior_citizen: Number(customerData.senior_citizen || 0),
      partner: customerData.partner || 'No',
      dependents: customerData.dependents || 'No',
      tenure: Number(customerData.tenure || 12),
      phone_service: customerData.phone_service || 'Yes',
      multiple_lines: customerData.multiple_lines || 'No',
      internet_service: customerData.internet_service || 'Fiber optic',
      online_security: customerData.online_security || 'No',
      online_backup: customerData.online_backup || 'No',
      device_protection: customerData.device_protection || 'No',
      tech_support: customerData.tech_support || 'No',
      streaming_tv: customerData.streaming_tv || 'No',
      streaming_movies: customerData.streaming_movies || 'No',
      contract: customerData.contract || 'Month-to-month',
      paperless_billing: customerData.paperless_billing || 'Yes',
      payment_method: customerData.payment_method || 'Electronic check',
      monthly_charges: Number(customerData.monthly_charges || 70),
      total_charges: Number(customerData.total_charges || 840),
      _stamp: Date.now(),
    });
    navigateTo('predictions');
  };

  if (!isWorkspace) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] text-[#14213D]">
        <Navbar activePage={currentPage} setActivePage={navigateTo} />
        <main>
          <LandingPage setActivePage={navigateTo} />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#14213D] flex">
      <Sidebar
        activeTab={currentPage === 'churn-analysis' ? 'analytics' : currentPage}
        setActiveTab={navigateTo}
        collapsed={sidebarCollapsed}
        setCollapsed={setSidebarCollapsed}
        mobileOpen={mobileMenuOpen}
        setMobileOpen={setMobileMenuOpen}
        onBackToHome={() => navigateTo('landing')}
        apiHealthy={apiHealthy}
      />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Enterprise Header */}
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden sm:block">
              <p className="text-[11px] font-medium text-slate-400 leading-none">
                ChurnIntel Workspace
              </p>
              <h2 className="text-sm font-bold text-[#14213D] mt-0.5 leading-none">
                {PAGE_TITLES[currentPage] || 'Dashboard'}
              </h2>
            </div>
          </div>

          {/* Search */}
          <div className="relative flex-1 max-w-md hidden md:block">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search customers by ID, contract, or payment method..."
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') navigateTo('customers');
              }}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-[#14213D] placeholder-slate-400 focus:outline-none focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 transition-all"
            />
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-3 shrink-0">
            <div
              className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-medium ${
                apiHealthy
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border-amber-200'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  apiHealthy ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
              />
              {apiHealthy ? 'API Connected' : 'API Reconnecting'}
            </div>

            <button
              onClick={() => navigateTo('predictions')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Predict Churn</span>
            </button>

            <button
              onClick={() => navigateTo('retention')}
              className="p-2 rounded-lg text-slate-500 hover:text-[#14213D] hover:bg-slate-100 transition-colors cursor-pointer"
              title="View Retention Insights"
            >
              <Bell className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Main View */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto">
          {currentPage === 'dashboard' || currentPage === 'overview' ? (
            <AdminDashboard
              onNavigateTo={navigateTo}
              onLoadInPredictor={handleLoadInPredictor}
            />
          ) : currentPage === 'predictions' ? (
            <Predictions
              initialSeed={predictorSeed}
              onClearSeed={() => setPredictorSeed(null)}
              onNavigateTo={navigateTo}
            />
          ) : currentPage === 'analytics' || currentPage === 'churn-analysis' ? (
            <Analytics key="tab-churn" defaultTab="churn" />
          ) : currentPage === 'model-performance' ? (
            <Analytics key="tab-model" defaultTab="model" />
          ) : currentPage === 'customers' ? (
            <Customers
              initialSearch={globalSearch}
              onNavigateTo={navigateTo}
              onLoadInPredictor={handleLoadInPredictor}
            />
          ) : currentPage === 'retention' ? (
            <RetentionInsights
              onNavigateTo={navigateTo}
              onLoadInPredictor={handleLoadInPredictor}
            />
          ) : currentPage === 'history' ? (
            <PredictionHistory
              onNavigateTo={navigateTo}
              onLoadInPredictor={handleLoadInPredictor}
            />
          ) : currentPage === 'settings' ? (
            <SettingsAbout onNavigateTo={navigateTo} />
          ) : (
            <AdminDashboard
              onNavigateTo={navigateTo}
              onLoadInPredictor={handleLoadInPredictor}
            />
          )}
        </main>
      </div>
    </div>
  );
}
