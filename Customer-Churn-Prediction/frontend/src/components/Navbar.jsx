import React, { useState } from 'react';
import { Activity, LayoutDashboard, Sparkles, Menu, X } from 'lucide-react';

export default function Navbar({ activePage, setActivePage }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { id: 'landing', label: 'Home' },
    { id: 'features', label: 'Features', isAnchor: true, href: '#features' },
    { id: 'how-it-works', label: 'How It Works', isAnchor: true, href: '#how-it-works' },
    { id: 'about', label: 'About', isAnchor: true, href: '#about' },
    { id: 'analytics', label: 'Analytics', page: 'analytics' },
    { id: 'dashboard', label: 'Dashboard', page: 'dashboard' },
  ];

  const handleNavClick = (link) => {
    setMobileMenuOpen(false);
    if (link.page) {
      setActivePage(link.page);
    } else if (link.isAnchor) {
      if (activePage !== 'landing') {
        setActivePage('landing');
        setTimeout(() => {
          document.querySelector(link.href)?.scrollIntoView({ behavior: 'smooth' });
        }, 120);
      } else {
        document.querySelector(link.href)?.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      setActivePage('landing');
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <button
          onClick={() => setActivePage('landing')}
          className="flex items-center gap-2.5 text-left cursor-pointer group shrink-0"
        >
          <div className="w-8 h-8 rounded-lg bg-[#14213D] flex items-center justify-center text-white group-hover:bg-[#2563EB] transition-colors">
            <Activity className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[15px] font-bold tracking-tight text-[#14213D] block leading-none">
              ChurnIntel
            </span>
            <span className="text-[10px] font-medium text-slate-500 block mt-0.5 leading-none">
              Retention Analytics
            </span>
          </div>
        </button>

        {/* Desktop Menu */}
        <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-slate-600">
          {navLinks.map((link) => {
            const isActive =
              (link.page && activePage === link.page) ||
              (link.id === 'landing' && activePage === 'landing');
            return (
              <button
                key={link.id}
                onClick={() => handleNavClick(link)}
                className={`transition-colors whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'text-[#2563EB] font-semibold'
                    : 'hover:text-[#14213D]'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setActivePage('predictions')}
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#14213D] bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:border-slate-300 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#2563EB]" />
            Predict Churn
          </button>

          <button
            onClick={() => setActivePage('dashboard')}
            className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] rounded-lg hover:bg-[#1D4ED8] shadow-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            Explore Dashboard
          </button>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-lg text-slate-600 hover:text-[#14213D] hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-1 shadow-lg">
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => handleNavClick(link)}
              className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:text-[#14213D] hover:bg-slate-50 transition-colors cursor-pointer"
            >
              {link.label}
            </button>
          ))}
          <div className="pt-3 mt-2 border-t border-slate-100 flex flex-col gap-2 sm:hidden">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                setActivePage('predictions');
              }}
              className="w-full py-2.5 text-xs font-semibold text-[#14213D] bg-slate-50 border border-slate-200 rounded-lg cursor-pointer"
            >
              Predict Churn
            </button>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                setActivePage('dashboard');
              }}
              className="w-full py-2.5 text-xs font-semibold text-white bg-[#2563EB] rounded-lg cursor-pointer"
            >
              Explore Dashboard
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
