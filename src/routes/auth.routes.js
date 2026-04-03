import express from 'express';
import * as authController from '../controllers/authController.js';
import { authLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.get('/nonce/:walletAddress', authLimiter, authController.getNonce);
router.post('/verify', authLimiter, authController.verifyWallet);
router.post('/refresh', authLimiter, authController.refreshToken);
router.post('/logout', authController.logout);

export default router;
