import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getSocket } from '../../services/socket';
import {
  Building2,
  LogOut,
  User as UserIcon,
  Eye,
  EyeOff,
  Bell,
  ShieldCheck,
  Wifi,
  WifiOff
} from 'lucide-react';

interface NavbarProps {
  hideBalance: boolean;
  setHideBalance: (val: boolean) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ hideBalance, setHideBalance }) => {
  const { user, logout, tenantId, switchTenant, isSuperAdmin } = useAuth();
  const [connected, setConnected] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<string[]>([
    'Real-time AML & Sanctions screening engine active',
    'Welcome to Apex Digital Core Banking System',
  ]);

  useEffect(() => {
    const socket = getSocket();
    setConnected(socket.connected);

    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));
    socket.on('transaction_event', (data: any) => {
      setNotifications((prev) => [
        `Live Alert: ${data.narration || 'Transaction processed'} (${data.amount ? 'INR ' + data.amount : ''})`,
        ...prev.slice(0, 4),
      ]);
    });

    return () => {
      socket.off('connect');
      socket.off('disconnect');
      socket.off('transaction_event');
    };
  }, []);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#1c263a] bg-[#090d16]/95 backdrop-blur-md px-6 py-3 flex items-center justify-between">
      {/* Left: Institutional Entity & Tenant */}
      <div className="flex items-center space-x-3">
        <div className="flex items-center space-x-2.5 bg-[#0e1422] border border-[#1c263a] rounded-lg px-3 py-1.5 shadow-sm">
          <Building2 className="w-3.5 h-3.5 text-blue-400" />
          <div className="flex items-center space-x-2">
            <span className="text-xs font-semibold text-slate-200 tracking-tight">
              {tenantId === 1 ? 'Apex Commercial Bank, N.A.' : `Tenant Financial #${tenantId}`}
            </span>
            <span className="text-[9px] bg-[#141c2e] text-slate-400 border border-[#232f45] px-1.5 py-0.5 rounded font-mono uppercase tracking-wider">
              FDIC Insured
            </span>
          </div>
        </div>

        {isSuperAdmin && (
          <select
            value={tenantId}
            onChange={(e) => switchTenant(Number(e.target.value))}
            className="bg-[#0e1422] border border-[#1c263a] text-xs text-slate-300 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
          >
            <option value={1}>Tenant 1: Apex Bank (Primary)</option>
            <option value={2}>Tenant 2: Horizon Capital</option>
            <option value={3}>Tenant 3: Vanguard Treasury</option>
          </select>
        )}
      </div>

      {/* Right: Rail Status, Privacy Toggle, Notifications & Profile */}
      <div className="flex items-center space-x-3.5">
        {/* ISO 20022 Clearing Network Telemetry */}
        <div className="hidden sm:flex items-center space-x-2 px-2.5 py-1 rounded-md text-[11px] font-mono border border-[#1c263a] bg-[#0e1422]">
          <span className={`w-1.5 h-1.5 rounded-full ${connected ? 'bg-emerald-500' : 'bg-amber-500'}`}></span>
          <span className="text-slate-300 font-sans text-xs">
            {connected ? 'Clearing Rails Live' : 'Reconnecting...'}
          </span>
          <span className="text-[10px] text-slate-500 border-l border-[#1c263a] pl-2 font-mono">
            ISO 20022
          </span>
        </div>

        {/* Balance Privacy Toggle */}
        <button
          onClick={() => setHideBalance(!hideBalance)}
          title={hideBalance ? 'Show Balances' : 'Hide Balances'}
          className="p-2 text-slate-400 hover:text-slate-200 rounded-lg hover:bg-[#141c2e] border border-transparent hover:border-[#1c263a] transition-all"
        >
          {hideBalance ? <EyeOff className="w-4 h-4 text-amber-400" /> : <Eye className="w-4 h-4" />}
        </button>

        {/* Notifications Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 text-slate-400 hover:text-slate-200 rounded-lg hover:bg-[#141c2e] border border-transparent hover:border-[#1c263a] transition-all relative"
          >
            <Bell className="w-4 h-4" />
            {notifications.length > 0 && (
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-blue-500 rounded-full"></span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-[#0e1422] border border-[#1c263a] rounded-xl shadow-xl p-3.5 text-xs z-50 animate-in fade-in duration-150">
              <div className="flex items-center justify-between pb-2.5 border-b border-[#1c263a] font-medium text-slate-300">
                <span className="text-xs font-semibold">Real-Time Core Alerts</span>
                <span className="text-[10px] text-blue-400 font-mono">Live Feed</span>
              </div>
              <div className="mt-2.5 space-y-2">
                {notifications.map((msg, idx) => (
                  <div key={idx} className="p-2.5 bg-[#080c14] rounded-lg text-slate-300 border border-[#1c263a] flex items-start space-x-2 text-[11px]">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 mt-0.5 shrink-0" />
                    <span>{msg}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Executive User Profile */}
        <div className="flex items-center space-x-3 pl-3 border-l border-[#1c263a]">
          <div className="w-7 h-7 rounded-lg bg-[#141c2e] border border-[#1c263a] flex items-center justify-center font-mono font-semibold text-xs text-slate-200 shadow-sm">
            {user?.name ? user.name.slice(0, 2).toUpperCase() : 'MB'}
          </div>
          <div className="hidden md:block text-left text-xs">
            <div className="font-semibold text-slate-200 leading-none">{user?.name}</div>
            <div className="text-[10px] text-slate-400 font-mono mt-0.5">{user?.role || user?.userType}</div>
          </div>

          <button
            onClick={logout}
            title="Sign Out"
            className="p-1.5 text-slate-400 hover:text-rose-400 rounded-lg hover:bg-[#141c2e] transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
