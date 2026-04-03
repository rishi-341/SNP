import crypto from 'crypto';
import { ethers } from 'ethers';

const nonceStore = new Map();

/**
 * Generate a nonce for wallet authentication
 * @param {string} walletAddress - Ethereum wallet address
 * @returns {{nonce: string, message: string, expiresIn: number}}
 */
export const generateNonce = (walletAddress) => {
  const nonce = crypto.randomUUID();
  const timestamp = new Date().toISOString();
  const message = `Sign in to Guardian\nNonce: ${nonce}\nTimestamp: ${timestamp}`;
  
  const expiresAt = Date.now() + 5 * 60 * 1000; // 5 minutes
  
  nonceStore.set(walletAddress.toLowerCase(), {
    nonce,
    message,
    expiresAt
  });
  
  setTimeout(() => {
    nonceStore.delete(walletAddress.toLowerCase());
  }, 5 * 60 * 1000);
  
  return {
    nonce,
    message,
    expiresIn: 300
  };
};

/**
 * Verify wallet signature
 * @param {string} walletAddress - Ethereum wallet address
 * @param {string} signature - Signed message
 * @returns {boolean}
 */
export const verifySignature = (walletAddress, signature) => {
  const stored = nonceStore.get(walletAddress.toLowerCase());
  
  if (!stored) {
    throw new Error('Nonce not found or expired');
  }
  
  if (Date.now() > stored.expiresAt) {
    nonceStore.delete(walletAddress.toLowerCase());
    throw new Error('Nonce expired');
  }
  
  try {
    const recoveredAddress = ethers.verifyMessage(stored.message, signature);
    
    if (recoveredAddress.toLowerCase() !== walletAddress.toLowerCase()) {
      throw new Error('Signature verification failed');
    }
    
    nonceStore.delete(walletAddress.toLowerCase());
    return true;
  } catch (error) {
    throw new Error(`Signature verification failed: ${error.message}`);
  }
};

/**
 * Generate anonymous report ID
 * @returns {string}
 */
export const generateAnonymousId = () => {
  return crypto.randomUUID();
};

/**
 * Checksum an Ethereum address
 * @param {string} address - Ethereum address
 * @returns {string}
 */
export const checksumAddress = (address) => {
  return ethers.getAddress(address);
};
