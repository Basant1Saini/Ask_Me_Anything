import axios from 'axios'

const createAnswer = async (questionId, answerData, token) => {
  const config = token
    ? { headers: { Authorization: `Bearer ${token}` } }
    : {}
  
  const response = await axios.post(`/api/questions/${questionId}/answers`, answerData, config)
  return response.data
}

const updateAnswer = async (id, answerData, token) => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`
    }
  }
  
  const response = await axios.put(`/api/answers/${id}`, answerData, config)
  return response.data
}

const deleteAnswer = async (id, token) => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`
    }
  }
  
  const response = await axios.delete(`/api/answers/${id}`, config)
  return response.data
}

const voteAnswer = async (id, voteData, token) => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`
    }
  }
  
  const response = await axios.post(`/api/answers/${id}/vote`, voteData, config)
  return response.data
}

const answerService = {
  createAnswer,
  updateAnswer,
  deleteAnswer,
  voteAnswer
}

export default answerService