import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const StatusUpdate = sequelize.define('StatusUpdate', {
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
  fromStatus: {
    type: DataTypes.STRING,
    allowNull: false
  },
  toStatus: {
    type: DataTypes.STRING,
    allowNull: false
  },
  txHash: {
    type: DataTypes.STRING,
    allowNull: false
  },
  authorityWallet: {
    type: DataTypes.STRING,
    allowNull: false,
    references: {
      model: 'authorities',
      key: 'walletAddress'
    }
  },
  note: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'status_updates',
  timestamps: true,
  updatedAt: false,
  indexes: [
    { fields: ['reportId'] },
    { fields: ['authorityWallet'] },
    { fields: ['createdAt'] }
  ]
});

export default StatusUpdate;
