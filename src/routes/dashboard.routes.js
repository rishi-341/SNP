import express from 'express';
import * as dashboardController from '../controllers/dashboardController.js';
import { verifyToken } from '../middleware/auth.middleware.js';
import { generalLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.use(verifyToken);
router.use(generalLimiter);

router.get('/reports', dashboardController.getReports);
router.get('/reports/:reportId', dashboardController.getReportDetail);

router.patch(
  '/reports/:reportId/status',
  dashboardController.validateUpdateStatus,
  dashboardController.updateReportStatus
);

router.patch(
  '/reports/:reportId/risk',
  dashboardController.validateUpdateRisk,
  dashboardController.updateReportRisk
);

router.patch(
  '/reports/:reportId/priority',
  dashboardController.validateUpdatePriority,
  dashboardController.updateReportPriority
);

router.get('/audit-logs', dashboardController.getAuditLogs);
router.get('/stats', dashboardController.getStats);

export default router;
