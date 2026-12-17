import { Request, Response, NextFunction } from 'express';
import { WalletService } from './wallet.service.js';
import { sendSuccess } from '../../utils/response.js';

const walletService = new WalletService();

export class WalletController {
  async getWallet(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.tenantId!;
      const customerId = req.customer ? req.customer.customer_id : Number(req.params.customerId);
      const wallet = await walletService.getOrCreateWallet(tenantId, customerId);
      sendSuccess(res, wallet);
    } catch (err) {
      next(err);
    }
  }

  async topUp(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.tenantId!;
      const customerId = req.customer ? req.customer.customer_id : Number(req.body.customerId);
      const result = await walletService.topUpWallet(
        tenantId,
        customerId,
        Number(req.body.accountId),
        Number(req.body.amount)
      );
      sendSuccess(res, result, 'Wallet topped up successfully');
    } catch (err) {
      next(err);
    }
  }

  async transfer(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.tenantId!;
      const customerId = req.customer ? req.customer.customer_id : Number(req.body.customerId);
      const result = await walletService.transferP2P(
        tenantId,
        customerId,
        req.body.targetWalletNumber,
        Number(req.body.amount),
        req.body.remarks
      );
      sendSuccess(res, result, 'Wallet transfer completed');
    } catch (err) {
      next(err);
    }
  }

  async withdraw(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.tenantId!;
      const customerId = req.customer ? req.customer.customer_id : Number(req.body.customerId);
      const result = await walletService.withdrawToAccount(
        tenantId,
        customerId,
        Number(req.body.accountId),
        Number(req.body.amount)
      );
      sendSuccess(res, result, 'Funds withdrawn to bank account successfully');
    } catch (err) {
      next(err);
    }
  }
}
