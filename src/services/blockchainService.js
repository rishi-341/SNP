import { ethers } from 'ethers';
import { getContract, getProvider } from '../config/blockchain.js';
import { STATUS, RISK, PRIORITY } from '../utils/constants.js';

export class GuardianBlockchainError extends Error {
  constructor(message, txHash = null) {
    super(message);
    this.name = 'GuardianBlockchainError';
    this.txHash = txHash;
  }
}

/**
 * Submit report to blockchain
 * @param {Object} reportData - Complete report data
 * @param {string} network - Blockchain network
 * @returns {Promise<{txHash: string, contractReportId: string}>}
 */
export const submitReport = async (reportData, network = 'SEPOLIA') => {
  try {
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
      evidenceCID,
      riskLevel,
      priority
    } = reportData;
    
    const contract = getContract(network);
    const tx = await contract.submitReport(
      category,
      victimName || 'None',
      victimContact || 'None',
      incidentDate,
      incidentTime,
      platform,
      suspectName,
      suspectContact,
      country,
      matter,
      evidenceCID || 'None',
      riskLevel,
      priority
    );
    const receipt = await tx.wait();
    
    const event = receipt.logs
      .map(log => {
        try {
          return contract.interface.parseLog(log);
        } catch {
          return null;
        }
      })
      .find(e => e && e.name === 'ReportSubmitted');
    
    if (!event) {
      throw new Error('ReportSubmitted event not found in transaction');
    }
    
    return {
      txHash: receipt.hash,
      contractReportId: event.args.reportId.toString()
    };
  } catch (error) {
    throw new GuardianBlockchainError(`Failed to submit report: ${error.message}`);
  }
};

/**
 * Update report status on blockchain
 * @param {string} contractReportId - Contract report ID
 * @param {number} newStatus - New status (0-5)
 * @param {string} note - Status update note
 * @param {string} network - Blockchain network
 * @returns {Promise<{txHash: string}>}
 */
export const updateStatus = async (contractReportId, newStatus, note, network = 'SEPOLIA') => {
  try {
    const contract = getContract(network);
    const tx = await contract.updateStatus(contractReportId, newStatus, note || '');
    const receipt = await tx.wait();
    
    return { txHash: receipt.hash };
  } catch (error) {
    throw new GuardianBlockchainError(`Failed to update status: ${error.message}`);
  }
};

/**
 * Update risk level on blockchain
 * @param {string} contractReportId - Contract report ID
 * @param {number} newRiskLevel - New risk level (0-3)
 * @param {string} network - Blockchain network
 * @returns {Promise<{txHash: string}>}
 */
export const updateRiskLevel = async (contractReportId, newRiskLevel, network = 'SEPOLIA') => {
  try {
    const contract = getContract(network);
    const tx = await contract.updateRiskLevel(contractReportId, newRiskLevel);
    const receipt = await tx.wait();
    
    return { txHash: receipt.hash };
  } catch (error) {
    throw new GuardianBlockchainError(`Failed to update risk level: ${error.message}`);
  }
};

/**
 * Update priority on blockchain
 * @param {string} contractReportId - Contract report ID
 * @param {number} newPriority - New priority (0-3)
 * @param {string} network - Blockchain network
 * @returns {Promise<{txHash: string}>}
 */
export const updatePriority = async (contractReportId, newPriority, network = 'SEPOLIA') => {
  try {
    const contract = getContract(network);
    const tx = await contract.updatePriority(contractReportId, newPriority);
    const receipt = await tx.wait();
    
    return { txHash: receipt.hash };
  } catch (error) {
    throw new GuardianBlockchainError(`Failed to update priority: ${error.message}`);
  }
};

/**
 * Get report from blockchain
 * @param {string} contractReportId - Contract report ID
 * @param {string} network - Blockchain network
 * @returns {Promise<Object>}
 */
export const getReportFromChain = async (contractReportId, network = 'SEPOLIA') => {
  try {
    const contract = getContract(network);
    const report = await contract.getReport(contractReportId);
    
    return {
      id: report.id.toString(),
      category: report.category,
      victimName: report.victimName === 'None' ? null : report.victimName,
      victimContact: report.victimContact === 'None' ? null : report.victimContact,
      incidentDate: report.incidentDate,
      incidentTime: report.incidentTime,
      platform: report.platform,
      suspectName: report.suspectName,
      suspectContact: report.suspectContact,
      country: report.country,
      matter: report.matter,
      evidenceCID: report.evidenceCID === 'None' ? null : report.evidenceCID,
      status: Number(report.status),
      riskLevel: Number(report.riskLevel),
      priority: Number(report.priority),
      timestamp: Number(report.timestamp)
    };
  } catch (error) {
    throw new GuardianBlockchainError(`Failed to get report from chain: ${error.message}`);
  }
};

/**
 * Get transaction status
 * @param {string} txHash - Transaction hash
 * @param {string} network - Blockchain network
 * @returns {Promise<{confirmed: boolean, blockNumber: number, gasUsed: string}>}
 */
export const getTransactionStatus = async (txHash, network = 'SEPOLIA') => {
  try {
    const provider = getProvider(network);
    const receipt = await provider.getTransactionReceipt(txHash);
    
    if (!receipt) {
      return { confirmed: false, blockNumber: null, gasUsed: null };
    }
    
    return {
      confirmed: receipt.status === 1,
      blockNumber: receipt.blockNumber,
      gasUsed: receipt.gasUsed.toString()
    };
  } catch (error) {
    throw new GuardianBlockchainError(`Failed to get transaction status: ${error.message}`);
  }
};

/**
 * Listen for blockchain events and sync database
 * @param {Function} onReportSubmitted - Callback for ReportSubmitted event
 * @param {Function} onStatusUpdated - Callback for StatusUpdated event
 * @param {Function} onRiskLevelUpdated - Callback for RiskLevelUpdated event
 * @param {Function} onPriorityUpdated - Callback for PriorityUpdated event
 * @param {string} network - Blockchain network
 */
export const listenForEvents = (callbacks, network = 'SEPOLIA') => {
  const contract = getContract(network);
  
  if (callbacks.onReportSubmitted) {
    contract.on('ReportSubmitted', callbacks.onReportSubmitted);
  }
  
  if (callbacks.onStatusUpdated) {
    contract.on('StatusUpdated', callbacks.onStatusUpdated);
  }
  
  if (callbacks.onRiskLevelUpdated) {
    contract.on('RiskLevelUpdated', callbacks.onRiskLevelUpdated);
  }
  
  if (callbacks.onPriorityUpdated) {
    contract.on('PriorityUpdated', callbacks.onPriorityUpdated);
  }
  
  console.log(`✓ Listening for blockchain events on ${network}`);
};
