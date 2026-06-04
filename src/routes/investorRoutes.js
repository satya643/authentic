const express = require('express');
const investorProfileController = require('../controllers/investorProfileController');
const { validateRequest } = require('../middleware/validation');
const { investorProfileSchemas } = require('../validators/schemas');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/profile', authenticate, authorize('investor'), investorProfileController.getProfile);
router.put('/profile', authenticate, authorize('investor'), validateRequest(investorProfileSchemas.updateProfile), investorProfileController.updateProfile);

module.exports = router;
