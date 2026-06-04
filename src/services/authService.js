const jwt = require('jsonwebtoken');
const userRepository = require('../repositories/userRepository');
const refreshTokenRepository = require('../repositories/refreshTokenRepository');

const authService = {
  async register(userData) {
    const existingUser = await userRepository.findByEmail(userData.email);
    if (existingUser) {
      throw { statusCode: 409, error: 'ConflictError', message: 'Email already registered' };
    }

    const user = await userRepository.create(userData);
    return user;
  },

  async login(email, password) {
    const user = await userRepository.findByEmailWithPassword(email);
    if (!user) {
      throw { statusCode: 401, error: 'Unauthorized', message: 'Invalid credentials' };
    }

    const isPasswordValid = user.validatePassword(password);
    if (!isPasswordValid) {
      throw { statusCode: 401, error: 'Unauthorized', message: 'Invalid credentials' };
    }

    const accessToken = this.generateAccessToken(user);
    const refreshToken = this.generateRefreshToken(user);

    // Store refresh token in DB
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
    await refreshTokenRepository.create(user.id, refreshToken, expiresAt);

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        firstName: user.firstName,
        lastName: user.lastName
      }
    };
  },

  async refreshAccessToken(refreshToken) {
    const storedToken = await refreshTokenRepository.findByToken(refreshToken);
    if (!storedToken) {
      throw { statusCode: 401, error: 'Unauthorized', message: 'Invalid refresh token' };
    }

    const isValid = await refreshTokenRepository.isTokenValid(refreshToken);
    if (!isValid) {
      throw { statusCode: 401, error: 'Unauthorized', message: 'Refresh token expired' };
    }

    // Revoke old token and create new one
    await refreshTokenRepository.revoke(refreshToken);
    
    const user = storedToken.user;
    const newAccessToken = this.generateAccessToken(user);
    const newRefreshToken = this.generateRefreshToken(user);
    
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await refreshTokenRepository.create(user.id, newRefreshToken, expiresAt);

    return {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken
    };
  },

  async logout(userId) {
    await refreshTokenRepository.revokeByUserId(userId);
  },

  generateAccessToken(user) {
    return jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role
      },
      process.env.JWT_ACCESS_SECRET,
      { expiresIn: process.env.JWT_ACCESS_EXPIRY || '15m' }
    );
  },

  generateRefreshToken(user) {
    return jwt.sign(
      { id: user.id },
      process.env.JWT_REFRESH_SECRET,
      { expiresIn: process.env.JWT_REFRESH_EXPIRY || '7d' }
    );
  }
};

module.exports = authService;
