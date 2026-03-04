const express = require('express');
const { askQuestion, getNewsFeed, refreshNews } = require('../controllers/aiController');
const auth = require('../middleware/auth');
const optionalAuth = require('../middleware/optionalAuth');

const router = express.Router();

// Public routes (optionalAuth so logged-in users get their custom providers)
router.post('/ask', optionalAuth, askQuestion);
router.get('/news-feed', getNewsFeed);

// Protected routes
router.post('/refresh', auth, refreshNews);

module.exports = router;
