import { Request, Response, NextFunction } from 'express';
import { AdminService } from './admin.service.js';
import { sendSuccess } from '../../utils/response.js';

const adminService = new AdminService();

export class AdminController {
  async getFxRates(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.tenantId || 1;
      const rates = await adminService.getFxRates(tenantId);
      sendSuccess(res, rates);
    } catch (err) {
      next(err);
    }
  }

  async updateFxRate(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.tenantId || 1;
      const rateId = Number(req.params.id);
      const newRate = Number(req.body.rate);
      const result = await adminService.updateFxRate(tenantId, rateId, newRate);
      sendSuccess(res, result, 'FX rate updated successfully');
    } catch (err) {
      next(err);
    }
  }

  async getComplianceChecks(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.tenantId || 1;
      const checks = await adminService.getComplianceChecks(tenantId);
      sendSuccess(res, checks);
    } catch (err) {
      next(err);
    }
  }

  async runSanctionsScreening(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.tenantId || 1;
      const { checkName, detail } = req.body;
      const result = await adminService.runSanctionsScreening(tenantId, checkName, detail);
      sendSuccess(res, result, 'Compliance scan executed');
    } catch (err) {
      next(err);
    }
  }

  async getAuditLogs(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.tenantId || 1;
      const limit = Number(req.query.limit) || 100;
      const offset = Number(req.query.offset) || 0;
      const logs = await adminService.getAuditLogs(tenantId, limit, offset);
      sendSuccess(res, logs);
    } catch (err) {
      next(err);
    }
  }

  async getSystemMetrics(req: Request, res: Response, next: NextFunction) {
    try {
      const metrics = await adminService.getSystemMetrics();
      sendSuccess(res, metrics);
    } catch (err) {
      next(err);
    }
  }
}
