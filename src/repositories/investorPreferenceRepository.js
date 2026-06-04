const { InvestorPreference } = require('../models');

const investorPreferenceRepository = {
  async findByUserId(userId) {
    return InvestorPreference.findOne({
      where: { userId }
    });
  },

  async upsert(userId, preferenceData) {
    const preference = await this.findByUserId(userId);
    if (preference) {
      await preference.update(preferenceData);
      return preference;
    }
    return InvestorPreference.create({ userId, ...preferenceData });
  },

  async update(userId, data) {
    const preference = await InvestorPreference.findOne({ where: { userId } });
    if (preference) {
      await preference.update(data);
    }
    return preference;
  }
};

module.exports = investorPreferenceRepository;
