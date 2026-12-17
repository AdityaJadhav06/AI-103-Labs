import { closeSocket } from '../services/socket';
import React, { createContext, useContext, useState, useEffect } from 'react';
import { subscribeToCustomer, subscribeToTenant } from '../services/socket';

export interface AuthUser {
  id: number;
  email: string;
  name: string;
  userType: 'Customer' | 'Staff' | 'SuperAdmin';
  role?: string;
  roles?: string[];
  tenantId: number;
  customerNo?: string;
  panNumber?: string;
}

interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  tenantId: number;
  login: (token: string, user: AuthUser) => void;
  logout: () => void;
  switchTenant: (tenantId: number) => void;
  isCustomer: boolean;
  isBankAdmin: boolean;
  isSuperAdmin: boolean;
  isCashier: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(() => {
    const saved = localStorage.getItem('minibank_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [token, setToken] = useState<string | null>(() => {
    return localStorage.getItem('minibank_token');
  });

  const [tenantId, setTenantId] = useState<number>(() => {
    const saved = localStorage.getItem('minibank_tenant_id');
    return saved ? parseInt(saved, 10) : 1;
  });

  useEffect(() => {
    if (user && user.tenantId) {
      subscribeToTenant(user.tenantId);
      if (user.userType === 'Customer') {
        subscribeToCustomer(user.id);
      }
    }
  }, [user]);

  const login = (newToken: string, newUser: AuthUser) => {
    setToken(newToken);
    setUser(newUser);
    setTenantId(newUser.tenantId || 1);

    closeSocket();
    localStorage.setItem('minibank_token', newToken);
    localStorage.setItem('minibank_user', JSON.stringify(newUser));
    localStorage.setItem('minibank_tenant_id', String(newUser.tenantId || 1));
  };

  const logout = () => {
    closeSocket();
    setToken(null);
    setUser(null);
    localStorage.removeItem('minibank_token');
    localStorage.removeItem('minibank_user');
  };

  const switchTenant = (newTenantId: number) => {
    setTenantId(newTenantId);
    localStorage.setItem('minibank_tenant_id', String(newTenantId));
    if (user) {
      const updated = { ...user, tenantId: newTenantId };
      setUser(updated);
      localStorage.setItem('minibank_user', JSON.stringify(updated));
    }
  };

  const isCustomer = user?.userType === 'Customer';
  const isSuperAdmin = user?.userType === 'SuperAdmin' || (user?.roles?.includes('SuperAdmin') ?? false);
  const isBankAdmin = user?.userType === 'Staff' && ((user?.roles?.includes('BankAdmin') || user?.role === 'BankAdmin') ?? false);
  const isCashier = user?.userType === 'Staff' && ((user?.roles?.includes('Cashier') || user?.role === 'Cashier') ?? false);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        tenantId,
        login,
        logout,
        switchTenant,
        isCustomer,
        isBankAdmin,
        isSuperAdmin,
        isCashier,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
