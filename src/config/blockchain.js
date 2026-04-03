import { ethers } from 'ethers';
import env from './env.js';

const CONTRACT_ABI = [
  'function submitReport(string category, string victimName, string victimContact, string incidentDate, string incidentTime, string platform, string suspectName, string suspectContact, string country, string matter, string evidenceCID, uint8 riskLevel, uint8 priority) returns (uint256)',
  'function updateStatus(uint256 reportId, uint8 newStatus, string note)',
  'function updateRiskLevel(uint256 reportId, uint8 newRiskLevel)',
  'function updatePriority(uint256 reportId, uint8 newPriority)',
  'function getReport(uint256 reportId) view returns (tuple(uint256 id, string category, string victimName, string victimContact, string incidentDate, string incidentTime, string platform, string suspectName, string suspectContact, string country, string matter, string evidenceCID, uint8 status, uint8 riskLevel, uint8 priority, uint256 timestamp))',
  'function getReportCount() view returns (uint256)',
  'event ReportSubmitted(uint256 indexed reportId, string category, string platform, string country, uint8 riskLevel, uint256 timestamp)',
  'event StatusUpdated(uint256 indexed reportId, uint8 oldStatus, uint8 newStatus, address indexed updatedBy, uint256 timestamp)',
  'event RiskLevelUpdated(uint256 indexed reportId, uint8 newRiskLevel, address indexed updatedBy)',
  'event PriorityUpdated(uint256 indexed reportId, uint8 newPriority, address indexed updatedBy)'
];

const networks = {
  SEPOLIA: {
    provider: new ethers.JsonRpcProvider(env.blockchain.sepolia.rpcUrl),
    contractAddress: env.blockchain.sepolia.contractAddress
  }
};

if (env.blockchain.ganache.rpcUrl && env.blockchain.ganache.contractAddress) {
  networks.GANACHE = {
    provider: new ethers.JsonRpcProvider(env.blockchain.ganache.rpcUrl),
    contractAddress: env.blockchain.ganache.contractAddress
  };
}

if (env.blockchain.hyperevm.rpcUrl && env.blockchain.hyperevm.contractAddress) {
  networks.HYPEREVM = {
    provider: new ethers.JsonRpcProvider(env.blockchain.hyperevm.rpcUrl),
    contractAddress: env.blockchain.hyperevm.contractAddress
  };
}

if (env.blockchain.arb.rpcUrl && env.blockchain.arb.contractAddress) {
  networks.ARB = {
    provider: new ethers.JsonRpcProvider(env.blockchain.arb.rpcUrl),
    contractAddress: env.blockchain.arb.contractAddress
  };
}

if (env.blockchain.bsc.rpcUrl && env.blockchain.bsc.contractAddress) {
  networks.BSC = {
    provider: new ethers.JsonRpcProvider(env.blockchain.bsc.rpcUrl),
    contractAddress: env.blockchain.bsc.contractAddress
  };
}

const wallet = new ethers.Wallet(env.blockchain.backendPrivateKey);

export const getContract = (network = 'SEPOLIA') => {
  const networkConfig = networks[network];
  if (!networkConfig) {
    throw new Error(`Network ${network} not configured`);
  }
  
  const signer = wallet.connect(networkConfig.provider);
  return new ethers.Contract(networkConfig.contractAddress, CONTRACT_ABI, signer);
};

export const getProvider = (network = 'SEPOLIA') => {
  const networkConfig = networks[network];
  if (!networkConfig) {
    throw new Error(`Network ${network} not configured`);
  }
  return networkConfig.provider;
};

export const testBlockchainConnection = async () => {
  try {
    const provider = getProvider('SEPOLIA');
    const blockNumber = await provider.getBlockNumber();
    console.log(`✓ Blockchain connected (Sepolia block: ${blockNumber})`);
  } catch (error) {
    console.error('✗ Unable to connect to blockchain:', error.message);
    throw error;
  }
};

export { CONTRACT_ABI };
