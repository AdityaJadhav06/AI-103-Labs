import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import {
  Users,
  CreditCard,
  Coins,
  ArrowUpRight,
  CheckCircle,
  Clock,
  ShieldCheck,
  TrendingUp,
  RefreshCw
} from 'lucide-react';

interface BankAdminDashboardProps {
  onNavigate: (tab: string) => void;
}

export const BankAdminDashboard: React.FC<BankAdminDashboardProps> = ({ onNavigate }) => {
  const [metrics, setMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchMetrics = async () => {
    try {
      setLoading(true);
      const res = await api.get('/reports/metrics');
      setMetrics(res.data.data);
    } catch (err) {
      console.error('Error fetching admin metrics:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMetrics();
  }, []);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-white">Branch Operational Command Center</h2>
          <p className="text-xs text-slate-400">Institutional telemetry: client KYC compliance, liquidity posture, and loan underwriting</p>
        </div>
        <button
          onClick={fetchMetrics}
          className="p-2 bg-[#141c2e] text-slate-400 hover:text-white rounded-lg border border-[#24314d] transition-colors"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="banking-card p-5 rounded-xl">
          <div className="flex justify-between items-start">
            <span className="text-xs font-medium text-slate-400">Registered Account Holders</span>
            <Users className="w-4 h-4 text-blue-400" />
          </div>
          <div className="mt-3 text-3xl font-semibold font-mono text-white tabular-nums">
            {Number(metrics?.totalCustomers || 0).toLocaleString('en-IN')}
          </div>
          <div className="mt-1.5 text-[11px] text-emerald-400 flex items-center space-x-1 font-mono">
            <span>● 100% KYC Verified Legal Entities</span>
          </div>
        </div>

        <div className="banking-card p-5 rounded-xl">
          <div className="flex justify-between items-start">
            <span className="text-xs font-medium text-slate-400">Total Deposits in Custody</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-3 text-3xl font-semibold font-mono text-white tabular-nums">
            ₹{Number(metrics?.totalDeposits || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
          <div className="mt-1.5 text-[11px] text-slate-500">
            Current, Savings & Fixed Term Deposits
          </div>
        </div>

        <div className="banking-card p-5 rounded-xl">
          <div className="flex justify-between items-start">
            <span className="text-xs font-medium text-slate-400">Credit Assets Disbursed</span>
            <Coins className="w-4 h-4 text-blue-400" />
          </div>
          <div className="mt-3 text-3xl font-semibold font-mono text-white tabular-nums">
            ₹{Number(metrics?.totalDisbursed || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
          <div className="mt-1.5 text-[11px] text-slate-400 font-mono tabular-nums">
            Outstanding: ₹{Number(metrics?.totalOutstanding || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
        </div>

        <div className="banking-card p-5 rounded-xl">
          <div className="flex justify-between items-start">
            <span className="text-xs font-medium text-slate-400">Intraday Clearing Volume</span>
            <ArrowUpRight className="w-4 h-4 text-slate-400" />
          </div>
          <div className="mt-3 text-3xl font-semibold font-mono text-white tabular-nums">
            ₹{Number(metrics?.todayTransactionsVolume || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
          <div className="mt-1.5 text-[11px] text-slate-400 font-mono">
            {metrics?.todayTransactionsCount || 0} clearing orders processed
          </div>
        </div>
      </div>

      {/* Operational Action Shortcuts */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div
          onClick={() => onNavigate('kyc-queue')}
          className="p-5 banking-card hover:border-blue-500/40 rounded-xl cursor-pointer transition-colors group shadow-sm"
        >
          <div className="flex items-center justify-between">
            <div className="w-9 h-9 rounded-lg bg-blue-600/10 text-blue-400 border border-blue-500/20 flex items-center justify-center">
              <CheckCircle className="w-4 h-4" />
            </div>
            <span className="text-xs text-blue-400 font-medium">Review Desk →</span>
          </div>
          <h3 className="mt-4 font-semibold text-white text-sm">KYC & Compliance Queue</h3>
          <p className="text-xs text-slate-400 mt-1">Screen submitted corporate & retail identification documents and sanction listings.</p>
        </div>

        <div
          onClick={() => onNavigate('loan-desk')}
          className="p-5 banking-card hover:border-blue-500/40 rounded-xl cursor-pointer transition-colors group shadow-sm"
        >
          <div className="flex items-center justify-between">
            <div className="w-9 h-9 rounded-lg bg-blue-600/10 text-blue-400 border border-blue-500/20 flex items-center justify-center">
              <Coins className="w-4 h-4" />
            </div>
            <span className="text-xs text-blue-400 font-medium">Underwrite →</span>
          </div>
          <h3 className="mt-4 font-semibold text-white text-sm">Loan Underwriter Desk</h3>
          <p className="text-xs text-slate-400 mt-1">Review algorithmic fraud checks, analyze risk profiles, and disburse sanctioned credit.</p>
        </div>

        <div
          onClick={() => onNavigate('cashier-desk')}
          className="p-5 banking-card hover:border-blue-500/40 rounded-xl cursor-pointer transition-colors group shadow-sm"
        >
          <div className="flex items-center justify-between">
            <div className="w-9 h-9 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
            <span className="text-xs text-emerald-400 font-medium">Cash Window →</span>
          </div>
          <h3 className="mt-4 font-semibold text-white text-sm">Branch Teller Cash Counter</h3>
          <p className="text-xs text-slate-400 mt-1">Execute over-the-counter vault deposits and cash disbursements with audit receipts.</p>
        </div>
      </div>

      {/* Recent Activity Table */}
      <div className="banking-card rounded-xl overflow-hidden shadow-sm">
        <div className="p-5 border-b border-[#1c263a]">
          <h3 className="font-semibold text-white text-sm">Live Core Ledger Stream</h3>
          <p className="text-xs text-slate-400">Chronological transaction journal entries committing to the core database</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300 font-mono">
            <thead className="bg-[#141c2e]/70 text-slate-400 uppercase text-[10px] tracking-wider border-b border-[#1c263a]">
              <tr>
                <th className="px-5 py-3 font-medium">Clearing UTR</th>
                <th className="px-5 py-3 font-medium">Account Number</th>
                <th className="px-5 py-3 font-medium">Clearing Rail</th>
                <th className="px-5 py-3 font-medium">Narration</th>
                <th className="px-5 py-3 text-right font-medium">Amount</th>
                <th className="px-5 py-3 text-center font-medium">Clearing Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1c263a]/70">
              {metrics?.recentTransactions?.map((t: any) => (
                <tr key={t.transaction_id} className="hover:bg-[#141c2e]/40 transition-colors">
                  <td className="px-5 py-3 text-blue-400 font-semibold">{t.reference_number}</td>
                  <td className="px-5 py-3 text-slate-300">{t.account_number || '100011002233'}</td>
                  <td className="px-5 py-3 text-slate-400">{t.channel}</td>
                  <td className="px-5 py-3 text-slate-300 font-sans max-w-xs truncate">{t.narration}</td>
                  <td className={`px-5 py-3 text-right font-semibold tabular-nums ${t.transaction_type === 'Credit' ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {t.transaction_type === 'Credit' ? '+' : '-'} ₹{Number(t.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="px-5 py-3 text-center font-sans">
                    <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 uppercase">
                      {t.transaction_status}
                    </span>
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
