const investorProfileService = require('../services/investorProfileService');
const { asyncHandler } = require('../middleware/errorHandler');

const investorProfileController = {
  getProfile: asyncHandler(async (req, res) => {
    const profile = await investorProfileService.getProfile(req.user.id);
    res.json(profile);
  }),

  updateProfile: asyncHandler(async (req, res) => {
    const { riskAppetite, preferredIndustries, minBudget, maxBudget } = req.body;

    const profile = await investorProfileService.updateProfile(req.user.id, {
      riskAppetite,
      preferredIndustries,
      minBudget,
      maxBudget
    });

    res.json({
      message: 'Profile updated successfully',
      profile
    });
  })
};

module.exports = investorProfileController;
