const { Interest, Investment } = require('../models');

const interestRepository = {
  async create(interestData) {
    return Interest.create(interestData);
  },

  async findById(id) {
    return Interest.findByPk(id);
  },

  async findByDealAndInvestor(dealId, investorId) {
    return Interest.findOne({
      where: { dealId, investorId }
    });
  },

  async findByDealId(dealId, options = {}) {
    const { limit = 20, offset = 0 } = options;
    return Interest.findAndCountAll({
      where: { dealId },
      limit,
      offset,
      order: [['createdAt', 'DESC']]
    });
  },

  async countByDealId(dealId) {
    return Interest.count({
      where: { dealId }
    });
  },

  async hasInvested(dealId, investorId) {
    const investment = await Investment.findOne({
      where: { dealId, investorId, status: 'confirmed' }
    });
    return !!investment;
  },

  async update(id, data) {
    await Interest.update(data, { where: { id } });
    return this.findById(id);
  },

  async delete(id) {
    return Interest.destroy({ where: { id } });
  }
};

module.exports = interestRepository;
