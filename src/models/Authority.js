import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Authority = sequelize.define('Authority', {
  walletAddress: {
    type: DataTypes.STRING,
    primaryKey: true,
    allowNull: false,
    validate: {
      is: /^0x[a-fA-F0-9]{40}$/
    }
  },
  role: {
    type: DataTypes.ENUM('ADMIN', 'AUTHORITY'),
    defaultValue: 'AUTHORITY',
    allowNull: false
  },
  jurisdiction: {
    type: DataTypes.STRING,
    allowNull: true
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    allowNull: false
  },
  lastLogin: {
    type: DataTypes.DATE,
    allowNull: true
  }
}, {
  tableName: 'authorities',
  timestamps: true,
  indexes: [
    { fields: ['role'] },
    { fields: ['isActive'] }
  ]
});

export default Authority;
