import { Request, Response, NextFunction } from 'express';
import { transactionsService } from './transactions.service.js';
import { sendSuccess, sendPaginated } from '../../utils/response.js';
import { z } from 'zod';

const depositSchema = z.object({
  accountId: z.number(),
  amount: z.number().positive(),
  channel: z.enum(['Branch', 'ATM', 'Internet']).optional(),
  narration: z.string().optional(),
  senderName: z.string().optional(),
});

const withdrawSchema = z.object({
  accountId: z.number(),
  amount: z.number().positive(),
  channel: z.enum(['Branch', 'ATM']).optional(),
  narration: z.string().optional(),
});

const transferSchema = z.object({
  fromAccountId: z.number(),
  toAccountId: z.number().optional(),
  toAccountNumber: z.string().optional(),
  toIfsc: z.string().optional(),
  recipientName: z.string().optional(),
  beneficiaryId: z.number().optional(),
  transferMode: z.enum(['Internal', 'IMPS', 'NEFT', 'RTGS', 'UPI']),
  amount: z.number().positive(),
  narration: z.string().optional(),
});

export class TransactionsController {
  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.tenantId || 1;
      const customerId = req.isCustomerAuth
        ? req.customer?.customer_id
        : req.query.customerId
        ? parseInt(req.query.customerId as string, 10)
        : undefined;

      const accountId = req.query.accountId ? parseInt(req.query.accountId as string, 10) : undefined;
      const type = req.query.type as 'Credit' | 'Debit' | undefined;
      const channel = req.query.channel as string | undefined;
      const status = req.query.status as string | undefined;
      const startDate = req.query.startDate as string | undefined;
      const endDate = req.query.endDate as string | undefined;
      const page = parseInt(req.query.page as string, 10) || 1;
      const limit = parseInt(req.query.limit as string, 10) || 50;

      const result = await transactionsService.getTransactions(tenantId, {
        accountId,
        customerId,
        type,
        channel,
        status,
        startDate,
        endDate,
        page,
        limit,
      });

      sendPaginated(res, result.transactions, result.total, page, limit, 'Transactions retrieved');
    } catch (err) {
      next(err);
    }
  }

  async getMyHistory(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.tenantId || 1;
      const customerId = req.customer?.customer_id || 1;
      const limit = parseInt(req.query.limit as string, 10) || 50;
      const result = await transactionsService.getTransactions(tenantId, {
        customerId,
        limit,
      });
      sendSuccess(res, result.transactions, 'Customer transaction history');
    } catch (err) {
      next(err);
    }
  }

  async getAccountTransactions(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.tenantId || 1;
      const accountId = parseInt(req.params.accountId as string, 10);
      const limit = parseInt(req.query.limit as string, 10) || 100;
      const result = await transactionsService.getTransactions(tenantId, {
        accountId,
        limit,
      });
      sendSuccess(res, result.transactions, 'Account transactions');
    } catch (err) {
      next(err);
    }
  }

  async transferInternal(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.tenantId || 1;
      const { fromAccountId, toAccountNumber, amount, narration } = req.body;
      const result = await transactionsService.transfer({
        tenantId,
        fromAccountId: Number(fromAccountId),
        toAccountNumber,
        transferMode: 'Internal',
        amount: Number(amount),
        narration: narration || 'Internal Book Transfer',
      });
      sendSuccess(res, result, 'Internal transfer completed', 201);
    } catch (err) {
      next(err);
    }
  }

  async transferInterbank(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.tenantId || 1;
      const { accountId, transferMode, beneficiaryName, accountNumber, ifscCode, upiHandle, amount, remarks } = req.body;
      const result = await transactionsService.transfer({
        tenantId,
        fromAccountId: Number(accountId),
        toAccountNumber: accountNumber || upiHandle,
        toIfsc: ifscCode,
        recipientName: beneficiaryName,
        transferMode: transferMode || 'IMPS',
        amount: Number(amount),
        narration: remarks || `${transferMode || 'IMPS'} Transfer`,
      });
      sendSuccess(res, result, 'Interbank transfer completed', 201);
    } catch (err) {
      next(err);
    }
  }

  async deposit(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.tenantId || 1;
      const validated = depositSchema.parse(req.body);
      const result = await transactionsService.deposit({
        ...validated,
        tenantId,
      });
      sendSuccess(res, result, 'Deposit processed successfully', 201);
    } catch (err) {
      next(err);
    }
  }

  async withdraw(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.tenantId || 1;
      const validated = withdrawSchema.parse(req.body);
      const result = await transactionsService.withdraw({
        ...validated,
        tenantId,
      });
      sendSuccess(res, result, 'Withdrawal processed successfully', 201);
    } catch (err) {
      next(err);
    }
  }

  async transfer(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.tenantId || 1;
      const validated = transferSchema.parse(req.body);

      const result = await transactionsService.transfer({
        ...validated,
        tenantId,
      });

      sendSuccess(res, result, 'Fund transfer completed successfully', 201);
    } catch (err) {
      next(err);
    }
  }
}

export const transactionsController = new TransactionsController();
