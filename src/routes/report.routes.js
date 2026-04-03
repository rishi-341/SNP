import express from 'express';
import * as reportController from '../controllers/reportController.js';
import { upload } from '../middleware/upload.middleware.js';
import { reportSubmitLimiter, statusCheckLimiter, evidenceUploadLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.post(
  '/',
  reportSubmitLimiter,
  upload.single('evidence'),
  reportController.validateSubmitReport,
  reportController.submitReport
);

router.get('/:reportId/status', statusCheckLimiter, reportController.getReportStatus);

router.get('/:reportId/verify', statusCheckLimiter, reportController.verifyReport);

router.post(
  '/evidence/upload',
  evidenceUploadLimiter,
  upload.single('evidence'),
  reportController.uploadEvidence
);

export default router;
