import React, { useEffect, useState } from 'react';
import API from '../../services/api';
import DashboardCard from '../../components/common/DashboardCard';
import StatusBadge from '../../components/common/StatusBadge';
import { Users, UserCheck, LogIn, Clock, Calendar, Activity, FileText } from 'lucide-react';

const AdminDashboard = () => {
  const [summary, setSummary] = useState(null);
  const [recentVisits, setRecentVisits] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [sumRes, visitsRes, actRes] = await Promise.all([
          API.get('/reports/summary'),
          API.get('/visits?limit=5'),
          API.get('/activities?limit=5'),
        ]);

        if (sumRes.data.success) setSummary(sumRes.data.summary);
        if (visitsRes.data.success) setRecentVisits(visitsRes.data.visits.slice(0, 5));
        if (actRes.data.success) setActivities(actRes.data.activities.slice(0, 5));
      } catch (err) {
        console.error('Error fetching admin dashboard:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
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
        <h1 className="text-2xl font-black text-white">Administrator Overview</h1>
        <p className="text-sm text-slate-400">
          Real-time metrics, visitor flow statistics, and organization activity audit.
        </p>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <DashboardCard
          title="Total Employees"
          value={summary?.totalEmployees || 0}
          icon={Users}
          color="indigo"
          subtitle="Active internal staff"
        />
        <DashboardCard
          title="Today's Visitors"
          value={summary?.todaysVisitors || 0}
          icon={Calendar}
          color="blue"
          subtitle="Registered for today"
        />
        <DashboardCard
          title="Currently Inside"
          value={summary?.currentlyInside || 0}
          icon={LogIn}
          color="emerald"
          subtitle="Active on premises"
        />
        <DashboardCard
          title="Pending Requests"
          value={summary?.pendingRequests || 0}
          icon={Clock}
          color="amber"
          subtitle="Awaiting employee approval"
        />
        <DashboardCard
          title="Scheduled Visitors"
          value={summary?.scheduledVisitors || 0}
          icon={UserCheck}
          color="purple"
          subtitle="Approved upcoming visits"
        />
      </div>

      {/* Status Breakdown Bar */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl">
        <h2 className="mb-4 text-base font-bold text-white flex items-center gap-2">
          <FileText className="h-5 w-5 text-indigo-400" />
          Visitor Status Breakdown Summary
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-6">
          <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-center">
            <p className="text-xs font-semibold text-emerald-400">Approved</p>
            <p className="mt-1 text-2xl font-bold text-white">{summary?.totalApproved || 0}</p>
          </div>
          <div className="rounded-xl border border-rose-500/20 bg-rose-500/10 p-3 text-center">
            <p className="text-xs font-semibold text-rose-400">Rejected</p>
            <p className="mt-1 text-2xl font-bold text-white">{summary?.totalRejected || 0}</p>
          </div>
          <div className="rounded-xl border border-blue-500/20 bg-blue-500/10 p-3 text-center">
            <p className="text-xs font-semibold text-blue-400">Checked-In</p>
            <p className="mt-1 text-2xl font-bold text-white">{summary?.totalCheckedIn || 0}</p>
          </div>
          <div className="rounded-xl border border-slate-500/20 bg-slate-500/10 p-3 text-center">
            <p className="text-xs font-semibold text-slate-400">Checked-Out</p>
            <p className="mt-1 text-2xl font-bold text-white">{summary?.totalCheckedOut || 0}</p>
          </div>
          <div className="rounded-xl border border-amber-500/20 bg-amber-500/10 p-3 text-center">
            <p className="text-xs font-semibold text-amber-400">Pending</p>
            <p className="mt-1 text-2xl font-bold text-white">{summary?.pendingRequests || 0}</p>
          </div>
          <div className="rounded-xl border border-gray-500/20 bg-gray-500/10 p-3 text-center">
            <p className="text-xs font-semibold text-gray-400">Cancelled</p>
            <p className="mt-1 text-2xl font-bold text-white">{summary?.totalCancelled || 0}</p>
          </div>
        </div>
      </div>

      {/* Two Column Layout: Recent Visits & Activity Audit */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Recent Visitor Requests */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl">
          <h3 className="mb-4 text-base font-bold text-white flex items-center gap-2">
            <UserCheck className="h-5 w-5 text-emerald-400" />
            Recent Visitor Passes
          </h3>
          {recentVisits.length === 0 ? (
            <p className="text-xs text-slate-500">No recent visitor records found.</p>
          ) : (
            <div className="space-y-3">
              {recentVisits.map((v) => (
                <div
                  key={v._id}
                  className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/60 p-3"
                >
                  <div>
                    <p className="text-sm font-bold text-white">{v.visitor?.name}</p>
                    <p className="text-xs text-slate-400">
                      Host: <span className="text-slate-200">{v.employee?.name}</span> ({v.employee?.department})
                    </p>
                  </div>
                  <div className="text-right">
                    <StatusBadge status={v.status} />
                    <p className="mt-1 text-xs text-slate-500">{v.visitDate} @ {v.expectedArrivalTime}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Audit Activity Stream */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl">
          <h3 className="mb-4 text-base font-bold text-white flex items-center gap-2">
            <Activity className="h-5 w-5 text-indigo-400" />
            Recent System Activity Log
          </h3>
          {activities.length === 0 ? (
            <p className="text-xs text-slate-500">No activity logs recorded yet.</p>
          ) : (
            <div className="space-y-3">
              {activities.map((act) => (
                <div
                  key={act._id}
                  className="flex items-start justify-between rounded-xl border border-slate-800 bg-slate-950/60 p-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-indigo-500/20 px-2 py-0.5 text-xs font-bold text-indigo-300">
                        {act.action}
                      </span>
                      <span className="text-xs text-slate-300">by {act.performedBy?.name || 'System'}</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-400">
                      Visitor: <span className="text-slate-200">{act.visit?.visitor?.name || 'N/A'}</span>
                    </p>
                    {act.remarks && <p className="text-xs italic text-slate-500">"{act.remarks}"</p>}
                  </div>
                  <span className="text-[10px] text-slate-500">
                    {new Date(act.dateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
