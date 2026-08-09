import React, { useEffect, useState } from 'react';
import API from '../../services/api';
import StatusBadge from '../../components/common/StatusBadge';
import { History, Search, Filter, Calendar } from 'lucide-react';

const VisitorHistoryPage = () => {
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');

  const fetchHistory = async () => {
    try {
      let url = `/visits?search=${search}`;
      if (statusFilter) url += `&status=${statusFilter}`;
      if (dateFilter) url += `&visitDate=${dateFilter}`;
      const res = await API.get(url);
      if (res.data.success) {
        setVisits(res.data.visits);
      }
    } catch (err) {
      console.error('Error fetching visitor history:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [search, statusFilter, dateFilter]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-white">Visitor Pass History & Archives</h1>
        <p className="text-sm text-slate-400">Search and filter historical visitor records across all departments.</p>
      </div>

      {/* Filters Bar */}
      <div className="flex flex-col md:flex-row items-center gap-4">
        <div className="relative flex-1 w-full">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search visitor name, phone, company, host employee, purpose..."
            className="w-full rounded-xl border border-slate-800 bg-slate-900 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
          >
            <option value="">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
            <option value="Checked-In">Checked-In</option>
            <option value="Checked-Out">Checked-Out</option>
            <option value="Cancelled">Cancelled</option>
          </select>

          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
          />

          {dateFilter && (
            <button
              onClick={() => setDateFilter('')}
              className="text-xs text-indigo-400 hover:underline"
            >
              Clear Date
            </button>
          )}
        </div>
      </div>

      {/* History Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-xl">
        <table className="w-full text-left text-sm text-slate-300">
          <thead className="bg-slate-950/80 text-xs font-bold uppercase tracking-wider text-slate-400">
            <tr>
              <th className="px-6 py-4">Visitor</th>
              <th className="px-6 py-4">Host Employee</th>
              <th className="px-6 py-4">Visit Date</th>
              <th className="px-6 py-4">Purpose</th>
              <th className="px-6 py-4">Check-In</th>
              <th className="px-6 py-4">Check-Out</th>
              <th className="px-6 py-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {loading ? (
              <tr>
                <td colSpan="7" className="py-8 text-center text-slate-500">
                  Loading visitor history...
                </td>
              </tr>
            ) : visits.length === 0 ? (
              <tr>
                <td colSpan="7" className="py-8 text-center text-slate-500">
                  No records match your filter criteria.
                </td>
              </tr>
            ) : (
              visits.map((v) => (
                <tr key={v._id} className="hover:bg-slate-800/40 transition">
                  <td className="px-6 py-4">
                    <div className="font-semibold text-white">{v.visitor?.name}</div>
                    <div className="text-xs text-slate-400">{v.visitor?.phone} | {v.visitor?.company || 'N/A'}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-slate-200">{v.employee?.name}</div>
                    <div className="text-xs text-slate-400">{v.employee?.department}</div>
                  </td>
                  <td className="px-6 py-4 text-xs font-mono text-indigo-400">
                    {v.visitDate} @ {v.expectedArrivalTime}
                  </td>
                  <td className="px-6 py-4 text-slate-300 max-w-xs truncate">{v.purpose}</td>
                  <td className="px-6 py-4 text-xs font-mono text-emerald-400">
                    {v.checkInTime ? new Date(v.checkInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-'}
                  </td>
                  <td className="px-6 py-4 text-xs font-mono text-slate-400">
                    {v.checkOutTime ? new Date(v.checkOutTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-'}
                  </td>
                  <td className="px-6 py-4">
                    <StatusBadge status={v.status} />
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

export default VisitorHistoryPage;
