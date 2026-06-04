const Joi = require('joi');

const authSchemas = {
  register: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().min(8).required(),
    role: Joi.string().valid('investor', 'corporate', 'admin').required(),
    firstName: Joi.string().required(),
    lastName: Joi.string().required(),
    companyName: Joi.string().when('role', {
      is: 'corporate',
      then: Joi.required(),
      otherwise: Joi.optional()
    })
  }),

  login: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required()
  }),

  refresh: Joi.object({
    refreshToken: Joi.string().required()
  })
};

const dealSchemas = {
  create: Joi.object({
    companyName: Joi.string().required(),
    industry: Joi.string().required(),
    investmentRequired: Joi.number().positive().required(),
    expectedROI: Joi.number().min(0).max(1000).required(),
    riskLevel: Joi.string().valid('low', 'medium', 'high').required(),
    description: Joi.string().optional(),
    minInvestment: Joi.number().positive().required(),
    maxInvestment: Joi.number().positive().required(),
    targetAmount: Joi.number().positive().required(),
    closingDate: Joi.date().iso().required(),
    tags: Joi.array().items(Joi.string()).optional()
  }),

  update: Joi.object({
    companyName: Joi.string().optional(),
    industry: Joi.string().optional(),
    investmentRequired: Joi.number().positive().optional(),
    expectedROI: Joi.number().min(0).max(1000).optional(),
    riskLevel: Joi.string().valid('low', 'medium', 'high').optional(),
    description: Joi.string().optional(),
    minInvestment: Joi.number().positive().optional(),
    maxInvestment: Joi.number().positive().optional(),
    targetAmount: Joi.number().positive().optional(),
    closingDate: Joi.date().iso().optional(),
    tags: Joi.array().items(Joi.string()).optional()
  }),

  getDeals: Joi.object({
    industry: Joi.string().optional(),
    riskLevel: Joi.string().valid('low', 'medium', 'high').optional(),
    minROI: Joi.number().optional(),
    maxROI: Joi.number().optional(),
    minInvestment: Joi.number().optional(),
    maxInvestment: Joi.number().optional(),
    status: Joi.string().valid('open', 'partially_filled', 'closed').optional(),
    sortBy: Joi.string().valid('roi', 'popularity', 'closingDate').optional(),
    order: Joi.string().valid('asc', 'desc').optional(),
    limit: Joi.number().max(100).optional(),
    offset: Joi.number().optional()
  })
};

const investmentSchemas = {
  expressInterest: Joi.object({
    amount: Joi.number().positive().optional()
  }),

  invest: Joi.object({
    amount: Joi.number().positive().required()
  })
};

const investorProfileSchemas = {
  updateProfile: Joi.object({
    riskAppetite: Joi.string().valid('low', 'medium', 'high').optional(),
    preferredIndustries: Joi.array().items(Joi.string()).optional(),
    minBudget: Joi.number().optional(),
    maxBudget: Joi.number().optional()
  })
};

module.exports = {
  authSchemas,
  dealSchemas,
  investmentSchemas,
  investorProfileSchemas
};
