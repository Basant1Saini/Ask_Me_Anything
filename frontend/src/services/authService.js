import axios from 'axios'

const API_URL = '/api/auth'

const register = async (userData) => {
  const response = await axios.post(`${API_URL}/register`, userData)
  
  if (response.data.token) {
    localStorage.setItem('token', response.data.token)
    localStorage.setItem('user', JSON.stringify(response.data.user))
  }
  
  return response.data
}

const login = async (userData) => {
  const response = await axios.post(`${API_URL}/login`, userData)
  
  if (response.data.token) {
    localStorage.setItem('token', response.data.token)
    localStorage.setItem('user', JSON.stringify(response.data.user))
  }
  
  return response.data
}

const getProfile = async (token) => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`
    }
  }
  
  const response = await axios.get(`${API_URL}/profile`, config)
  return response.data
}

const logout = () => {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
}

const authService = {
  register,
  login,
  getProfile,
  logout
}

export default authService