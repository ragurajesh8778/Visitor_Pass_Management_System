import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../services/api';
import DashboardCard from '../../components/common/DashboardCard';
import StatusBadge from '../../components/common/StatusBadge';
import { ClipboardList, CheckCircle2, XCircle, Clock, Calendar } from 'lucide-react';

const EmployeeDashboard = () => {
  const [summary, setSummary] = useState(null);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [sumRes, visitsRes] = await Promise.all([
          API.get('/reports/summary'),
          API.get('/visits?limit=5'),
        ]);

        if (sumRes.data.success) setSummary(sumRes.data.summary);
        if (visitsRes.data.success) setRequests(visitsRes.data.visits);
      } catch (err) {
        console.error('Error fetching employee dashboard:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const pendingCount = requests.filter((r) => r.status === 'Pending').length;
  const approvedCount = requests.filter((r) => r.status === 'Approved').length;
  const rejectedCount = requests.filter((r) => r.status === 'Rejected').length;

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white">Employee Visitor Portal</h1>
          <p className="text-sm text-slate-400">Review incoming visitor requests, grant entry approval, or decline visits with remarks.</p>
        </div>
        <button
          onClick={() => navigate('/employee/requests')}
          className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-600/30 hover:bg-indigo-500 transition"
        >
          <ClipboardList className="h-4 w-4" />
          Manage All Requests
        </button>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <DashboardCard
          title="Pending Requests"
          value={pendingCount}
          icon={Clock}
          color="amber"
          subtitle="Requires your action"
        />
        <DashboardCard
          title="Approved Today"
          value={approvedCount}
          icon={CheckCircle2}
          color="emerald"
          subtitle="Approved entry passes"
        />
        <DashboardCard
          title="Rejected Today"
          value={rejectedCount}
          icon={XCircle}
          color="rose"
          subtitle="Declined visit requests"
        />
        <DashboardCard
          title="Upcoming Visitors"
          value={summary?.scheduledVisitors || 0}
          icon={Calendar}
          color="purple"
          subtitle="Expected arrival"
        />
      </div>

      {/* Recent Requests Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-xl">
        <div className="border-b border-slate-800 px-6 py-4">
          <h3 className="text-base font-bold text-white">My Visitor Requests</h3>
        </div>
        <table className="w-full text-left text-sm text-slate-300">
          <thead className="bg-slate-950/80 text-xs font-bold uppercase tracking-wider text-slate-400">
            <tr>
              <th className="px-6 py-4">Visitor Name</th>
              <th className="px-6 py-4">Phone / Company</th>
              <th className="px-6 py-4">Visit Date & Time</th>
              <th className="px-6 py-4">Purpose</th>
              <th className="px-6 py-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {requests.length === 0 ? (
              <tr>
                <td colSpan="5" className="py-8 text-center text-slate-500">
                  No visitor requests assigned to you yet.
                </td>
              </tr>
            ) : (
              requests.map((v) => (
                <tr key={v._id} className="hover:bg-slate-800/40 transition">
                  <td className="px-6 py-4 font-semibold text-white">{v.visitor?.name}</td>
                  <td className="px-6 py-4 text-xs text-slate-400">
                    <div>{v.visitor?.phone}</div>
                    <div className="text-slate-500">{v.visitor?.company || 'N/A'}</div>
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

export default EmployeeDashboard;
