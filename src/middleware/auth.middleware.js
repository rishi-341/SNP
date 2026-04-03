import jwt from 'jsonwebtoken';
import env from '../config/env.js';
import { Authority } from '../models/index.js';
import { errorResponse } from '../utils/apiResponse.js';

/**
 * Verify JWT token and attach authority to request
 */
export const verifyToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return errorResponse(res, 'UNAUTHORIZED', 'No token provided', 401);
    }
    
    const token = authHeader.substring(7);
    
    const decoded = jwt.verify(token, env.jwt.secret);
    
    const authority = await Authority.findByPk(decoded.walletAddress);
    
    if (!authority || !authority.isActive) {
      return errorResponse(res, 'UNAUTHORIZED', 'Invalid or inactive authority', 401);
    }
    
    req.authority = {
      walletAddress: authority.walletAddress,
      role: authority.role,
      jurisdiction: authority.jurisdiction
    };
    
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return errorResponse(res, 'TOKEN_EXPIRED', 'Token has expired', 401);
    }
    return errorResponse(res, 'UNAUTHORIZED', 'Invalid token', 401);
  }
};

/**
 * Require specific role
 */
export const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.authority) {
      return errorResponse(res, 'UNAUTHORIZED', 'Authentication required', 401);
    }
    
    if (!roles.includes(req.authority.role)) {
      return errorResponse(res, 'FORBIDDEN', 'Insufficient permissions', 403);
    }
    
    next();
  };
};
