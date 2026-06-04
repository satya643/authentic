const { Investment, sequelize, Deal } = require('../models');

const investmentRepository = {
  async create(investmentData) {
    return Investment.create(investmentData);
  },

  async findById(id) {
    return Investment.findByPk(id);
  },

  async findByDealAndInvestor(dealId, investorId) {
    return Investment.findOne({
      where: { dealId, investorId }
    });
  },

  async findByDealId(dealId, options = {}) {
    const { limit = 20, offset = 0 } = options;
    return Investment.findAndCountAll({
      where: { dealId },
      limit,
      offset,
      order: [['createdAt', 'DESC']]
    });
  },

  async findByInvestorId(investorId, options = {}) {
    const { limit = 20, offset = 0 } = options;
    return Investment.findAndCountAll({
      where: { investorId },
      include: [{ model: Deal, as: 'deal' }],
      limit,
      offset,
      order: [['createdAt', 'DESC']]
    });
  },

  async sumByDealId(dealId) {
    const result = await Investment.findOne({
      attributes: [[sequelize.fn('SUM', sequelize.col('amount')), 'total']],
      where: { dealId, status: 'confirmed' },
      raw: true
    });
    return result?.total || 0;
  },

  async countByDealId(dealId) {
    return Investment.count({
      where: { dealId, status: 'confirmed' }
    });
  },

  async investWithTransaction(dealId, investorId, amount) {
    const transaction = await sequelize.transaction();
    try {
      // Lock the deal row
      const deal = await Deal.findByPk(dealId, { 
        lock: transaction.LOCK.UPDATE,
        transaction 
      });

      if (!deal) {
        throw { statusCode: 404, error: 'NotFound', message: 'Deal not found' };
      }

      if (deal.status === 'closed') {
        throw { statusCode: 400, error: 'BadRequest', message: 'Deal is closed' };
      }

      const newRaisedAmount = parseFloat(deal.currentRaisedAmount) + parseFloat(amount);
      if (newRaisedAmount > parseFloat(deal.targetAmount)) {
        throw { statusCode: 409, error: 'ConflictError', message: 'Investment exceeds target amount' };
      }

      // Create investment
      const investment = await Investment.create(
        { dealId, investorId, amount, status: 'confirmed' },
        { transaction }
      );

      // Update deal's raised amount
      await deal.update(
        { currentRaisedAmount: newRaisedAmount },
        { transaction }
      );

      // Auto-update status if needed
      let newStatus = deal.status;
      if (newRaisedAmount >= deal.targetAmount) {
        newStatus = 'closed';
      } else if (newRaisedAmount > 0) {
        newStatus = 'partially_filled';
      }

      if (newStatus !== deal.status) {
        await deal.update({ status: newStatus }, { transaction });
      }

      await transaction.commit();
      return investment;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  },

  async update(id, data) {
    await Investment.update(data, { where: { id } });
    return this.findById(id);
  }
};

module.exports = investmentRepository;
