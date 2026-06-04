const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);

  // Handle known error types
  if (err.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({
      error: 'ConflictError',
      message: `Duplicate entry: ${err.errors[0].message}`
    });
  }

  if (err.name === 'SequelizeValidationError') {
    const messages = err.errors.map(e => e.message).join(', ');
    return res.status(400).json({
      error: 'ValidationError',
      message: messages
    });
  }

  if (err.statusCode) {
    return res.status(err.statusCode).json({
      error: err.error || 'Error',
      message: err.message
    });
  }

  // Default error response
  return res.status(500).json({
    error: 'InternalServerError',
    message: process.env.NODE_ENV === 'production' 
      ? 'An unexpected error occurred'
      : err.message
  });
};

const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = { errorHandler, asyncHandler };
