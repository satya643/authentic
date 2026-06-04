const dealRepository = require('../repositories/dealRepository');
const investmentRepository = require('../repositories/investmentRepository');
const interestRepository = require('../repositories/interestRepository');
const userRepository = require('../repositories/userRepository');
const { sequelize } = require('../models');

const analyticsService = {
  async getDealAnalytics(dealId) {
    const deal = await dealRepository.findById(dealId);
    if (!deal) {
      throw { statusCode: 404, error: 'NotFound', message: 'Deal not found' };
    }

    const totalInterested = await interestRepository.countByDealId(dealId);
    const investments = await investmentRepository.findByDealId(dealId, { limit: 1000 });
    
    const totalInvested = investments.rows.length;
    const totalAmount = investments.rows.reduce((sum, inv) => sum + parseFloat(inv.amount), 0);

    const conversionRate = totalInterested > 0 ? (totalInvested / totalInterested * 100).toFixed(2) : 0;
    const percentFilled = (parseFloat(deal.currentRaisedAmount) / parseFloat(deal.targetAmount) * 100).toFixed(2);

    return {
      dealId,
      totalInterested,
      totalInvested,
      totalAmountInvested: totalAmount,
      conversionRate: parseFloat(conversionRate),
      percentFilled: parseFloat(percentFilled),
      targetAmount: deal.targetAmount,
      currentRaisedAmount: deal.currentRaisedAmount
    };
  },

  async getTrends(interval = 'daily') {
    const dateFormat = interval === 'weekly' ? "DATE_TRUNC('week', \"createdAt\")" : "DATE_TRUNC('day', \"createdAt\")";
    
    const trends = await sequelize.query(
      `
      SELECT 
        ${dateFormat} as date,
        COUNT(*) as count,
        SUM(amount) as totalAmount
      FROM investments
      WHERE status = 'confirmed'
      GROUP BY ${dateFormat}
      ORDER BY date DESC
      LIMIT 30
      `,
      { type: sequelize.QueryTypes.SELECT }
    );

    return trends.map(trend => ({
      date: trend.date,
      count: parseInt(trend.count),
      totalAmount: parseFloat(trend.totalAmount || 0)
    }));
  },

  async getOverview() {
    const totalDealsResult = await sequelize.query(
      'SELECT COUNT(*) as count FROM deals WHERE "deletedAt" IS NULL',
      { type: sequelize.QueryTypes.SELECT }
    );

    const totalInvestorsResult = await sequelize.query(
      'SELECT COUNT(DISTINCT "investorId") as count FROM investments WHERE status = \'confirmed\'',
      { type: sequelize.QueryTypes.SELECT }
    );

    const totalRaisedResult = await sequelize.query(
      'SELECT SUM(amount) as total FROM investments WHERE status = \'confirmed\'',
      { type: sequelize.QueryTypes.SELECT }
    );

    const avgROIResult = await sequelize.query(
      'SELECT AVG("expectedROI") as avg FROM deals WHERE "deletedAt" IS NULL',
      { type: sequelize.QueryTypes.SELECT }
    );

    return {
      totalDeals: parseInt(totalDealsResult[0]?.count || 0),
      totalInvestors: parseInt(totalInvestorsResult[0]?.count || 0),
      totalAmountRaised: parseFloat(totalRaisedResult[0]?.total || 0),
      avgROI: parseFloat(avgROIResult[0]?.avg || 0)
    };
  }
};

module.exports = analyticsService;
