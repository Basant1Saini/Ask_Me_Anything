import axios from 'axios'

const authHeaders = (token) => ({
  headers: { Authorization: `Bearer ${token}` }
})

// Public — get list of supported provider types
const getRegistry = async () => {
  const response = await axios.get('/api/providers/registry')
  return response.data
}

// Private — get current user's providers
const getMyProviders = async (token) => {
  const response = await axios.get('/api/providers', authHeaders(token))
  return response.data
}

// Private — add a new provider key
const addProvider = async (token, { providerType, apiKey, label }) => {
  const response = await axios.post(
    '/api/providers',
    { providerType, apiKey, label },
    authHeaders(token)
  )
  return response.data
}

// Private — update a provider (toggle, change key, etc.)
const updateProvider = async (token, id, updates) => {
  const response = await axios.put(
    `/api/providers/${id}`,
    updates,
    authHeaders(token)
  )
  return response.data
}

// Private — delete a provider
const deleteProvider = async (token, id) => {
  const response = await axios.delete(`/api/providers/${id}`, authHeaders(token))
  return response.data
}

// Private — test a provider's API key
const testProvider = async (token, id) => {
  const response = await axios.post(
    `/api/providers/${id}/test`,
    {},
    authHeaders(token)
  )
  return response.data
}

const providerService = {
  getRegistry,
  getMyProviders,
  addProvider,
  updateProvider,
  deleteProvider,
  testProvider
}

export default providerService
