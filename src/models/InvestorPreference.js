const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const InvestorPreference = sequelize.define('InvestorPreference', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    unique: true,
    references: {
      model: 'users',
      key: 'id'
    },
    onDelete: 'CASCADE'
  },
  riskAppetite: {
    type: DataTypes.ENUM('low', 'medium', 'high'),
    allowNull: false,
    defaultValue: 'medium'
  },
  preferredIndustries: {
    type: DataTypes.JSON,
    allowNull: false,
    defaultValue: []
  },
  minBudget: {
    type: DataTypes.DECIMAL(18, 2),
    allowNull: true
  },
  maxBudget: {
    type: DataTypes.DECIMAL(18, 2),
    allowNull: true
  },
  createdAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  updatedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'investor_preferences',
  timestamps: true
});

module.exports = InvestorPreference;
