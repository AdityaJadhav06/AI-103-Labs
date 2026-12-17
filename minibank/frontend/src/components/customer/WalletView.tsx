import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Wallet, Account } from '../../types';
import {
  Wallet as WalletIcon,
  ArrowUpRight,
  ArrowDownLeft,
  QrCode,
  PlusCircle,
  Send,
  CheckCircle2,
  AlertCircle,
  ShieldCheck
} from 'lucide-react';

export const WalletView: React.FC = () => {
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);

  // Top-Up State
  const [topUpAmount, setTopUpAmount] = useState('');
  const [sourceAccountId, setSourceAccountId] = useState<number>(0);

  // Transfer State
  const [targetWallet, setTargetWallet] = useState('');
  const [transferAmount, setTransferAmount] = useState('');
  const [remarks, setRemarks] = useState('');

  // Status
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [processing, setProcessing] = useState(false);

  const fetchWallet = async () => {
    try {
      setLoading(true);
      const [walRes, accRes] = await Promise.all([
        api.get('/wallet/my-wallet'),
        api.get('/accounts/my-accounts'),
      ]);
      setWallet(walRes.data.data);
      const accList = accRes.data.data || [];
      setAccounts(accList);
      if (accList[0]) setSourceAccountId(accList[0].account_id);
    } catch (err) {
      console.error('Wallet error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWallet();
  }, []);

  const handleTopUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    setProcessing(true);
    try {
      const amt = parseFloat(topUpAmount);
      const res = await api.post('/wallet/top-up', {
        accountId: sourceAccountId,
        amount: amt,
      });
      setStatusMsg({ type: 'success', text: `Prepaid wallet reloaded with ₹${amt.toLocaleString('en-IN')}. Clearing Ref: ${res.data.data.referenceNumber}` });
      setTopUpAmount('');
      fetchWallet();
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: err.response?.data?.message || err.message || 'Top-up reload failed' });
    } finally {
      setProcessing(false);
    }
  };

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    setProcessing(true);
    try {
      const amt = parseFloat(transferAmount);
      const res = await api.post('/wallet/transfer', {
        targetWalletNumber: targetWallet,
        amount: amt,
        remarks,
      });
      setStatusMsg({ type: 'success', text: `Dispatched ₹${amt.toLocaleString('en-IN')} to ${res.data.data.receiverName}. Ref: ${res.data.data.referenceNumber}` });
      setTransferAmount('');
      setTargetWallet('');
      setRemarks('');
      fetchWallet();
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: err.response?.data?.message || err.message || 'Transfer failed' });
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div>
        <h2 className="text-xl font-bold text-white">Stored-Value Stored Liquidity Wallet</h2>
        <p className="text-xs text-slate-400">Zero-latency peer-to-peer micro-clearing and prepaid liquidity reserve management</p>
      </div>

      {statusMsg && (
        <div className={`p-4 rounded-lg text-xs flex items-center space-x-2 border ${
          statusMsg.type === 'success'
            ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
            : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
        }`}>
          {statusMsg.type === 'success' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
          <span>{statusMsg.text}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Wallet Balance Hero Card */}
        <div className="lg:col-span-5 space-y-4">
          <div className="banking-card rounded-xl p-6 shadow-sm text-white relative overflow-hidden border border-[#1c263a]">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[10px] text-blue-400 font-mono tracking-widest uppercase font-semibold">Apex Commercial Stored Value</span>
                <div className="text-xs font-medium text-slate-300 mt-0.5">Prepaid Stored-Value Token</div>
              </div>
              <div className="w-8 h-8 rounded-lg bg-blue-600/10 text-blue-400 border border-blue-500/20 flex items-center justify-center">
                <WalletIcon className="w-4 h-4" />
              </div>
            </div>

            <div className="mt-7">
              <div className="text-xs text-slate-400 font-medium">Available Balance</div>
              <div className="text-4xl font-semibold font-mono tracking-tight text-white mt-1 tabular-nums">
                ₹{Number(wallet?.balance || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </div>
            </div>

            <div className="mt-7 pt-4 border-t border-[#1c263a] flex justify-between items-center text-xs text-slate-400 font-mono">
              <span>{wallet?.wallet_number || 'WAL100029381'}</span>
              <span className="text-emerald-400 uppercase font-medium text-[11px]">{wallet?.status || 'Active'}</span>
            </div>
          </div>

          <div className="p-4 banking-card rounded-xl flex items-center space-x-4 border border-[#1c263a]">
            <div className="w-10 h-10 rounded-lg bg-[#141c2e] border border-[#24314d] flex items-center justify-center text-blue-400 shrink-0">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-medium text-slate-200">Merchant QR Interoperability</div>
              <div className="text-[11px] text-slate-400 leading-relaxed">Compatible with standard NPCI BharatPe, UPI, and ISO 20022 merchant POS payloads.</div>
            </div>
          </div>
        </div>

        {/* Action Form: Top-up & P2P Transfer */}
        <div className="lg:col-span-7 banking-card rounded-xl p-6 shadow-sm space-y-6">
          <div className="space-y-4">
            <h3 className="font-semibold text-white text-sm">Reload Wallet Liquidity</h3>

            <form onSubmit={handleTopUp} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Debited Treasury Account</label>
                <select
                  value={sourceAccountId}
                  onChange={(e) => setSourceAccountId(Number(e.target.value))}
                  className="w-full bg-[#141c2e] border border-[#24314d] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500 font-mono"
                >
                  {accounts.map((a) => (
                    <option key={a.account_id} value={a.account_id}>
                      {a.account_number} (Bal: ₹{Number(a.available_balance).toLocaleString('en-IN')})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Recharge Amount (₹)</label>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-xs text-slate-500 font-mono">₹</span>
                  <input
                    type="number"
                    placeholder="1000"
                    min="1"
                    step="1"
                    value={topUpAmount}
                    onChange={(e) => setTopUpAmount(e.target.value)}
                    required
                    className="w-full bg-[#141c2e] border border-[#24314d] rounded-lg pl-7 pr-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-blue-500 tabular-nums font-semibold"
                  />
                </div>
              </div>

              {/* Quick Amount Chips */}
              <div className="flex space-x-2">
                {[500, 1000, 2000, 5000].map((quick) => (
                  <button
                    type="button"
                    key={quick}
                    onClick={() => setTopUpAmount(String(quick))}
                    className="px-3 py-1 bg-[#141c2e] hover:bg-[#1c263a] border border-[#24314d] text-slate-300 rounded-md text-xs font-mono transition-colors"
                  >
                    +₹{quick}
                  </button>
                ))}
              </div>

              <button
                type="submit"
                disabled={processing}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-medium transition-colors shadow-sm disabled:opacity-50"
              >
                {processing ? 'Processing Transfer...' : 'Confirm Reserve Reload'}
              </button>
            </form>
          </div>

          {/* Quick P2P Transfer Section */}
          <div className="pt-5 border-t border-[#1c263a]">
            <h4 className="text-xs font-medium text-slate-300 mb-3">Direct Peer-to-Peer Wallet Clearing</h4>
            <form onSubmit={handleTransfer} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Target Wallet (e.g. WAL1000...)"
                  value={targetWallet}
                  onChange={(e) => setTargetWallet(e.target.value)}
                  className="bg-[#141c2e] border border-[#24314d] rounded-lg px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-blue-500"
                />
                <input
                  type="number"
                  placeholder="Amount (₹)"
                  value={transferAmount}
                  onChange={(e) => setTransferAmount(e.target.value)}
                  className="bg-[#141c2e] border border-[#24314d] rounded-lg px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-blue-500 tabular-nums"
                />
              </div>
              <button
                type="submit"
                disabled={processing || !targetWallet || !transferAmount}
                className="w-full py-2 bg-[#141c2e] hover:bg-[#1c263a] disabled:opacity-40 text-blue-400 border border-blue-500/30 rounded-lg text-xs font-medium transition-colors"
              >
                Dispatch Instant P2P Transfer
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
