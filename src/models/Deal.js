const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Deal = sequelize.define('Deal', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  corporateId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    },
    onDelete: 'CASCADE'
  },
  companyName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  industry: {
    type: DataTypes.STRING,
    allowNull: false
  },
  investmentRequired: {
    type: DataTypes.DECIMAL(18, 2),
    allowNull: false
  },
  expectedROI: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: false,
    validate: {
      min: 0,
      max: 1000
    }
  },
  riskLevel: {
    type: DataTypes.ENUM('low', 'medium', 'high'),
    allowNull: false,
    defaultValue: 'medium'
  },
  riskScore: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0
  },
  status: {
    type: DataTypes.ENUM('open', 'partially_filled', 'closed'),
    allowNull: false,
    defaultValue: 'open'
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  minInvestment: {
    type: DataTypes.DECIMAL(18, 2),
    allowNull: false
  },
  maxInvestment: {
    type: DataTypes.DECIMAL(18, 2),
    allowNull: false
  },
  targetAmount: {
    type: DataTypes.DECIMAL(18, 2),
    allowNull: false
  },
  currentRaisedAmount: {
    type: DataTypes.DECIMAL(18, 2),
    allowNull: false,
    defaultValue: 0
  },
  closingDate: {
    type: DataTypes.DATE,
    allowNull: false
  },
  tags: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: []
  },
  deletedAt: {
    type: DataTypes.DATE,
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
  tableName: 'deals',
  timestamps: true,
  paranoid: false,
  scopes: {
    active: {
      where: { deletedAt: null }
    }
  }
});

// Calculate risk score
Deal.calculateRiskScore = (riskLevel, expectedROI) => {
  let riskBaseScore = 0;
  if (riskLevel === 'high') riskBaseScore = 70;
  else if (riskLevel === 'medium') riskBaseScore = 40;
  else riskBaseScore = 20;
  
  const roiPenalty = Math.min(30, (1 - expectedROI / 100) * 30);
  return Math.min(100, Math.round(riskBaseScore + roiPenalty));
};

module.exports = Deal;
