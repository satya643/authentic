const investorPreferenceRepository = require('../repositories/investorPreferenceRepository');
const { cacheDelete } = require('../config/cache');

const investorProfileService = {
  async getProfile(userId) {
    let preference = await investorPreferenceRepository.findByUserId(userId);
    if (!preference) {
      // Create default preference
      preference = await investorPreferenceRepository.upsert(userId, {
        riskAppetite: 'medium',
        preferredIndustries: [],
        minBudget: 0,
        maxBudget: 1000000
      });
    }
    return preference;
  },

  async updateProfile(userId, profileData) {
    const preference = await investorPreferenceRepository.upsert(userId, profileData);
    // Invalidate recommendation cache
    await cacheDelete(`deals:recommended:${userId}`);
    return preference;
  }
};

module.exports = investorProfileService;
