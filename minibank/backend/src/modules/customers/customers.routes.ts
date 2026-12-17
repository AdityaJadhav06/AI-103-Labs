import { Router } from 'express';
import { customersController } from './customers.controller.js';
import { authenticate } from '../../middleware/auth.middleware.js';
import { requireRole } from '../../middleware/rbac.middleware.js';
import { auditLogger } from '../../middleware/audit.middleware.js';

const router = Router();

router.param('id', (req, res, next, id) => {
  if (!/^[1-9][0-9]*$/.test(id)) {
    res.status(400).json({ message: 'Invalid customer number' });
    return;
  }
  next();
});

// Customer List & Details (Staff or Customer self)
router.get(
  '/',
  authenticate,
  requireRole(['super-admin', 'bank-admin', 'branch-manager', 'relationship-manager', 'support']),
  customersController.getAll
);

router.use('/:id', authenticate, (req, res, next) => {
  if (req.customer && String(req.customer.customer_id) !== req.params.id) {
    res.status(403).json({ message: 'This profile belongs to another account' });
    return;
  }
  next();
});

router.get('/:id', customersController.getById);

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

router.post('/:id/addresses', customersController.addAddress);
router.post('/:id/documents', customersController.addDocument);

export default router;
