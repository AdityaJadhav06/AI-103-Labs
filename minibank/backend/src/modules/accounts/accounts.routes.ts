import { Router } from 'express';
import { accountsController } from './accounts.controller.js';
import { authenticate } from '../../middleware/auth.middleware.js';
import { requireRole } from '../../middleware/rbac.middleware.js';
import { auditLogger } from '../../middleware/audit.middleware.js';

const router = Router();

router.get('/', authenticate, accountsController.getAll);
router.get('/my-accounts', authenticate, accountsController.getMyAccounts);
router.get('/:id', authenticate, accountsController.getById);

router.post(
  '/',
  authenticate,
  requireRole(['super-admin', 'bank-admin', 'branch-manager', 'cashier']),
  auditLogger('Accounts', 'OPEN_ACCOUNT'),
  accountsController.create
);

router.put(
  '/:id/status',
  authenticate,
  requireRole(['super-admin', 'bank-admin', 'branch-manager']),
  auditLogger('Accounts', 'UPDATE_STATUS'),
  accountsController.updateStatus
);

router.put(
  '/:id/limits',
  authenticate,
  requireRole(['super-admin', 'bank-admin', 'branch-manager']),
  auditLogger('Accounts', 'UPDATE_LIMITS'),
  accountsController.updateLimits
);

export default router;
