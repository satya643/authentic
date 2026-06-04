const { Deal, sequelize } = require('../models');
const { Op } = require('sequelize');

const dealRepository = {
  async create(dealData) {
    return Deal.create(dealData);
  },

  async findById(id) {
    return Deal.findOne({
      where: { id, deletedAt: null }
    });
  },

  async findByIdWithStats(id) {
    return Deal.findOne({
      where: { id, deletedAt: null },
      attributes: {
        include: [
          [sequelize.literal('(SELECT COUNT(*) FROM interests WHERE "dealId" = "Deal"."id")'), 'totalInterested'],
          [sequelize.literal('(SELECT COUNT(*) FROM investments WHERE "dealId" = "Deal"."id")'), 'totalInvested'],
          [sequelize.literal('(SELECT COALESCE(SUM(amount), 0) FROM investments WHERE "dealId" = "Deal"."id")'), 'totalInvestedAmount']
        ]
      }
    });
  },

  async findAll(filters = {}, options = {}) {
    const { limit = 20, offset = 0, order = [['createdAt', 'DESC']], attributes } = options;
    const where = { deletedAt: null, status: 'open' };

    // Apply filters
    if (filters.industry) {
      where.industry = filters.industry;
    }
    if (filters.riskLevel) {
      where.riskLevel = filters.riskLevel;
    }
    if (filters.minROI || filters.maxROI) {
      where.expectedROI = {};
      if (filters.minROI) where.expectedROI[Op.gte] = parseFloat(filters.minROI);
      if (filters.maxROI) where.expectedROI[Op.lte] = parseFloat(filters.maxROI);
    }
    if (filters.minInvestment || filters.maxInvestment) {
      where.minInvestment = {};
      if (filters.minInvestment) where.minInvestment[Op.gte] = parseFloat(filters.minInvestment);
      if (filters.maxInvestment) where.minInvestment[Op.lte] = parseFloat(filters.maxInvestment);
    }
    if (filters.status) {
      where.status = filters.status;
    }

    // Handle sorting
    let sortOrder = [['createdAt', 'DESC']];
    if (filters.sortBy === 'roi') {
      sortOrder = [['expectedROI', filters.order === 'asc' ? 'ASC' : 'DESC']];
    } else if (filters.sortBy === 'popularity') {
      sortOrder = [['currentRaisedAmount', filters.order === 'asc' ? 'ASC' : 'DESC']];
    } else if (filters.sortBy === 'closingDate') {
      sortOrder = [['closingDate', filters.order === 'asc' ? 'ASC' : 'DESC']];
    }

    const select = attributes || { exclude: ['deletedAt'] };

    return Deal.findAndCountAll({
      where,
      limit,
      offset,
      order: sortOrder,
      attributes: select,
      subQuery: false
    });
  },

  async findByCorporateId(corporateId, options = {}) {
    const { limit = 20, offset = 0 } = options;
    return Deal.findAndCountAll({
      where: { corporateId, deletedAt: null },
      limit,
      offset,
      order: [['createdAt', 'DESC']]
    });
  },

  async update(id, dealData) {
    const deal = await this.findById(id);
    if (!deal) return null;
    await Deal.update(dealData, { where: { id } });
    return this.findById(id);
  },

  async softDelete(id) {
    return Deal.update({ deletedAt: new Date() }, { where: { id } });
  },

  async updateStatus(id, status) {
    return Deal.update({ status }, { where: { id } });
  },

  async updateRaisedAmount(id, amount) {
    return Deal.update(
      { currentRaisedAmount: amount },
      { where: { id }, returning: true }
    );
  },

  async findDealWithLock(id) {
    return sequelize.query(
      'SELECT * FROM deals WHERE id = $1 AND "deletedAt" IS NULL FOR UPDATE',
      {
        bind: [id],
        type: sequelize.QueryTypes.SELECT,
        raw: true
      }
    );
  },

  async getClosedDeals() {
    const now = new Date();
    return Deal.findAll({
      where: {
        deletedAt: null,
        status: { [Op.ne]: 'closed' },
        [Op.or]: [
          { closingDate: { [Op.lt]: now } },
          sequelize.where(
            sequelize.literal('current_raised_amount >= target_amount'),
            Op.eq,
            true
          )
        ]
      }
    });
  }
};

module.exports = dealRepository;
