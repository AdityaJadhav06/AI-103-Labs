import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import {
  Building,
  Users,
  CreditCard,
  ArrowUpRight,
  TrendingUp,
  ShieldCheck,
  RefreshCw,
  Server
} from 'lucide-react';

export const SuperAdminDashboard: React.FC = () => {
  const [metrics, setMetrics] = useState<any>(null);
  const [tenants, setTenants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [mRes, tRes] = await Promise.all([
        api.get('/admin/metrics/system'),
        api.get('/tenants'),
      ]);
      setMetrics(mRes.data.data);
      setTenants(tRes.data.data || []);
    } catch (err) {
      console.error('Super admin error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-white">Multi-Tenant Platform Governance & Global Telemetry</h2>
          <p className="text-xs text-slate-400">Institutional cluster health, tenant database isolation, and global clearing turnover</p>
        </div>
        <button
          onClick={fetchData}
          className="p-2 bg-[#141c2e] text-slate-400 hover:text-white rounded-lg border border-[#24314d] transition-colors"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Global Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="banking-card p-5 rounded-xl">
          <div className="flex justify-between items-start">
            <span className="text-xs font-medium text-slate-400">Provisioned Institutions</span>
            <Building className="w-4 h-4 text-blue-400" />
          </div>
          <div className="mt-3 text-3xl font-semibold font-mono text-white tabular-nums">
            {metrics?.totalTenants || tenants.length || 1}
          </div>
          <div className="mt-1.5 text-[11px] text-emerald-400 font-mono">
            ● Strict Tenant Isolation Active
          </div>
        </div>

        <div className="banking-card p-5 rounded-xl">
          <div className="flex justify-between items-start">
            <span className="text-xs font-medium text-slate-400">Consolidated Customer Accounts</span>
            <Users className="w-4 h-4 text-slate-400" />
          </div>
          <div className="mt-3 text-3xl font-semibold font-mono text-white tabular-nums">
            {Number(metrics?.totalCustomers || 0).toLocaleString('en-IN')}
          </div>
          <div className="mt-1.5 text-[11px] text-slate-500">
            Across all banking partitions
          </div>
        </div>

        <div className="banking-card p-5 rounded-xl">
          <div className="flex justify-between items-start">
            <span className="text-xs font-medium text-slate-400">Platform Liquid Reserves</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-3 text-3xl font-semibold font-mono text-white tabular-nums">
            ₹{Number(metrics?.totalDepositVolume || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
          <div className="mt-1.5 text-[11px] text-slate-400 font-mono">
            Core deposit liabilities
          </div>
        </div>

        <div className="banking-card p-5 rounded-xl">
          <div className="flex justify-between items-start">
            <span className="text-xs font-medium text-slate-400">Gross Clearing Turnover</span>
            <ArrowUpRight className="w-4 h-4 text-blue-400" />
          </div>
          <div className="mt-3 text-3xl font-semibold font-mono text-white tabular-nums">
            ₹{Number(metrics?.totalTransactionTurnover || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
          <div className="mt-1.5 text-[11px] text-slate-400 font-mono">
            {metrics?.totalTransactions || 0} lifetime clearing settlements
          </div>
        </div>
      </div>

      {/* Tenants Table */}
      <div className="banking-card rounded-xl overflow-hidden shadow-sm">
        <div className="p-5 border-b border-[#1c263a] flex justify-between items-center">
          <div>
            <h3 className="font-semibold text-white text-sm">Provisioned Institutional Tenants</h3>
            <p className="text-xs text-slate-400">Isolated database schemas with independent routing domains and HSM keyrings</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-[#141c2e]/70 text-slate-400 uppercase text-[10px] font-mono tracking-wider border-b border-[#1c263a]">
              <tr>
                <th className="px-5 py-3 font-medium">Tenant ID</th>
                <th className="px-5 py-3 font-medium font-sans">Institution Name</th>
                <th className="px-5 py-3 font-medium">Domain Routing</th>
                <th className="px-5 py-3 font-medium font-sans">Service Tier</th>
                <th className="px-5 py-3 text-center font-medium">Operational Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1c263a]/70 font-mono">
              {tenants.map((t) => (
                <tr key={t.tenant_id} className="hover:bg-[#141c2e]/40 transition-colors">
                  <td className="px-5 py-3.5 text-blue-400 font-semibold">TENANT#{t.tenant_id}</td>
                  <td className="px-5 py-3.5 font-sans font-medium text-white">{t.tenant_name}</td>
                  <td className="px-5 py-3.5 text-slate-400">{t.domain || 'apex.minibank.local'}</td>
                  <td className="px-5 py-3.5 text-slate-300 font-sans">{t.plan_type || 'Tier-1 Enterprise'}</td>
                  <td className="px-5 py-3.5 text-center font-sans">
                    <span className="px-2.5 py-0.5 rounded text-[10px] font-medium uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      {t.status || 'Active'}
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
