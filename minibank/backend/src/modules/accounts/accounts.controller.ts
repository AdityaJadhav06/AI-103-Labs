import { Request, Response, NextFunction } from 'express';
import { accountsService } from './accounts.service.js';
import { sendSuccess, sendPaginated } from '../../utils/response.js';
import { z } from 'zod';

const createAccountSchema = z.object({
  customerId: z.number(),
  branchId: z.number().optional(),
  accountTypeId: z.number().optional(),
  accountName: z.string().optional(),
  currencyCode: z.string().optional().default('INR'),
  accountCategory: z.enum(['NOSTRO', 'VOSTRO', 'OPERATING', 'RESERVE']).optional(),
  initialDeposit: z.number().min(0).optional(),
});

const updateStatusSchema = z.object({
  status: z.enum(['Active', 'Frozen', 'Closed']),
});

const updateLimitsSchema = z.object({
  daily_atm_limit: z.number().optional(),
  daily_pos_limit: z.number().optional(),
  daily_upi_limit: z.number().optional(),
  daily_transfer_limit: z.number().optional(),
});

export class AccountsController {
  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.tenantId || 1;
      // If customer auth, force filtering by their customerId
      const customerId = req.isCustomerAuth
        ? req.customer?.customer_id
        : req.query.customerId
        ? parseInt(req.query.customerId as string, 10)
        : undefined;

      const accountCategory = req.query.category as string;
      const status = req.query.status as string;
      const search = req.query.search as string;
      const page = parseInt(req.query.page as string, 10) || 1;
      const limit = parseInt(req.query.limit as string, 10) || 50;

      const result = await accountsService.getAccounts(tenantId, {
        customerId,
        accountCategory,
        status,
        search,
        page,
        limit,
      });

      sendPaginated(res, result.accounts, result.total, page, limit, 'Accounts list');
    } catch (err) {
      next(err);
    }
  }

  async getMyAccounts(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.tenantId || 1;
      const customerId = req.customer?.customer_id || 1;
      const result = await accountsService.getAccounts(tenantId, {
        customerId,
        limit: 50,
      });
      sendSuccess(res, result.accounts, 'Customer accounts list');
    } catch (err) {
      next(err);
    }
  }

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.tenantId || 1;
      const accountId = parseInt(req.params.id, 10);
      const account = await accountsService.getAccountById(tenantId, accountId);

      // Verify ownership if customer
      if (req.isCustomerAuth && account.customer_id !== req.customer?.customer_id) {
        res.status(403).json({ success: false, message: 'Unauthorized account access' });
        return;
      }

      sendSuccess(res, account, 'Account details retrieved');
    } catch (err) {
      next(err);
    }
  }

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.tenantId || 1;
      const validated = createAccountSchema.parse(req.body);
      const account = await accountsService.createAccount(tenantId, validated);
      sendSuccess(res, account, 'Account opened successfully', 201);
    } catch (err) {
      next(err);
    }
  }

  async updateStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.tenantId || 1;
      const accountId = parseInt(req.params.id, 10);
      const { status } = updateStatusSchema.parse(req.body);
      const updated = await accountsService.updateAccountStatus(tenantId, accountId, status);
      sendSuccess(res, updated, `Account status changed to ${status}`);
    } catch (err) {
      next(err);
    }
  }

  async updateLimits(req: Request, res: Response, next: NextFunction) {
    try {
      const accountId = parseInt(req.params.id, 10);
      const limits = updateLimitsSchema.parse(req.body);
      const updated = await accountsService.updateLimits(accountId, limits);
      sendSuccess(res, updated, 'Account transaction limits updated');
    } catch (err) {
      next(err);
    }
  }
}

export const accountsController = new AccountsController();
