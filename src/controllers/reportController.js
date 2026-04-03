import { body, param, validationResult } from 'express-validator';
import * as reportService from '../services/reportService.js';
import * as ipfsService from '../services/ipfsService.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';
import { CATEGORY, MAX_MATTER_LENGTH, MAX_NAME_LENGTH, MAX_CONTACT_LENGTH, MAX_PLATFORM_LENGTH, MAX_COUNTRY_LENGTH } from '../utils/constants.js';

/**
 * POST /api/reports
 */
export const submitReport = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return errorResponse(res, 'VALIDATION_ERROR', errors.array()[0].msg, 400);
    }
    
    const {
      category,
      victimName,
      victimContact,
      incidentDate,
      incidentTime,
      platform,
      suspectName,
      suspectContact,
      country,
      matter
    } = req.body;
    
    const evidenceBuffer = req.file ? req.file.buffer : null;
    
    const result = await reportService.submitReport({
      category,
      victimName: victimName || null,
      victimContact: victimContact || null,
      incidentDate,
      incidentTime,
      platform,
      suspectName,
      suspectContact,
      country,
      matter,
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
  body('category')
    .notEmpty().withMessage('Category is required')
    .isIn(CATEGORY).withMessage(`Category must be one of: ${CATEGORY.join(', ')}`),
  body('victimName')
    .optional()
    .trim()
    .isLength({ max: MAX_NAME_LENGTH }).withMessage(`Victim name must not exceed ${MAX_NAME_LENGTH} characters`),
  body('victimContact')
    .optional()
    .trim()
    .isLength({ max: MAX_CONTACT_LENGTH }).withMessage(`Victim contact must not exceed ${MAX_CONTACT_LENGTH} characters`),
  body('incidentDate')
    .notEmpty().withMessage('Incident date is required')
    .isDate().withMessage('Invalid date format (use YYYY-MM-DD)'),
  body('incidentTime')
    .notEmpty().withMessage('Incident time is required')
    .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9](:[0-5][0-9])?$/).withMessage('Invalid time format (use HH:MM or HH:MM:SS)'),
  body('platform')
    .notEmpty().withMessage('Platform is required')
    .trim()
    .isLength({ max: MAX_PLATFORM_LENGTH }).withMessage(`Platform must not exceed ${MAX_PLATFORM_LENGTH} characters`),
  body('suspectName')
    .notEmpty().withMessage('Suspect name is required')
    .trim()
    .isLength({ max: MAX_NAME_LENGTH }).withMessage(`Suspect name must not exceed ${MAX_NAME_LENGTH} characters`),
  body('suspectContact')
    .notEmpty().withMessage('Suspect contact is required')
    .trim()
    .isLength({ max: MAX_CONTACT_LENGTH }).withMessage(`Suspect contact must not exceed ${MAX_CONTACT_LENGTH} characters`),
  body('country')
    .notEmpty().withMessage('Country is required')
    .trim()
    .isLength({ max: MAX_COUNTRY_LENGTH }).withMessage(`Country must not exceed ${MAX_COUNTRY_LENGTH} characters`),
  body('matter')
    .notEmpty().withMessage('Matter is required')
    .trim()
    .isLength({ max: MAX_MATTER_LENGTH }).withMessage(`Matter must not exceed ${MAX_MATTER_LENGTH} characters`)
];
