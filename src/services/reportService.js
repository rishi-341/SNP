import * as ipfsService from './ipfsService.js';
import * as blockchainService from './blockchainService.js';
import { Report, AuditLog } from '../models/index.js';
import { RISK, PRIORITY, STATUS_LABELS } from '../utils/constants.js';

/**
 * Submit a new report (orchestrates IPFS + blockchain + DB)
 * @param {Object} reportData - Report data
 * @returns {Promise<Object>}
 */
export const submitReport = async (reportData) => {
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
    matter,
    evidenceBuffer,
    network = 'SEPOLIA'
  } = reportData;
  
  let evidenceCID = null;
  
  if (evidenceBuffer) {
    const ipfsResult = await ipfsService.uploadToIPFS(evidenceBuffer);
    evidenceCID = ipfsResult.cid;
  }
  
  const riskLevel = RISK.LOW;
  const priority = PRIORITY.P4;
  
  const { txHash, contractReportId } = await blockchainService.submitReport(
    {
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
      evidenceCID,
      riskLevel,
      priority
    },
    network
  );
  
  const report = await Report.create({
    txHash,
    contractReportId,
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
    evidenceCID,
    status: 'PENDING',
    riskLevel: 'LOW',
    priority: 'P4',
    network
  });
  
  await AuditLog.create({
    reportId: report.id,
    action: 'REPORT_SUBMITTED',
    authorityWallet: null,
    previousValue: null,
    newValue: 'PENDING',
    txHash
  });
  
  return {
    reportId: report.id,
    txHash,
    contractReportId,
    status: report.status,
    evidenceCID
  };
};

/**
 * Get report status
 * @param {string} reportId - Report UUID
 * @returns {Promise<Object>}
 */
export const getReportStatus = async (reportId) => {
  const report = await Report.findByPk(reportId);
  
  if (!report) {
    throw new Error('Report not found');
  }
  
  return {
    reportId: report.id,
    status: report.status,
    riskLevel: report.riskLevel,
    priority: report.priority,
    lastUpdated: report.updatedAt,
    txHash: report.txHash
  };
};

/**
 * Verify report on blockchain
 * @param {string} reportId - Report UUID
 * @returns {Promise<Object>}
 */
export const verifyReportOnChain = async (reportId) => {
  const report = await Report.findByPk(reportId);
  
  if (!report) {
    throw new Error('Report not found');
  }
  
  const chainData = await blockchainService.getReportFromChain(report.contractReportId, report.network);
  const txStatus = await blockchainService.getTransactionStatus(report.txHash, report.network);
  
  return {
    contractReportId: chainData.id,
    url: chainData.url,
    status: STATUS_LABELS[chainData.status],
    riskLevel: chainData.riskLevel,
    priority: chainData.priority,
    txHash: report.txHash,
    blockNumber: txStatus.blockNumber,
    timestamp: chainData.timestamp,
    chainVerified: true
  };
};
