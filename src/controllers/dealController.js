const dealService = require('../services/dealService');
const matchingService = require('../services/matchingService');
const { asyncHandler } = require('../middleware/errorHandler');
const { cacheGet, cacheSet } = require('../config/cache');
const crypto = require('crypto');

const dealController = {
  createDeal: asyncHandler(async (req, res) => {
    const {
      companyName,
      industry,
      investmentRequired,
      expectedROI,
      riskLevel,
      description,
      minInvestment,
      maxInvestment,
      targetAmount,
      closingDate,
      tags
    } = req.body;

    const deal = await dealService.createDeal(req.user.id, {
      companyName,
      industry,
      investmentRequired,
      expectedROI,
      riskLevel,
      description,
      minInvestment,
      maxInvestment,
      targetAmount,
      closingDate,
      tags: tags || []
    });

    res.status(201).json({
      message: 'Deal created successfully',
      deal
    });
  }),

  getDeal: asyncHandler(async (req, res) => {
    const { id } = req.params;
    const cacheKey = `deals:detail:${id}`;

    // Check cache
    const cached = await cacheGet(cacheKey);
    if (cached) {
      return res.json(JSON.parse(cached));
    }

    const deal = await dealService.getDealById(id);

    // Cache for 10 minutes
    await cacheSet(cacheKey, deal, 600);

    res.json(deal);
  }),

  getDeals: asyncHandler(async (req, res) => {
    const {
      industry,
      riskLevel,
      minROI,
      maxROI,
      minInvestment,
      maxInvestment,
      status,
      sortBy,
      order = 'desc',
      limit = 20,
      offset = 0
    } = req.query;

    // Generate cache key based on filters
    const filterHash = crypto
      .createHash('md5')
      .update(JSON.stringify(req.query))
      .digest('hex');
    const cacheKey = `deals:list:${filterHash}`;

    // Check cache
    const cached = await cacheGet(cacheKey);
    if (cached) {
      return res.json(JSON.parse(cached));
    }

    const result = await dealService.getDeals(
      {
        industry,
        riskLevel,
        minROI,
        maxROI,
        minInvestment,
        maxInvestment,
        status: status || 'open',
        sortBy,
        order
      },
      {
        limit: Math.min(parseInt(limit), 100),
        offset: parseInt(offset)
      }
    );

    // Cache for 2 minutes
    await cacheSet(cacheKey, result, 120);

    res.json({
      deals: result.rows,
      total: result.count,
      limit: parseInt(limit),
      offset: parseInt(offset)
    });
  }),

  updateDeal: asyncHandler(async (req, res) => {
    const { id } = req.params;
    const updateData = req.body;

    const deal = await dealService.updateDeal(id, req.user.id, updateData);

    res.json({
      message: 'Deal updated successfully',
      deal
    });
  }),

  deleteDeal: asyncHandler(async (req, res) => {
    const { id } = req.params;

    await dealService.deleteDeal(id, req.user.id);

    res.json({ message: 'Deal deleted successfully' });
  }),

  getRecommendedDeals: asyncHandler(async (req, res) => {
    const { limit = 20, offset = 0 } = req.query;

    const result = await matchingService.getRecommendedDeals(req.user.id, {
      limit: Math.min(parseInt(limit), 100),
      offset: parseInt(offset)
    });

    res.json({
      deals: result.deals,
      total: result.total,
      matchAlgorithmVersion: 'v1',
      limit: parseInt(limit),
      offset: parseInt(offset)
    });
  })
};

module.exports = dealController;
