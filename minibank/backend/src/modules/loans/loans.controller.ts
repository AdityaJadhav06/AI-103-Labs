import { Request, Response, NextFunction } from 'express';
import { loansService } from './loans.service.js';
import { sendSuccess } from '../../utils/response.js';
import { z } from 'zod';

const applyLoanSchema = z.object({
  loanProductId: z.number().optional(),
  requestedAmount: z.number().positive(),
  tenureMonths: z.number().int().min(1).max(360),
  purpose: z.string().min(3),
  borrowerName: z.string().optional(),
  facilityType: z.string().optional(),
});

const disburseLoanSchema = z.object({
  disbursalAccountId: z.number(),
});

const repayEmiSchema = z.object({
  emiId: z.number(),
  paymentAmount: z.number().positive(),
  paymentMode: z.enum(['AutoDebit', 'UPI', 'NEFT', 'IMPS']).optional(),
});

export class LoansController {
  async getProducts(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.tenantId || 1;
      const products = await loansService.getLoanProducts(tenantId);
      sendSuccess(res, products, 'Loan products catalog');
    } catch (err) {
      next(err);
    }
  }

  async getApplications(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.tenantId || 1;
      const customerId = req.isCustomerAuth
        ? req.customer?.customer_id
        : req.query.customerId
        ? parseInt(req.query.customerId as string, 10)
        : undefined;

      const status = req.query.status as string;

      const applications = await loansService.getLoanApplications(tenantId, {
        customerId,
        status,
      });

      sendSuccess(res, applications, 'Loan applications retrieved');
    } catch (err) {
      next(err);
    }
  }

  async apply(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.tenantId || 1;
      const customerId = req.isCustomerAuth
        ? req.customer?.customer_id!
        : parseInt(req.body.customerId, 10);

      const validated = applyLoanSchema.parse(req.body);

      const application = await loansService.applyForLoan(tenantId, {
        ...validated,
        customerId,
      });

      sendSuccess(res, application, 'Loan application submitted successfully', 201);
    } catch (err) {
      next(err);
    }
  }

  async getAttachments(req: Request, res: Response, next: NextFunction) {
    try {
      const applicationId = parseInt(req.params.id, 10);
      const attachments = await loansService.getApplicationAttachments(applicationId);
      sendSuccess(res, attachments, 'Loan application attachments & AI underwriting audits');
    } catch (err) {
      next(err);
    }
  }

  async disburse(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.tenantId || 1;
      const applicationId = parseInt(req.params.id, 10);
      const { disbursalAccountId } = disburseLoanSchema.parse(req.body);
      const approvedBy = req.user?.user_id;

      const result = await loansService.approveAndDisburse(
        tenantId,
        applicationId,
        disbursalAccountId,
        approvedBy
      );

      sendSuccess(res, result, 'Loan approved and funds disbursed successfully');
    } catch (err) {
      next(err);
    }
  }

  async getAllLoans(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.tenantId || 1;
      const customerId = req.isCustomerAuth
        ? req.customer?.customer_id
        : req.query.customerId
        ? parseInt(req.query.customerId as string, 10)
        : undefined;

      const status = req.query.status as string;

      const loans = await loansService.getLoans(tenantId, {
        customerId,
        status,
      });

      sendSuccess(res, loans, 'Active loans portfolio retrieved');
    } catch (err) {
      next(err);
    }
  }

  async getMyLoans(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.tenantId || 1;
      const customerId = req.customer?.customer_id || 1;
      const loans = await loansService.getLoans(tenantId, { customerId });
      sendSuccess(res, loans, 'Customer loans portfolio');
    } catch (err) {
      next(err);
    }
  }

  async getLoanById(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.tenantId || 1;
      const loanId = parseInt(req.params.id, 10);
      const loan = await loansService.getLoanDetails(tenantId, loanId);
      sendSuccess(res, loan, 'Loan details with amortization schedule');
    } catch (err) {
      next(err);
    }
  }

  async repay(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.tenantId || 1;
      const loanId = parseInt(req.params.id, 10);
      const { emiId, paymentAmount, paymentMode } = repayEmiSchema.parse(req.body);

      const result = await loansService.repayEMI(
        tenantId,
        loanId,
        emiId,
        paymentAmount,
        paymentMode
      );

      sendSuccess(res, result, 'EMI installment repayment successful');
    } catch (err) {
      next(err);
    }
  }
}

export const loansController = new LoansController();
