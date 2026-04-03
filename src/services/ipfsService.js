import ipfsClient from '../config/ipfs.js';
import env from '../config/env.js';

/**
 * Upload buffer to IPFS and return CID
 * @param {Buffer} buffer - File buffer
 * @returns {Promise<{cid: string, size: number, gateway: string}>}
 */
export const uploadToIPFS = async (buffer) => {
  try {
    const result = await ipfsClient.add(buffer, {
      pin: true,
      cidVersion: 1
    });
    
    return {
      cid: result.cid.toString(),
      size: result.size,
      gateway: `${env.ipfs.gatewayUrl}/ipfs/${result.cid.toString()}`
    };
  } catch (error) {
    throw new Error(`IPFS upload failed: ${error.message}`);
  }
};

/**
 * Check if CID exists on IPFS
 * @param {string} cid - IPFS CID
 * @returns {Promise<boolean>}
 */
export const verifyCID = async (cid) => {
  try {
    const stats = await ipfsClient.files.stat(`/ipfs/${cid}`);
    return !!stats;
  } catch (error) {
    return false;
  }
};

/**
 * Get IPFS gateway URL for a CID
 * @param {string} cid - IPFS CID
 * @returns {string}
 */
export const getGatewayUrl = (cid) => {
  return `${env.ipfs.gatewayUrl}/ipfs/${cid}`;
};
