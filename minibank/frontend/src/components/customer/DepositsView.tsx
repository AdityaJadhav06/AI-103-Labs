import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { DepositProduct, DepositAccount, Account } from '../../types';
import {
  PiggyBank,
  TrendingUp,
  Calendar,
  Percent,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  Calculator,
  ShieldCheck,
  X
} from 'lucide-react';

export const DepositsView: React.FC = () => {
  const [products, setProducts] = useState<DepositProduct[]>([]);
  const [myDeposits, setMyDeposits] = useState<DepositAccount[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);

  // Calculator State
  const [calcType, setCalcType] = useState<'FD' | 'RD'>('FD');
  const [calcPrincipal, setCalcPrincipal] = useState<number>(100000);
  const [calcTenure, setCalcTenure] = useState<number>(12);
  const [isSenior, setIsSenior] = useState<boolean>(false);
  const [calcResult, setCalcResult] = useState<{ maturityAmount: number; interestEarned: number }>({
    maturityAmount: 107713.59,
    interestEarned: 7713.59,
  });

  // Modal State
  const [openModal, setOpenModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<number>(1);
  const [sourceAccountId, setSourceAccountId] = useState<number>(0);
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [prodRes, myDepRes, accRes] = await Promise.all([
        api.get('/deposits/products'),
        api.get('/deposits/my-deposits'),
        api.get('/accounts/my-accounts'),
      ]);

      const prodList = prodRes.data.data || [];
      setProducts(prodList);
      setMyDeposits(myDepRes.data.data || []);
      const accList = accRes.data.data || [];
      setAccounts(accList);
      if (accList[0]) setSourceAccountId(accList[0].account_id);
      if (prodList[0]) setSelectedProduct(prodList[0].deposit_product_id);
    } catch (err) {
      console.error('Error fetching deposits data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Recalculate maturity whenever inputs change
  useEffect(() => {
    const rate = calcType === 'FD' ? (isSenior ? 8.0 : 7.5) : (isSenior ? 7.2 : 6.8);
    api.post('/deposits/calculate', {
      principal: calcPrincipal,
      interestRate: rate,
      tenureMonths: calcTenure,
      type: calcType,
    })
    .then((res) => {
      setCalcResult(res.data.data);
    })
    .catch((err) => console.error(err));
  }, [calcType, calcPrincipal, calcTenure, isSenior]);

  const handleOpenDeposit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      await api.post('/deposits/open', {
        accountId: sourceAccountId,
        depositProductId: selectedProduct,
        depositType: calcType,
        principalAmount: calcPrincipal,
        tenureMonths: calcTenure,
        maturityInstruction: 'CreditSavings',
        isSeniorCitizen: isSenior,
      });
      alert('Deposit opened successfully and booked in general ledger.');
      setOpenModal(false);
      fetchData();
    } catch (err: any) {
      alert(err.response?.data?.message || err.response?.data?.error?.message || 'Failed to open deposit');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePrematureClose = async (id: number) => {
    if (!confirm('Are you sure you want to prematurely liquidate this term deposit? A 1.00% penal deduction applies as per RBI regulations.')) {
      return;
    }
    try {
      await api.post(`/deposits/${id}/premature-close`, { reason: 'Customer requested liquidation' });
      alert('Deposit liquidated and remaining principal credited back to your account.');
      fetchData();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Liquidation failed');
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white">Term Deposits & Treasury Yield Optimization</h2>
          <p className="text-xs text-slate-400">Guaranteed-return Fixed (FD) and Recurring (RD) deposits backed by sovereign liquidity guarantees</p>
        </div>
        <button
          onClick={() => setOpenModal(true)}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-medium shadow-sm flex items-center space-x-2 transition-colors self-start"
        >
          <PiggyBank className="w-4 h-4" />
          <span>Open Term Deposit</span>
        </button>
      </div>

      {/* Interactive Yield Calculator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 banking-card rounded-xl p-6 shadow-sm">
        <div className="lg:col-span-7 space-y-5">
          <div className="flex items-center space-x-2 text-xs font-medium text-slate-300">
            <Calculator className="w-4 h-4 text-blue-400" />
            <span>Interactive Yield & Return Calculator</span>
          </div>

          {/* Type Toggle */}
          <div className="flex items-center space-x-1 bg-[#141c2e] p-1 rounded-lg border border-[#24314d] w-fit">
            <button
              onClick={() => setCalcType('FD')}
              className={`px-4 py-1.5 rounded-md text-xs font-medium transition-colors ${
                calcType === 'FD' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              Fixed Deposit (FD)
            </button>
            <button
              onClick={() => setCalcType('RD')}
              className={`px-4 py-1.5 rounded-md text-xs font-medium transition-colors ${
                calcType === 'RD' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              Recurring Deposit (RD)
            </button>
          </div>

          {/* Principal Slider */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">
                {calcType === 'FD' ? 'Principal Investment (Lump Sum)' : 'Monthly Installment (RD)'}
              </span>
              <span className="font-mono text-white font-semibold text-sm tabular-nums">
                ₹{calcPrincipal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </span>
            </div>
            <input
              type="range"
              min={calcType === 'FD' ? 5000 : 1000}
              max={calcType === 'FD' ? 1000000 : 100000}
              step={calcType === 'FD' ? 5000 : 1000}
              value={calcPrincipal}
              onChange={(e) => setCalcPrincipal(Number(e.target.value))}
              className="w-full accent-blue-600 bg-[#141c2e] rounded-lg cursor-pointer"
            />
          </div>

          {/* Tenure Buttons */}
          <div className="space-y-2">
            <div className="text-xs text-slate-400">Tenure Horizon</div>
            <div className="grid grid-cols-6 gap-2">
              {[3, 6, 12, 24, 36, 60].map((m) => (
                <button
                  key={m}
                  onClick={() => setCalcTenure(m)}
                  className={`py-2 rounded-lg text-xs font-mono font-medium border transition-colors ${
                    calcTenure === m
                      ? 'bg-blue-600/20 text-blue-400 border-blue-500/40 shadow-sm'
                      : 'bg-[#141c2e] text-slate-400 border-[#24314d] hover:text-white'
                  }`}
                >
                  {m}M
                </button>
              ))}
            </div>
          </div>

          {/* Senior Citizen Checkbox */}
          <label className="flex items-center space-x-2 text-xs text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={isSenior}
              onChange={(e) => setIsSenior(e.target.checked)}
              className="w-4 h-4 accent-blue-600 rounded"
            />
            <span>Senior Citizen Privilege (+0.50% Additional Annual Yield)</span>
          </label>
        </div>

        {/* Calculator Return Breakdown Display */}
        <div className="lg:col-span-5 banking-subcard rounded-xl p-5 flex flex-col justify-between border border-[#1c263a]">
          <div>
            <div className="text-[10px] text-blue-400 uppercase font-bold tracking-wider font-mono">
              Projected Maturity Value
            </div>
            <div className="mt-2 text-3xl font-semibold text-white font-mono tracking-tight tabular-nums">
              ₹{calcResult.maturityAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </div>
            <div className="text-xs text-slate-400 mt-1">
              Quarterly compounding at {calcType === 'FD' ? (isSenior ? '8.00%' : '7.50%') : (isSenior ? '7.20%' : '6.80%')} p.a.
            </div>

            <div className="mt-6 space-y-3 text-xs border-t border-[#1c263a] pt-4 font-mono">
              <div className="flex justify-between">
                <span className="text-slate-400 font-sans">Total Invested Principal:</span>
                <span className="text-white tabular-nums">
                  ₹{(calcType === 'FD' ? calcPrincipal : calcPrincipal * calcTenure).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-sans">Accumulated Interest:</span>
                <span className="text-emerald-400 font-semibold tabular-nums">
                  + ₹{calcResult.interestEarned.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={() => setOpenModal(true)}
            className="mt-6 w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-medium transition-colors flex items-center justify-center space-x-2 shadow-sm"
          >
            <span>Lock In Yield & Issue Certificate</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Active Deposits Table */}
      <div className="banking-card rounded-xl overflow-hidden shadow-sm">
        <div className="p-5 border-b border-[#1c263a]">
          <h3 className="font-semibold text-white text-sm">Active Term Deposit Holdings</h3>
          <p className="text-xs text-slate-400">Institutional fixed certificates accumulating compounding quarterly yield</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-[#141c2e]/70 text-slate-400 uppercase tracking-wider text-[10px] font-mono border-b border-[#1c263a]">
              <tr>
                <th className="px-5 py-3 font-medium">Deposit Number / Instrument</th>
                <th className="px-5 py-3 text-right font-medium">Principal Amount</th>
                <th className="px-5 py-3 text-center font-medium">Yield Rate</th>
                <th className="px-5 py-3 text-center font-medium">Tenure</th>
                <th className="px-5 py-3 font-medium">Maturity Date</th>
                <th className="px-5 py-3 text-right font-medium">Maturity Value</th>
                <th className="px-5 py-3 text-center font-medium">Status</th>
                <th className="px-5 py-3 text-center font-medium">Liquidation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1c263a]/70 font-mono">
              {myDeposits.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-8 text-center text-slate-500 font-sans">
                    No active term deposits found. Configure your maturity parameters above to book your first certificate.
                  </td>
                </tr>
              ) : (
                myDeposits.map((d) => (
                  <tr key={d.deposit_account_id} className="hover:bg-[#141c2e]/40 transition-colors">
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <div className="font-semibold text-slate-200">{d.deposit_number}</div>
                      <div className="text-[10px] text-slate-500 font-sans">{d.deposit_type === 'FD' ? 'Fixed Term Deposit' : 'Recurring Deposit'}</div>
                    </td>
                    <td className="px-5 py-3.5 text-right font-semibold text-white whitespace-nowrap tabular-nums">
                      ₹{Number(d.principal_amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-5 py-3.5 text-center text-emerald-400 font-semibold whitespace-nowrap tabular-nums">
                      {d.interest_rate}% p.a.
                    </td>
                    <td className="px-5 py-3.5 text-center text-slate-400 whitespace-nowrap">
                      {d.tenure_months} Months
                    </td>
                    <td className="px-5 py-3.5 text-slate-300 whitespace-nowrap font-sans">
                      {d.maturity_date}
                    </td>
                    <td className="px-5 py-3.5 text-right font-semibold text-blue-400 whitespace-nowrap tabular-nums">
                      ₹{Number(d.maturity_amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-5 py-3.5 text-center whitespace-nowrap font-sans">
                      <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-medium uppercase ${
                        d.status === 'Active'
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                      }`}>
                        {d.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-center whitespace-nowrap font-sans">
                      {d.status === 'Active' && (
                        <button
                          onClick={() => handlePrematureClose(d.deposit_account_id)}
                          className="px-2.5 py-1 bg-[#141c2e] hover:bg-rose-600/20 text-slate-300 hover:text-rose-400 border border-[#24314d] hover:border-rose-500/30 rounded text-[11px] font-medium transition-colors"
                        >
                          Liquidate
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Open Deposit Modal */}
      {openModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="banking-card border border-[#1c263a] rounded-xl w-full max-w-md overflow-hidden shadow-2xl p-6">
            <div className="flex items-center justify-between pb-3 border-b border-[#1c263a] mb-4">
              <div>
                <h3 className="text-sm font-semibold text-white">Book New Term Deposit</h3>
                <p className="text-xs text-slate-400">Principal is atomically debited from selected savings account</p>
              </div>
              <button onClick={() => setOpenModal(false)} className="text-slate-400 hover:text-white p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleOpenDeposit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Debited Treasury Account</label>
                <select
                  value={sourceAccountId}
                  onChange={(e) => setSourceAccountId(Number(e.target.value))}
                  className="w-full bg-[#141c2e] border border-[#24314d] rounded-lg px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-blue-500"
                >
                  {accounts.map((a) => (
                    <option key={a.account_id} value={a.account_id}>
                      {a.account_number} (Bal: ₹{Number(a.available_balance).toLocaleString('en-IN')})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Select Yield Tier Product</label>
                <select
                  value={selectedProduct}
                  onChange={(e) => setSelectedProduct(Number(e.target.value))}
                  className="w-full bg-[#141c2e] border border-[#24314d] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                >
                  {products.map((p) => (
                    <option key={p.deposit_product_id} value={p.deposit_product_id}>
                      {p.product_name} ({p.interest_rate}% p.a.)
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Principal (₹)</label>
                  <input
                    type="number"
                    value={calcPrincipal}
                    onChange={(e) => setCalcPrincipal(Number(e.target.value))}
                    min="5000"
                    required
                    className="w-full bg-[#141c2e] border border-[#24314d] rounded-lg px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Tenure Horizon</label>
                  <select
                    value={calcTenure}
                    onChange={(e) => setCalcTenure(Number(e.target.value))}
                    className="w-full bg-[#141c2e] border border-[#24314d] rounded-lg px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-blue-500"
                  >
                    {[3, 6, 12, 24, 36, 60].map((m) => (
                      <option key={m} value={m}>{m} Months</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="banking-subcard p-3 rounded-lg border border-[#1c263a] text-xs space-y-1 font-mono">
                <div className="flex justify-between text-slate-400 font-sans">
                  <span>Guaranteed Maturity Payout:</span>
                  <span className="text-emerald-400 font-semibold font-mono tabular-nums">
                    ₹{calcResult.maturityAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setOpenModal(false)}
                  className="px-4 py-2 bg-[#141c2e] text-slate-300 rounded-lg text-xs hover:bg-[#1c263a] transition-colors border border-[#24314d]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-medium transition-colors shadow-sm disabled:opacity-50"
                >
                  {submitting ? 'Executing Booking...' : 'Confirm & Issue Deposit'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
