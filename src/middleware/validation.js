const Joi = require('joi');

const validateRequest = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate({
      ...req.body,
      ...req.params,
      ...req.query
    }, { abortEarly: false, stripUnknown: true });

    if (error) {
      const messages = error.details.map(detail => detail.message).join(', ');
      return res.status(400).json({ error: 'ValidationError', message: messages });
    }

    req.validated = value;
    next();
  };
};

module.exports = { validateRequest };
