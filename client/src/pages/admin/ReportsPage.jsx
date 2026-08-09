import React, { useEffect, useState } from 'react';
import API from '../../services/api';
import StatusBadge from '../../components/common/StatusBadge';
import { FileBarChart, Calendar, Filter, Download } from 'lucide-react';

const ReportsPage = () => {
  const [range, setRange] = useState('today');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchReport = async () => {
    setLoading(true);
    try {
      let url = `/reports/visitors?range=${range}`;
      if (range === 'custom' && startDate && endDate) {
        url += `&startDate=${startDate}&endDate=${endDate}`;
      }
      const res = await API.get(url);
      if (res.data.success) {
        setReportData(res.data);
      }
    } catch (err) {
      console.error('Error fetching reports:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, [range]);

  const handleCustomSearch = (e) => {
    e.preventDefault();
    if (startDate && endDate) {
      fetchReport();
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white">Visitor Reports & Analytics</h1>
          <p className="text-sm text-slate-400">Generate and review organizational visitor statistics over custom time intervals.</p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
        <div className="flex items-center gap-3">
          <Filter className="h-5 w-5 text-indigo-400" />
          <span className="text-sm font-bold text-white">Time Range:</span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setRange('today')}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                range === 'today'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'border border-slate-800 bg-slate-950 text-slate-400 hover:text-white'
              }`}
            >
              Today
            </button>
            <button
              onClick={() => setRange('this_week')}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                range === 'this_week'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'border border-slate-800 bg-slate-950 text-slate-400 hover:text-white'
              }`}
            >
              This Week
            </button>
            <button
              onClick={() => setRange('custom')}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                range === 'custom'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'border border-slate-800 bg-slate-950 text-slate-400 hover:text-white'
              }`}
            >
              Custom Range
            </button>
          </div>
        </div>

        {range === 'custom' && (
          <form onSubmit={handleCustomSearch} className="flex items-center gap-2">
            <input
              type="date"
              required
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs text-white focus:outline-none"
            />
            <span className="text-xs text-slate-500">to</span>
            <input
              type="date"
              required
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs text-white focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-500"
            >
              Apply Filter
            </button>
          </form>
        )}
      </div>

      {/* Statistics Metric Cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-7">
        <div className="rounded-2xl border border-indigo-500/30 bg-indigo-500/10 p-4 text-center">
          <p className="text-xs font-semibold text-indigo-300">Total Visits</p>
          <p className="mt-1 text-2xl font-black text-white">{reportData?.stats?.total || 0}</p>
        </div>
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-center">
          <p className="text-xs font-semibold text-emerald-300">Approved</p>
          <p className="mt-1 text-2xl font-black text-white">{reportData?.stats?.approved || 0}</p>
        </div>
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-center">
          <p className="text-xs font-semibold text-rose-300">Rejected</p>
          <p className="mt-1 text-2xl font-black text-white">{reportData?.stats?.rejected || 0}</p>
        </div>
        <div className="rounded-2xl border border-blue-500/30 bg-blue-500/10 p-4 text-center">
          <p className="text-xs font-semibold text-blue-300">Checked-In</p>
          <p className="mt-1 text-2xl font-black text-white">{reportData?.stats?.checkedIn || 0}</p>
        </div>
        <div className="rounded-2xl border border-slate-500/30 bg-slate-500/10 p-4 text-center">
          <p className="text-xs font-semibold text-slate-300">Checked-Out</p>
          <p className="mt-1 text-2xl font-black text-white">{reportData?.stats?.checkedOut || 0}</p>
        </div>
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-center">
          <p className="text-xs font-semibold text-amber-300">Pending</p>
          <p className="mt-1 text-2xl font-black text-white">{reportData?.stats?.pending || 0}</p>
        </div>
        <div className="rounded-2xl border border-gray-500/30 bg-gray-500/10 p-4 text-center">
          <p className="text-xs font-semibold text-gray-300">Cancelled</p>
          <p className="mt-1 text-2xl font-black text-white">{reportData?.stats?.cancelled || 0}</p>
        </div>
      </div>

      {/* Visitor Record Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-xl">
        <div className="border-b border-slate-800 px-6 py-4">
          <h3 className="text-base font-bold text-white">Report Details ({reportData?.visits?.length || 0} Records)</h3>
        </div>
        <table className="w-full text-left text-sm text-slate-300">
          <thead className="bg-slate-950/80 text-xs font-bold uppercase tracking-wider text-slate-400">
            <tr>
              <th className="px-6 py-4">Visitor</th>
              <th className="px-6 py-4">Host Employee</th>
              <th className="px-6 py-4">Visit Date</th>
              <th className="px-6 py-4">Purpose</th>
              <th className="px-6 py-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {loading ? (
              <tr>
                <td colSpan="5" className="py-8 text-center text-slate-500">
                  Generating report data...
                </td>
              </tr>
            ) : !reportData?.visits || reportData.visits.length === 0 ? (
              <tr>
                <td colSpan="5" className="py-8 text-center text-slate-500">
                  No visits recorded for the selected time range.
                </td>
              </tr>
            ) : (
              reportData.visits.map((v) => (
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

export default ReportsPage;
