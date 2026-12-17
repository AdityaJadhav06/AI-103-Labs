import { Router } from 'express';
import { GeneralLedgerController } from './gl.controller.js';
import { authenticate } from '../../middleware/auth.middleware.js';
import { requireRole } from '../../middleware/rbac.middleware.js';

const router = Router();
const controller = new GeneralLedgerController();

router.use(authenticate);

router.get('/accounts', (req, res, next) => controller.getChartOfAccounts(req, res, next));
router.get('/journals', (req, res, next) => controller.getJournals(req, res, next));
router.post('/journals', requireRole(['SuperAdmin', 'BankAdmin', 'Manager']), (req, res, next) => controller.createJournal(req, res, next));
router.get('/trial-balance', requireRole(['SuperAdmin', 'BankAdmin', 'Manager']), (req, res, next) => controller.getTrialBalance(req, res, next));

export default router;
