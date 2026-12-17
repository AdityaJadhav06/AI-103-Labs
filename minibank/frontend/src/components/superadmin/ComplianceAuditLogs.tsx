import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import {
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  RefreshCw,
  History,
  Play
} from 'lucide-react';

export const ComplianceAuditLogs: React.FC = () => {
  const [checks, setChecks] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'compliance' | 'audit'>('compliance');
  const [loading, setLoading] = useState(true);
  const [scanName, setScanName] = useState('OFAC SDN Sanctions Match Verification');
  const [scanning, setScanning] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [compRes, auditRes] = await Promise.all([
        api.get('/admin/compliance'),
        api.get('/admin/audit-logs'),
      ]);
      setChecks(compRes.data.data || []);
      setAuditLogs(auditRes.data.data || []);
    } catch (err) {
      console.error('Compliance logs error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleRunScan = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setScanning(true);
      await api.post('/admin/compliance/scan', {
        checkName: scanName,
        detail: 'Periodic automated sanctions screening against UN, OFAC SDN, and PEP watchlists',
      });
      fetchData();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Scan failed');
    } finally {
      setScanning(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-white">AML Sanctions Screening & Immutable Audit Trail</h2>
          <p className="text-xs text-slate-400">Continuous FATF watchlist screening, politically exposed person (PEP) matching, and cryptographic ledger logs</p>
        </div>
        <button
          onClick={fetchData}
          className="p-2 bg-[#141c2e] text-slate-400 hover:text-white rounded-lg border border-[#24314d] transition-colors"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center space-x-1 bg-[#141c2e] p-1 rounded-lg border border-[#24314d] w-fit">
        <button
          onClick={() => setActiveTab('compliance')}
          className={`px-4 py-2 text-xs font-medium rounded-md flex items-center space-x-2 transition-colors ${
            activeTab === 'compliance' ? 'bg-blue-600 text-white shadow-sm font-semibold' : 'text-slate-400 hover:text-white'
          }`}
        >
          <ShieldAlert className="w-3.5 h-3.5" />
          <span>Sanctions & AML Checks</span>
        </button>
        <button
          onClick={() => setActiveTab('audit')}
          className={`px-4 py-2 text-xs font-medium rounded-md flex items-center space-x-2 transition-colors ${
            activeTab === 'audit' ? 'bg-blue-600 text-white shadow-sm font-semibold' : 'text-slate-400 hover:text-white'
          }`}
        >
          <History className="w-3.5 h-3.5" />
          <span>Immutable Ledger Audit Logs</span>
        </button>
      </div>

      {activeTab === 'compliance' ? (
        <div className="space-y-6">
          {/* Trigger Scan Card */}
          <div className="banking-card rounded-xl p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="font-semibold text-white text-xs">Execute Global Sanctions & PEP Verification</h3>
              <p className="text-[11px] text-slate-400">Cross-reference active customer identities and payment routes against UN, OFAC, and Interpol databases</p>
            </div>
            <form onSubmit={handleRunScan} className="flex items-center space-x-2">
              <input
                type="text"
                value={scanName}
                onChange={(e) => setScanName(e.target.value)}
                className="bg-[#141c2e] border border-[#24314d] rounded-lg px-3 py-1.5 text-xs text-white min-w-[280px] focus:outline-none focus:border-blue-500 font-mono"
              />
              <button
                type="submit"
                disabled={scanning}
                className="px-4 py-1.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white rounded-lg text-xs font-medium flex items-center space-x-1.5 transition-colors shadow-sm shrink-0"
              >
                <Play className="w-3 h-3" />
                <span>{scanning ? 'Screening...' : 'Dispatch Scan'}</span>
              </button>
            </form>
          </div>

          {/* Compliance Checks Table */}
          <div className="banking-card rounded-xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-[#141c2e]/70 text-slate-400 uppercase text-[10px] font-mono tracking-wider border-b border-[#1c263a]">
                  <tr>
                    <th className="px-5 py-3 font-medium">Check ID</th>
                    <th className="px-5 py-3 font-medium font-sans">Verification Rule</th>
                    <th className="px-5 py-3 font-medium font-sans">Screening Notes</th>
                    <th className="px-5 py-3 font-medium">Execution Timestamp</th>
                    <th className="px-5 py-3 text-center font-medium">Verdict</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1c263a]/70 font-mono">
                  {checks.map((c) => (
                    <tr key={c.check_id} className="hover:bg-[#141c2e]/40 transition-colors">
                      <td className="px-5 py-3 text-blue-400 font-semibold">CHK#{c.check_id}</td>
                      <td className="px-5 py-3 font-sans font-medium text-white">{c.check_name}</td>
                      <td className="px-5 py-3 font-sans text-slate-400 max-w-md truncate">{c.detail}</td>
                      <td className="px-5 py-3 text-slate-400 whitespace-nowrap">
                        {c.checked_at ? new Date(c.checked_at).toLocaleString() : 'N/A'}
                      </td>
                      <td className="px-5 py-3 text-center whitespace-nowrap font-sans">
                        <span className={`px-2.5 py-0.5 rounded text-[10px] font-medium uppercase ${
                          c.status === 'pass'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                        }`}>
                          {c.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        /* Audit Logs Table */
        <div className="banking-card rounded-xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300 font-mono">
              <thead className="bg-[#141c2e]/70 text-slate-400 uppercase text-[10px] tracking-wider border-b border-[#1c263a]">
                <tr>
                  <th className="px-5 py-3 font-medium">Audit Entry ID</th>
                  <th className="px-5 py-3 font-medium">Timestamp</th>
                  <th className="px-5 py-3 font-medium font-sans">Actor Identity</th>
                  <th className="px-5 py-3 font-medium font-sans">Target Subsystem</th>
                  <th className="px-5 py-3 font-medium">Mutation Action</th>
                  <th className="px-5 py-3 font-medium">Origin IP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1c263a]/70">
                {auditLogs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-8 text-center text-slate-500 font-sans">
                      No security audit events recorded.
                    </td>
                  </tr>
                ) : (
                  auditLogs.map((log) => (
                    <tr key={log.audit_id} className="hover:bg-[#141c2e]/40 transition-colors">
                      <td className="px-5 py-3 text-blue-400 font-semibold">AUD#{log.audit_id}</td>
                      <td className="px-5 py-3 text-slate-400 whitespace-nowrap">
                        {log.created_date ? new Date(log.created_date).toLocaleString() : 'N/A'}
                      </td>
                      <td className="px-5 py-3 font-sans font-medium text-white">{log.full_name || 'System Daemon'}</td>
                      <td className="px-5 py-3 text-slate-300 font-sans">{log.module_name}</td>
                      <td className="px-5 py-3 font-medium text-emerald-400">{log.action}</td>
                      <td className="px-5 py-3 text-slate-500">{log.ip_address || '127.0.0.1'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
