import jwt from 'jsonwebtoken';
import { generateNonce, verifySignature, checksumAddress } from '../services/cryptoService.js';
import { Authority } from '../models/index.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';
import env from '../config/env.js';

/**
 * GET /api/auth/nonce/:walletAddress
 */
export const getNonce = async (req, res, next) => {
  try {
    const { walletAddress } = req.params;
    
    const checksummedAddress = checksumAddress(walletAddress);
    const nonceData = generateNonce(checksummedAddress);
    
    successResponse(res, nonceData);
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/auth/verify
 */
export const verifyWallet = async (req, res, next) => {
  try {
    const { walletAddress, signature } = req.body;
    
    if (!walletAddress || !signature) {
      return errorResponse(res, 'VALIDATION_ERROR', 'Wallet address and signature are required', 400);
    }
    
    const checksummedAddress = checksumAddress(walletAddress);
    
    verifySignature(checksummedAddress, signature);
    
    const authority = await Authority.findByPk(checksummedAddress);
    
    if (!authority) {
      return errorResponse(res, 'UNAUTHORIZED', 'Authority not found', 401);
    }
    
    if (!authority.isActive) {
      return errorResponse(res, 'UNAUTHORIZED', 'Authority account is inactive', 401);
    }
    
    await authority.update({ lastLogin: new Date() });
    
    const accessToken = jwt.sign(
      { walletAddress: checksummedAddress, role: authority.role },
      env.jwt.secret,
      { expiresIn: env.jwt.accessExpiry }
    );
    
    const refreshToken = jwt.sign(
      { walletAddress: checksummedAddress, role: authority.role },
      env.jwt.secret,
      { expiresIn: env.jwt.refreshExpiry }
    );
    
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: env.nodeEnv === 'production',
      sameSite: 'strict',
      maxAge: 2 * 60 * 60 * 1000
    });
    
    successResponse(res, {
      accessToken,
      authority: {
        walletAddress: authority.walletAddress,
        role: authority.role,
        jurisdiction: authority.jurisdiction
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/auth/refresh
 */
export const refreshToken = async (req, res, next) => {
  try {
    const { refreshToken } = req.cookies;
    
    if (!refreshToken) {
      return errorResponse(res, 'UNAUTHORIZED', 'Refresh token not found', 401);
    }
    
    const decoded = jwt.verify(refreshToken, env.jwt.secret);
    
    const authority = await Authority.findByPk(decoded.walletAddress);
    
    if (!authority || !authority.isActive) {
      return errorResponse(res, 'UNAUTHORIZED', 'Invalid or inactive authority', 401);
    }
    
    const accessToken = jwt.sign(
      { walletAddress: decoded.walletAddress, role: authority.role },
      env.jwt.secret,
      { expiresIn: env.jwt.accessExpiry }
    );
    
    successResponse(res, { accessToken });
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return errorResponse(res, 'TOKEN_EXPIRED', 'Refresh token has expired', 401);
    }
    next(error);
  }
};

/**
 * POST /api/auth/logout
 */
export const logout = async (req, res, next) => {
  try {
    res.clearCookie('refreshToken');
    successResponse(res, { success: true });
  } catch (error) {
    next(error);
  }
};
