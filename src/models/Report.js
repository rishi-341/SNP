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
  category: {
    type: DataTypes.ENUM(...CATEGORY),
    allowNull: false
  },
  victimName: {
    type: DataTypes.STRING,
    allowNull: true,
    defaultValue: null
  },
  victimContact: {
    type: DataTypes.STRING,
    allowNull: true,
    defaultValue: null
  },
  incidentDate: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  incidentTime: {
    type: DataTypes.TIME,
    allowNull: false
  },
  platform: {
    type: DataTypes.STRING,
    allowNull: false
  },
  suspectName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  suspectContact: {
    type: DataTypes.STRING,
    allowNull: false
  },
  country: {
    type: DataTypes.STRING,
    allowNull: false
  },
  matter: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  evidenceCID: {
    type: DataTypes.STRING,
    allowNull: true,
    defaultValue: null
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
    { fields: ['country'] },
    { fields: ['platform'] },
    { fields: ['incidentDate'] },
    { fields: ['createdAt'] }
  ]
});

export default Report;
