import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Account, Transaction, Card } from '../../types';
import { TransferModal } from './TransferModal';
import {
  ArrowUpRight,
  ArrowDownLeft,
  Send,
  Wallet,
  CreditCard,
  PiggyBank,
  FileText,
  TrendingUp,
  Coins,
  RefreshCw,
  ShieldCheck,
  ChevronRight,
  Radio
} from 'lucide-react';

interface CustomerDashboardProps {
  hideBalance: boolean;
  onNavigate: (tab: string) => void;
}

export const CustomerDashboard: React.FC<CustomerDashboardProps> = ({ hideBalance, onNavigate }) => {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [cards, setCards] = useState<Card[]>([]);
  const [walletBalance, setWalletBalance] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [transferModalOpen, setTransferModalOpen] = useState(false);
  const [filterType, setFilterType] = useState<'All' | 'Credit' | 'Debit'>('All');

  const fetchData = async () => {
    try {
      setLoading(true);
      const [accRes, txnRes, cardRes, walRes] = await Promise.all([
        api.get('/accounts/my-accounts'),
        api.get('/transactions/my-history?limit=15'),
        api.get('/cards/my-cards'),
        api.get('/wallet/my-wallet').catch(() => ({ data: { data: { balance: 0 } } })),
      ]);

      setAccounts(accRes.data.data || []);
      setTransactions(txnRes.data.data || []);
      setCards(cardRes.data.data || []);
      setWalletBalance(walRes.data.data?.balance || 0);
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const totalBalance = accounts.reduce((acc, a) => acc + Number(a.available_balance || 0), 0);
  const primaryAccount = accounts[0];

  const filteredTxns = transactions.filter((t) => {
    if (filterType === 'All') return true;
    return t.transaction_type === filterType;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Institutional Hero Balance Banner */}
      <div className="banking-card rounded-xl p-6 sm:p-7 relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center space-x-2 text-xs font-medium text-slate-400">
              <span className="uppercase tracking-wider text-[11px] font-semibold text-slate-400">Total Liquid Treasury Balance</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              <span className="text-[11px] text-emerald-400 font-mono">Live ACID Settled</span>
            </div>
            <div className="mt-2 flex items-baseline space-x-2">
              <span className="text-sm font-mono text-slate-400">INR</span>
              <h1 className="text-4xl md:text-5xl font-semibold text-white tracking-tight font-mono tabular-nums">
                {hideBalance ? '••••••••••' : `₹${totalBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`}
              </h1>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-slate-400 font-mono">
              <div>
                <span className="text-slate-500">Primary A/C: </span>
                <span className="text-slate-300">{primaryAccount?.account_number || '100011002233'}</span>
              </div>
              <div className="h-3 w-px bg-[#1c263a] hidden sm:block"></div>
              <div>
                <span className="text-slate-500">IFSC: </span>
                <span className="text-slate-300">APEX0001001</span>
              </div>
              <div className="h-3 w-px bg-[#1c263a] hidden sm:block"></div>
              <div>
                <span className="text-slate-500">Prepaid Wallet: </span>
                <span className="text-blue-400 font-semibold tabular-nums">
                  {hideBalance ? '••••' : `₹${Number(walletBalance).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`}
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setTransferModalOpen(true)}
              className="px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-medium flex items-center space-x-2 transition-colors shadow-sm"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Transfer Funds</span>
            </button>
            <button
              onClick={() => onNavigate('wallet')}
              className="px-3.5 py-2.5 bg-[#141c2e] hover:bg-[#1c263a] text-slate-200 rounded-lg text-xs font-medium border border-[#24314d] flex items-center space-x-2 transition-colors"
            >
              <Wallet className="w-3.5 h-3.5 text-blue-400" />
              <span>Wallet</span>
            </button>
            <button
              onClick={() => onNavigate('deposits')}
              className="px-3.5 py-2.5 bg-[#141c2e] hover:bg-[#1c263a] text-slate-200 rounded-lg text-xs font-medium border border-[#24314d] flex items-center space-x-2 transition-colors"
            >
              <PiggyBank className="w-3.5 h-3.5 text-emerald-400" />
              <span>Term Deposits</span>
            </button>
            <button
              onClick={fetchData}
              title="Refresh core ledger"
              className="p-2.5 bg-[#141c2e] hover:bg-[#1c263a] text-slate-400 hover:text-white rounded-lg border border-[#24314d] transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Grid: Virtual Card Snapshot + Institutional Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Virtual Card Glance */}
        <div className="banking-card rounded-xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between pb-3 border-b border-[#1c263a]">
            <div className="flex items-center space-x-2">
              <CreditCard className="w-4 h-4 text-blue-400" />
              <span className="text-xs font-medium text-slate-200">Commercial Debit Token</span>
            </div>
            <button
              onClick={() => onNavigate('cards')}
              className="text-[11px] text-blue-400 hover:text-blue-300 flex items-center space-x-0.5"
            >
              <span>Manage</span>
              <ChevronRight className="w-3 h-3" />
            </button>
          </div>

          {/* Mini Brushed Titanium Metal Card Preview */}
          <div className="my-4 p-4 rounded-xl metal-card-front text-white font-mono border border-white/10 relative">
            <div className="flex justify-between items-start text-[10px] text-slate-300">
              <span className="tracking-widest uppercase text-slate-400 font-semibold">APEX COMMERCIAL</span>
              <span className="text-xs font-bold tracking-widest text-slate-200">VISA</span>
            </div>

            <div className="my-2.5 flex items-center space-x-2">
              <div className="emv-chip w-8 h-5.5 rounded-sm"></div>
              <Radio className="w-3.5 h-3.5 text-slate-400 transform rotate-90" />
            </div>

            <div className="mt-2 text-sm font-semibold tracking-widest text-slate-100 debossed-number">
              {cards[0]?.card_number || '4532 •••• •••• 9012'}
            </div>
            <div className="mt-3 flex justify-between items-center text-[10px] text-slate-400">
              <span>EXP: {cards[0]?.expiry_month || 12}/{cards[0]?.expiry_year || 2029}</span>
              <span className="text-emerald-400 font-semibold uppercase">{cards[0]?.status || 'Active'}</span>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-[#1c263a]">
            <span>Daily Settlement Limit:</span>
            <span className="font-mono text-white font-medium tabular-nums">₹50,000.00</span>
          </div>
        </div>

        {/* Quick Deposit Growth */}
        <div className="banking-card rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center space-x-2 pb-3 border-b border-[#1c263a]">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              <span className="text-xs font-medium text-slate-200">Treasury Yield Curve</span>
            </div>
            <div className="mt-4">
              <div className="text-2xl font-semibold text-white font-mono tabular-nums">7.50% p.a.</div>
              <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                Institutional Fixed Term Deposit compounded quarterly with sovereign credit guarantee.
              </p>
            </div>
          </div>
          <button
            onClick={() => onNavigate('deposits')}
            className="mt-5 w-full py-2 bg-[#141c2e] hover:bg-[#1c263a] text-emerald-400 border border-emerald-500/30 rounded-lg text-xs font-medium transition-colors"
          >
            Compute Maturity Schedule
          </button>
        </div>

        {/* Credit & Working Capital Facility */}
        <div className="banking-card rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center space-x-2 pb-3 border-b border-[#1c263a]">
              <Coins className="w-4 h-4 text-blue-400" />
              <span className="text-xs font-medium text-slate-200">Commercial Credit Line</span>
            </div>
            <div className="mt-4">
              <div className="text-[11px] text-blue-400 font-semibold uppercase tracking-wider">Sanctioned Line</div>
              <div className="text-2xl font-semibold text-white font-mono tabular-nums mt-0.5">₹15,00,000.00</div>
              <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                Automated credit underwriter with zero paperwork and instant disbursal to primary ledger.
              </p>
            </div>
          </div>
          <button
            onClick={() => onNavigate('loans')}
            className="mt-5 w-full py-2 bg-[#141c2e] hover:bg-[#1c263a] text-blue-400 border border-blue-500/30 rounded-lg text-xs font-medium transition-colors"
          >
            Review Credit Facility
          </button>
        </div>
      </div>

      {/* Recent Ledger Activity Table */}
      <div className="banking-card rounded-xl overflow-hidden shadow-sm">
        <div className="p-5 border-b border-[#1c263a] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-semibold text-white text-sm">Passbook & Real-Time Ledger</h3>
            <p className="text-xs text-slate-400">Atomic journal entries with cryptographic sequence tracking</p>
          </div>

          {/* Segmented Filter Control */}
          <div className="flex items-center space-x-1 bg-[#141c2e] p-1 rounded-lg border border-[#24314d]">
            {(['All', 'Credit', 'Debit'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilterType(f)}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                  filterType === f ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-[#141c2e]/70 text-slate-400 uppercase tracking-wider text-[10px] font-mono border-b border-[#1c263a]">
              <tr>
                <th className="px-5 py-3 font-medium">Timestamp</th>
                <th className="px-5 py-3 font-medium">Reference / Clearing Rail</th>
                <th className="px-5 py-3 font-medium">Narration</th>
                <th className="px-5 py-3 text-right font-medium">Amount</th>
                <th className="px-5 py-3 text-right font-medium">Closing Balance</th>
                <th className="px-5 py-3 text-center font-medium">Clearing Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1c263a]/70 font-mono">
              {filteredTxns.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-slate-500 font-sans">
                    No transactions recorded for the selected filter.
                  </td>
                </tr>
              ) : (
                filteredTxns.map((t) => {
                  const isCredit = t.transaction_type === 'Credit';
                  return (
                    <tr key={t.transaction_id} className="hover:bg-[#141c2e]/40 transition-colors">
                      <td className="px-5 py-3.5 text-slate-400 whitespace-nowrap">
                        {new Date(t.transaction_date).toLocaleString('en-IN', {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <div className="font-semibold text-slate-200">{t.reference_number}</div>
                        <div className="text-[10px] text-slate-500">{t.channel} • {t.route || 'BookTransfer'}</div>
                      </td>
                      <td className="px-5 py-3.5 text-slate-300 font-sans max-w-xs truncate">
                        {t.narration}
                      </td>
                      <td className={`px-5 py-3.5 text-right font-bold whitespace-nowrap tabular-nums ${isCredit ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {isCredit ? '+' : '-'} ₹{Number(t.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-5 py-3.5 text-right text-slate-400 whitespace-nowrap tabular-nums">
                        ₹{Number(t.balance_after).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-5 py-3.5 text-center whitespace-nowrap font-sans">
                        <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-medium uppercase ${
                          t.transaction_status === 'Success'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                        }`}>
                          {t.transaction_status}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Transfer Modal */}
      <TransferModal
        accounts={accounts}
        isOpen={transferModalOpen}
        onClose={() => setTransferModalOpen(false)}
        onSuccess={() => {
          fetchData();
        }}
      />
    </div>
  );
};
