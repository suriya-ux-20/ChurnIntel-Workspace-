import React from 'react';
import {
  LayoutDashboard,
  Sparkles,
  BarChart3,
  Users,
  Lightbulb,
  History,
  Settings,
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
  Activity,
  X,
  Cpu,
} from 'lucide-react';

const NAV_GROUPS = [
  {
    title: 'Overview',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'predictions', label: 'Churn Prediction', icon: Sparkles },
    ],
  },
  {
    title: 'Intelligence',
    items: [
      { id: 'analytics', label: 'Customer Analytics', icon: BarChart3 },
      { id: 'customers', label: 'Customer Management', icon: Users },
      { id: 'retention', label: 'Retention Insights', icon: Lightbulb },
      { id: 'history', label: 'Prediction History', icon: History },
    ],
  },
  {
    title: 'System',
    items: [
      { id: 'model-performance', label: 'Model Metrics', icon: Cpu },
      { id: 'settings', label: 'Settings / About', icon: Settings },
    ],
  },
];

export default function Sidebar({
  activeTab,
  setActiveTab,
  collapsed,
  setCollapsed,
  mobileOpen,
  setMobileOpen,
  onBackToHome,
  apiHealthy = true,
}) {
  const handleSelect = (id) => {
    setActiveTab(id);
    if (setMobileOpen) setMobileOpen(false);
  };

  const renderContent = (isMobile = false) => {
    const isNarrow = collapsed && !isMobile;

    return (
      <div className="flex flex-col h-full bg-[#14213D] text-slate-300 select-none">
        {/* Brand Header */}
        <div className="h-16 px-4 border-b border-white/10 flex items-center justify-between gap-2 shrink-0">
          <button
            onClick={onBackToHome}
            className="flex items-center gap-2.5 text-left min-w-0 cursor-pointer group"
          >
            <div className="w-8 h-8 rounded-lg bg-[#2563EB] flex items-center justify-center text-white shrink-0 shadow-sm">
              <Activity className="w-4 h-4" />
            </div>
            {!isNarrow && (
              <div className="min-w-0">
                <span className="text-sm font-bold text-white tracking-tight block leading-tight">
                  ChurnIntel
                </span>
                <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">
                  Analytics Suite
                </span>
              </div>
            )}
          </button>

          {isMobile ? (
            <button
              onClick={() => setMobileOpen(false)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              aria-label="Close sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          ) : (
            <button
              onClick={() => setCollapsed(!collapsed)}
              className="hidden lg:flex p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {collapsed ? (
                <ChevronRight className="w-4 h-4" />
              ) : (
                <ChevronLeft className="w-4 h-4" />
              )}
            </button>
          )}
        </div>

        {/* Navigation Groups */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {NAV_GROUPS.map((group) => (
            <div key={group.title}>
              {!isNarrow && (
                <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400/80">
                  {group.title}
                </p>
              )}
              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive =
                    activeTab === item.id ||
                    (item.id === 'dashboard' && activeTab === 'overview');
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleSelect(item.id)}
                      title={isNarrow ? item.label : undefined}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-medium transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#2563EB] text-white font-semibold shadow-sm'
                          : 'text-slate-300 hover:text-white hover:bg-white/8'
                      } ${isNarrow ? 'justify-center' : ''}`}
                    >
                      <Icon
                        className={`w-[18px] h-[18px] shrink-0 ${
                          isActive ? 'text-white' : 'text-slate-400'
                        }`}
                      />
                      {!isNarrow && <span className="truncate">{item.label}</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Bottom Section */}
        <div className="p-3 border-t border-white/10 space-y-2 shrink-0">
          {!isNarrow && (
            <div className="px-3 py-2.5 rounded-lg bg-white/5 border border-white/10">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  ML Backend
                </span>
                <span
                  className={`inline-flex items-center gap-1 text-[10px] font-mono ${
                    apiHealthy ? 'text-emerald-400' : 'text-amber-400'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      apiHealthy ? 'bg-emerald-400' : 'bg-amber-400'
                    }`}
                  />
                  {apiHealthy ? 'Online' : 'Offline'}
                </span>
              </div>
              <p className="text-xs font-medium text-white mt-1 truncate">
                Logistic Regression
              </p>
            </div>
          )}

          <button
            onClick={onBackToHome}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-white/8 transition-colors cursor-pointer ${
              isNarrow ? 'justify-center' : ''
            }`}
            title={isNarrow ? 'Back to Landing Page' : undefined}
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            {!isNarrow && <span>Back to Landing Page</span>}
          </button>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside
        className={`hidden lg:block sticky top-0 h-screen shrink-0 transition-all duration-200 border-r border-slate-200 ${
          collapsed ? 'w-[72px]' : 'w-64'
        }`}
      >
        {renderContent(false)}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#14213D]/50 backdrop-blur-[2px]"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] h-full shadow-2xl z-10">
            {renderContent(true)}
          </aside>
        </div>
      )}
    </>
  );
}
