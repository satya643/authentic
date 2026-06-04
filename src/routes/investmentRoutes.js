const express = require('express');
const investmentController = require('../controllers/investmentController');
const { validateRequest } = require('../middleware/validation');
const { investmentSchemas } = require('../validators/schemas');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// Investor routes
router.post('/:id/interest', authenticate, authorize('investor'), validateRequest(investmentSchemas.expressInterest), investmentController.expressInterest);
router.post('/:id/invest', authenticate, authorize('investor'), validateRequest(investmentSchemas.invest), investmentController.invest);

// Get investments
router.get('/deal/:id', authenticate, investmentController.getInvestmentsByDeal);
router.get('/investor/my-investments', authenticate, authorize('investor'), investmentController.getInvestmentsByInvestor);

module.exports = router;
