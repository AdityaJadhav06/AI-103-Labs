import React, { useState } from 'react';
import api from '../../services/api';
import {
  Banknote,
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  AlertCircle,
  Search,
  Printer
} from 'lucide-react';

export const CashierWindow: React.FC = () => {
  const [accountNumber, setAccountNumber] = useState('100011002233');
  const [actionType, setActionType] = useState<'Deposit' | 'Withdrawal'>('Deposit');
  const [amount, setAmount] = useState('');
  const [narration, setNarration] = useState('Over-the-counter Branch Cash Deposit');
  const [loading, setLoading] = useState(false);
  const [receipt, setReceipt] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setReceipt(null);
    setLoading(true);

    const amt = parseFloat(amount);
    if (isNaN(amt) || amt <= 0) {
      setError('Please enter a valid cash denomination amount');
      setLoading(false);
      return;
    }

    try {
      const endpoint = actionType === 'Deposit' ? '/transactions/deposit' : '/transactions/withdraw';
      const res = await api.post(endpoint, {
        accountId: 1,
        amount: amt,
        channel: 'Branch',
        narration: narration || `Cash ${actionType}`,
      });

      setReceipt(res.data.data);
      setAmount('');
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Counter cash settlement failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div>
        <h2 className="text-xl font-bold text-white">Branch Vault Teller & Cash Window</h2>
        <p className="text-xs text-slate-400">Process over-the-counter physical vault cash debits and credits with real-time double-entry posting</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 banking-card rounded-xl p-6 shadow-sm space-y-5">
          <div className="flex items-center space-x-1 bg-[#141c2e] p-1 rounded-lg border border-[#24314d] w-fit">
            <button
              onClick={() => {
                setActionType('Deposit');
                setNarration('Over-the-counter Branch Cash Deposit');
              }}
              className={`px-4 py-1.5 rounded-md text-xs font-medium flex items-center space-x-2 transition-colors ${
                actionType === 'Deposit' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              <ArrowDownLeft className="w-3.5 h-3.5" />
              <span>Cash Vault Deposit (+)</span>
            </button>
            <button
              onClick={() => {
                setActionType('Withdrawal');
                setNarration('Over-the-counter Branch Cash Withdrawal');
              }}
              className={`px-4 py-1.5 rounded-md text-xs font-medium flex items-center space-x-2 transition-colors ${
                actionType === 'Withdrawal' ? 'bg-rose-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>Cash Vault Withdrawal (-)</span>
            </button>
          </div>

          {error && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-lg text-xs text-rose-400 flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Customer Account Number</label>
              <input
                type="text"
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                required
                className="w-full bg-[#141c2e] border border-[#24314d] rounded-lg px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Cash Denomination Total (INR)</label>
              <div className="relative">
                <span className="absolute left-3 top-2 text-xs text-slate-500 font-mono">₹</span>
                <input
                  type="number"
                  step="0.01"
                  min="1"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                  className="w-full bg-[#141c2e] border border-[#24314d] rounded-lg pl-7 pr-3 py-2 text-xs text-white font-mono font-semibold focus:outline-none focus:border-blue-500 tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Teller Memo / Purpose</label>
              <input
                type="text"
                value={narration}
                onChange={(e) => setNarration(e.target.value)}
                required
                className="w-full bg-[#141c2e] border border-[#24314d] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`w-full py-2.5 rounded-lg text-xs font-medium text-white shadow-sm transition-colors ${
                actionType === 'Deposit'
                  ? 'bg-emerald-600 hover:bg-emerald-500'
                  : 'bg-rose-600 hover:bg-rose-500'
              }`}
            >
              {loading ? 'Posting to Vault Ledger...' : `Confirm Cash ${actionType}`}
            </button>
          </form>
        </div>

        {/* Teller Receipt Panel */}
        <div className="lg:col-span-5 banking-card rounded-xl p-6 shadow-sm">
          <div className="flex justify-between items-center pb-4 border-b border-[#1c263a]">
            <h3 className="font-semibold text-white text-xs">Official Teller Vault Receipt</h3>
            <span className="text-[10px] text-slate-500 font-mono">Apex Core Clearing</span>
          </div>

          {receipt ? (
            <div className="mt-4 space-y-4 font-mono text-xs">
              <div className="p-4 banking-subcard rounded-lg border border-[#1c263a] space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-500 font-sans">Clearing Ref:</span>
                  <span className="text-blue-400 font-semibold">{receipt.referenceNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-sans">Operation:</span>
                  <span className="text-white font-medium">{actionType}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-sans">Amount:</span>
                  <span className="text-emerald-400 font-semibold tabular-nums">
                    ₹{Number(receipt.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-sans">Closing Ledger Balance:</span>
                  <span className="text-white tabular-nums">
                    ₹{Number(receipt.balanceAfter).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-sans">Timestamp:</span>
                  <span className="text-slate-400 font-sans">{new Date().toLocaleTimeString()}</span>
                </div>
              </div>

              <button
                onClick={() => window.print()}
                className="w-full py-2 bg-[#141c2e] hover:bg-[#1c263a] text-slate-300 rounded-lg text-xs font-medium font-sans flex items-center justify-center space-x-2 border border-[#24314d] transition-colors"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Official Teller Voucher</span>
              </button>
            </div>
          ) : (
            <div className="py-12 text-center text-xs text-slate-500 font-sans">
              Enter customer account and denomination amount to post transaction and print teller voucher.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
