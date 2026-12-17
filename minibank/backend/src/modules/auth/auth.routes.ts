import { Router } from 'express';
import { authController } from './auth.controller.js';
import { authenticate } from '../../middleware/auth.middleware.js';
import { authLimiter } from '../../middleware/rateLimiter.js';

const router = Router();

router.post('/login/staff', authLimiter, authController.loginStaff);
router.post('/login', authLimiter, authController.loginStaff);
router.post('/staff/login', authLimiter, authController.loginStaff);

router.post('/login/customer', authLimiter, authController.loginCustomer);
router.post('/customer/login', authLimiter, authController.loginCustomer);

router.post('/register', authLimiter, authController.registerCustomer);
router.post('/customer/register', authLimiter, authController.registerCustomer);

router.post('/refresh-token', authController.refreshToken);
router.get('/me', authenticate, authController.getMe);

export default router;
