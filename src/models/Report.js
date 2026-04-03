import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';
import { STATUS_LABELS, RISK_LABELS, PRIORITY_LABELS, CATEGORY, NETWORK } from '../utils/constants.js';

const Report = sequelize.define('Report', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  txHash: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  contractReportId: {
    type: DataTypes.BIGINT,
    allowNull: false
  },
  reportedUrl: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  category: {
    type: DataTypes.ENUM(...CATEGORY),
    allowNull: false
  },
  evidenceCID: {
    type: DataTypes.STRING,
    allowNull: true
  },
  status: {
    type: DataTypes.ENUM(...STATUS_LABELS),
    defaultValue: 'PENDING',
    allowNull: false
  },
  riskLevel: {
    type: DataTypes.ENUM(...RISK_LABELS),
    defaultValue: 'LOW',
    allowNull: false
  },
  priority: {
    type: DataTypes.ENUM(...PRIORITY_LABELS),
    defaultValue: 'P4',
    allowNull: false
  },
  network: {
    type: DataTypes.ENUM(...NETWORK),
    defaultValue: 'SEPOLIA',
    allowNull: false
  }
}, {
  tableName: 'reports',
  timestamps: true,
  indexes: [
    { fields: ['txHash'] },
    { fields: ['contractReportId'] },
    { fields: ['status'] },
    { fields: ['riskLevel'] },
    { fields: ['priority'] },
    { fields: ['category'] },
    { fields: ['createdAt'] }
  ]
});

export default Report;
