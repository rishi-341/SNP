import { body, validationResult } from 'express-validator';
import { Authority } from '../models/index.js';
import { checksumAddress } from '../services/cryptoService.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';

/**
 * POST /api/admin/authorities
 */
export const createAuthority = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return errorResponse(res, 'VALIDATION_ERROR', errors.array()[0].msg, 400);
    }
    
    const { walletAddress, role, jurisdiction } = req.body;
    
    const checksummedAddress = checksumAddress(walletAddress);
    
    const authority = await Authority.create({
      walletAddress: checksummedAddress,
      role,
      jurisdiction
    });
    
    successResponse(res, { authority }, 201);
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      return errorResponse(res, 'CONFLICT', 'Authority already exists', 409);
    }
    next(error);
  }
};

/**
 * GET /api/admin/authorities
 */
export const getAuthorities = async (req, res, next) => {
  try {
    const authorities = await Authority.findAll({
      order: [['createdAt', 'DESC']]
    });
    
    successResponse(res, { authorities });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/admin/authorities/:walletAddress
 */
export const updateAuthority = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return errorResponse(res, 'VALIDATION_ERROR', errors.array()[0].msg, 400);
    }
    
    const { walletAddress } = req.params;
    const { isActive, jurisdiction, role } = req.body;
    
    const checksummedAddress = checksumAddress(walletAddress);
    
    const authority = await Authority.findByPk(checksummedAddress);
    
    if (!authority) {
      return errorResponse(res, 'NOT_FOUND', 'Authority not found', 404);
    }
    
    const updates = {};
    if (isActive !== undefined) updates.isActive = isActive;
    if (jurisdiction !== undefined) updates.jurisdiction = jurisdiction;
    if (role !== undefined) updates.role = role;
    
    await authority.update(updates);
    
    successResponse(res, { authority });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/admin/authorities/:walletAddress
 */
export const deleteAuthority = async (req, res, next) => {
  try {
    const { walletAddress } = req.params;
    
    const checksummedAddress = checksumAddress(walletAddress);
    
    const authority = await Authority.findByPk(checksummedAddress);
    
    if (!authority) {
      return errorResponse(res, 'NOT_FOUND', 'Authority not found', 404);
    }
    
    await authority.update({ isActive: false });
    
    successResponse(res, { success: true });
  } catch (error) {
    next(error);
  }
};

export const validateCreateAuthority = [
  body('walletAddress')
    .notEmpty().withMessage('Wallet address is required')
    .matches(/^0x[a-fA-F0-9]{40}$/).withMessage('Invalid Ethereum address'),
  body('role')
    .notEmpty().withMessage('Role is required')
    .isIn(['ADMIN', 'AUTHORITY']).withMessage('Role must be ADMIN or AUTHORITY'),
  body('jurisdiction').optional().trim()
];

export const validateUpdateAuthority = [
  body('isActive').optional().isBoolean().withMessage('isActive must be a boolean'),
  body('jurisdiction').optional().trim(),
  body('role').optional().isIn(['ADMIN', 'AUTHORITY']).withMessage('Role must be ADMIN or AUTHORITY')
];
