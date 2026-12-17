import { requireRole } from '../../middleware/rbac.middleware.js';
import { Router } from 'express';
import { ReportsController } from './reports.controller.js';
import { authenticate } from '../../middleware/auth.middleware.js';

const router = Router();
const controller = new ReportsController();

router.use(authenticate);

router.get('/metrics', requireRole(['bank-admin','branch-manager','auditor']), (req, res, next) => controller.getDashboardMetrics(req, res, next));
router.get('/monthly-volume', requireRole(['bank-admin','branch-manager','auditor']), (req, res, next) => controller.getMonthlyVolume(req, res, next));
router.get('/statement/pdf/:accountId', (req, res, next) => controller.downloadStatementPdf(req, res, next));
router.get('/statement/pdf', (req, res, next) => controller.downloadStatementPdf(req, res, next));
router.get('/transactions/excel', requireRole(['bank-admin','branch-manager','auditor']), (req, res, next) => controller.downloadTransactionsExcel(req, res, next));

export default router;
