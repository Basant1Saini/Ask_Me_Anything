import axios from 'axios'

const API_URL = '/api/questions'

const getQuestions = async (params = {}) => {
  const response = await axios.get(API_URL, { params })
  return response.data
}

const getQuestion = async (id) => {
  const response = await axios.get(`${API_URL}/${id}`)
  return response.data
}

const createQuestion = async (questionData, token) => {
  const config = token
    ? { headers: { Authorization: `Bearer ${token}` } }
    : {}
  
  const response = await axios.post(API_URL, questionData, config)
  return response.data
}

const updateQuestion = async (id, questionData, token) => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`
    }
  }
  
  const response = await axios.put(`${API_URL}/${id}`, questionData, config)
  return response.data
}

const deleteQuestion = async (id, token) => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`
    }
  }
  
  const response = await axios.delete(`${API_URL}/${id}`, config)
  return response.data
}

const questionService = {
  getQuestions,
  getQuestion,
  createQuestion,
  updateQuestion,
  deleteQuestion
}

export default questionService