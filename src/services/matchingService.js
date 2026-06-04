const dealRepository = require('../repositories/dealRepository');
const investmentRepository = require('../repositories/investmentRepository');
const interestRepository = require('../repositories/interestRepository');
const investorPreferenceRepository = require('../repositories/investorPreferenceRepository');
const { cacheGet, cacheSet } = require('../config/cache');
const { Op } = require('sequelize');
const Deal = require('../models/Deal');

const matchingService = {
  async getRecommendedDeals(investorId, options = {}) {
    const { limit = 20, offset = 0 } = options;
    const cacheKey = `deals:recommended:${investorId}`;

    // Check cache
    const cached = await cacheGet(cacheKey);
    if (cached) {
      return JSON.parse(cached);
    }

    const preference = await investorPreferenceRepository.findByUserId(investorId);
    if (!preference) {
      throw { statusCode: 404, error: 'NotFound', message: 'Investor profile not found' };
    }

    // Get all open deals
    const { rows: deals } = await dealRepository.findAll({ status: 'open' }, { limit: 1000 });

    // Get deals already invested in
    const investedDeals = await investmentRepository.findByInvestorId(investorId, { limit: 1000 });
    const investedDealIds = investedDeals.rows.map(inv => inv.dealId);

    // Calculate match score for each deal
    const scoredDeals = deals
      .filter(deal => !investedDealIds.includes(deal.id))
      .map(deal => {
        const matchScore = this.calculateMatchScore(deal, preference);
        return { ...deal.toJSON(), matchScore };
      })
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(offset, offset + limit);

    const result = {
      deals: scoredDeals,
      total: scoredDeals.length,
      offset,
      limit
    };

    // Cache for 5 minutes
    await cacheSet(cacheKey, result, 300);
    return result;
  },

  calculateMatchScore(deal, preference) {
    // 1. Risk Match (30%)
    let riskMatch = 0;
    if (preference.riskAppetite === deal.riskLevel) {
      riskMatch = 1;
    } else {
      // Adjacent levels get 0.5
      const riskLevels = ['low', 'medium', 'high'];
      const investorRiskIdx = riskLevels.indexOf(preference.riskAppetite);
      const dealRiskIdx = riskLevels.indexOf(deal.riskLevel);
      if (Math.abs(investorRiskIdx - dealRiskIdx) === 1) {
        riskMatch = 0.5;
      }
    }

    // 2. Industry Match (25%)
    const industryMatch = preference.preferredIndustries.includes(deal.industry) ? 1 : 0;

    // 3. Budget Match (20%)
    const minBudget = preference.minBudget || 0;
    const maxBudget = preference.maxBudget || Number.MAX_SAFE_INTEGER;
    const dealMin = parseFloat(deal.minInvestment);
    const dealMax = parseFloat(deal.maxInvestment);

    let budgetMatch = 0;
    if (dealMin <= maxBudget && dealMax >= minBudget) {
      budgetMatch = 1; // Perfect overlap
    } else if (dealMin <= maxBudget || dealMax >= minBudget) {
      budgetMatch = 0.5; // Partial overlap
    }

    // 4. ROI Score (15%) - normalize against max ROI in dataset
    const maxROI = 100; // Assume max reasonable ROI
    const roiScore = Math.min(1, parseFloat(deal.expectedROI) / maxROI);

    // 5. Popularity Score (10%) - normalize raised amount
    const targetAmount = parseFloat(deal.targetAmount);
    const raisedAmount = parseFloat(deal.currentRaisedAmount);
    const popularityScore = Math.min(1, raisedAmount / targetAmount);

    // Calculate weighted score
    const matchScore =
      riskMatch * 30 +
      industryMatch * 25 +
      budgetMatch * 20 +
      roiScore * 15 +
      popularityScore * 10;

    return Math.round(matchScore * 100) / 100; // Round to 2 decimals
  }
};

module.exports = matchingService;
