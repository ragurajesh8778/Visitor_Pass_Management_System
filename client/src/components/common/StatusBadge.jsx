import React from 'react';
import { CheckCircle2, XCircle, Clock, LogIn, LogOut, AlertCircle } from 'lucide-react';

const StatusBadge = ({ status }) => {
  const getBadgeStyle = () => {
    switch (status) {
      case 'Pending':
        return {
          bg: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
          icon: Clock,
          label: 'Pending Approval',
        };
      case 'Approved':
        return {
          bg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
          icon: CheckCircle2,
          label: 'Approved',
        };
      case 'Rejected':
        return {
          bg: 'bg-rose-500/10 text-rose-400 border-rose-500/30',
          icon: XCircle,
          label: 'Rejected',
        };
      case 'Checked-In':
        return {
          bg: 'bg-blue-500/10 text-blue-400 border-blue-500/30',
          icon: LogIn,
          label: 'Checked-In',
        };
      case 'Checked-Out':
        return {
          bg: 'bg-slate-500/10 text-slate-400 border-slate-500/30',
          icon: LogOut,
          label: 'Checked-Out',
        };
      case 'Cancelled':
        return {
          bg: 'bg-gray-500/10 text-gray-400 border-gray-500/30',
          icon: AlertCircle,
          label: 'Cancelled',
        };
      default:
        return {
          bg: 'bg-slate-500/10 text-slate-400 border-slate-500/30',
          icon: Clock,
          label: status || 'Unknown',
        };
    }
  };

  const config = getBadgeStyle();
  const Icon = config.icon;

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${config.bg}`}>
      <Icon className="w-3.5 h-3.5" />
      {config.label}
    </span>
  );
};

export default StatusBadge;
