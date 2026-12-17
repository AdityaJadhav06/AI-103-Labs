import { Router } from 'express';
import { DepositsController } from './deposits.controller.js';
import { authenticate } from '../../middleware/auth.middleware.js';

const router = Router();
const controller = new DepositsController();

router.use(authenticate);

// Public/authenticated rate calculation
router.post('/calculate', (req, res, next) => controller.calculateMaturity(req, res, next));
router.get('/products', (req, res, next) => controller.getProducts(req, res, next));
router.get('/my-deposits', (req, res, next) => controller.getCustomerDeposits(req, res, next));
router.get('/:id', (req, res, next) => controller.getDepositById(req, res, next));
router.post('/open', (req, res, next) => controller.openDeposit(req, res, next));
router.post('/:id/premature-close', (req, res, next) => controller.closePremature(req, res, next));

export default router;
