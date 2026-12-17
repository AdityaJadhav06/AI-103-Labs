import { Tenant, User, Customer } from './entities.js';

declare global {
  namespace Express {
    interface Request {
      tenant?: Tenant;
      tenantId?: number;
      user?: User & { roleName?: string; permissions?: string[] };
      customer?: Customer;
      isCustomerAuth?: boolean;
      requestId?: string;
    }
  }
}

export {};
