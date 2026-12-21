import React from 'react';
import { getRiskTheme } from '../utils/formatters';

export default function RiskBadge({ riskLevel, size = 'sm', showDot = true }) {
  const theme = getRiskTheme(riskLevel);

  const sizeClasses = {
    xs: 'px-2 py-0.5 text-[10px]',
    sm: 'px-2.5 py-0.5 text-xs',
    md: 'px-3 py-1 text-xs',
    lg: 'px-3.5 py-1.5 text-sm',
  }[size] || 'px-2.5 py-0.5 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold whitespace-nowrap ${theme.badge} ${sizeClasses}`}
    >
      {showDot && <span className={`w-1.5 h-1.5 rounded-full ${theme.dot}`} />}
      {theme.label}
    </span>
  );
}
