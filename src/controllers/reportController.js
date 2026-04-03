import { body, param, validationResult } from 'express-validator';
import * as reportService from '../services/reportService.js';
import * as ipfsService from '../services/ipfsService.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';
import { CATEGORY, MAX_DESCRIPTION_LENGTH } from '../utils/constants.js';

/**
 * POST /api/reports
 */
export const submitReport = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return errorResponse(res, 'VALIDATION_ERROR', errors.array()[0].msg, 400);
    }
    
    const { reportedUrl, category, description } = req.body;
    const evidenceBuffer = req.file ? req.file.buffer : null;
    
    const result = await reportService.submitReport({
      reportedUrl,
      category,
      description,
      evidenceBuffer
    });
    
    successResponse(res, result, 201);
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/reports/:reportId/status
 */
export const getReportStatus = async (req, res, next) => {
  try {
    const { reportId } = req.params;
    
    const status = await reportService.getReportStatus(reportId);
    
    successResponse(res, status);
  } catch (error) {
    if (error.message === 'Report not found') {
      return errorResponse(res, 'NOT_FOUND', 'Report not found', 404);
    }
    next(error);
  }
};

/**
 * GET /api/reports/:reportId/verify
 */
export const verifyReport = async (req, res, next) => {
  try {
    const { reportId } = req.params;
    
    const verification = await reportService.verifyReportOnChain(reportId);
    
    successResponse(res, verification);
  } catch (error) {
    if (error.message === 'Report not found') {
      return errorResponse(res, 'NOT_FOUND', 'Report not found', 404);
    }
    next(error);
  }
};

/**
 * POST /api/evidence/upload
 */
export const uploadEvidence = async (req, res, next) => {
  try {
    if (!req.file) {
      return errorResponse(res, 'VALIDATION_ERROR', 'Evidence file is required', 400);
    }
    
    const result = await ipfsService.uploadToIPFS(req.file.buffer);
    
    successResponse(res, result, 201);
  } catch (error) {
    next(error);
  }
};

export const validateSubmitReport = [
  body('reportedUrl')
    .trim()
    .notEmpty().withMessage('Reported URL is required')
    .isURL().withMessage('Invalid URL format'),
  body('category')
    .notEmpty().withMessage('Category is required')
    .isIn(CATEGORY).withMessage(`Category must be one of: ${CATEGORY.join(', ')}`),
  body('description')
    .optional()
    .trim()
    .isLength({ max: MAX_DESCRIPTION_LENGTH }).withMessage(`Description must not exceed ${MAX_DESCRIPTION_LENGTH} characters`)
];
