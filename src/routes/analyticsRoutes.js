const express = require('express');
const analyticsController = require('../controllers/analyticsController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// Deal analytics (corporate or admin)
router.get('/deals/:id', authenticate, authorize('corporate', 'admin'), analyticsController.getDealAnalytics);

// Trends (admin)
router.get('/trends', authenticate, authorize('admin'), analyticsController.getTrends);

// Overview (admin)
router.get('/overview', authenticate, authorize('admin'), analyticsController.getOverview);

module.exports = router;
