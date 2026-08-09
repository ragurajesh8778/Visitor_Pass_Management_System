import React, { useEffect, useState } from 'react';
import API from '../../services/api';
import { Activity, Search, Filter, Clock, User, Shield } from 'lucide-react';

const ActivityHistoryPage = () => {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('');

  const fetchActivities = async () => {
    try {
      let url = `/activities?search=${search}`;
      if (actionFilter) url += `&action=${actionFilter}`;
      const res = await API.get(url);
      if (res.data.success) {
        setActivities(res.data.activities);
      }
    } catch (err) {
      console.error('Error fetching activity audit history:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActivities();
  }, [search, actionFilter]);

  const getActionBadge = (action) => {
    switch (action) {
      case 'Created':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/30';
      case 'Approved':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
      case 'Rejected':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/30';
      case 'Checked In':
        return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30';
      case 'Checked Out':
        return 'bg-slate-500/10 text-slate-400 border-slate-500/30';
      case 'Cancelled':
        return 'bg-gray-500/10 text-gray-400 border-gray-500/30';
      default:
        return 'bg-slate-500/10 text-slate-400 border-slate-500/30';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-white">System Activity & Audit Log</h1>
        <p className="text-sm text-slate-400">Complete immutable record of all visitor pass creations, approvals, check-ins, check-outs, and cancellations.</p>
      </div>

      {/* Filters Bar */}
      <div className="flex flex-col sm:flex-row items-center gap-4">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by visitor, employee, performed by user, remarks..."
            className="w-full rounded-xl border border-slate-800 bg-slate-900 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
          />
        </div>
        <select
          value={actionFilter}
          onChange={(e) => setActionFilter(e.target.value)}
          className="rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
        >
          <option value="">All Actions</option>
          <option value="Created">Created</option>
          <option value="Approved">Approved</option>
          <option value="Rejected">Rejected</option>
          <option value="Checked In">Checked In</option>
          <option value="Checked Out">Checked Out</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      {/* Activity Audit Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-xl">
        <table className="w-full text-left text-sm text-slate-300">
          <thead className="bg-slate-950/80 text-xs font-bold uppercase tracking-wider text-slate-400">
            <tr>
              <th className="px-6 py-4">Action</th>
              <th className="px-6 py-4">Visitor</th>
              <th className="px-6 py-4">Host Employee</th>
              <th className="px-6 py-4">Performed By</th>
              <th className="px-6 py-4">Date & Time</th>
              <th className="px-6 py-4">Remarks</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {loading ? (
              <tr>
                <td colSpan="6" className="py-8 text-center text-slate-500">
                  Loading activity logs...
                </td>
              </tr>
            ) : activities.length === 0 ? (
              <tr>
                <td colSpan="6" className="py-8 text-center text-slate-500">
                  No activity history found.
                </td>
              </tr>
            ) : (
              activities.map((act) => (
                <tr key={act._id} className="hover:bg-slate-800/40 transition">
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold border ${getActionBadge(act.action)}`}>
                      <Activity className="h-3.5 w-3.5" />
                      {act.action}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-medium text-white">
                    {act.visit?.visitor?.name || 'N/A'}
                  </td>
                  <td className="px-6 py-4 text-slate-300">
                    {act.visit?.employee?.name || 'N/A'}
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-semibold text-slate-200">{act.performedBy?.name || 'System'}</div>
                    <div className="text-[10px] text-slate-500 capitalize">{act.performedBy?.role || ''}</div>
                  </td>
                  <td className="px-6 py-4 text-xs text-slate-400 font-mono">
                    {new Date(act.dateTime).toLocaleString()}
                  </td>
                  <td className="px-6 py-4 text-xs italic text-slate-400 max-w-xs truncate">
                    {act.remarks || '-'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ActivityHistoryPage;
