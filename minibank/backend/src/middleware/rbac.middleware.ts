import { Request, Response, NextFunction } from 'express';
import { sendError } from '../utils/response.js';

export function requireRole(allowedRoles: string[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    // 1. Check if user is authenticated
    if (!req.user && !req.customer) {
      sendError(res, 'Unauthorized: Access token required', 401);
      return;
    }

    // 2. Check customer access
    if (req.isCustomerAuth) {
      if (allowedRoles.includes('customer')) {
        next();
        return;
      }
      sendError(res, 'Forbidden: Customer accounts do not possess administrative permissions', 403);
      return;
    }

    // 3. Check staff role
    const rawRole = (req.user?.roleName || req.user?.role_label || (req.user as any)?.role || '').toLowerCase();
    const userRoleNorm = rawRole.replace(/[-_\s]/g, '');

    // Super Admin has global bypass
    if (userRoleNorm === 'superadmin' || userRoleNorm === 'superadministrator') {
      next();
      return;
    }

    const hasRole = allowedRoles.some((role) => {
      const allowedNorm = role.toLowerCase().replace(/[-_\s]/g, '');
      return userRoleNorm === allowedNorm || userRoleNorm.includes(allowedNorm) || allowedNorm.includes(userRoleNorm);
    });

    if (!hasRole) {
      sendError(
        res,
        `Forbidden: Role '${rawRole}' does not possess required privilege (${allowedRoles.join(', ')})`,
        403
      );
      return;
    }

    next();
  };
}
