import { Router } from 'express';
import { loansController } from './loans.controller.js';
import { authenticate } from '../../middleware/auth.middleware.js';
import { requireRole } from '../../middleware/rbac.middleware.js';
import { auditLogger } from '../../middleware/audit.middleware.js';

const router = Router();

router.get('/products', authenticate, loansController.getProducts);
router.get('/applications', authenticate, loansController.getApplications);
router.get('/applications/:id/attachments', authenticate, loansController.getAttachments);

router.post(
  '/apply',
  authenticate,
  auditLogger('Loans', 'APPLY_LOAN'),
  loansController.apply
);

router.post(
  '/applications/:id/disburse',
  authenticate,
  requireRole(['super-admin', 'bank-admin', 'branch-manager', 'loan-officer']),
  auditLogger('Loans', 'DISBURSE_LOAN'),
  loansController.disburse
);

router.get('/', authenticate, loansController.getAllLoans);
router.get('/my-loans', authenticate, loansController.getMyLoans);
router.get('/:id', authenticate, loansController.getLoanById);

router.post(
  '/:id/repay',
  authenticate,
  auditLogger('Loans', 'REPAY_EMI'),
  loansController.repay
);

export default router;
