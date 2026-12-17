import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Account, Transaction } from '../../types';
import {
  FileText,
  Download,
  FileSpreadsheet,
  Calendar,
  Search,
  ArrowDownLeft,
  ArrowUpRight,
  Filter
} from 'lucide-react';

export const StatementsView: React.FC = () => {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [selectedAccountId, setSelectedAccountId] = useState<number>(0);
  const [startDate, setStartDate] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return d.toISOString().split('T')[0];
  });
  const [endDate, setEndDate] = useState<string>(() => new Date().toISOString().split('T')[0]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/accounts/my-accounts').then((res) => {
      const accs = res.data.data || [];
      setAccounts(accs);
      if (accs[0]) {
        setSelectedAccountId(accs[0].account_id);
      }
    });
  }, []);

  const fetchTransactions = async () => {
    if (!selectedAccountId) return;
    try {
      setLoading(true);
      const res = await api.get(`/transactions/account/${selectedAccountId}?limit=100`);
      setTransactions(res.data.data || []);
    } catch (err) {
      console.error('Error fetching statement txns:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedAccountId) {
      fetchTransactions();
    }
  }, [selectedAccountId]);

  const handleDownloadPdf = () => {
    if (!selectedAccountId) return;
    const token = localStorage.getItem('minibank_token');
    const tenantId = localStorage.getItem('minibank_tenant_id') || '1';

    const url = `/api/v1/reports/statement/pdf/${selectedAccountId}?startDate=${startDate}&endDate=${endDate}`;
    fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
        'x-tenant-id': tenantId,
      },
    })
      .then((res) => res.blob())
      .then((blob) => {
        const downloadUrl = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = downloadUrl;
        a.download = `Statement_ACC_${selectedAccountId}_${startDate}_to_${endDate}.pdf`;
        document.body.appendChild(a);
        a.click();
        a.remove();
      })
      .catch((err) => alert('Error generating PDF statement'));
  };

  const handleExportExcel = () => {
    const token = localStorage.getItem('minibank_token');
    const tenantId = localStorage.getItem('minibank_tenant_id') || '1';

    const url = `/api/v1/reports/transactions/excel?accountId=${selectedAccountId}&startDate=${startDate}&endDate=${endDate}`;
    fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
        'x-tenant-id': tenantId,
      },
    })
      .then((res) => res.blob())
      .then((blob) => {
        const downloadUrl = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = downloadUrl;
        a.download = `Transactions_Report_${startDate}_${endDate}.xlsx`;
        document.body.appendChild(a);
        a.click();
        a.remove();
      })
      .catch((err) => alert('Error exporting Excel report'));
  };

  const filtered = transactions.filter((t) =>
    (t.narration || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (t.reference_number || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalCredit = filtered
    .filter((t) => t.transaction_type === 'Credit')
    .reduce((s, t) => s + Number(t.amount), 0);

  const totalDebit = filtered
    .filter((t) => t.transaction_type === 'Debit')
    .reduce((s, t) => s + Number(t.amount), 0);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white">Official Bank Statements & Ledger Passbook</h2>
          <p className="text-xs text-slate-400">Export legally certified PDF account statements and raw audit ledger sheets</p>
        </div>
        <div className="flex items-center space-x-2.5 self-start">
          <button
            onClick={handleDownloadPdf}
            className="px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-medium shadow-sm flex items-center space-x-2 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Certified PDF Statement</span>
          </button>
          <button
            onClick={handleExportExcel}
            className="px-3.5 py-2 bg-[#141c2e] hover:bg-[#1c263a] text-slate-200 border border-[#24314d] rounded-lg text-xs font-medium flex items-center space-x-2 transition-colors"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
            <span>Export XLSX</span>
          </button>
        </div>
      </div>

      {/* Filter Bar & Account Picker */}
      <div className="banking-card rounded-xl p-5 shadow-sm grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1">Target Account</label>
          <select
            value={selectedAccountId}
            onChange={(e) => setSelectedAccountId(Number(e.target.value))}
            className="w-full bg-[#141c2e] border border-[#24314d] rounded-lg px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-blue-500"
          >
            {accounts.map((a) => (
              <option key={a.account_id} value={a.account_id}>
                {a.account_category} ({a.account_number})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1">Statement Start Date</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full bg-[#141c2e] border border-[#24314d] rounded-lg px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-blue-500"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1">Statement End Date</label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full bg-[#141c2e] border border-[#24314d] rounded-lg px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-blue-500"
          />
        </div>

        <div>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Filter narration / reference..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#141c2e] border border-[#24314d] rounded-lg pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="banking-card p-4 rounded-xl">
          <div className="flex items-center space-x-2 text-xs text-emerald-400 font-medium">
            <ArrowDownLeft className="w-4 h-4" />
            <span>Total Period Inflow (Credits)</span>
          </div>
          <div className="mt-2 text-2xl font-semibold font-mono text-emerald-400 tabular-nums">
            + ₹{totalCredit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
        </div>

        <div className="banking-card p-4 rounded-xl">
          <div className="flex items-center space-x-2 text-xs text-rose-400 font-medium">
            <ArrowUpRight className="w-4 h-4" />
            <span>Total Period Outflow (Debits)</span>
          </div>
          <div className="mt-2 text-2xl font-semibold font-mono text-rose-400 tabular-nums">
            - ₹{totalDebit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
        </div>

        <div className="banking-card p-4 rounded-xl">
          <div className="text-xs text-slate-400 font-medium">Net Period Liquidity Delta</div>
          <div className={`mt-2 text-2xl font-semibold font-mono tabular-nums ${totalCredit >= totalDebit ? 'text-emerald-400' : 'text-rose-400'}`}>
            {totalCredit >= totalDebit ? '+' : ''} ₹{(totalCredit - totalDebit).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="banking-card rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-[#141c2e]/70 text-slate-400 uppercase tracking-wider text-[10px] font-mono border-b border-[#1c263a]">
              <tr>
                <th className="px-5 py-3 font-medium">Date</th>
                <th className="px-5 py-3 font-medium">UTR / Reference</th>
                <th className="px-5 py-3 font-medium">Channel / Route</th>
                <th className="px-5 py-3 font-medium">Description</th>
                <th className="px-5 py-3 text-right font-medium">Debit (-)</th>
                <th className="px-5 py-3 text-right font-medium">Credit (+)</th>
                <th className="px-5 py-3 text-right font-medium">Closing Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1c263a]/70 font-mono">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-8 text-center text-slate-500 font-sans">
                    No transactions matching the selected criteria.
                  </td>
                </tr>
              ) : (
                filtered.map((t) => {
                  const isCredit = t.transaction_type === 'Credit';
                  return (
                    <tr key={t.transaction_id} className="hover:bg-[#141c2e]/40 transition-colors">
                      <td className="px-5 py-3 text-slate-400 whitespace-nowrap">
                        {t.transaction_date?.slice(0, 10)}
                      </td>
                      <td className="px-5 py-3 font-semibold text-slate-200 whitespace-nowrap">
                        {t.reference_number}
                      </td>
                      <td className="px-5 py-3 text-slate-400 whitespace-nowrap">
                        {t.channel} • {t.route || 'BookTransfer'}
                      </td>
                      <td className="px-5 py-3 text-slate-300 font-sans max-w-sm truncate">
                        {t.narration}
                      </td>
                      <td className="px-5 py-3 text-right text-rose-400 font-semibold whitespace-nowrap tabular-nums">
                        {!isCredit ? `₹${Number(t.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}` : '—'}
                      </td>
                      <td className="px-5 py-3 text-right text-emerald-400 font-semibold whitespace-nowrap tabular-nums">
                        {isCredit ? `₹${Number(t.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}` : '—'}
                      </td>
                      <td className="px-5 py-3 text-right text-slate-300 whitespace-nowrap tabular-nums">
                        ₹{Number(t.balance_after).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
