import { Request, Response, NextFunction } from 'express';
import { query, getIsDatabaseConnected } from '../config/database.js';
import { Tenant } from '../types/entities.js';
import { sendError } from '../utils/response.js';

// In-memory cache for tenants to minimize DB hits on high throughput
const tenantCache = new Map<number, { tenant: Tenant; expiresAt: number }>();
const CACHE_TTL_MS = 60 * 1000; // 1 minute

export async function tenantResolver(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    // 1. Extract tenant identifier from Header, Query, or Subdomain
    let tenantIdRaw = req.headers['x-tenant-id'] as string;

    if (!tenantIdRaw && req.query.tenantId) {
      tenantIdRaw = req.query.tenantId as string;
    }

    let tenantId = tenantIdRaw ? parseInt(tenantIdRaw, 10) : 1; // Default to Tenant 1 (GlobalBank)
    if (isNaN(tenantId)) {
      tenantId = 1;
    }

    if (!getIsDatabaseConnected()) {
      sendError(res, 'Database unavailable', 503);
      return;
    }

    // 2. Check cache
    const cached = tenantCache.get(tenantId);
    if (cached && cached.expiresAt > Date.now()) {
      req.tenant = cached.tenant;
      req.tenantId = cached.tenant.tenant_id;
      next();
      return;
    }

    // 4. Fetch from database
    const rows = await query<any[]>(
      'SELECT * FROM fintech_tenant WHERE tenant_id = ? LIMIT 1',
      [tenantId]
    );

    if (!rows || rows.length === 0) {
      sendError(res, `Tenant with ID '${tenantId}' not found or inactive`, 404);
      return;
    }

    const tenant = rows[0] as Tenant;

    if (tenant.status !== 'Active') {
      sendError(res, `Tenant '${tenant.tenant_name}' is currently ${tenant.status}`, 403);
      return;
    }

    tenantCache.set(tenantId, { tenant, expiresAt: Date.now() + CACHE_TTL_MS });

    req.tenant = tenant;
    req.tenantId = tenant.tenant_id;
    next();
  } catch (error) {
    sendError(res, 'Internal Server Error resolving tenant context', 500);
  }
}

export const resolveTenant = tenantResolver;
