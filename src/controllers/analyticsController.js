const analyticsService = require('../services/analyticsService');
const { asyncHandler } = require('../middleware/errorHandler');

const analyticsController = {
  getDealAnalytics: asyncHandler(async (req, res) => {
    const { id: dealId } = req.params;

    const analytics = await analyticsService.getDealAnalytics(dealId);

    res.json(analytics);
  }),

  getTrends: asyncHandler(async (req, res) => {
    const { interval = 'daily' } = req.query;

    if (!['daily', 'weekly'].includes(interval)) {
      return res.status(400).json({ error: 'BadRequest', message: 'Invalid interval' });
    }

    const trends = await analyticsService.getTrends(interval);

    res.json({
      interval,
      data: trends
    });
  }),

  getOverview: asyncHandler(async (req, res) => {
    const overview = await analyticsService.getOverview();
    res.json(overview);
  })
};

module.exports = analyticsController;
