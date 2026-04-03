import dotenv from 'dotenv';

dotenv.config();

const requiredEnvVars = [
  'PORT',
  'DB_HOST',
  'DB_PORT',
  'DB_NAME',
  'DB_USER',
  'DB_PASSWORD',
  'IPFS_API_URL',
  'IPFS_GATEWAY_URL',
  'SEPOLIA_RPC_URL',
  'CONTRACT_ADDRESS_SEPOLIA',
  'BACKEND_PRIVATE_KEY',
  'JWT_SECRET',
  'CORS_ORIGIN'
];

for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    throw new Error(`Missing required environment variable: ${envVar}`);
  }
}

if (process.env.JWT_SECRET.length < 64) {
  throw new Error('JWT_SECRET must be at least 64 characters long');
}

export default {
  port: process.env.PORT || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  
  database: {
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT),
    name: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD
  },
  
  ipfs: {
    apiUrl: process.env.IPFS_API_URL,
    gatewayUrl: process.env.IPFS_GATEWAY_URL
  },
  
  blockchain: {
    sepolia: {
      rpcUrl: process.env.SEPOLIA_RPC_URL,
      contractAddress: process.env.CONTRACT_ADDRESS_SEPOLIA
    },
    ganache: {
      rpcUrl: process.env.GANACHE_RPC_URL,
      contractAddress: process.env.CONTRACT_ADDRESS_GANACHE
    },
    hyperevm: {
      rpcUrl: process.env.HYPEREVM_RPC_URL,
      contractAddress: process.env.CONTRACT_ADDRESS_HYPEREVM
    },
    arb: {
      rpcUrl: process.env.ARB_RPC_URL,
      contractAddress: process.env.CONTRACT_ADDRESS_ARB
    },
    bsc: {
      rpcUrl: process.env.BSC_RPC_URL,
      contractAddress: process.env.CONTRACT_ADDRESS_BSC
    },
    backendPrivateKey: process.env.BACKEND_PRIVATE_KEY
  },
  
  jwt: {
    secret: process.env.JWT_SECRET,
    accessExpiry: process.env.JWT_ACCESS_EXPIRY || '15m',
    refreshExpiry: process.env.JWT_REFRESH_EXPIRY || '2h'
  },
  
  cors: {
    origin: process.env.CORS_ORIGIN
  }
};
