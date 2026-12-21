import React from 'react';

export default function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  accent = 'blue',
  onClick,
}) {
  const accents = {
    blue: {
      iconBg: 'bg-blue-50 text-blue-600 border-blue-100',
      bar: 'bg-blue-600',
    },
    navy: {
      iconBg: 'bg-slate-100 text-[#14213D] border-slate-200',
      bar: 'bg-[#14213D]',
    },
    green: {
      iconBg: 'bg-emerald-50 text-emerald-600 border-emerald-100',
      bar: 'bg-emerald-500',
    },
    orange: {
      iconBg: 'bg-orange-50 text-orange-600 border-orange-100',
      bar: 'bg-orange-500',
    },
    red: {
      iconBg: 'bg-red-50 text-red-600 border-red-100',
      bar: 'bg-red-600',
    },
    amber: {
      iconBg: 'bg-amber-50 text-amber-600 border-amber-100',
      bar: 'bg-amber-500',
    },
  };

  const style = accents[accent] || accents.blue;
  const Wrapper = onClick ? 'button' : 'div';

  return (
    <Wrapper
      onClick={onClick}
      className={`group relative bg-white border border-slate-200 rounded-xl p-5 text-left w-full shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-all duration-200 overflow-hidden ${
        onClick ? 'cursor-pointer hover:border-blue-300 hover:shadow-md' : 'hover:border-slate-300 hover:shadow-sm'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 truncate">
            {title}
          </p>
          <p className="mt-2 text-2xl sm:text-[26px] font-bold tracking-tight text-[#14213D] tabular-nums font-mono">
            {value}
          </p>
          {subtitle && (
            <p className="mt-1.5 text-xs text-slate-500 truncate">{subtitle}</p>
          )}
        </div>
        {Icon && (
          <div className={`w-10 h-10 rounded-lg border flex items-center justify-center shrink-0 ${style.iconBg}`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
      <div className={`absolute bottom-0 left-0 right-0 h-0.5 ${style.bar} opacity-0 group-hover:opacity-100 transition-opacity`} />
    </Wrapper>
  );
}
