const authService = require('../services/authService');
const { asyncHandler } = require('../middleware/errorHandler');

const authController = {
  register: asyncHandler(async (req, res) => {
    const { email, password, role, firstName, lastName, companyName } = req.body;

    if (!['investor', 'corporate', 'admin'].includes(role)) {
      return res.status(400).json({ error: 'BadRequest', message: 'Invalid role' });
    }

    const user = await authService.register({
      email,
      password,
      role,
      firstName,
      lastName,
      companyName
    });

    res.status(201).json({
      message: 'User registered successfully',
      user
    });
  }),

  login: asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    const { accessToken, refreshToken, user } = await authService.login(email, password);

    res.json({
      message: 'Login successful',
      accessToken,
      refreshToken,
      user
    });
  }),

  refresh: asyncHandler(async (req, res) => {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({ error: 'BadRequest', message: 'Refresh token required' });
    }

    const tokens = await authService.refreshAccessToken(refreshToken);

    res.json({
      message: 'Token refreshed',
      ...tokens
    });
  }),

  logout: asyncHandler(async (req, res) => {
    await authService.logout(req.user.id);
    res.json({ message: 'Logged out successfully' });
  })
};

module.exports = authController;
