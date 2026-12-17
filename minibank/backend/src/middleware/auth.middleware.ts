import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken, TokenPayload } from '../config/jwt.js';
import { query, getIsDatabaseConnected } from '../config/database.js';
import { sendError } from '../utils/response.js';
import { User, Customer } from '../types/entities.js';

export async function authenticate(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      sendError(res, 'Authentication token missing or invalid format', 401);
      return;
    }

    const token = authHeader.split(' ')[1];
    let payload: TokenPayload;

    try {
      payload = verifyAccessToken(token);
    } catch (err: any) {
      sendError(res, 'Invalid or expired token', 401);
      return;
    }

    // Verify tenant match if tenant is resolved
    if (req.tenantId && payload.tenantId && req.tenantId !== payload.tenantId && payload.role !== 'super-admin') {
      sendError(res, 'Cross-tenant token violation detected', 403);
      return;
    }

    if (!getIsDatabaseConnected()) {
      sendError(res, 'Database unavailable', 503);
      return;
    }

    if (payload.userType === 'customer' && payload.customerId) {
      const custRows = await query<any[]>(
        'SELECT customer_id, tenant_id, customer_no, customer_type, first_name, last_name, email, status, kyc_status FROM fintech_customer WHERE customer_id = ? AND tenant_id = ? LIMIT 1',
        [payload.customerId, payload.tenantId]
      );

      if (!custRows || custRows.length === 0 || custRows[0].status !== "Active") {
        sendError(res, 'Customer account not found or access revoked', 401);
        return;
      }

      req.customer = custRows[0] as Customer;
      req.isCustomerAuth = true;
      next();
      return;
    }

    if (payload.userId) {
      const userRows = await query<any[]>(
        `SELECT u.user_id, u.tenant_id, u.email, u.first_name, u.last_name, u.status, u.branch_id, u.employee_no AS username, r.role_name
         FROM fintech_user u
         LEFT JOIN fintech_user_role ur ON u.user_id = ur.user_id
         LEFT JOIN fintech_role r ON ur.role_id = r.role_id AND r.tenant_id = u.tenant_id
         WHERE u.user_id = ? AND u.tenant_id = ? LIMIT 1`,
        [payload.userId, payload.tenantId]
      );

      if (!userRows || userRows.length === 0) {
        sendError(res, 'User account not found or access revoked', 401);
        return;
      }

      const user = userRows[0] as User & { role_name?: string };

      if (user.status !== 'Active' || !user.role_name) {
        sendError(res, `Account is currently ${user.status}`, 403);
        return;
      }

      req.user = {
        ...user,
        roleName: user.role_name || payload.role,
        permissions: [],
      };
      req.isCustomerAuth = false;
      next();
      return;
    }

    sendError(res, 'Invalid token payload credentials', 401);
  } catch (error: any) {
    next(error);
  }
}
