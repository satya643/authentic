const investmentService = require('../services/investmentService');
const interestRepository = require('../repositories/interestRepository');
const { asyncHandler } = require('../middleware/errorHandler');

const investmentController = {
  expressInterest: asyncHandler(async (req, res) => {
    const { id: dealId } = req.params;
    const { amount } = req.body;

    const interest = await investmentService.expressInterest(dealId, req.user.id, amount);

    res.status(201).json({
      message: 'Interest expressed successfully',
      interest
    });
  }),

  invest: asyncHandler(async (req, res) => {
    const { id: dealId } = req.params;
    const { amount } = req.body;

    if (!amount) {
      return res.status(400).json({ error: 'BadRequest', message: 'Amount is required' });
    }

    const investment = await investmentService.invest(dealId, req.user.id, amount);

    res.status(201).json({
      message: 'Investment recorded successfully',
      investment
    });
  }),

  getInvestmentsByDeal: asyncHandler(async (req, res) => {
    const { id: dealId } = req.params;
    const { limit = 20, offset = 0 } = req.query;

    const result = await investmentService.getInvestmentsByDeal(dealId, {
      limit: Math.min(parseInt(limit), 100),
      offset: parseInt(offset)
    });

    res.json({
      investments: result.rows,
      total: result.count,
      limit: parseInt(limit),
      offset: parseInt(offset)
    });
  }),

  getInvestmentsByInvestor: asyncHandler(async (req, res) => {
    const { limit = 20, offset = 0 } = req.query;

    const result = await investmentService.getInvestmentsByInvestor(req.user.id, {
      limit: Math.min(parseInt(limit), 100),
      offset: parseInt(offset)
    });

    res.json({
      investments: result.rows,
      total: result.count,
      limit: parseInt(limit),
      offset: parseInt(offset)
    });
  })
};

module.exports = investmentController;
