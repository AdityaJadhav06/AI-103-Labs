import React from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  ArrowRightLeft,
  CreditCard,
  PiggyBank,
  Wallet,
  Coins,
  FileText,
  Users,
  ShieldAlert,
  Sliders,
  DollarSign,
  History,
  Building,
  CheckCircle,
  Banknote,
  BookOpen
} from 'lucide-react';

interface SidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentTab, setCurrentTab }) => {
  const { isCustomer, isBankAdmin, isSuperAdmin, isCashier } = useAuth();

  const customerNav = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'transfers', label: 'Send & Receive', icon: ArrowRightLeft },
    { id: 'cards', label: 'Cards', icon: CreditCard },
    { id: 'deposits', label: 'Term Deposits', icon: PiggyBank },
    { id: 'wallet', label: 'Digital Wallet', icon: Wallet },
    { id: 'loans', label: 'Loans & Credit', icon: Coins },
    { id: 'statements', label: 'Statements & Tax', icon: FileText },
  ];

  const adminNav = [
    { id: 'admin-dashboard', label: 'Branch Overview', icon: LayoutDashboard },
    { id: 'kyc-queue', label: 'KYC Verification', icon: CheckCircle },
    { id: 'loan-desk', label: 'Loan Underwriting', icon: Coins },
    { id: 'cashier-desk', label: 'Teller Window', icon: Banknote },
    { id: 'general-ledger', label: 'General Ledger', icon: BookOpen },
    { id: 'reports', label: 'Financial Reports', icon: FileText },
  ];

  const superAdminNav = [
    { id: 'super-overview', label: 'Global Overview', icon: LayoutDashboard },
    { id: 'tenants', label: 'Bank Tenants', icon: Building },
    { id: 'fx-rates', label: 'FX Treasury Rates', icon: DollarSign },
    { id: 'compliance', label: 'AML & Sanctions', icon: ShieldAlert },
    { id: 'audit-logs', label: 'Audit Trail', icon: History },
  ];

  let navItems = customerNav;
  if (isSuperAdmin) {
    navItems = superAdminNav;
  } else if (isBankAdmin || isCashier) {
    navItems = adminNav;
  }

  return (
    <aside className="w-64 border-r border-[#1c263a] bg-[#080c14] flex flex-col justify-between p-4 shrink-0 min-h-[calc(100vh-53px)]">
      <div>
        {/* Brand Header */}
        <div className="flex items-center space-x-3 px-3 py-2 mb-6">
          <div className="w-8 h-8 rounded-lg bg-[#0e1422] border border-[#1c263a] flex items-center justify-center text-blue-400 shadow-sm">
            <CreditCard className="w-4 h-4" />
          </div>
          <div>
            <div className="font-bold text-sm tracking-wider text-slate-100 font-sans">APEX BANK</div>
            <div className="text-[10px] text-slate-500 font-mono tracking-wider">CORE ENGINE v1.0</div>
          </div>
        </div>

        {/* Navigation Section Label */}
        <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider px-3 mb-2 font-mono">
          {isSuperAdmin ? 'Platform Governance' : isBankAdmin || isCashier ? 'Branch Operations' : 'Commercial Banking'}
        </div>
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setCurrentTab(item.id)}
                className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-xs transition-all ${
                  active
                    ? 'bg-[#141c2e] text-slate-100 border border-[#24314d] font-semibold shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-[#0e1422]'
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? 'text-blue-400' : 'text-slate-500'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer System Status */}
      <div className="p-3 bg-[#0e1422] border border-[#1c263a] rounded-xl text-[11px] text-slate-400">
        <div className="flex items-center justify-between font-mono text-[10px]">
          <span className="text-slate-500">ACID Concurrency</span>
          <span className="text-emerald-400 font-medium">Row-Lock Active</span>
        </div>
        <div className="flex items-center justify-between font-mono text-[10px] mt-1.5 pt-1.5 border-t border-[#1c263a]">
          <span className="text-slate-500">Enterprise Schema</span>
          <span className="text-slate-300">68 Tables</span>
        </div>
      </div>
    </aside>
  );
};
