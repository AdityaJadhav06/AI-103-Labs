import { Router } from 'express';
import { AdminController } from './admin.controller.js';
import { authenticate } from '../../middleware/auth.middleware.js';
import { requireRole } from '../../middleware/rbac.middleware.js';

const router = Router();
const controller = new AdminController();

// FX rates can be queried without strict staff role (for customer display), but mutations require admin
router.get('/fx-rates', (req, res, next) => controller.getFxRates(req, res, next));

router.use(authenticate);

router.put('/fx-rates/:id', requireRole(['SuperAdmin', 'BankAdmin']), (req, res, next) => controller.updateFxRate(req, res, next));
router.get('/compliance', requireRole(['SuperAdmin', 'BankAdmin', 'ComplianceOfficer']), (req, res, next) => controller.getComplianceChecks(req, res, next));
router.post('/compliance/scan', requireRole(['SuperAdmin', 'BankAdmin', 'ComplianceOfficer']), (req, res, next) => controller.runSanctionsScreening(req, res, next));
router.get('/audit-logs', requireRole(['SuperAdmin', 'BankAdmin', 'Auditor']), (req, res, next) => controller.getAuditLogs(req, res, next));
router.get('/metrics/system', requireRole(['SuperAdmin']), (req, res, next) => controller.getSystemMetrics(req, res, next));

export default router;
