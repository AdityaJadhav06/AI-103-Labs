import { Request, Response, NextFunction } from 'express';
import { tenantsService } from './tenants.service.js';
import { sendSuccess } from '../../utils/response.js';
import { z } from 'zod';

const createTenantSchema = z.object({
  tenant_code: z.string().min(2).max(50),
  tenant_name: z.string().min(2).max(200),
  legal_name: z.string().optional(),
  industry: z.string().optional(),
  website: z.string().optional(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  subscription_plan: z.string().optional(),
  status: z.enum(['Active', 'Inactive', 'Suspended', 'Pending']).optional(),
  tenant_kind: z.enum(['Internal', 'External']).optional(),
  oauth_domain: z.string().optional(),
});

export class TenantsController {
  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const tenants = await tenantsService.getAllTenants();
      sendSuccess(res, tenants, 'Tenants retrieved successfully');
    } catch (err) {
      next(err);
    }
  }

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = parseInt(req.params.id, 10);
      const tenant = await tenantsService.getTenantById(tenantId);
      sendSuccess(res, tenant, 'Tenant details retrieved');
    } catch (err) {
      next(err);
    }
  }

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const validated = createTenantSchema.parse(req.body);
      const newTenant = await tenantsService.createTenant(validated);
      sendSuccess(res, newTenant, 'Bank tenant onboarded successfully', 201);
    } catch (err) {
      next(err);
    }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = parseInt(req.params.id, 10);
      const updated = await tenantsService.updateTenant(tenantId, req.body);
      sendSuccess(res, updated, 'Tenant settings updated successfully');
    } catch (err) {
      next(err);
    }
  }

  async getBranches(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = parseInt(req.params.id, 10) || req.tenantId || 1;
      const branches = await tenantsService.getTenantBranches(tenantId);
      sendSuccess(res, branches, 'Branches retrieved');
    } catch (err) {
      next(err);
    }
  }
}

export const tenantsController = new TenantsController();
