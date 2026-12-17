import React, { useState } from 'react';
import api from '../../services/api';
import { Account } from '../../types';
import {
  X,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  Send
} from 'lucide-react';

interface TransferModalProps {
  accounts: Account[];
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const TransferModal: React.FC<TransferModalProps> = ({
  accounts,
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [sourceAccountId, setSourceAccountId] = useState<number>(accounts[0]?.account_id || 0);
  const [rail, setRail] = useState<'IMPS' | 'UPI' | 'NEFT' | 'RTGS' | 'Internal'>('IMPS');
  const [recipientAccount, setRecipientAccount] = useState('');
  const [recipientIfsc, setRecipientIfsc] = useState('');
  const [recipientUpi, setRecipientUpi] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [amount, setAmount] = useState('');
  const [remarks, setRemarks] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successData, setSuccessData] = useState<any | null>(null);

  if (!isOpen) return null;

  const activeAccount = accounts.find((a) => a.account_id === sourceAccountId) || accounts[0];

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      setError('Please enter a valid transfer amount');
      setLoading(false);
      return;
    }

    if (numAmount > Number(activeAccount?.available_balance || 0)) {
      setError(`Insufficient liquid reserves. Available balance: INR ${Number(activeAccount?.available_balance || 0).toLocaleString('en-IN')}`);
      setLoading(false);
      return;
    }

    try {
      let res;
      if (rail === 'Internal') {
        res = await api.post('/transactions/transfer/internal', {
          fromAccountId: activeAccount.account_id,
          toAccountNumber: recipientAccount,
          amount: numAmount,
          narration: remarks || 'Internal Book Transfer',
        });
      } else {
        res = await api.post('/transactions/transfer/interbank', {
          accountId: activeAccount.account_id,
          transferMode: rail,
          beneficiaryName: recipientName || 'Beneficiary Payee',
          accountNumber: recipientAccount,
          ifscCode: recipientIfsc || 'APEX0001001',
          upiHandle: recipientUpi,
          amount: numAmount,
          remarks: remarks || `${rail} Settlement`,
        });
      }

      setSuccessData(res.data.data);
      onSuccess();
    } catch (err: any) {
      setError(err.response?.data?.message || err.response?.data?.error?.message || err.message || 'Transfer settlement failed');
    } finally {
      setLoading(false);
    }
  };

  const resetAndClose = () => {
    setSuccessData(null);
    setError(null);
    setAmount('');
    setRecipientAccount('');
    setRemarks('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
      <div className="banking-card border border-[#1c263a] rounded-xl w-full max-w-lg overflow-hidden shadow-2xl">
        {/* Institutional Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#1c263a] bg-[#141c2e]/60">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600/10 text-blue-400 border border-blue-500/20 flex items-center justify-center">
              <Send className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-semibold text-white text-sm">Institutional Payment Dispatcher</h3>
              <p className="text-[11px] text-slate-400 font-mono">ISO 20022 Multi-Rail Real-Time Settlement</p>
            </div>
          </div>
          <button onClick={resetAndClose} className="text-slate-400 hover:text-white p-1 rounded-md transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Success Confirmation View */}
        {successData ? (
          <div className="p-6 text-center space-y-4">
            <div className="w-12 h-12 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-base font-semibold text-white">Settlement Order Executed</h4>
              <p className="text-xs text-slate-400 mt-0.5">Transaction committed atomically to core clearing ledger</p>
            </div>

            <div className="banking-subcard p-4 rounded-lg text-left text-xs space-y-2 border border-[#1c263a] font-mono">
              <div className="flex justify-between">
                <span className="text-slate-500 font-sans">Clearing UTR / Ref:</span>
                <span className="text-blue-400 font-semibold">{successData.referenceNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-sans">Settled Amount:</span>
                <span className="font-semibold text-white tabular-nums">INR {Number(successData.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-sans">Selected Rail:</span>
                <span className="font-medium text-emerald-400">{rail}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-sans">Origin Account:</span>
                <span className="text-slate-300">{activeAccount?.account_number}</span>
              </div>
            </div>

            <button
              onClick={resetAndClose}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-medium transition-colors shadow-sm"
            >
              Acknowledge & Close
            </button>
          </div>
        ) : (
          /* Transfer Dispatch Form */
          <form onSubmit={handleTransfer} className="p-6 space-y-4">
            {error && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-lg text-xs text-rose-400 flex items-start space-x-2">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Source Account */}
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Debited Treasury Account</label>
              <select
                value={sourceAccountId}
                onChange={(e) => setSourceAccountId(Number(e.target.value))}
                className="w-full bg-[#141c2e] border border-[#24314d] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500 font-mono"
              >
                {accounts.map((acc) => (
                  <option key={acc.account_id} value={acc.account_id}>
                    {acc.account_category} ({acc.account_number}) — Bal: ₹{Number(acc.available_balance).toLocaleString('en-IN')}
                  </option>
                ))}
              </select>
            </div>

            {/* Rail Selector */}
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Clearing Network Rail</label>
              <div className="grid grid-cols-5 gap-1 bg-[#141c2e] p-1 rounded-lg border border-[#24314d]">
                {(['IMPS', 'UPI', 'NEFT', 'RTGS', 'Internal'] as const).map((r) => (
                  <button
                    type="button"
                    key={r}
                    onClick={() => setRail(r)}
                    className={`py-1.5 text-xs font-medium rounded-md transition-colors ${
                      rail === r
                        ? 'bg-blue-600 text-white font-semibold shadow-sm'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            {/* Recipient Details */}
            {rail === 'UPI' ? (
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Virtual Payment Address (UPI VPA)</label>
                <input
                  type="text"
                  placeholder="e.g. aditya@okhdfcbank"
                  value={recipientUpi}
                  onChange={(e) => setRecipientUpi(e.target.value)}
                  required
                  className="w-full bg-[#141c2e] border border-[#24314d] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500 font-mono"
                />
              </div>
            ) : rail === 'Internal' ? (
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Target Account Number (Apex Commercial Bank)</label>
                <input
                  type="text"
                  placeholder="12-digit institutional account number"
                  value={recipientAccount}
                  onChange={(e) => setRecipientAccount(e.target.value)}
                  required
                  className="w-full bg-[#141c2e] border border-[#24314d] rounded-lg px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-blue-500"
                />
              </div>
            ) : (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Beneficiary Legal Entity</label>
                    <input
                      type="text"
                      placeholder="Account title"
                      value={recipientName}
                      onChange={(e) => setRecipientName(e.target.value)}
                      required
                      className="w-full bg-[#141c2e] border border-[#24314d] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Clearing IFSC Code</label>
                    <input
                      type="text"
                      placeholder="e.g. HDFC0000123"
                      value={recipientIfsc}
                      onChange={(e) => setRecipientIfsc(e.target.value.toUpperCase())}
                      required
                      className="w-full bg-[#141c2e] border border-[#24314d] rounded-lg px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Beneficiary Account Number</label>
                  <input
                    type="text"
                    placeholder="Interbank account number"
                    value={recipientAccount}
                    onChange={(e) => setRecipientAccount(e.target.value)}
                    required
                    className="w-full bg-[#141c2e] border border-[#24314d] rounded-lg px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>
            )}

            {/* Amount & Remarks */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Settlement Amount (INR)</label>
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
                <label className="block text-xs font-medium text-slate-400 mb-1">Audit Narration</label>
                <input
                  type="text"
                  placeholder="e.g. Vendor Settlement #8812"
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  className="w-full bg-[#141c2e] border border-[#24314d] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            {/* Settlement Guarantee Notice */}
            <div className="flex items-center space-x-2 text-[11px] text-slate-400 banking-subcard p-2.5 rounded-lg border border-[#1c263a]">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>
                {rail === 'IMPS' || rail === 'UPI' || rail === 'Internal'
                  ? 'Real-time 24x7 instant atomic settlement under ISO 20022 clearing guidelines.'
                  : 'Settled in standard RBI net settlement batches.'}
              </span>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-medium transition-colors flex items-center justify-center space-x-2 disabled:opacity-50 shadow-sm"
            >
              {loading ? (
                <span>Authorizing Clearing Order...</span>
              ) : (
                <>
                  <span>Dispatch {rail} Settlement</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
