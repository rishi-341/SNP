import express from 'express';
import * as authorityController from '../controllers/authorityController.js';
import { verifyToken, requireRole } from '../middleware/auth.middleware.js';
import { generalLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.use(verifyToken);
router.use(requireRole('ADMIN'));
router.use(generalLimiter);

router.post(
  '/',
  authorityController.validateCreateAuthority,
  authorityController.createAuthority
);

router.get('/', authorityController.getAuthorities);

router.patch(
  '/:walletAddress',
  authorityController.validateUpdateAuthority,
  authorityController.updateAuthority
);

router.delete('/:walletAddress', authorityController.deleteAuthority);

export default router;
