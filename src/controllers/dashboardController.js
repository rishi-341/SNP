import { body, query, validationResult } from 'express-validator';
import { Op } from 'sequelize';
import { Report, AuditLog, StatusUpdate } from '../models/index.js';
import * as blockchainService from '../services/blockchainService.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';
import { STATUS_LABELS, RISK_LABELS, PRIORITY_LABELS, CATEGORY, VALID_STATUS_TRANSITIONS, STATUS, RISK, PRIORITY } from '../utils/constants.js';

/**
 * GET /api/dashboard/reports
 */
export const getReports = async (req, res, next) => {
  try {
    const { status, riskLevel, priority, category, page = 1, limit = 20, sortBy = 'createdAt', sortOrder = 'DESC' } = req.query;
    
    const where = {};
    if (status) where.status = status;
    if (riskLevel) where.riskLevel = riskLevel;
    if (priority) where.priority = priority;
    if (category) where.category = category;
    
    const offset = (page - 1) * limit;
    
    const { count, rows } = await Report.findAndCountAll({
      where,
      limit: parseInt(limit),
      offset,
      order: [[sortBy, sortOrder]]
    });
    
    successResponse(res, {
      reports: rows,
      total: count,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(count / limit)
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/dashboard/reports/:reportId
 */
export const getReportDetail = async (req, res, next) => {
  try {
    const { reportId } = req.params;
    
    const report = await Report.findByPk(reportId, {
      include: [
        { association: 'auditLogs', order: [['createdAt', 'DESC']] },
        { association: 'statusUpdates', order: [['createdAt', 'DESC']] }
      ]
    });
    
    if (!report) {
      return errorResponse(res, 'NOT_FOUND', 'Report not found', 404);
    }
    
    const chainData = await blockchainService.getReportFromChain(report.contractReportId, report.network);
    
    const evidenceUrl = report.evidenceCID ? `${process.env.IPFS_GATEWAY_URL}/ipfs/${report.evidenceCID}` : null;
    
    successResponse(res, {
      report,
      statusHistory: report.statusUpdates,
      auditLog: report.auditLogs,
      chainData,
      evidenceUrl
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/dashboard/reports/:reportId/status
 */
export const updateReportStatus = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return errorResponse(res, 'VALIDATION_ERROR', errors.array()[0].msg, 400);
    }
    
    const { reportId } = req.params;
    const { status, note } = req.body;
    
    const report = await Report.findByPk(reportId);
    
    if (!report) {
      return errorResponse(res, 'NOT_FOUND', 'Report not found', 404);
    }
    
    const validTransitions = VALID_STATUS_TRANSITIONS[report.status];
    if (!validTransitions.includes(status)) {
      return errorResponse(res, 'VALIDATION_ERROR', `Cannot transition from ${report.status} to ${status}`, 400);
    }
    
    const statusValue = STATUS[status];
    const { txHash } = await blockchainService.updateStatus(report.contractReportId, statusValue, note, report.network);
    
    const previousStatus = report.status;
    await report.update({ status });
    
    await StatusUpdate.create({
      reportId: report.id,
      fromStatus: previousStatus,
      toStatus: status,
      txHash,
      authorityWallet: req.authority.walletAddress,
      note
    });
    
    await AuditLog.create({
      reportId: report.id,
      action: 'STATUS_UPDATED',
      authorityWallet: req.authority.walletAddress,
      previousValue: previousStatus,
      newValue: status,
      txHash
    });
    
    successResponse(res, { txHash, newStatus: status, report });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/dashboard/reports/:reportId/risk
 */
export const updateReportRisk = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return errorResponse(res, 'VALIDATION_ERROR', errors.array()[0].msg, 400);
    }
    
    const { reportId } = req.params;
    const { riskLevel } = req.body;
    
    const report = await Report.findByPk(reportId);
    
    if (!report) {
      return errorResponse(res, 'NOT_FOUND', 'Report not found', 404);
    }
    
    const riskValue = RISK[riskLevel];
    const { txHash } = await blockchainService.updateRiskLevel(report.contractReportId, riskValue, report.network);
    
    const previousRisk = report.riskLevel;
    await report.update({ riskLevel });
    
    await AuditLog.create({
      reportId: report.id,
      action: 'RISK_UPDATED',
      authorityWallet: req.authority.walletAddress,
      previousValue: previousRisk,
      newValue: riskLevel,
      txHash
    });
    
    successResponse(res, { txHash, newRiskLevel: riskLevel });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/dashboard/reports/:reportId/priority
 */
export const updateReportPriority = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return errorResponse(res, 'VALIDATION_ERROR', errors.array()[0].msg, 400);
    }
    
    const { reportId } = req.params;
    const { priority } = req.body;
    
    const report = await Report.findByPk(reportId);
    
    if (!report) {
      return errorResponse(res, 'NOT_FOUND', 'Report not found', 404);
    }
    
    const priorityValue = PRIORITY[priority];
    const { txHash } = await blockchainService.updatePriority(report.contractReportId, priorityValue, report.network);
    
    const previousPriority = report.priority;
    await report.update({ priority });
    
    await AuditLog.create({
      reportId: report.id,
      action: 'PRIORITY_UPDATED',
      authorityWallet: req.authority.walletAddress,
      previousValue: previousPriority,
      newValue: priority,
      txHash
    });
    
    successResponse(res, { txHash, newPriority: priority });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/dashboard/audit-logs
 */
export const getAuditLogs = async (req, res, next) => {
  try {
    const { reportId, authorityWallet, action, page = 1, limit = 50 } = req.query;
    
    const where = {};
    if (reportId) where.reportId = reportId;
    if (authorityWallet) where.authorityWallet = authorityWallet;
    if (action) where.action = action;
    
    const offset = (page - 1) * limit;
    
    const { count, rows } = await AuditLog.findAndCountAll({
      where,
      limit: parseInt(limit),
      offset,
      order: [['createdAt', 'DESC']]
    });
    
    successResponse(res, {
      logs: rows,
      total: count,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(count / limit)
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/dashboard/stats
 */
export const getStats = async (req, res, next) => {
  try {
    const total = await Report.count();
    
    const byStatus = {};
    for (const status of STATUS_LABELS) {
      byStatus[status] = await Report.count({ where: { status } });
    }
    
    const byRiskLevel = {};
    for (const risk of RISK_LABELS) {
      byRiskLevel[risk] = await Report.count({ where: { riskLevel: risk } });
    }
    
    const byCategory = {};
    for (const cat of CATEGORY) {
      byCategory[cat] = await Report.count({ where: { category: cat } });
    }
    
    const recentActivity = await AuditLog.findAll({
      limit: 10,
      order: [['createdAt', 'DESC']]
    });
    
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);
    
    const resolvedThisMonth = await Report.count({
      where: {
        status: 'RESOLVED',
        updatedAt: { [Op.gte]: startOfMonth }
      }
    });
    
    successResponse(res, {
      total,
      byStatus,
      byRiskLevel,
      byCategory,
      recentActivity,
      resolvedThisMonth
    });
  } catch (error) {
    next(error);
  }
};

export const validateUpdateStatus = [
  body('status')
    .notEmpty().withMessage('Status is required')
    .isIn(STATUS_LABELS).withMessage(`Status must be one of: ${STATUS_LABELS.join(', ')}`),
  body('note').optional().trim()
];

export const validateUpdateRisk = [
  body('riskLevel')
    .notEmpty().withMessage('Risk level is required')
    .isIn(RISK_LABELS).withMessage(`Risk level must be one of: ${RISK_LABELS.join(', ')}`)
];

export const validateUpdatePriority = [
  body('priority')
    .notEmpty().withMessage('Priority is required')
    .isIn(PRIORITY_LABELS).withMessage(`Priority must be one of: ${PRIORITY_LABELS.join(', ')}`)
];
