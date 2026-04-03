import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const AuditLog = sequelize.define('AuditLog', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  reportId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'reports',
      key: 'id'
    }
  },
  action: {
    type: DataTypes.STRING,
    allowNull: false
  },
  authorityWallet: {
    type: DataTypes.STRING,
    allowNull: true,
    references: {
      model: 'authorities',
      key: 'walletAddress'
    }
  },
  previousValue: {
    type: DataTypes.STRING,
    allowNull: true
  },
  newValue: {
    type: DataTypes.STRING,
    allowNull: true
  },
  txHash: {
    type: DataTypes.STRING,
    allowNull: true
  }
}, {
  tableName: 'audit_logs',
  timestamps: true,
  updatedAt: false,
  indexes: [
    { fields: ['reportId'] },
    { fields: ['authorityWallet'] },
    { fields: ['action'] },
    { fields: ['createdAt'] }
  ]
});

export default AuditLog;
