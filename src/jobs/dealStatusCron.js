const cron = require('node-cron');
const dealService = require('../services/dealService');
const dealRepository = require('../repositories/dealRepository');
const { Op, sequelize } = require('sequelize');
const Deal = require('../models/Deal');

let cronJobs = [];

const initializeCronJobs = () => {
  // Run every hour to auto-update deal statuses
  const statusUpdateJob = cron.schedule('0 * * * *', async () => {
    console.log('[CRON] Running deal status update job...');
    try {
      const deals = await Deal.findAll({
        where: {
          deletedAt: null,
          status: { [Op.ne]: 'closed' }
        }
      });

      for (const deal of deals) {
        await dealService.autoUpdateDealStatus(deal.id);
      }

      console.log(`[CRON] Updated status for ${deals.length} deals`);
    } catch (error) {
      console.error('[CRON] Error updating deal statuses:', error);
    }
  });

  cronJobs.push(statusUpdateJob);
};

const stopCronJobs = () => {
  cronJobs.forEach(job => job.stop());
  cronJobs = [];
};

module.exports = { initializeCronJobs, stopCronJobs };
