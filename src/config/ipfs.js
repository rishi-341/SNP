import { create } from 'kubo-rpc-client';
import env from './env.js';

const ipfsClient = create({ url: env.ipfs.apiUrl });

export const testIPFSConnection = async () => {
  try {
    const version = await ipfsClient.version();
    console.log(`✓ IPFS node connected (version: ${version.version})`);
  } catch (error) {
    console.error('✗ Unable to connect to IPFS node:', error.message);
    throw error;
  }
};

export default ipfsClient;
