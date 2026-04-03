import app from './src/app.js';
import env from './src/config/env.js';
import { testConnection } from './src/config/database.js';
import { testIPFSConnection } from './src/config/ipfs.js';
import { testBlockchainConnection } from './src/config/blockchain.js';
import { syncDatabase } from './src/models/index.js';

const startServer = async () => {
  try {
    console.log('🚀 Starting Guardian Backend...\n');
    
    await testConnection();
    await testIPFSConnection();
    await testBlockchainConnection();
    
    await syncDatabase(false);
    
    const server = app.listen(env.port, () => {
      console.log(`\n✓ Server running on port ${env.port}`);
      console.log(`✓ Environment: ${env.nodeEnv}`);
      console.log(`✓ CORS origin: ${env.cors.origin}`);
      console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('Guardian Backend is ready to accept requests');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    });
    
    const gracefulShutdown = () => {
      console.log('\n⚠ Received shutdown signal, closing server gracefully...');
      server.close(() => {
        console.log('✓ Server closed');
        process.exit(0);
      });
      
      setTimeout(() => {
        console.error('✗ Forced shutdown after timeout');
        process.exit(1);
      }, 10000);
    };
    
    process.on('SIGTERM', gracefulShutdown);
    process.on('SIGINT', gracefulShutdown);
    
  } catch (error) {
    console.error('✗ Failed to start server:', error.message);
    process.exit(1);
  }
};

startServer();
