import React, { useState } from 'react';
import { useAuth } from './context/AuthContext';
import { Navbar } from './components/common/Navbar';
import { Sidebar } from './components/common/Sidebar';
import { AuthPage } from './components/auth/AuthPage';

// Customer Components
import { CustomerDashboard } from './components/customer/CustomerDashboard';
import { CardsView } from './components/customer/CardsView';
import { DepositsView } from './components/customer/DepositsView';
import { WalletView } from './components/customer/WalletView';
import { LoansView } from './components/customer/LoansView';
import { StatementsView } from './components/customer/StatementsView';

// Admin Components
import { BankAdminDashboard } from './components/admin/BankAdminDashboard';
import { KYCApprovalQueue } from './components/admin/KYCApprovalQueue';
import { LoanUnderwriter } from './components/admin/LoanUnderwriter';
import { CashierWindow } from './components/admin/CashierWindow';
import { GeneralLedgerView } from './components/admin/GeneralLedgerView';

// Super Admin Components
import { SuperAdminDashboard } from './components/superadmin/SuperAdminDashboard';
import { FXRatesManager } from './components/superadmin/FXRatesManager';
import { ComplianceAuditLogs } from './components/superadmin/ComplianceAuditLogs';

export const App: React.FC = () => {
  const { user, isCustomer, isBankAdmin, isSuperAdmin, isCashier } = useAuth();
  const [hideBalance, setHideBalance] = useState(false);

  // Default active tab based on role
  const defaultTab = isSuperAdmin
    ? 'super-overview'
    : isBankAdmin || isCashier
    ? 'admin-dashboard'
    : 'dashboard';

  const [currentTab, setCurrentTab] = useState(defaultTab);

  if (!user) {
    return <AuthPage />;
  }

  const renderContent = () => {
    // Customer Portal Tabs
    if (currentTab === 'dashboard') {
      return <CustomerDashboard hideBalance={hideBalance} onNavigate={setCurrentTab} />;
    }
    if (currentTab === 'transfers') {
      return <CustomerDashboard hideBalance={hideBalance} onNavigate={setCurrentTab} />;
    }
    if (currentTab === 'cards') {
      return <CardsView />;
    }
    if (currentTab === 'deposits') {
      return <DepositsView />;
    }
    if (currentTab === 'wallet') {
      return <WalletView />;
    }
    if (currentTab === 'loans') {
      return <LoansView />;
    }
    if (currentTab === 'statements') {
      return <StatementsView />;
    }

    // Bank Admin Tabs
    if (currentTab === 'admin-dashboard') {
      return <BankAdminDashboard onNavigate={setCurrentTab} />;
    }
    if (currentTab === 'kyc-queue') {
      return <KYCApprovalQueue />;
    }
    if (currentTab === 'loan-desk') {
      return <LoanUnderwriter />;
    }
    if (currentTab === 'cashier-desk') {
      return <CashierWindow />;
    }
    if (currentTab === 'general-ledger') {
      return <GeneralLedgerView />;
    }
    if (currentTab === 'reports') {
      return <StatementsView />;
    }

    // Super Admin Tabs
    if (currentTab === 'super-overview' || currentTab === 'tenants') {
      return <SuperAdminDashboard />;
    }
    if (currentTab === 'fx-rates') {
      return <FXRatesManager />;
    }
    if (currentTab === 'compliance' || currentTab === 'audit-logs') {
      return <ComplianceAuditLogs />;
    }

    return <CustomerDashboard hideBalance={hideBalance} onNavigate={setCurrentTab} />;
  };

  return (
    <div className="min-h-screen bg-[#080c14] text-slate-100 flex flex-col">
      <Navbar hideBalance={hideBalance} setHideBalance={setHideBalance} />
      <div className="flex flex-1">
        <Sidebar currentTab={currentTab} setCurrentTab={setCurrentTab} />
        <main className="flex-1 p-6 md:p-8 max-w-7xl mx-auto w-full overflow-y-auto">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};
