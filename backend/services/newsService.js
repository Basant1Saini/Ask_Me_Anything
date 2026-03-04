const axios = require('axios');

// In-memory cache for news
let newsCache = {
  articles: [],
  lastFetched: null
};

const CACHE_DURATION_MS = 30 * 60 * 1000; // 30 minutes

// --- NewsAPI.org (Primary) ---
const fetchFromNewsAPI = async (topic) => {
  const apiKey = process.env.NEWS_API_KEY;
  if (!apiKey || apiKey === 'your_newsapi_org_key_here') {
    throw new Error('NEWS_API_KEY not configured');
  }

  const params = {
    apiKey,
    language: 'en',
    pageSize: 20,
    sortBy: 'publishedAt'
  };

  let url = 'https://newsapi.org/v2/top-headlines';
  if (topic) {
    url = 'https://newsapi.org/v2/everything';
    params.q = topic;
  } else {
    params.category = 'technology';
    params.country = 'us';
  }

  const response = await axios.get(url, { params, timeout: 10000 });

  if (response.data.status !== 'ok') {
    throw new Error(`NewsAPI error: ${response.data.message}`);
  }

  return response.data.articles.map(article => ({
    title: article.title,
    description: article.description || '',
    source: article.source?.name || 'Unknown',
    url: article.url,
    publishedAt: article.publishedAt,
    imageUrl: article.urlToImage || ''
  }));
};

// --- Hacker News (Fallback — free, no key) ---
const fetchFromHackerNews = async () => {
  const topStoriesRes = await axios.get(
    'https://hacker-news.firebaseio.com/v0/topstories.json',
    { timeout: 5000 }
  );

  const storyIds = topStoriesRes.data.slice(0, 20);

  const stories = await Promise.all(
    storyIds.map(async (id) => {
      try {
        const res = await axios.get(
          `https://hacker-news.firebaseio.com/v0/item/${id}.json`,
          { timeout: 3000 }
        );
        return res.data;
      } catch {
        return null;
      }
    })
  );

  return stories
    .filter(s => s && s.title)
    .map(story => ({
      title: story.title,
      description: story.text ? story.text.substring(0, 200) : '',
      source: 'Hacker News',
      url: story.url || `https://news.ycombinator.com/item?id=${story.id}`,
      publishedAt: new Date(story.time * 1000).toISOString(),
      imageUrl: ''
    }));
};

// --- Main: Fetch News with Fallback ---
const fetchNews = async (topic) => {
  // Check cache first (only for no-topic general fetch)
  if (!topic && newsCache.lastFetched) {
    const age = Date.now() - newsCache.lastFetched.getTime();
    if (age < CACHE_DURATION_MS && newsCache.articles.length > 0) {
      console.log('News: Serving from cache');
      return newsCache.articles;
    }
  }

  let articles = [];

  // Try NewsAPI first
  try {
    console.log('News: Fetching from NewsAPI.org...');
    articles = await fetchFromNewsAPI(topic);
  } catch (error) {
    console.warn('News: NewsAPI failed:', error.message);

    // Fallback to Hacker News
    try {
      console.log('News: Falling back to Hacker News...');
      articles = await fetchFromHackerNews();
    } catch (hnError) {
      console.warn('News: Hacker News also failed:', hnError.message);
      // Return cached data if available, even if stale
      if (newsCache.articles.length > 0) {
        console.log('News: Returning stale cache');
        return newsCache.articles;
      }
      throw new Error('All news sources failed');
    }
  }

  // Update cache
  if (!topic) {
    newsCache.articles = articles;
    newsCache.lastFetched = new Date();
  }

  return articles;
};

// Get the current cache
const getCache = () => newsCache;

// Clear the cache
const clearCache = () => {
  newsCache = { articles: [], lastFetched: null };
};

module.exports = {
  fetchNews,
  getCache,
  clearCache
};
