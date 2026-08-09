import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../services/api';
import { UserPlus, Calendar, Clock, Building2, User, Phone, Mail, AlertCircle, CheckCircle } from 'lucide-react';

const RegisterVisitorPage = () => {
  const navigate = useNavigate();
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Default date to today (YYYY-MM-DD)
  const todayStr = new Date().toISOString().split('T')[0];

  // Default time to current time HH:mm
  const now = new Date();
  const currentHH = String(now.getHours()).padStart(2, '0');
  const currentMM = String(now.getMinutes()).padStart(2, '0');
  const defaultTime = `${currentHH}:${currentMM}`;

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    company: '',
    idType: 'Aadhaar',
    idNumber: '',
    employeeId: '',
    visitDate: todayStr,
    expectedArrivalTime: defaultTime,
    purpose: '',
  });


  useEffect(() => {
    const updateTime = () => {
      const now = new Date();

      const hours = String(now.getHours()).padStart(2, "0");
      const minutes = String(now.getMinutes()).padStart(2, "0");

      setFormData((prev) => ({ ...prev, expectedArrivalTime: `${hours}:${minutes}` }));
    };

    // Set current time immediately
    updateTime();

    // Check every second
    const interval = setInterval(updateTime, 1000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const res = await API.get('/users?role=employee&isActive=true');
        if (res.data.success) {
          setEmployees(res.data.users);
          if (res.data.users.length > 0) {
            setFormData((prev) => ({ ...prev, employeeId: res.data.users[0]._id }));
          }
        }
      } catch (err) {
        console.error('Failed to load employee list:', err);
      }
    };

    fetchEmployees();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setLoading(true);

    try {
      // Create or locate visitor record first
      const visitorRes = await API.post('/visitors', {
        name: formData.name,
        phone: formData.phone,
        email: formData.email,
        company: formData.company,
        idType: formData.idType,
        idNumber: formData.idNumber,
      });

      if (!visitorRes.data.success) {
        throw new Error('Failed to register visitor basic info');
      }

      const visitorId = visitorRes.data.visitor._id;

      // Create Visit request (Triggers backend business rules validation)
      const visitRes = await API.post('/visits', {
        visitorId,
        employeeId: formData.employeeId,
        visitDate: formData.visitDate,
        expectedArrivalTime: formData.expectedArrivalTime,
        purpose: formData.purpose,
      });

      if (visitRes.data.success) {
        setSuccessMsg('Visitor pass request registered successfully! Request is now Pending employee approval.');
        setTimeout(() => {
          navigate('/receptionist/dashboard');
        }, 1800);
      }
    } catch (err) {
      setErrorMsg(err.message || 'Visitor registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-black text-white">Register Visitor Pass</h1>
        <p className="text-sm text-slate-400">Fill in visitor details, host employee selection, and visit schedule.</p>
      </div>

      {errorMsg && (
        <div className="flex items-center gap-3 rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-300">
          <AlertCircle className="h-5 w-5 flex-shrink-0" />
          <div>
            <p className="font-bold">Registration Error</p>
            <p className="text-xs">{errorMsg}</p>
          </div>
        </div>
      )}

      {successMsg && (
        <div className="flex items-center gap-3 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-sm text-emerald-300">
          <CheckCircle className="h-5 w-5 flex-shrink-0" />
          <p className="font-bold">{successMsg}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="rounded-3xl border border-slate-800 bg-slate-900/90 p-8 shadow-2xl space-y-6">
        {/* Section 1: Visitor Info */}
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-indigo-400 border-b border-slate-800 pb-2 mb-4 flex items-center gap-2">
            <User className="h-4 w-4" /> 1. Visitor Personal Information
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300">Visitor Full Name *</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Ramesh Kumar"
                className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300">Phone Number *</label>
              <input
                type="text"
                required
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="10-digit mobile number"
                className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300">Email Address</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="visitor@company.com"
                className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300">Company / Organization</label>
              <input
                type="text"
                value={formData.company}
                onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                placeholder="e.g. TechCorp Ltd"
                className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300">ID Verification Type *</label>
              <select
                value={formData.idType}
                onChange={(e) => setFormData({ ...formData, idType: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
              >
                <option value="Aadhaar">Aadhaar Card</option>
                <option value="PAN Card">PAN Card</option>
                <option value="Driving License">Driving License</option>
                <option value="Passport">Passport</option>
                <option value="Voter ID">Voter ID</option>
                <option value="Other">Other Government ID</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300">ID Document Number *</label>
              <input
                type="text"
                required
                value={formData.idNumber}
                onChange={(e) => setFormData({ ...formData, idNumber: e.target.value })}
                placeholder="e.g. 1234-5678-9012"
                className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Visit Details */}
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-indigo-400 border-b border-slate-800 pb-2 mb-4 flex items-center gap-2">
            <Building2 className="h-4 w-4" /> 2. Destination & Visit Schedule
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-1">
              <label className="block text-xs font-semibold text-slate-300">Employee to Visit *</label>
              <select
                required
                value={formData.employeeId}
                onChange={(e) => setFormData({ ...formData, employeeId: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
              >
                {employees.length === 0 ? (
                  <option value="">No Active Employees Found</option>
                ) : (
                  employees.map((emp) => (
                    <option key={emp._id} value={emp._id}>
                      {emp.name} ({emp.department || 'Staff'})
                    </option>
                  ))
                )}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300">Visit Date *</label>
              <input
                type="date"
                required
                min={todayStr}
                value={formData.visitDate}
                onChange={(e) => setFormData({ ...formData, visitDate: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300">Expected Arrival Time *</label>
              <input
                type="time"
                required
                value={formData.expectedArrivalTime}
                onChange={(e) => setFormData({ ...formData, expectedArrivalTime: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-4">
            <label className="block text-xs font-semibold text-slate-300">Purpose of Visit *</label>
            <textarea
              required
              rows={3}
              value={formData.purpose}
              onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
              placeholder="e.g. Vendor Selection Discussion, Client Meeting, Interview..."
              className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Submit */}
        <div className="flex justify-end gap-4 pt-4 border-t border-slate-800">
          <button
            type="button"
            onClick={() => navigate('/receptionist/dashboard')}
            className="rounded-xl border border-slate-800 px-5 py-2.5 text-sm font-semibold text-slate-400 hover:bg-slate-800 transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-2.5 text-sm font-bold text-white shadow-xl shadow-indigo-600/30 hover:from-indigo-500 hover:to-purple-500 transition disabled:opacity-50"
          >
            {loading ? (
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
            ) : (
              <>
                <UserPlus className="h-4 w-4" />
                Submit Visitor Request
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default RegisterVisitorPage;
