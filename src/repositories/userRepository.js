const { User } = require('../models');

const userRepository = {
  async findById(id) {
    return User.findByPk(id, {
      attributes: { exclude: ['password'] }
    });
  },

  async findByEmail(email) {
    return User.findOne({
      where: { email },
      attributes: { exclude: ['password'] }
    });
  },

  async findByEmailWithPassword(email) {
    return User.findOne({ where: { email } });
  },

  async create(userData) {
    const user = await User.create(userData);
    return this.findById(user.id);
  },

  async update(id, userData) {
    await User.update(userData, { where: { id } });
    return this.findById(id);
  },

  async findByRole(role) {
    return User.findAll({
      where: { role, isActive: true },
      attributes: { exclude: ['password'] }
    });
  },

  async findAll() {
    return User.findAll({
      attributes: { exclude: ['password'] },
      where: { isActive: true }
    });
  }
};

module.exports = userRepository;
