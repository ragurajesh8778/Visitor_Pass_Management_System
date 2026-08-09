import React from 'react';

const DashboardCard = ({ title, value, icon: Icon, color = 'indigo', subtitle }) => {
  const colorMap = {
    indigo: 'from-indigo-600/20 to-indigo-900/10 text-indigo-400 border-indigo-500/30',
    emerald: 'from-emerald-600/20 to-emerald-900/10 text-emerald-400 border-emerald-500/30',
    blue: 'from-blue-600/20 to-blue-900/10 text-blue-400 border-blue-500/30',
    amber: 'from-amber-600/20 to-amber-900/10 text-amber-400 border-amber-500/30',
    purple: 'from-purple-600/20 to-purple-900/10 text-purple-400 border-purple-500/30',
    rose: 'from-rose-600/20 to-rose-900/10 text-rose-400 border-rose-500/30',
  };

  const style = colorMap[color] || colorMap.indigo;

  return (
    <div className={`relative overflow-hidden rounded-2xl bg-gradient-to-br p-6 border shadow-lg backdrop-blur-xl ${style}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{title}</p>
          <p className="mt-2 text-3xl font-extrabold text-white tracking-tight">{value}</p>
          {subtitle && <p className="mt-1 text-xs text-slate-400">{subtitle}</p>}
        </div>
        {Icon && (
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-800/80 p-2.5 shadow-inner border border-white/5">
            <Icon className="h-6 w-6" />
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardCard;
