require('dotenv').config();
const express = require('express');
const sequelize = require('./config/database');
const { initCache } = require('./config/cache');
const { initializeCronJobs } = require('./jobs/dealStatusCron');

// Import routes
const authRoutes = require('./routes/authRoutes');
const dealRoutes = require('./routes/dealRoutes');
const investmentRoutes = require('./routes/investmentRoutes');
const investorRoutes = require('./routes/investorRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');

// Import middleware
const {
  securityHeaders,
  corsOptions,
  jsonMiddleware,
  urlEncodedMiddleware
} = require('./middleware/security');
const { globalLimiter } = require('./middleware/rateLimiter');
const { errorHandler, asyncHandler } = require('./middleware/errorHandler');
const { authenticate } = require('./middleware/auth');

const app = express();

// Security & CORS
app.use(securityHeaders);
app.use(corsOptions);
app.use(jsonMiddleware);
app.use(urlEncodedMiddleware);

// Rate limiting
app.use(globalLimiter);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API Routes
app.use('/auth', authRoutes);
app.use('/deals', dealRoutes);
app.use('/investments', investmentRoutes);
app.use('/investors', investorRoutes);
app.use('/analytics', analyticsRoutes);

// User info endpoint
app.get('/me', authenticate, asyncHandler(async (req, res) => {
  res.json(req.user);
}));

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'NotFound', message: 'Endpoint not found' });
});

// Error handler
app.use(errorHandler);

// Initialize database and start server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    // Test database connection
    await sequelize.authenticate();
    console.log('✓ Database connected');

    // Sync models
    await sequelize.sync({ alter: process.env.NODE_ENV === 'development' });
    console.log('✓ Database synchronized');

    // Initialize cache
    await initCache();

    // Initialize cron jobs
    initializeCronJobs();
    console.log('✓ Cron jobs initialized');

    // Start server
    app.listen(PORT, () => {
      console.log(`
╔══════════════════════════════════════╗
║ Investment Deal Backend              ║
║ Listening on port ${PORT}            ║
║ Environment: ${process.env.NODE_ENV || 'development'}       ║
╚══════════════════════════════════════╝
      `);
    });
  } catch (error) {
    console.error('✗ Failed to start server:', error);
    process.exit(1);
  }
};

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\nShutting down gracefully...');
  await sequelize.close();
  process.exit(0);
});

startServer();

module.exports = app;
