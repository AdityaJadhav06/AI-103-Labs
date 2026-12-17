import { Request, Response, NextFunction } from 'express';
import { customersService } from './customers.service.js';
import { sendSuccess, sendPaginated } from '../../utils/response.js';
import { z } from 'zod';

const updateKycSchema = z.object({
  status: z.enum(['Pending', 'Verified', 'Rejected']),
  riskRating: z.enum(['Low', 'Medium', 'High']).optional(),
});

const addAddressSchema = z.object({
  address_type: z.enum(['Home', 'Office', 'Communication']),
  address1: z.string().min(2),
  address2: z.string().optional(),
  city: z.string().min(2),
  state: z.string().min(2),
  country: z.string().min(2),
  postal_code: z.string().optional(),
});

const addDocumentSchema = z.object({
  document_type: z.string().min(2),
  document_number: z.string().min(2),
  blob_url: z.string().url(),
  verified: z.boolean().optional(),
});

export class CustomersController {
  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.tenantId || 1;
      const search = req.query.search as string;
      const kycStatus = req.query.kycStatus as string;
      const customerType = req.query.customerType as string;
      const page = parseInt(req.query.page as string, 10) || 1;
      const limit = parseInt(req.query.limit as string, 10) || 20;

      const result = await customersService.getCustomers(tenantId, {
        search,
        kycStatus,
        customerType,
        page,
        limit,
      });

      sendPaginated(res, result.customers, result.total, page, limit, 'Customers list');
    } catch (err) {
      next(err);
    }
  }

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.tenantId || 1;
      const customerId = parseInt(req.params.id, 10);
      const customer = await customersService.getCustomerById(tenantId, customerId);
      sendSuccess(res, customer, 'Customer record retrieved');
    } catch (err) {
      next(err);
    }
  }

  async updateKYC(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.tenantId || 1;
      const customerId = parseInt(req.params.id, 10);
      const rawStatus = req.body.kycStatus || req.body.status || 'Verified';
      const status = rawStatus === 'Approved' ? 'Verified' : rawStatus;
      const riskRating = req.body.riskRating;
      const updated = await customersService.updateKYCStatus(tenantId, customerId, status, riskRating);
      sendSuccess(res, updated, 'KYC status updated successfully');
    } catch (err) {
      next(err);
    }
  }

  async addAddress(req: Request, res: Response, next: NextFunction) {
    try {
      const customerId = parseInt(req.params.id, 10);
      const validated = addAddressSchema.parse(req.body);
      const address = await customersService.addAddress(customerId, validated);
      sendSuccess(res, address, 'Address recorded successfully', 201);
    } catch (err) {
      next(err);
    }
  }

  async addDocument(req: Request, res: Response, next: NextFunction) {
    try {
      const customerId = parseInt(req.params.id, 10);
      const validated = addDocumentSchema.parse(req.body);
      const document = await customersService.addDocument(customerId, validated);
      sendSuccess(res, document, 'Document uploaded successfully', 201);
    } catch (err) {
      next(err);
    }
  }
}

export const customersController = new CustomersController();
