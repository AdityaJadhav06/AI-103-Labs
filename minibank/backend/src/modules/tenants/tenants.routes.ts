import { Router } from 'express';
import { tenantsController } from './tenants.controller.js';
import { authenticate } from '../../middleware/auth.middleware.js';
import { requireRole } from '../../middleware/rbac.middleware.js';
import { auditLogger } from '../../middleware/audit.middleware.js';

const router = Router();

router.get('/', authenticate, tenantsController.getAll);
router.get('/:id', authenticate, tenantsController.getById);
router.get('/:id/branches', authenticate, tenantsController.getBranches);

// Super Admin Only Operations
router.post(
  '/',
  authenticate,
  requireRole(['super-admin']),
  auditLogger('Tenants', 'CREATE_TENANT'),
  tenantsController.create
);

router.put(
  '/:id',
  authenticate,
  requireRole(['super-admin', 'bank-admin']),
  auditLogger('Tenants', 'UPDATE_TENANT'),
  tenantsController.update
);

export default router;
