import { Request, Response, NextFunction } from 'express';
import { query, getIsDatabaseConnected } from '../config/database.js';
import { logger } from '../config/logger.js';

export function auditLogger(moduleName: string, actionName: string) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    // Intercept finish event on response
    res.on('finish', async () => {
      if (res.statusCode >= 200 && res.statusCode < 300) {
        try {
          const tenantId = req.tenantId || 1;
          const userId = req.user?.user_id || null;
          const ipAddress = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || '127.0.0.1';
          const entityId = req.params.id ? parseInt(req.params.id, 10) : null;

          if (getIsDatabaseConnected()) {
            await query(
              `INSERT INTO fintech_audit_log
               (tenant_id, user_id, module_name, entity_name, entity_id, action, new_value, ip_address, created_date)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
              [
                tenantId,
                userId,
                moduleName,
                req.baseUrl.replace('/api/v1/', ''),
                entityId,
                actionName,
                JSON.stringify(req.body || {}),
                ipAddress.substring(0, 50),
              ]
            );
          }
        } catch (err: any) {
          logger.warn('Failed to record audit log:', err.message);
        }
      }
    });

    next();
  };
}
