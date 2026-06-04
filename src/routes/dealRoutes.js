const express = require('express');
const dealController = require('../controllers/dealController');
const { validateRequest } = require('../middleware/validation');
const { dealSchemas } = require('../validators/schemas');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// Public routes (all authenticated users)
router.get('/recommended', authenticate, dealController.getRecommendedDeals);
router.get('/', validateRequest(dealSchemas.getDeals), dealController.getDeals);
router.get('/:id', dealController.getDeal);

// Corporate routes
router.post('/', authenticate, authorize('corporate'), validateRequest(dealSchemas.create), dealController.createDeal);
router.patch('/:id', authenticate, authorize('corporate'), validateRequest(dealSchemas.update), dealController.updateDeal);
router.delete('/:id', authenticate, authorize('corporate'), dealController.deleteDeal);

module.exports = router;
