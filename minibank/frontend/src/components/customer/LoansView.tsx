import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { LoanProduct, Loan, EMIScheduleItem, Account } from '../../types';
import {
  Coins,
  Calculator,
  FileCheck2,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Clock,
  ChevronRight,
  ShieldCheck,
  X
} from 'lucide-react';

export const LoansView: React.FC = () => {
  const [products, setProducts] = useState<LoanProduct[]>([]);
  const [loans, setLoans] = useState<Loan[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);

  // EMI Calculator State
  const [calcPrincipal, setCalcPrincipal] = useState<number>(500000);
  const [calcRate, setCalcRate] = useState<number>(10.5);
  const [calcTenure, setCalcTenure] = useState<number>(36);

  // Application Modal
  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState<number>(1);
  const [purpose, setPurpose] = useState('');
  const [borrowerName, setBorrowerName] = useState('Aditya Sharma');
  const [submitting, setSubmitting] = useState(false);

  // Schedule Modal
  const [viewScheduleLoanId, setViewScheduleLoanId] = useState<number | null>(null);
  const [schedule, setSchedule] = useState<EMIScheduleItem[]>([]);

  const fetchLoans = async () => {
    try {
      setLoading(true);
      const [prodRes, loanRes, accRes] = await Promise.all([
        api.get('/loans/products'),
        api.get('/loans/my-loans'),
        api.get('/accounts/my-accounts'),
      ]);

      const pList = prodRes.data.data || [];
      setProducts(pList);
      setLoans(loanRes.data.data || []);
      const aList = accRes.data.data || [];
      setAccounts(aList);
      if (pList[0]) {
        setSelectedProductId(pList[0].loan_product_id);
        setCalcRate(Number(pList[0].interest_rate));
      }
    } catch (err) {
      console.error('Error fetching loan data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLoans();
  }, []);

  // Compute EMI: E = P * r * (1+r)^n / ((1+r)^n - 1)
  const monthlyRate = calcRate / 12 / 100;
  const emiAmount = Math.round(
    (calcPrincipal * monthlyRate * Math.pow(1 + monthlyRate, calcTenure)) /
    (Math.pow(1 + monthlyRate, calcTenure) - 1)
  );
  const totalPayable = emiAmount * calcTenure;
  const totalInterest = totalPayable - calcPrincipal;

  const handleApplyLoan = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/loans/apply', {
        loanProductId: selectedProductId,
        requestedAmount: calcPrincipal,
        tenureMonths: calcTenure,
        purpose: purpose || 'General corporate working capital',
        borrowerName: borrowerName,
      });
      alert('Credit facility application dispatched to algorithmic underwriter.');
      setApplyModalOpen(false);
      fetchLoans();
    } catch (err: any) {
      alert(err.response?.data?.message || err.message || 'Application failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleViewSchedule = async (loanId: number) => {
    try {
      const res = await api.get(`/loans/${loanId}`);
      setSchedule(res.data.data.schedule || []);
      setViewScheduleLoanId(loanId);
    } catch (err) {
      console.error(err);
    }
  };

  const handlePayEMI = async (loanId: number, emiId: number, emiAmt: number) => {
    if (!confirm(`Authorize immediate debit of ₹${emiAmt.toLocaleString('en-IN')} from your primary account to satisfy installment #${emiId}?`)) {
      return;
    }
    try {
      await api.post(`/loans/${loanId}/repay`, {
        emiId,
        paymentAmount: emiAmt,
        paymentMode: 'AutoDebit',
      });
      alert('EMI installment satisfied and recorded in loan amortization ledger.');
      handleViewSchedule(loanId);
      fetchLoans();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Payment failed');
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white">Commercial Credit Facilities & Lending</h2>
          <p className="text-xs text-slate-400">Institutional credit underwriting with automated document validation and real-time ledger disbursal</p>
        </div>
        <button
          onClick={() => setApplyModalOpen(true)}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-medium shadow-sm flex items-center space-x-2 transition-colors self-start"
        >
          <Coins className="w-4 h-4" />
          <span>Apply for Credit Facility</span>
        </button>
      </div>

      {/* EMI Calculator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 banking-card rounded-xl p-6 shadow-sm">
        <div className="lg:col-span-7 space-y-5">
          <div className="flex items-center space-x-2 text-xs font-medium text-slate-300">
            <Calculator className="w-4 h-4 text-blue-400" />
            <span>Loan Amortization & Repayment Calculator</span>
          </div>

          {/* Amount Slider */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">Requested Principal Amount</span>
              <span className="font-mono text-white font-semibold text-sm tabular-nums">
                ₹{calcPrincipal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </span>
            </div>
            <input
              type="range"
              min={25000}
              max={5000000}
              step={25000}
              value={calcPrincipal}
              onChange={(e) => setCalcPrincipal(Number(e.target.value))}
              className="w-full accent-blue-600 bg-[#141c2e] rounded-lg cursor-pointer"
            />
          </div>

          {/* Tenure Slider */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">Repayment Period</span>
              <span className="font-mono text-white font-semibold text-sm tabular-nums">
                {calcTenure} Months ({(calcTenure / 12).toFixed(1)} Years)
              </span>
            </div>
            <input
              type="range"
              min={6}
              max={120}
              step={6}
              value={calcTenure}
              onChange={(e) => setCalcTenure(Number(e.target.value))}
              className="w-full accent-blue-600 bg-[#141c2e] rounded-lg cursor-pointer"
            />
          </div>

          {/* Interest Rate Readout */}
          <div className="flex items-center space-x-4 text-xs font-mono">
            <span className="text-slate-400 font-sans">Underwriting Base Rate:</span>
            <span className="text-white font-semibold tabular-nums">{calcRate}% p.a.</span>
          </div>
        </div>

        {/* EMI Breakdown Output */}
        <div className="lg:col-span-5 banking-subcard rounded-xl p-5 flex flex-col justify-between border border-[#1c263a]">
          <div>
            <div className="text-[10px] text-blue-400 uppercase font-bold tracking-wider font-mono">
              Monthly Equated Installment (EMI)
            </div>
            <div className="mt-2 text-3xl font-semibold text-white font-mono tracking-tight tabular-nums">
              ₹{emiAmount.toLocaleString('en-IN')} <span className="text-xs text-slate-400 font-normal">/ mo</span>
            </div>

            <div className="mt-6 space-y-3 text-xs border-t border-[#1c263a] pt-4 font-mono">
              <div className="flex justify-between">
                <span className="text-slate-400 font-sans">Disbursed Principal:</span>
                <span className="text-white tabular-nums">₹{calcPrincipal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-sans">Total Lifetime Interest:</span>
                <span className="text-rose-400 font-medium tabular-nums">
                  + ₹{totalInterest.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#1c263a]/80 pt-2 font-medium">
                <span className="text-slate-300 font-sans">Total Repayment Obligation:</span>
                <span className="text-emerald-400 tabular-nums">
                  ₹{totalPayable.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={() => setApplyModalOpen(true)}
            className="mt-6 w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-medium transition-colors flex items-center justify-center space-x-2 shadow-sm"
          >
            <span>Proceed with Sanction Request</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Active Loans Table */}
      <div className="banking-card rounded-xl overflow-hidden shadow-sm">
        <div className="p-5 border-b border-[#1c263a]">
          <h3 className="font-semibold text-white text-sm">Active Credit Facilities</h3>
          <p className="text-xs text-slate-400">Sanctioned facilities, outstanding obligations, and scheduled amortization schedules</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-[#141c2e]/70 text-slate-400 uppercase tracking-wider text-[10px] font-mono border-b border-[#1c263a]">
              <tr>
                <th className="px-5 py-3 font-medium">Loan Account Number</th>
                <th className="px-5 py-3 text-right font-medium">Sanctioned</th>
                <th className="px-5 py-3 text-right font-medium">Outstanding Balance</th>
                <th className="px-5 py-3 text-center font-medium">Interest Rate</th>
                <th className="px-5 py-3 text-center font-medium">Tenure</th>
                <th className="px-5 py-3 text-right font-medium">Monthly Installment</th>
                <th className="px-5 py-3 text-center font-medium">Facility Status</th>
                <th className="px-5 py-3 text-center font-medium">Amortization</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1c263a]/70 font-mono">
              {loans.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-8 text-center text-slate-500 font-sans">
                    No active credit facilities booked. Use the calculator above to model and request a sanction.
                  </td>
                </tr>
              ) : (
                loans.map((l) => (
                  <tr key={l.loan_id} className="hover:bg-[#141c2e]/40 transition-colors">
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <div className="font-semibold text-slate-200">{l.loan_number}</div>
                    </td>
                    <td className="px-5 py-3.5 text-right font-semibold text-white whitespace-nowrap tabular-nums">
                      ₹{Number(l.sanctioned_amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-5 py-3.5 text-right text-rose-400 font-semibold whitespace-nowrap tabular-nums">
                      ₹{Number(l.outstanding_amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-5 py-3.5 text-center text-blue-400 whitespace-nowrap tabular-nums">
                      {l.interest_rate}%
                    </td>
                    <td className="px-5 py-3.5 text-center text-slate-400 whitespace-nowrap">
                      {l.tenure_months}M
                    </td>
                    <td className="px-5 py-3.5 text-right font-semibold text-white whitespace-nowrap tabular-nums">
                      ₹{Number(l.emi_amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-5 py-3.5 text-center whitespace-nowrap font-sans">
                      <span className="inline-block px-2 py-0.5 rounded text-[10px] font-medium uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        {l.loan_status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-center whitespace-nowrap font-sans">
                      <button
                        onClick={() => handleViewSchedule(l.loan_id)}
                        className="px-2.5 py-1 bg-[#141c2e] hover:bg-blue-600/20 text-blue-400 border border-[#24314d] hover:border-blue-500/30 rounded text-[11px] font-medium transition-colors"
                      >
                        Inspect EMIs
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Amortization Schedule Drawer / Modal */}
      {viewScheduleLoanId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="banking-card border border-[#1c263a] rounded-xl w-full max-w-3xl max-h-[85vh] flex flex-col shadow-2xl">
            <div className="p-5 border-b border-[#1c263a] flex justify-between items-center bg-[#141c2e]/60">
              <div>
                <h3 className="font-semibold text-white text-sm">Amortization Schedule (Facility #{viewScheduleLoanId})</h3>
                <p className="text-xs text-slate-400">Monthly breakdown of principal amortization, interest, and residual closing balance</p>
              </div>
              <button onClick={() => setViewScheduleLoanId(null)} className="text-slate-400 hover:text-white p-1 rounded-md">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto p-5 flex-1">
              <table className="w-full text-left text-xs text-slate-300 font-mono">
                <thead className="bg-[#141c2e]/80 text-slate-400 uppercase text-[10px] tracking-wider border-b border-[#1c263a]">
                  <tr>
                    <th className="px-3 py-2.5">Inst.</th>
                    <th className="px-3 py-2.5">Maturity Due</th>
                    <th className="px-3 py-2.5 text-right">Principal</th>
                    <th className="px-3 py-2.5 text-right">Interest</th>
                    <th className="px-3 py-2.5 text-right">Installment Amount</th>
                    <th className="px-3 py-2.5 text-right">Residual Balance</th>
                    <th className="px-3 py-2.5 text-center">Status</th>
                    <th className="px-3 py-2.5 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1c263a]/60">
                  {schedule.map((row) => (
                    <tr key={row.emi_id} className="hover:bg-[#141c2e]/40 transition-colors">
                      <td className="px-3 py-2.5">{row.installment_no}</td>
                      <td className="px-3 py-2.5 text-slate-400 font-sans">{row.due_date?.slice(0, 10)}</td>
                      <td className="px-3 py-2.5 text-right tabular-nums">₹{Number(row.principal_amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                      <td className="px-3 py-2.5 text-right text-rose-400 tabular-nums">₹{Number(row.interest_amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                      <td className="px-3 py-2.5 text-right font-semibold text-white tabular-nums">₹{Number(row.emi_amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                      <td className="px-3 py-2.5 text-right text-slate-400 tabular-nums">₹{Number(row.closing_balance).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                      <td className="px-3 py-2.5 text-center font-sans">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-medium ${
                          row.payment_status === 'Paid' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                        }`}>
                          {row.payment_status}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-center font-sans">
                        {row.payment_status !== 'Paid' && (
                          <button
                            onClick={() => handlePayEMI(viewScheduleLoanId, row.emi_id, Number(row.emi_amount))}
                            className="px-2.5 py-1 bg-blue-600 hover:bg-blue-500 text-white rounded text-[10px] font-medium transition-colors shadow-sm"
                          >
                            Pay Installment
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
      )}

      {/* Apply Loan Modal */}
      {applyModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="banking-card border border-[#1c263a] rounded-xl w-full max-w-md p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-[#1c263a] mb-4">
              <div>
                <h3 className="text-sm font-semibold text-white">Commercial Facility Application</h3>
                <p className="text-xs text-slate-400">Algorithmic credit assessment and automated disbursement</p>
              </div>
              <button onClick={() => setApplyModalOpen(false)} className="text-slate-400 hover:text-white p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleApplyLoan} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Credit Instrument</label>
                <select
                  value={selectedProductId}
                  onChange={(e) => setSelectedProductId(Number(e.target.value))}
                  className="w-full bg-[#141c2e] border border-[#24314d] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                >
                  {products.map((p) => (
                    <option key={p.loan_product_id} value={p.loan_product_id}>
                      {p.product_name} ({p.interest_rate}% p.a.)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Borrower Corporate Legal Name</label>
                <input
                  type="text"
                  value={borrowerName}
                  onChange={(e) => setBorrowerName(e.target.value)}
                  required
                  className="w-full bg-[#141c2e] border border-[#24314d] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Commercial Purpose & Business Rationale</label>
                <input
                  type="text"
                  placeholder="e.g. Working capital, inventory financing"
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  required
                  className="w-full bg-[#141c2e] border border-[#24314d] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="banking-subcard p-3 rounded-lg border border-[#1c263a] text-xs space-y-1 font-mono">
                <div className="flex justify-between text-slate-400 font-sans">
                  <span>Sanction Target:</span>
                  <span className="text-white font-semibold tabular-nums">₹{calcPrincipal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                </div>
                <div className="flex justify-between text-slate-400 font-sans">
                  <span>Horizon / Monthly Obligation:</span>
                  <span className="text-emerald-400 tabular-nums">{calcTenure}M @ ₹{emiAmount.toLocaleString('en-IN')}/mo</span>
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setApplyModalOpen(false)}
                  className="px-4 py-2 bg-[#141c2e] text-slate-300 rounded-lg text-xs hover:bg-[#1c263a] border border-[#24314d] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-medium transition-colors disabled:opacity-50 shadow-sm"
                >
                  {submitting ? 'Underwriting...' : 'Submit Application'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
