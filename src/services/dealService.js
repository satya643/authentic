const dealRepository = require('../repositories/dealRepository');
const Deal = require('../models/Deal');
const { cacheDelete, cacheDeletePattern } = require('../config/cache');

const dealService = {
  async createDeal(corporateId, dealData) {
    const riskScore = Deal.calculateRiskScore(dealData.riskLevel, dealData.expectedROI);
    
    const deal = await dealRepository.create({
      ...dealData,
      corporateId,
      riskScore,
      currentRaisedAmount: 0,
      status: 'open'
    });

    await cacheDeletePattern('deals:*');
    return deal;
  },

  async getDealById(id) {
    const deal = await dealRepository.findByIdWithStats(id);
    if (!deal) {
      throw { statusCode: 404, error: 'NotFound', message: 'Deal not found' };
    }
    return deal;
  },

  async getDeals(filters = {}, options = {}) {
    return dealRepository.findAll(filters, options);
  },

  async updateDeal(id, corporateId, dealData) {
    const deal = await dealRepository.findById(id);
    if (!deal) {
      throw { statusCode: 404, error: 'NotFound', message: 'Deal not found' };
    }

    if (deal.corporateId !== corporateId) {
      throw { statusCode: 403, error: 'Forbidden', message: 'Not authorized to update this deal' };
    }

    if (deal.status === 'closed') {
      throw { statusCode: 400, error: 'BadRequest', message: 'Cannot update closed deal' };
    }

    // Recalculate risk score if riskLevel or expectedROI changes
    if (dealData.riskLevel || dealData.expectedROI) {
      dealData.riskScore = Deal.calculateRiskScore(
        dealData.riskLevel || deal.riskLevel,
        dealData.expectedROI || deal.expectedROI
      );
    }

    const updated = await dealRepository.update(id, dealData);
    await cacheDeletePattern('deals:*');
    return updated;
  },

  async deleteDeal(id, corporateId) {
    const deal = await dealRepository.findById(id);
    if (!deal) {
      throw { statusCode: 404, error: 'NotFound', message: 'Deal not found' };
    }

    if (deal.corporateId !== corporateId) {
      throw { statusCode: 403, error: 'Forbidden', message: 'Not authorized to delete this deal' };
    }

    await dealRepository.softDelete(id);
    await cacheDeletePattern('deals:*');
  },

  async autoUpdateDealStatus(dealId) {
    const deal = await dealRepository.findById(dealId);
    if (!deal) return;

    let newStatus = deal.status;
    const now = new Date();

    if (parseFloat(deal.currentRaisedAmount) >= parseFloat(deal.targetAmount)) {
      newStatus = 'closed';
    } else if (new Date(deal.closingDate) < now) {
      newStatus = 'closed';
    } else if (parseFloat(deal.currentRaisedAmount) > 0) {
      newStatus = 'partially_filled';
    } else {
      newStatus = 'open';
    }

    if (newStatus !== deal.status) {
      await dealRepository.updateStatus(dealId, newStatus);
    }
  },

  async getCorporateDeals(corporateId, options = {}) {
    return dealRepository.findByCorporateId(corporateId, options);
  }
};

module.exports = dealService;
