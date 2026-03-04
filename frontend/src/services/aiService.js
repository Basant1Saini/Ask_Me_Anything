import axios from 'axios'

const askAI = async (question, token) => {
  const config = token
    ? { headers: { Authorization: `Bearer ${token}` } }
    : {}
  const response = await axios.post('/api/ai/ask', { question }, config)
  return response.data
}

const getNewsFeed = async (topic) => {
  const params = topic ? { topic } : {}
  const response = await axios.get('/api/ai/news-feed', { params })
  return response.data
}

const refreshNews = async (token) => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`
    }
  }
  const response = await axios.post('/api/ai/refresh', {}, config)
  return response.data
}

const aiService = {
  askAI,
  getNewsFeed,
  refreshNews
}

export default aiService
