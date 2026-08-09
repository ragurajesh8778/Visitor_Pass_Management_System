import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../services/api';
import DashboardCard from '../../components/common/DashboardCard';
import StatusBadge from '../../components/common/StatusBadge';
import { UserPlus, LogIn, LogOut, History, Calendar, Clock, CheckCircle2 } from 'lucide-react';

const ReceptionistDashboard = () => {
  const [summary, setSummary] = useState(null);
  const [todaysVisits, setTodaysVisits] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const [sumRes, visitsRes] = await Promise.all([
          API.get('/reports/summary'),
          API.get('/visits?visitDate=' + new Date().toISOString().split('T')[0]),
        ]);

        if (sumRes.data.success) setSummary(sumRes.data.summary);
        if (visitsRes.data.success) setTodaysVisits(visitsRes.data.visits);
      } catch (err) {
        console.error('Error loading receptionist dashboard:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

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
      <div>
        <h1 className="text-2xl font-black text-white">Reception Desk Portal</h1>
        <p className="text-sm text-slate-400">Register visitors, verify approval status, manage check-ins and check-outs.</p>
      </div>

      {/* Quick Action Buttons */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <button
          onClick={() => navigate('/receptionist/register-visitor')}
          className="flex items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 p-4 font-bold text-white shadow-xl shadow-indigo-600/30 hover:from-indigo-500 hover:to-purple-500 transition"
        >
          <UserPlus className="h-5 w-5" />
          <span>Register New Visitor</span>
        </button>
        <button
          onClick={() => navigate('/receptionist/check-in')}
          className="flex items-center justify-center gap-3 rounded-2xl bg-emerald-600 p-4 font-bold text-white shadow-xl shadow-emerald-600/30 hover:bg-emerald-500 transition"
        >
          <LogIn className="h-5 w-5" />
          <span>Check-In Visitor</span>
        </button>
        <button
          onClick={() => navigate('/receptionist/check-out')}
          className="flex items-center justify-center gap-3 rounded-2xl bg-blue-600 p-4 font-bold text-white shadow-xl shadow-blue-600/30 hover:bg-blue-500 transition"
        >
          <LogOut className="h-5 w-5" />
          <span>Check-Out Visitor</span>
        </button>
        <button
          onClick={() => navigate('/receptionist/history')}
          className="flex items-center justify-center gap-3 rounded-2xl border border-slate-800 bg-slate-900 p-4 font-bold text-slate-200 hover:bg-slate-800 transition"
        >
          <History className="h-5 w-5 text-indigo-400" />
          <span>View Visitor History</span>
        </button>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <DashboardCard
          title="Today's Visitors"
          value={summary?.todaysVisitors || 0}
          icon={Calendar}
          color="blue"
          subtitle="Registered for today"
        />
        <DashboardCard
          title="Pending Approvals"
          value={summary?.pendingRequests || 0}
          icon={Clock}
          color="amber"
          subtitle="Waiting for employee response"
        />
        <DashboardCard
          title="Currently Inside"
          value={summary?.currentlyInside || 0}
          icon={LogIn}
          color="emerald"
          subtitle="Visitors inside premises"
        />
        <DashboardCard
          title="Completed Visits"
          value={summary?.totalCheckedOut || 0}
          icon={CheckCircle2}
          color="purple"
          subtitle="Checked out today"
        />
      </div>

      {/* Today's Visitors Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-xl">
        <div className="border-b border-slate-800 px-6 py-4 flex items-center justify-between">
          <h3 className="text-base font-bold text-white">Today's Registered Visitors ({todaysVisits.length})</h3>
        </div>
        <table className="w-full text-left text-sm text-slate-300">
          <thead className="bg-slate-950/80 text-xs font-bold uppercase tracking-wider text-slate-400">
            <tr>
              <th className="px-6 py-4">Visitor Name</th>
              <th className="px-6 py-4">Phone / Company</th>
              <th className="px-6 py-4">Employee Host</th>
              <th className="px-6 py-4">Arrival Time</th>
              <th className="px-6 py-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {todaysVisits.length === 0 ? (
              <tr>
                <td colSpan="5" className="py-8 text-center text-slate-500">
                  No visitors registered for today yet.
                </td>
              </tr>
            ) : (
              todaysVisits.map((v) => (
                <tr key={v._id} className="hover:bg-slate-800/40 transition">
                  <td className="px-6 py-4 font-semibold text-white">{v.visitor?.name}</td>
                  <td className="px-6 py-4 text-xs text-slate-400">
                    <div>{v.visitor?.phone}</div>
                    <div className="text-slate-500">{v.visitor?.company || 'Personal Visit'}</div>
                  </td>
                  <td className="px-6 py-4 text-slate-200">
                    <div>{v.employee?.name}</div>
                    <div className="text-xs text-slate-400">{v.employee?.department}</div>
                  </td>
                  <td className="px-6 py-4 text-xs font-mono text-indigo-400">{v.expectedArrivalTime}</td>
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

export default ReceptionistDashboard;
