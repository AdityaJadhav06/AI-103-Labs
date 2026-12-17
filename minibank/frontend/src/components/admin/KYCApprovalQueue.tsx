import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Customer } from '../../types';
import {
  CheckCircle,
  XCircle,
  Clock,
  User,
  FileText,
  ShieldCheck,
  RefreshCw
} from 'lucide-react';

export const KYCApprovalQueue: React.FC = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<number | null>(null);

  const fetchQueue = async () => {
    try {
      setLoading(true);
      const res = await api.get('/customers');
      setCustomers(res.data.data || []);
    } catch (err) {
      console.error('Error fetching KYC queue:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQueue();
  }, []);

  const handleUpdateStatus = async (customerId: number, status: 'Approved' | 'Rejected') => {
    try {
      setProcessingId(customerId);
      await api.patch(`/customers/${customerId}/kyc`, { kycStatus: status });
      setCustomers((prev) =>
        prev.map((c) => (c.customer_id === customerId ? { ...c, kyc_status: status } : c))
      );
    } catch (err: any) {
      alert(err.response?.data?.message || 'KYC update failed');
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-white">Customer Due Diligence & KYC Queue</h2>
          <p className="text-xs text-slate-400">Review entity registration, identity documentation, and sovereign sanction screenings</p>
        </div>
        <button
          onClick={fetchQueue}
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
                <th className="px-5 py-3 font-medium">Customer ID</th>
                <th className="px-5 py-3 font-medium">Legal Entity Name</th>
                <th className="px-5 py-3 font-medium">Primary Contact</th>
                <th className="px-5 py-3 font-medium">Tax Identifier / PAN</th>
                <th className="px-5 py-3 text-center font-medium">Compliance Verdict</th>
                <th className="px-5 py-3 text-center font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1c263a]/70 font-mono">
              {customers.map((c) => (
                <tr key={c.customer_id} className="hover:bg-[#141c2e]/40 transition-colors">
                  <td className="px-5 py-3.5 text-blue-400 font-semibold whitespace-nowrap">
                    {c.customer_no}
                  </td>
                  <td className="px-5 py-3.5 text-white font-medium font-sans whitespace-nowrap">
                    {c.first_name} {c.last_name || ''}
                  </td>
                  <td className="px-5 py-3.5 text-slate-400 font-sans whitespace-nowrap">
                    <div>{c.email}</div>
                    <div className="text-[11px] text-slate-500 font-mono">{c.mobile}</div>
                  </td>
                  <td className="px-5 py-3.5 text-slate-300 whitespace-nowrap">
                    ABCDE1234F
                  </td>
                  <td className="px-5 py-3.5 text-center whitespace-nowrap font-sans">
                    <span className={`px-2.5 py-0.5 rounded text-[10px] font-medium uppercase ${
                      c.kyc_status === 'Approved'
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        : c.kyc_status === 'Rejected'
                        ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                        : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                    }`}>
                      {c.kyc_status || 'UnderReview'}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-center whitespace-nowrap space-x-2 font-sans">
                    {c.kyc_status !== 'Approved' && (
                      <button
                        onClick={() => handleUpdateStatus(c.customer_id, 'Approved')}
                        disabled={processingId === c.customer_id}
                        className="px-2.5 py-1 bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 rounded-md text-[11px] font-medium transition-colors"
                      >
                        Approve
                      </button>
                    )}
                    {c.kyc_status !== 'Rejected' && (
                      <button
                        onClick={() => handleUpdateStatus(c.customer_id, 'Rejected')}
                        disabled={processingId === c.customer_id}
                        className="px-2.5 py-1 bg-rose-600/10 hover:bg-rose-600/20 text-rose-400 border border-rose-500/30 rounded-md text-[11px] font-medium transition-colors"
                      >
                        Reject
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
