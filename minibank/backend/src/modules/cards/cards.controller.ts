import { Request, Response, NextFunction } from 'express';
import { cardsService } from './cards.service.js';
import { sendSuccess } from '../../utils/response.js';
import { z } from 'zod';

const issueCardSchema = z.object({
  accountId: z.number(),
  cardType: z.enum(['Debit', 'Credit', 'Prepaid']),
  cardNetwork: z.enum(['Visa', 'Master', 'RuPay', 'Amex']).optional(),
  dailyLimit: z.number().positive().optional(),
  internationalEnabled: z.boolean().optional(),
  contactlessEnabled: z.boolean().optional(),
});

const updateStatusSchema = z.object({
  status: z.enum(['Active', 'Blocked', 'Expired']),
});

const updateLimitsSchema = z.object({
  daily_limit: z.number().positive().optional(),
  international_enabled: z.boolean().optional(),
  contactless_enabled: z.boolean().optional(),
});

export class CardsController {
  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.tenantId || 1;
      const accountId = req.query.accountId ? parseInt(req.query.accountId as string, 10) : undefined;
      const customerId = req.isCustomerAuth
        ? req.customer?.customer_id
        : req.query.customerId
        ? parseInt(req.query.customerId as string, 10)
        : undefined;

      const cardType = req.query.cardType as string;
      const status = req.query.status as string;

      const cards = await cardsService.getCards(tenantId, {
        accountId,
        customerId,
        cardType,
        status,
      });

      sendSuccess(res, cards, 'Cards retrieved');
    } catch (err) {
      next(err);
    }
  }

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.tenantId || 1;
      const cardId = parseInt(req.params.id, 10);
      const card = await cardsService.getCardById(tenantId, cardId);
      sendSuccess(res, card, 'Card details retrieved');
    } catch (err) {
      next(err);
    }
  }

  async issue(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.tenantId || 1;
      const validated = issueCardSchema.parse(req.body);
      const card = await cardsService.issueCard(tenantId, validated);
      sendSuccess(res, card, 'Card issued successfully', 201);
    } catch (err) {
      next(err);
    }
  }

  async updateStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.tenantId || 1;
      const cardId = parseInt(req.params.id, 10);
      const { status } = updateStatusSchema.parse(req.body);
      const result = await cardsService.updateCardStatus(tenantId, cardId, status);
      sendSuccess(res, result, `Card status updated to ${status}`);
    } catch (err) {
      next(err);
    }
  }

  async getMyCards(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.tenantId || 1;
      const customerId = req.customer?.customer_id || 1;
      const cards = await cardsService.getCards(tenantId, { customerId });
      sendSuccess(res, cards, 'Customer cards retrieved');
    } catch (err) {
      next(err);
    }
  }

  async freezeCard(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.tenantId || 1;
      const cardId = parseInt(req.params.id, 10);
      const result = await cardsService.updateCardStatus(tenantId, cardId, 'Blocked');
      sendSuccess(res, result, 'Card frozen successfully');
    } catch (err) {
      next(err);
    }
  }

  async unfreezeCard(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.tenantId || 1;
      const cardId = parseInt(req.params.id, 10);
      const result = await cardsService.updateCardStatus(tenantId, cardId, 'Active');
      sendSuccess(res, result, 'Card unfrozen successfully');
    } catch (err) {
      next(err);
    }
  }

  async updateLimits(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.tenantId || 1;
      const cardId = parseInt(req.params.id, 10);
      const dailyLimit = req.body.dailyLimit !== undefined ? Number(req.body.dailyLimit) : req.body.daily_limit !== undefined ? Number(req.body.daily_limit) : undefined;
      const internationalEnabled = req.body.internationalEnabled !== undefined ? Boolean(req.body.internationalEnabled) : req.body.international_enabled !== undefined ? Boolean(req.body.international_enabled) : undefined;
      const contactlessEnabled = req.body.contactlessEnabled !== undefined ? Boolean(req.body.contactlessEnabled) : req.body.contactless_enabled !== undefined ? Boolean(req.body.contactless_enabled) : undefined;

      const updated = await cardsService.updateCardLimits(tenantId, cardId, {
        daily_limit: dailyLimit,
        international_enabled: internationalEnabled,
        contactless_enabled: contactlessEnabled,
      });
      sendSuccess(res, updated, 'Card limits and permissions updated');
    } catch (err) {
      next(err);
    }
  }
}

export const cardsController = new CardsController();
