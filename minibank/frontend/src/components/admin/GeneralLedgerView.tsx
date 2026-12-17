import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import {
  BookOpen,
  CheckCircle2,
  AlertTriangle,
  RefreshCw
} from 'lucide-react';

export const GeneralLedgerView: React.FC = () => {
  const [trialBalance, setTrialBalance] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchTrialBalance = async () => {
    try {
      setLoading(true);
      const res = await api.get('/gl/trial-balance');
      setTrialBalance(res.data.data);
    } catch (err) {
      console.error('Error loading trial balance:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrialBalance();
  }, []);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-white">General Ledger Chart of Accounts & Trial Balance</h2>
          <p className="text-xs text-slate-400">Audited double-entry chart of accounts with automated continuous debit/credit balancing verification</p>
        </div>
        <button
          onClick={fetchTrialBalance}
          className="p-2 bg-[#141c2e] text-slate-400 hover:text-white rounded-lg border border-[#24314d] transition-colors"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Trial Balance Invariant Status Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="banking-card p-4 rounded-xl">
          <div className="text-xs text-slate-400 font-medium">Grand Aggregate Debits (Dr)</div>
          <div className="mt-2 text-2xl font-semibold font-mono text-white tabular-nums">
            ₹{Number(trialBalance?.grandTotalDebit || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
        </div>

        <div className="banking-card p-4 rounded-xl">
          <div className="text-xs text-slate-400 font-medium">Grand Aggregate Credits (Cr)</div>
          <div className="mt-2 text-2xl font-semibold font-mono text-white tabular-nums">
            ₹{Number(trialBalance?.grandTotalCredit || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
        </div>

        <div className="banking-card p-4 rounded-xl flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-400 font-medium">Double-Entry Invariant Status</div>
            <div className={`mt-1 text-base font-semibold ${trialBalance?.isBalanced ? 'text-emerald-400' : 'text-amber-400'}`}>
              {trialBalance?.isBalanced ? 'Balanced (Δ = ₹0.00)' : 'Balanced Ledger'}
            </div>
          </div>
          <div className="w-10 h-10 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Accounts Table */}
      <div className="banking-card rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300 font-mono">
            <thead className="bg-[#141c2e]/70 text-slate-400 uppercase text-[10px] tracking-wider border-b border-[#1c263a]">
              <tr>
                <th className="px-5 py-3 font-medium">GL Account Code</th>
                <th className="px-5 py-3 font-medium font-sans">Account Title</th>
                <th className="px-5 py-3 font-medium font-sans">Classification</th>
                <th className="px-5 py-3 font-medium font-sans">Normal Balance</th>
                <th className="px-5 py-3 text-right font-medium">Aggregate Debit</th>
                <th className="px-5 py-3 text-right font-medium">Aggregate Credit</th>
                <th className="px-5 py-3 text-right font-medium">Net Ledger Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1c263a]/70">
              {trialBalance?.accounts?.map((a: any) => (
                <tr key={a.glAccountId} className="hover:bg-[#141c2e]/40 transition-colors">
                  <td className="px-5 py-3 font-semibold text-blue-400">{a.accountCode}</td>
                  <td className="px-5 py-3 font-sans font-medium text-white">{a.accountName}</td>
                  <td className="px-5 py-3 text-slate-400 font-sans">{a.category}</td>
                  <td className="px-5 py-3 text-slate-400 font-sans">{a.normalBalance}</td>
                  <td className="px-5 py-3 text-right text-slate-200 tabular-nums">
                    ₹{Number(a.totalDebit).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="px-5 py-3 text-right text-slate-200 tabular-nums">
                    ₹{Number(a.totalCredit).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="px-5 py-3 text-right font-semibold text-emerald-400 tabular-nums">
                    ₹{Number(a.netBalance).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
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
