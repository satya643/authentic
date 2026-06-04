const investmentRepository = require('../repositories/investmentRepository');
const interestRepository = require('../repositories/interestRepository');
const dealRepository = require('../repositories/dealRepository');
const dealService = require('./dealService');
const { cacheDeletePattern } = require('../config/cache');

const investmentService = {
  async expressInterest(dealId, investorId, amount = null) {
    const deal = await dealRepository.findById(dealId);
    if (!deal) {
      throw { statusCode: 404, error: 'NotFound', message: 'Deal not found' };
    }

    if (deal.status === 'closed') {
      throw { statusCode: 400, error: 'BadRequest', message: 'Cannot express interest in closed deal' };
    }

    // Check if already invested
    const hasInvested = await interestRepository.hasInvested(dealId, investorId);
    if (hasInvested) {
      throw { statusCode: 409, error: 'ConflictError', message: 'You have already invested in this deal' };
    }

    // Check if already expressed interest
    const existingInterest = await interestRepository.findByDealAndInvestor(dealId, investorId);
    if (existingInterest) {
      throw { statusCode: 409, error: 'ConflictError', message: 'You have already expressed interest in this deal' };
    }

    const interest = await interestRepository.create({
      dealId,
      investorId,
      amount
    });

    await cacheDeletePattern('deals:*');
    return interest;
  },

  async invest(dealId, investorId, amount) {
    const deal = await dealRepository.findById(dealId);
    if (!deal) {
      throw { statusCode: 404, error: 'NotFound', message: 'Deal not found' };
    }

    // Validate amount
    amount = parseFloat(amount);
    if (amount < parseFloat(deal.minInvestment)) {
      throw { statusCode: 400, error: 'BadRequest', message: `Minimum investment is ${deal.minInvestment}` };
    }
    if (amount > parseFloat(deal.maxInvestment)) {
      throw { statusCode: 400, error: 'BadRequest', message: `Maximum investment is ${deal.maxInvestment}` };
    }

    if (deal.status === 'closed') {
      throw { statusCode: 400, error: 'BadRequest', message: 'Deal is closed' };
    }

    // Check if already invested
    const existingInvestment = await investmentRepository.findByDealAndInvestor(dealId, investorId);
    if (existingInvestment) {
      throw { statusCode: 409, error: 'ConflictError', message: 'You have already invested in this deal' };
    }

    // Use transaction to handle concurrency
    const investment = await investmentRepository.investWithTransaction(dealId, investorId, amount);

    // Auto-update deal status
    await dealService.autoUpdateDealStatus(dealId);

    // Invalidate caches
    await cacheDeletePattern('deals:*');

    return investment;
  },

  async getInvestmentsByDeal(dealId, options = {}) {
    return investmentRepository.findByDealId(dealId, options);
  },

  async getInvestmentsByInvestor(investorId, options = {}) {
    return investmentRepository.findByInvestorId(investorId, options);
  }
};

module.exports = investmentService;
