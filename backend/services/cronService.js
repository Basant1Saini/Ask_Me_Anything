const cron = require('node-cron');
const { fetchNews, getCache } = require('./newsService');

let cronJob = null;

const startCronJobs = () => {
  // Fetch news every 6 hours: at minute 0 of hours 0, 6, 12, 18
  cronJob = cron.schedule('0 */6 * * *', async () => {
    console.log(`[CRON] ${new Date().toISOString()} — Fetching latest news...`);
    try {
      const articles = await fetchNews();
      console.log(`[CRON] Successfully fetched ${articles.length} articles`);
    } catch (error) {
      console.error('[CRON] News fetch failed:', error.message);
    }
  });

  console.log('[CRON] Scheduled news fetch every 6 hours');

  // Do an initial fetch on startup (after a short delay to let the server boot)
  setTimeout(async () => {
    try {
      console.log('[CRON] Initial news fetch on startup...');
      await fetchNews();
      const cache = getCache();
      console.log(`[CRON] Initial fetch done: ${cache.articles.length} articles cached`);
    } catch (error) {
      console.warn('[CRON] Initial news fetch failed (non-critical):', error.message);
    }
  }, 5000);
};

const stopCronJobs = () => {
  if (cronJob) {
    cronJob.stop();
    console.log('[CRON] Stopped cron jobs');
  }
};

module.exports = {
  startCronJobs,
  stopCronJobs
};
