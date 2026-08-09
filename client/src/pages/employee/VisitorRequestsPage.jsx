import React, { useEffect, useState } from 'react';
import API from '../../services/api';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import { CheckCircle2, XCircle, Search, Filter, AlertCircle, Clock } from 'lucide-react';

const VisitorRequestsPage = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('Pending');

  const [selectedVisit, setSelectedVisit] = useState(null);
  const [modalType, setModalType] = useState(null); // 'approve' | 'reject'
  const [remarks, setRemarks] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const fetchRequests = async () => {
    try {
      let url = `/visits?search=${search}`;
      if (statusFilter) url += `&status=${statusFilter}`;
      const res = await API.get(url);
      if (res.data.success) {
        setRequests(res.data.visits);
      }
    } catch (err) {
      console.error('Error fetching visitor requests:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [search, statusFilter]);

  const handleOpenApprove = (visit) => {
    setSelectedVisit(visit);
    setModalType('approve');
    setRemarks('');
    setErrorMsg('');
    setActionLoading(false);
  };

  const handleOpenReject = (visit) => {
    setSelectedVisit(visit);
    setModalType('reject');
    setRemarks('');
    setErrorMsg('');
    setActionLoading(false);
  };

  const handleActionSubmit = async (e) => {
    e.preventDefault();
    if (!selectedVisit || !modalType) return;
    setErrorMsg('');

    if (modalType === 'reject' && !remarks.trim()) {
      setErrorMsg('Please provide a reason for rejecting the visit request.');
      return;
    }

    setActionLoading(true);
    try {
      const endpoint = modalType === 'approve' ? 'approve' : 'reject';
      const res = await API.patch(`/visits/${selectedVisit._id}/${endpoint}`, { remarks });

      if (res.data.success) {
        setModalType(null);
        fetchRequests();
      }
    } catch (err) {
      setErrorMsg(err.message || `Failed to ${modalType} visit`);
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-white">Visitor Approval Requests</h1>
        <p className="text-sm text-slate-400">Review pending visitor entry requests and approve or decline with remarks.</p>
      </div>

      {/* Filters Bar */}
      <div className="flex flex-col sm:flex-row items-center gap-4">
        <div className="relative flex-1 w-full">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by visitor name, phone, company, or purpose..."
            className="w-full rounded-xl border border-slate-800 bg-slate-900 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none w-full sm:w-auto"
        >
          <option value="">All Statuses</option>
          <option value="Pending">Pending Only</option>
          <option value="Approved">Approved Only</option>
          <option value="Rejected">Rejected Only</option>
          <option value="Checked-In">Checked-In</option>
          <option value="Checked-Out">Checked-Out</option>
        </select>
      </div>

      {/* Requests Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-xl">
        <table className="w-full text-left text-sm text-slate-300">
          <thead className="bg-slate-950/80 text-xs font-bold uppercase tracking-wider text-slate-400">
            <tr>
              <th className="px-6 py-4">Visitor</th>
              <th className="px-6 py-4">Company / Phone</th>
              <th className="px-6 py-4">Visit Date & Time</th>
              <th className="px-6 py-4">Purpose</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {loading ? (
              <tr>
                <td colSpan="6" className="py-8 text-center text-slate-500">
                  Loading visitor requests...
                </td>
              </tr>
            ) : requests.length === 0 ? (
              <tr>
                <td colSpan="6" className="py-8 text-center text-slate-500">
                  No requests matching your search filter.
                </td>
              </tr>
            ) : (
              requests.map((v) => (
                <tr key={v._id} className="hover:bg-slate-800/40 transition">
                  <td className="px-6 py-4">
                    <div className="font-semibold text-white">{v.visitor?.name}</div>
                    <div className="text-xs text-slate-400">{v.visitor?.email || 'No email'}</div>
                  </td>
                  <td className="px-6 py-4 text-xs text-slate-300">
                    <div>{v.visitor?.company || 'Personal Visit'}</div>
                    <div className="text-slate-400">{v.visitor?.phone}</div>
                  </td>
                  <td className="px-6 py-4 text-xs font-mono text-indigo-400">
                    {v.visitDate} @ {v.expectedArrivalTime}
                  </td>
                  <td className="px-6 py-4 text-slate-300 max-w-xs truncate">{v.purpose}</td>
                  <td className="px-6 py-4">
                    <StatusBadge status={v.status} />
                  </td>
                  <td className="px-6 py-4 text-right">
                    {v.status === 'Pending' ? (
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleOpenApprove(v)}
                          className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-500 transition shadow-sm"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                        </button>
                        <button
                          onClick={() => handleOpenReject(v)}
                          className="inline-flex items-center gap-1 rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-500 transition shadow-sm"
                        >
                          <XCircle className="h-3.5 w-3.5" /> Reject
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-500 italic">No action needed</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Action Modal */}
      <Modal
        isOpen={modalType !== null}
        onClose={() => setModalType(null)}
        title={modalType === 'approve' ? 'Approve Visitor Pass Request' : 'Reject Visitor Pass Request'}
      >
        <form onSubmit={handleActionSubmit} className="space-y-4">
          {errorMsg && (
            <div className="flex items-center gap-2 rounded-xl bg-rose-500/10 p-3 text-xs text-rose-400 border border-rose-500/30">
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs text-slate-300 space-y-1">
            <p><span className="font-bold text-white">Visitor:</span> {selectedVisit?.visitor?.name}</p>
            <p><span className="font-bold text-white">Company:</span> {selectedVisit?.visitor?.company || 'Personal'}</p>
            <p><span className="font-bold text-white">Visit Schedule:</span> {selectedVisit?.visitDate} at {selectedVisit?.expectedArrivalTime}</p>
            <p><span className="font-bold text-white">Purpose:</span> {selectedVisit?.purpose}</p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300">
              Remarks {modalType === 'reject' ? '*' : '(Optional)'}
            </label>
            <textarea
              rows={3}
              required={modalType === 'reject'}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder={
                modalType === 'approve'
                  ? 'e.g. Approved. Please direct visitor to Conference Room B.'
                  : 'e.g. Unavailable during scheduled time due to client call.'
              }
              className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="mt-6 flex justify-end gap-3 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setModalType(null)}
              className="rounded-xl border border-slate-800 px-4 py-2 text-sm font-semibold text-slate-400 hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={actionLoading}
              className={`rounded-xl px-5 py-2 text-sm font-bold text-white shadow-md ${
                modalType === 'approve'
                  ? 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/30'
                  : 'bg-rose-600 hover:bg-rose-500 shadow-rose-600/30'
              }`}
            >
              {actionLoading ? (
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
              ) : modalType === 'approve' ? (
                'Confirm Approval'
              ) : (
                'Confirm Rejection'
              )}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default VisitorRequestsPage;
