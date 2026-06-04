const { RefreshToken, User } = require('../models');
const { v4: uuidv4 } = require('uuid');

const refreshTokenRepository = {
  async create(userId, token, expiresAt) {
    return RefreshToken.create({
      id: uuidv4(),
      userId,
      token,
      expiresAt,
      isRevoked: false
    });
  },

  async findByToken(token) {
    return RefreshToken.findOne({
      where: { token, isRevoked: false },
      include: [{ model: User, as: 'user', attributes: { exclude: ['password'] } }]
    });
  },

  async revoke(token) {
    return RefreshToken.update(
      { isRevoked: true },
      { where: { token } }
    );
  },

  async revokeByUserId(userId) {
    return RefreshToken.update(
      { isRevoked: true },
      { where: { userId } }
    );
  },

  async isTokenValid(token) {
    const refreshToken = await RefreshToken.findOne({
      where: { token, isRevoked: false }
    });
    if (!refreshToken) return false;
    return new Date() < new Date(refreshToken.expiresAt);
  }
};

module.exports = refreshTokenRepository;
