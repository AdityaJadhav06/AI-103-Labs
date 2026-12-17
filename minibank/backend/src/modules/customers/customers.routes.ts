import { Router } from 'express';
import { customersController } from './customers.controller.js';
import { authenticate } from '../../middleware/auth.middleware.js';
import { requireRole } from '../../middleware/rbac.middleware.js';
import { auditLogger } from '../../middleware/audit.middleware.js';

const router = Router();

// Customer List & Details (Staff or Customer self)
router.get(
  '/',
  authenticate,
  requireRole(['super-admin', 'bank-admin', 'branch-manager', 'relationship-manager', 'support']),
  customersController.getAll
);

router.get('/:id', authenticate, customersController.getById);

router.put(
  '/:id/kyc',
  authenticate,
  requireRole(['super-admin', 'bank-admin', 'branch-manager', 'risk-analyst']),
  auditLogger('Customers', 'UPDATE_KYC'),
  customersController.updateKYC
);

router.patch(
  '/:id/kyc',
  authenticate,
  requireRole(['super-admin', 'bank-admin', 'branch-manager', 'risk-analyst']),
  auditLogger('Customers', 'UPDATE_KYC'),
  customersController.updateKYC
);

router.post('/:id/addresses', authenticate, customersController.addAddress);
router.post('/:id/documents', authenticate, customersController.addDocument);

export default router;
