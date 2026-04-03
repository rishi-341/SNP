import env from '../config/env.js';
import { GuardianBlockchainError } from '../services/blockchainService.js';

export const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);
  
  if (err instanceof GuardianBlockchainError) {
    return res.status(503).json({
      success: false,
      error: {
        code: 'BLOCKCHAIN_ERROR',
        message: 'Blockchain interaction failed',
        txHash: err.txHash
      }
    });
  }
  
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: err.message
      }
    });
  }
  
  if (err.name === 'SequelizeValidationError') {
    return res.status(422).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: err.errors.map(e => e.message).join(', ')
      }
    });
  }
  
  if (err.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({
      success: false,
      error: {
        code: 'CONFLICT',
        message: 'Resource already exists'
      }
    });
  }
  
  if (err.message && err.message.includes('file')) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'FILE_ERROR',
        message: err.message
      }
    });
  }
  
  const statusCode = err.statusCode || 500;
  const message = env.nodeEnv === 'production' ? 'Internal server error' : err.message;
  
  res.status(statusCode).json({
    success: false,
    error: {
      code: 'INTERNAL_ERROR',
      message
    }
  });
};
