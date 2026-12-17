import { Request, Response, NextFunction } from 'express';
import { authService } from './auth.service.js';
import { sendSuccess, sendError } from '../../utils/response.js';
import { z } from 'zod';

const staffLoginSchema = z.object({
  email: z.string().optional(),
  username: z.string().optional(),
  password: z.string().min(4),
  tenantId: z.number().optional(),
});

const customerLoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(4),
  tenantId: z.number().optional(),
});

const registerCustomerSchema = z.object({
  firstName: z.string().min(2),
  lastName: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(4),
  mobile: z.string().optional(),
  customerType: z.enum(['Individual', 'Corporate']).optional(),
  panNumber: z.string().optional(),
  aadhaarNumber: z.string().optional(),
  branchId: z.number().optional(),
});

export class AuthController {
  async loginStaff(req: Request, res: Response, next: NextFunction) {
    try {
      const validated = staffLoginSchema.parse(req.body);
      const identifier = validated.email || validated.username || req.body.email || req.body.username;
      if (!identifier) {
        throw new Error('Email or username is required');
      }
      const tenantId = req.tenantId || validated.tenantId || 1;
      const result = await authService.loginStaff(identifier, validated.password, tenantId);
      sendSuccess(res, result, 'Staff authenticated successfully');
    } catch (err) {
      next(err);
    }
  }

  async loginCustomer(req: Request, res: Response, next: NextFunction) {
    try {
      const validated = customerLoginSchema.parse(req.body);
      const tenantId = req.tenantId || validated.tenantId || 1;
      const result = await authService.loginCustomer(validated.email, validated.password, tenantId);
      sendSuccess(res, result, 'Customer authenticated successfully');
    } catch (err) {
      next(err);
    }
  }

  async registerCustomer(req: Request, res: Response, next: NextFunction) {
    try {
      const validated = registerCustomerSchema.parse(req.body);
      const tenantId = req.tenantId || 1;
      const result = await authService.registerCustomer({
        ...validated,
        tenantId,
      });
      const session = await authService.loginCustomer(validated.email, validated.password, tenantId);
      sendSuccess(res, { ...session, account_number: result.account_number }, 'Account opened successfully', 201);
    } catch (err) {
      next(err);
    }
  }

  async refreshToken(req: Request, res: Response, next: NextFunction) {
    try {
      const { refreshToken } = req.body;
      if (!refreshToken) {
        sendError(res, 'Refresh token is required', 400);
        return;
      }
      const result = await authService.refreshAccessToken(refreshToken);
      sendSuccess(res, result, 'Token refreshed successfully');
    } catch (err) {
      next(err);
    }
  }

  async getMe(req: Request, res: Response) {
    if (req.isCustomerAuth) {
      sendSuccess(res, {
        type: 'customer',
        customer: req.customer,
        tenant: req.tenant,
      });
      return;
    }

    sendSuccess(res, {
      type: 'staff',
      user: req.user,
      tenant: req.tenant,
    });
  }
}

export const authController = new AuthController();
