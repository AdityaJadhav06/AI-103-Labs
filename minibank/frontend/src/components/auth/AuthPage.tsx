import React, { useState } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import {
  Building2,
  Lock,
  Mail,
  User,
  Phone,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  CreditCard,
  ShieldCheck
} from 'lucide-react';

export const AuthPage: React.FC = () => {
  const { login } = useAuth();
  const [authMode, setAuthMode] = useState<'customer' | 'staff' | 'register'>('customer');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Register Fields
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [mobile, setMobile] = useState('');
  const [panNumber, setPanNumber] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (authMode === 'register') {
        const res = await api.post('/auth/customer/register', {
          firstName,
          lastName,
          email,
          mobile,
          panNumber,
          password,
        });
        const { token, customer } = res.data.data;
        login(token, {
          id: customer.customer_id,
          email: customer.email,
          name: `${customer.first_name} ${customer.last_name || ''}`,
          userType: 'Customer',
          tenantId: customer.tenant_id || 1,
          customerNo: customer.customer_no,
        });
      } else if (authMode === 'customer') {
        const res = await api.post('/auth/customer/login', {
          email,
          password,
        });
        const { token, customer } = res.data.data;
        login(token, {
          id: customer.customer_id,
          email: customer.email,
          name: `${customer.first_name} ${customer.last_name || ''}`,
          userType: 'Customer',
          tenantId: customer.tenant_id || 1,
          customerNo: customer.customer_no,
        });
      } else {
        // Staff Login
        const res = await api.post('/auth/login', {
          username: email,
          password,
        });
        const { token, user } = res.data.data;
        login(token, {
          id: user.user_id,
          email: user.email,
          name: user.full_name,
          userType: user.role === 'SuperAdmin' ? 'SuperAdmin' : 'Staff',
          role: user.role,
          roles: user.roles || [user.role],
          tenantId: user.tenant_id || 1,
        });
      }
    } catch (err: any) {
      setError(err.response?.data?.message || err.response?.data?.error?.message || err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#080c14] text-slate-100">
      {/* Left Column: Institutional Credibility & Telemetry */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 lg:p-16 border-r border-[#1c263a] bg-[#070b12] relative overflow-hidden">
        <div>
          {/* Institution Header */}
          <div className="flex items-center space-x-3 mb-10">
            <div className="w-10 h-10 rounded-xl bg-[#0e1422] border border-[#1c263a] flex items-center justify-center text-blue-400 shadow-sm">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-base tracking-wider text-slate-100 font-sans">APEX COMMERCIAL BANK</span>
              <div className="text-[10px] text-slate-500 font-mono tracking-widest uppercase">Member FDIC • Clearing Entity</div>
            </div>
          </div>

          {/* Headline */}
          <div className="max-w-md space-y-4">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full text-[11px] font-mono border border-[#1c263a] bg-[#0e1422] text-slate-300">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              <span>Enterprise Core Banking v1.0</span>
            </div>
            <h1 className="text-3xl font-extrabold text-slate-100 tracking-tight leading-tight">
              Mission-critical infrastructure for modern financial operations.
            </h1>
            <p className="text-sm text-slate-400 leading-relaxed">
              Real-time multi-tenant core engine powering automated liquidity, multi-rail interbank clearing, lending underwriting, and double-entry accounting.
            </p>
          </div>

          {/* Institutional Compliance Indicators */}
          <div className="mt-12 space-y-3.5 max-w-md">
            <div className="flex items-center space-x-3 p-3 rounded-xl bg-[#0e1422] border border-[#1c263a]">
              <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
              <div>
                <div className="text-xs font-semibold text-slate-200">256-Bit HSM Protected Key Custody</div>
                <div className="text-[10px] text-slate-400">Pessimistic concurrency isolation via row-level locks</div>
              </div>
            </div>

            <div className="flex items-center space-x-3 p-3 rounded-xl bg-[#0e1422] border border-[#1c263a]">
              <Lock className="w-5 h-5 text-blue-400 shrink-0" />
              <div>
                <div className="text-xs font-semibold text-slate-200">ISO 20022 Financial Messaging Ready</div>
                <div className="text-[10px] text-slate-400">Automated AML, OFAC sanctions sweep, and immutable audit trails</div>
              </div>
            </div>
          </div>
        </div>

        {/* Telemetry Footer */}
        <div className="pt-8 border-t border-[#1c263a] grid grid-cols-3 gap-6 max-w-md">
          <div>
            <div className="text-lg font-mono font-bold text-slate-100">₹483.9 Cr</div>
            <div className="text-[10px] text-slate-500 uppercase tracking-wider font-mono">Deposits Under Custody</div>
          </div>
          <div>
            <div className="text-lg font-mono font-bold text-emerald-400">&lt;14ms</div>
            <div className="text-[10px] text-slate-500 uppercase tracking-wider font-mono">ACID Settlement</div>
          </div>
          <div>
            <div className="text-lg font-mono font-bold text-slate-100">99.999%</div>
            <div className="text-[10px] text-slate-500 uppercase tracking-wider font-mono">Core Availability</div>
          </div>
        </div>
      </div>

      {/* Right Column: Authentication Console */}
      <div className="flex-1 flex items-center justify-center p-6 md:p-12 lg:p-16">
        <div className="w-full max-w-md space-y-6">
          {/* Header Mobile Only */}
          <div className="lg:hidden text-center mb-6">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-[#0e1422] border border-[#1c263a] mb-3 text-blue-400">
              <Building2 className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold text-slate-100">Apex Commercial Bank</h1>
            <p className="text-xs text-slate-400 mt-0.5">Commercial Core Banking Console</p>
          </div>

          <div className="space-y-1">
            <h2 className="text-xl font-bold tracking-tight text-slate-100">
              {authMode === 'register' ? 'Apply for Commercial Account' : authMode === 'staff' ? 'Personnel Gateway' : 'Commercial Portal Access'}
            </h2>
            <p className="text-xs text-slate-400">
              {authMode === 'register' ? 'Complete verified identity submission' : 'Enter your credentials to access your secure banking console'}
            </p>
          </div>

          {/* Form Card */}
          <div className="bg-[#0e1422] border border-[#1c263a] rounded-2xl p-6 shadow-xl space-y-5">
            {/* Mode Switcher Tabs */}
            <div className="grid grid-cols-3 gap-1 bg-[#080c14] p-1 rounded-xl border border-[#1c263a] text-xs">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('customer');
                  setEmail('');
                  setPassword('');
                }}
                className={`py-2 rounded-lg font-medium transition-all ${
                  authMode === 'customer'
                    ? 'bg-[#141c2e] text-slate-100 border border-[#24314d] shadow-sm font-semibold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Customer
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('staff');
                  setEmail('admin@minibank.com');
                  setPassword('');
                }}
                className={`py-2 rounded-lg font-medium transition-all ${
                  authMode === 'staff'
                    ? 'bg-[#141c2e] text-slate-100 border border-[#24314d] shadow-sm font-semibold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Bank Staff
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('register');
                  setEmail('');
                  setPassword('');
                }}
                className={`py-2 rounded-lg font-medium transition-all ${
                  authMode === 'register'
                    ? 'bg-[#141c2e] text-slate-100 border border-[#24314d] shadow-sm font-semibold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                New Account
              </button>
            </div>

            {error && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-300 flex items-start space-x-2">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {authMode === 'register' && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-medium text-slate-400 mb-1">First Name</label>
                      <input
                        type="text"
                        placeholder="Rahul"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        required
                        className="w-full bg-[#080c14] border border-[#1c263a] rounded-lg px-3 py-2 text-xs text-slate-100 placeholder-slate-600 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-400 mb-1">Last Name</label>
                      <input
                        type="text"
                        placeholder="Verma"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        required
                        className="w-full bg-[#080c14] border border-[#1c263a] rounded-lg px-3 py-2 text-xs text-slate-100 placeholder-slate-600 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-medium text-slate-400 mb-1">Mobile Contact</label>
                      <input
                        type="tel"
                        placeholder="9876543210"
                        value={mobile}
                        onChange={(e) => setMobile(e.target.value)}
                        required
                        className="w-full bg-[#080c14] border border-[#1c263a] rounded-lg px-3 py-2 text-xs text-slate-100 placeholder-slate-600 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-400 mb-1">Tax ID / PAN</label>
                      <input
                        type="text"
                        placeholder="ABCDE1234F"
                        value={panNumber}
                        onChange={(e) => setPanNumber(e.target.value.toUpperCase())}
                        required
                        className="w-full bg-[#080c14] border border-[#1c263a] rounded-lg px-3 py-2 text-xs text-slate-100 font-mono uppercase placeholder-slate-600 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                      />
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="block text-[11px] font-medium text-slate-400 mb-1">
                  {authMode === 'staff' ? 'Work Username / Email' : 'Email Address'}
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                  <input
                    type={authMode === 'staff' ? 'text' : 'email'}
                    placeholder={authMode === 'staff' ? 'admin@minibank.com' : ''}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full bg-[#080c14] border border-[#1c263a] rounded-lg pl-9 pr-3 py-2 text-xs text-slate-100 placeholder-slate-600 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-400 mb-1">Passphrase</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                  <input
                    type="password"
                    placeholder="••••••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full bg-[#080c14] border border-[#1c263a] rounded-lg pl-9 pr-3 py-2 text-xs text-slate-100 placeholder-slate-600 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold shadow-sm transition-all flex items-center justify-center space-x-2 disabled:opacity-50 mt-3 cursor-pointer"
              >
                <span>{loading ? 'Verifying Credentials...' : authMode === 'register' ? 'Submit Account Application' : 'Authenticate & Sign In'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>

          </div>

          <div className="text-center text-[10px] text-slate-600 font-mono">
            Local banking demo • Use fictional accounts only
          </div>
        </div>
      </div>
    </div>
  );
};
