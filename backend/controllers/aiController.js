const { askAI } = require('../services/aiService');
const { AiProvider } = require('../models/AiProvider');
const { fetchNews, clearCache } = require('../services/newsService');

// @desc    Get AI-generated answer for a question
// @route   POST /api/ai/ask
// @access  Public (optional auth — logged-in users get their custom providers)
const askQuestion = async (req, res) => {
  try {
    const { question } = req.body;

    if (!question || question.trim().length < 3) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a question (at least 3 characters)'
      });
    }

    // If the user is authenticated, load their enabled providers
    let userProviders = [];
    if (req.user) {
      userProviders = await AiProvider.find({
        user: req.user._id,
        enabled: true
      }).sort('priority');
    }

    const result = await askAI(question.trim(), userProviders);

    res.json({
      success: true,
      ...result
    });
  } catch (error) {
    console.error('AI ask error:', error);
    res.status(503).json({
      success: false,
      message: 'AI service temporarily unavailable. Please try again later.',
      error: error.message
    });
  }
};

// @desc    Get latest news feed
// @route   GET /api/ai/news-feed
// @access  Public
const getNewsFeed = async (req, res) => {
  try {
    const { topic } = req.query;
    const articles = await fetchNews(topic || null);

    res.json({
      success: true,
      count: articles.length,
      articles
    });
  } catch (error) {
    console.error('News feed error:', error);
    res.status(503).json({
      success: false,
      message: 'News service temporarily unavailable',
      error: error.message
    });
  }
};

// @desc    Trigger refresh of news cache
// @route   POST /api/ai/refresh
// @access  Private
const refreshNews = async (req, res) => {
  try {
    clearCache();
    const articles = await fetchNews();

    res.json({
      success: true,
      message: `News cache refreshed with ${articles.length} articles`,
      count: articles.length
    });
  } catch (error) {
    console.error('News refresh error:', error);
    res.status(503).json({
      success: false,
      message: 'Failed to refresh news cache',
      error: error.message
    });
  }
};

module.exports = {
  askQuestion,
  getNewsFeed,
  refreshNews
};
