const express = require('express');
const authController = require('../controllers/authController');
const { validateRequest } = require('../middleware/validation');
const { authSchemas } = require('../validators/schemas');
const { authLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

router.post('/register', authLimiter, validateRequest(authSchemas.register), authController.register);
router.post('/login', authLimiter, validateRequest(authSchemas.login), authController.login);
router.post('/refresh', validateRequest(authSchemas.refresh), authController.refresh);
router.post('/logout', authController.logout);

module.exports = router;
