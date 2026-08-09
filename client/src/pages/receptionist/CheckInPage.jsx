import React, { useEffect, useState } from 'react';
import API from '../../services/api';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import { LogIn, Search, CheckCircle2, AlertCircle } from 'lucide-react';

const CheckInPage = () => {
  const [approvedVisits, setApprovedVisits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedVisit, setSelectedVisit] = useState(null);
  const [remarks, setRemarks] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const fetchApprovedVisits = async () => {
    try {
      const res = await API.get('/visits?status=Approved');
      if (res.data.success) {
        setApprovedVisits(res.data.visits);
      }
    } catch (err) {
      console.error('Error fetching approved visits:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApprovedVisits();
  }, []);

  const handleOpenCheckInModal = (visit) => {
    setSelectedVisit(visit);
    setRemarks('');
    setErrorMsg('');
    setModalOpen(true);
  };

  const handleCheckInSubmit = async (e) => {
    e.preventDefault();
    if (!selectedVisit) return;
    setErrorMsg('');

    try {
      const res = await API.patch(`/visits/${selectedVisit._id}/check-in`, { remarks });
      if (res.data.success) {
        setModalOpen(false);
        fetchApprovedVisits();
      }
    } catch (err) {
      setErrorMsg(err.message || 'Check-in failed');
    }
  };

  const filteredVisits = approvedVisits.filter((v) => {
    const term = search.toLowerCase();
    const vName = v.visitor?.name?.toLowerCase() || '';
    const vPhone = v.visitor?.phone?.toLowerCase() || '';
    const eName = v.employee?.name?.toLowerCase() || '';
    return vName.includes(term) || vPhone.includes(term) || eName.includes(term);
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-white">Reception Visitor Check-In</h1>
        <p className="text-sm text-slate-400">Visitors with approved requests can be checked in upon arrival at reception.</p>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-500" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by visitor name, phone, or employee host..."
          className="w-full rounded-xl border border-slate-800 bg-slate-900 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
        />
      </div>

      {/* Approved Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-xl">
        <table className="w-full text-left text-sm text-slate-300">
          <thead className="bg-slate-950/80 text-xs font-bold uppercase tracking-wider text-slate-400">
            <tr>
              <th className="px-6 py-4">Visitor Name</th>
              <th className="px-6 py-4">Host Employee</th>
              <th className="px-6 py-4">Visit Date & Time</th>
              <th className="px-6 py-4">Purpose</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {loading ? (
              <tr>
                <td colSpan="6" className="py-8 text-center text-slate-500">
                  Loading approved visitor passes...
                </td>
              </tr>
            ) : filteredVisits.length === 0 ? (
              <tr>
                <td colSpan="6" className="py-8 text-center text-slate-500">
                  No approved visitors waiting for check-in.
                </td>
              </tr>
            ) : (
              filteredVisits.map((v) => (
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
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => handleOpenCheckInModal(v)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-emerald-600/30 hover:bg-emerald-500 transition"
                    >
                      <LogIn className="h-4 w-4" />
                      Check In
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Check In Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={`Check In Visitor: ${selectedVisit?.visitor?.name}`}
      >
        <form onSubmit={handleCheckInSubmit} className="space-y-4">
          {errorMsg && (
            <div className="flex items-center gap-2 rounded-xl bg-rose-500/10 p-3 text-xs text-rose-400 border border-rose-500/30">
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs text-slate-300 space-y-1">
            <p><span className="font-bold text-white">Host Employee:</span> {selectedVisit?.employee?.name}</p>
            <p><span className="font-bold text-white">Scheduled Time:</span> {selectedVisit?.visitDate} at {selectedVisit?.expectedArrivalTime}</p>
            <p><span className="font-bold text-white">Check-in Timestamp:</span> {new Date().toLocaleTimeString()}</p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300">Reception Remarks (Optional)</label>
            <textarea
              rows={2}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="e.g. Visitor issued Pass Badge #04"
              className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="mt-6 flex justify-end gap-3 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-slate-800 px-4 py-2 text-sm font-semibold text-slate-400 hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-emerald-600 px-5 py-2 text-sm font-bold text-white hover:bg-emerald-500 shadow-md shadow-emerald-600/30"
            >
              Confirm Check-In
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default CheckInPage;
