import { Router } from 'express';
import { transactionsController } from './transactions.controller.js';
import { authenticate } from '../../middleware/auth.middleware.js';
import { requireRole } from '../../middleware/rbac.middleware.js';
import { transferLimiter } from '../../middleware/rateLimiter.js';
import { auditLogger } from '../../middleware/audit.middleware.js';

const router = Router();

router.get('/', authenticate, transactionsController.getAll);
router.get('/my-history', authenticate, transactionsController.getMyHistory);
router.get('/account/:accountId', authenticate, transactionsController.getAccountTransactions);
router.post('/transfer/internal', authenticate, transferLimiter, transactionsController.transferInternal);
router.post('/transfer/interbank', authenticate, transferLimiter, transactionsController.transferInterbank);

// Cashier & Branch Staff Deposit/Withdrawal Desk
router.post(
  '/deposit',
  authenticate,
  requireRole(['super-admin', 'bank-admin', 'branch-manager', 'cashier']),
  auditLogger('Transactions', 'CASH_DEPOSIT'),
  transactionsController.deposit
);

router.post(
  '/withdraw',
  authenticate,
  requireRole(['super-admin', 'bank-admin', 'branch-manager', 'cashier']),
  auditLogger('Transactions', 'CASH_WITHDRAW'),
  transactionsController.withdraw
);

// Money Transfer (Available to Customer self and Staff)
router.post(
  '/transfer',
  authenticate,
  transferLimiter,
  auditLogger('Transactions', 'MONEY_TRANSFER'),
  transactionsController.transfer
);

export default router;
