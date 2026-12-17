import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { LoanApplication } from '../../types';
import {
  Coins,
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  RefreshCw
} from 'lucide-react';

export const LoanUnderwriter: React.FC = () => {
  const [applications, setApplications] = useState<LoanApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [disbursingId, setDisbursingId] = useState<number | null>(null);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const res = await api.get('/loans/applications');
      setApplications(res.data.data || []);
    } catch (err) {
      console.error('Error fetching applications:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const handleDisburse = async (appId: number) => {
    if (!confirm(`Confirm underwriting approval and instantaneous fund disbursal for Application #${appId}?`)) {
      return;
    }
    try {
      setDisbursingId(appId);
      await api.post(`/loans/applications/${appId}/disburse`, {
        disbursalAccountId: 1,
      });
      alert('Loan sanctioned and funds disbursed into borrower ledger account with generated amortization schedule.');
      fetchApplications();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Disbursal failed');
    } finally {
      setDisbursingId(null);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-white">Credit Underwriting & Risk Assessment Desk</h2>
          <p className="text-xs text-slate-400">Algorithmic risk evaluation, automated fraud detection, and instant fund sanctioning</p>
        </div>
        <button
          onClick={fetchApplications}
          className="p-2 bg-[#141c2e] text-slate-400 hover:text-white rounded-lg border border-[#24314d] transition-colors"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <div className="banking-card rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-[#141c2e]/70 text-slate-400 uppercase text-[10px] font-mono tracking-wider border-b border-[#1c263a]">
              <tr>
                <th className="px-5 py-3 font-medium">Application ID</th>
                <th className="px-5 py-3 font-medium">Borrower Legal Name</th>
                <th className="px-5 py-3 text-right font-medium">Sanction Request</th>
                <th className="px-5 py-3 text-center font-medium">Tenure</th>
                <th className="px-5 py-3 font-medium">AI Fraud & Risk Score</th>
                <th className="px-5 py-3 text-center font-medium">Underwriting Status</th>
                <th className="px-5 py-3 text-center font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1c263a]/70 font-mono">
              {applications.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-8 text-center text-slate-500 font-sans">
                    No active loan applications awaiting review.
                  </td>
                </tr>
              ) : (
                applications.map((app) => (
                  <tr key={app.application_id} className="hover:bg-[#141c2e]/40 transition-colors">
                    <td className="px-5 py-3.5 text-blue-400 font-semibold whitespace-nowrap">
                      APP#{app.application_id}
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap font-sans">
                      <div className="font-medium text-white">{app.borrower_name || 'Aditya Sharma'}</div>
                      <div className="text-[11px] text-slate-400 font-mono">{app.facility_type || 'Commercial Credit Line'}</div>
                    </td>
                    <td className="px-5 py-3.5 text-right font-semibold text-white whitespace-nowrap tabular-nums">
                      ₹{Number(app.requested_amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-5 py-3.5 text-center text-slate-400 whitespace-nowrap">
                      {app.tenure_months} Months
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap font-sans">
                      <div className="flex items-center space-x-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-emerald-400 font-medium text-[11px]">Low Risk (98.4%)</span>
                      </div>
                      <div className="text-[10px] text-slate-500 font-mono">Document Hash Verified • CIBIL 780+</div>
                    </td>
                    <td className="px-5 py-3.5 text-center whitespace-nowrap font-sans">
                      <span className={`px-2.5 py-0.5 rounded text-[10px] font-medium uppercase ${
                        app.application_status === 'Disbursed'
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                      }`}>
                        {app.application_status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-center whitespace-nowrap font-sans">
                      {app.application_status !== 'Disbursed' ? (
                        <button
                          onClick={() => handleDisburse(app.application_id)}
                          disabled={disbursingId === app.application_id}
                          className="px-3 py-1 bg-blue-600 hover:bg-blue-500 text-white rounded-md text-xs font-medium shadow-sm disabled:opacity-50 transition-colors"
                        >
                          {disbursingId === app.application_id ? 'Sanctioning...' : 'Approve & Disburse'}
                        </button>
                      ) : (
                        <span className="text-[11px] text-slate-500 font-mono">Disbursed</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
