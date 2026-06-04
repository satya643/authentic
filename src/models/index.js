const User = require('./User');
const RefreshToken = require('./RefreshToken');
const Deal = require('./Deal');
const Investment = require('./Investment');
const Interest = require('./Interest');
const InvestorPreference = require('./InvestorPreference');

// Associations
User.hasMany(Deal, { foreignKey: 'corporateId', as: 'deals' });
Deal.belongsTo(User, { foreignKey: 'corporateId', as: 'corporate' });

User.hasMany(Investment, { foreignKey: 'investorId', as: 'investments' });
Investment.belongsTo(User, { foreignKey: 'investorId', as: 'investor' });

Deal.hasMany(Investment, { foreignKey: 'dealId', as: 'investments' });
Investment.belongsTo(Deal, { foreignKey: 'dealId', as: 'deal' });

User.hasMany(Interest, { foreignKey: 'investorId', as: 'interests' });
Interest.belongsTo(User, { foreignKey: 'investorId', as: 'investor' });

Deal.hasMany(Interest, { foreignKey: 'dealId', as: 'interests' });
Interest.belongsTo(Deal, { foreignKey: 'dealId', as: 'deal' });

User.hasOne(InvestorPreference, { foreignKey: 'userId', as: 'preference' });
InvestorPreference.belongsTo(User, { foreignKey: 'userId', as: 'user' });

User.hasMany(RefreshToken, { foreignKey: 'userId', as: 'refreshTokens' });
RefreshToken.belongsTo(User, { foreignKey: 'userId', as: 'user' });

module.exports = {
  User,
  RefreshToken,
  Deal,
  Investment,
  Interest,
  InvestorPreference
};
