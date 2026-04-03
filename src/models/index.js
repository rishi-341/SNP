import Report from './Report.js';
import Authority from './Authority.js';
import AuditLog from './AuditLog.js';
import StatusUpdate from './StatusUpdate.js';

Report.hasMany(AuditLog, { foreignKey: 'reportId', as: 'auditLogs' });
AuditLog.belongsTo(Report, { foreignKey: 'reportId' });

Report.hasMany(StatusUpdate, { foreignKey: 'reportId', as: 'statusUpdates' });
StatusUpdate.belongsTo(Report, { foreignKey: 'reportId' });

Authority.hasMany(AuditLog, { foreignKey: 'authorityWallet', as: 'auditLogs' });
AuditLog.belongsTo(Authority, { foreignKey: 'authorityWallet' });

Authority.hasMany(StatusUpdate, { foreignKey: 'authorityWallet', as: 'statusUpdates' });
StatusUpdate.belongsTo(Authority, { foreignKey: 'authorityWallet' });

export const syncDatabase = async (force = false) => {
  await Report.sync({ force });
  await Authority.sync({ force });
  await AuditLog.sync({ force });
  await StatusUpdate.sync({ force });
  console.log('✓ Database models synchronized');
};

export { Report, Authority, AuditLog, StatusUpdate };
