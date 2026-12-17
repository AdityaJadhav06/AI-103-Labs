import { Request, Response, NextFunction } from 'express';
import { DepositsService } from './deposits.service.js';
import { sendSuccess } from '../../utils/response.js';

const depositsService = new DepositsService();

export class DepositsController {
  async getProducts(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.tenantId!;
      const products = await depositsService.getDepositProducts(tenantId);
      sendSuccess(res, products);
    } catch (err) {
      next(err);
    }
  }

  async getCustomerDeposits(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.tenantId!;
      const customerId = req.customer ? req.customer.customer_id : Number(req.params.customerId);
      const deposits = await depositsService.getCustomerDeposits(tenantId, customerId);
      sendSuccess(res, deposits);
    } catch (err) {
      next(err);
    }
  }

  async getDepositById(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.tenantId!;
      const depositAccountId = Number(req.params.id);
      const customerId = req.customer ? req.customer.customer_id : undefined;
      const deposit = await depositsService.getDepositById(tenantId, depositAccountId, customerId);
      if (!deposit) {
        return res.status(404).json({ success: false, error: { message: 'Deposit not found' } });
      }
      sendSuccess(res, deposit);
    } catch (err) {
      next(err);
    }
  }

  async calculateMaturity(req: Request, res: Response, next: NextFunction) {
    try {
      const { principal, interestRate, tenureMonths, type } = req.body;
      const result = depositsService.calculateMaturity(
        Number(principal),
        Number(interestRate),
        Number(tenureMonths),
        type || 'FD'
      );
      sendSuccess(res, result);
    } catch (err) {
      next(err);
    }
  }

  async openDeposit(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.tenantId!;
      const customerId = req.customer ? req.customer.customer_id : Number(req.body.customerId);
      const result = await depositsService.openDeposit(tenantId, customerId, {
        accountId: Number(req.body.accountId),
        depositProductId: Number(req.body.depositProductId),
        depositType: req.body.depositType || 'FD',
        principalAmount: Number(req.body.principalAmount),
        tenureMonths: Number(req.body.tenureMonths),
        maturityInstruction: req.body.maturityInstruction || 'CreditSavings',
        isSeniorCitizen: Boolean(req.body.isSeniorCitizen),
      });
      sendSuccess(res, result, 'Deposit account opened successfully', 201);
    } catch (err) {
      next(err);
    }
  }

  async closePremature(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.tenantId!;
      const customerId = req.customer ? req.customer.customer_id : Number(req.body.customerId);
      const depositAccountId = Number(req.params.id);
      const result = await depositsService.closePrematureDeposit(tenantId, customerId, depositAccountId, req.body.reason);
      sendSuccess(res, result, 'Deposit liquidated and funds credited back');
    } catch (err) {
      next(err);
    }
  }
}
