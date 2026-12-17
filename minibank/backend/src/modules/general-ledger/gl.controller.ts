import { Request, Response, NextFunction } from 'express';
import { GeneralLedgerService } from './gl.service.js';
import { sendSuccess } from '../../utils/response.js';

const glService = new GeneralLedgerService();

export class GeneralLedgerController {
  async getChartOfAccounts(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.tenantId!;
      const accounts = await glService.getChartOfAccounts(tenantId);
      sendSuccess(res, accounts);
    } catch (err) {
      next(err);
    }
  }

  async getJournals(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.tenantId!;
      const limit = Number(req.query.limit) || 50;
      const offset = Number(req.query.offset) || 0;
      const journals = await glService.getJournals(tenantId, limit, offset);
      sendSuccess(res, journals);
    } catch (err) {
      next(err);
    }
  }

  async createJournal(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.tenantId!;
      const userId = req.user ? req.user.user_id : 1;
      const result = await glService.createJournal(tenantId, userId, req.body);
      sendSuccess(res, result, 'Journal entry created and posted successfully', 201);
    } catch (err) {
      next(err);
    }
  }

  async getTrialBalance(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.tenantId!;
      const trialBalance = await glService.getTrialBalance(tenantId);
      sendSuccess(res, trialBalance);
    } catch (err) {
      next(err);
    }
  }
}
