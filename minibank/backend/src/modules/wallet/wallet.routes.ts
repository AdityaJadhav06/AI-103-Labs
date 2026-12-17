import { Router } from 'express';
import { WalletController } from './wallet.controller.js';
import { authenticate } from '../../middleware/auth.middleware.js';

const router = Router();
const controller = new WalletController();

router.use(authenticate);

router.get('/my-wallet', (req, res, next) => controller.getWallet(req, res, next));
router.post('/top-up', (req, res, next) => controller.topUp(req, res, next));
router.post('/transfer', (req, res, next) => controller.transfer(req, res, next));
router.post('/withdraw', (req, res, next) => controller.withdraw(req, res, next));

export default router;
