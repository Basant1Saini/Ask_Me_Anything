import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import providerService from '../services/providerService'
import toast from 'react-hot-toast'
import { FiPlus, FiTrash2, FiCheckCircle, FiXCircle, FiZap, FiExternalLink, FiEye, FiEyeOff } from 'react-icons/fi'

const Settings = () => {
  const { token } = useSelector((state) => state.auth)

  const [registry, setRegistry] = useState([])
  const [providers, setProviders] = useState([])
  const [loading, setLoading] = useState(true)
  const [testing, setTesting] = useState(null) // id being tested

  // Add-form state
  const [showForm, setShowForm] = useState(false)
  const [formType, setFormType] = useState('')
  const [formKey, setFormKey] = useState('')
  const [formLabel, setFormLabel] = useState('')
  const [showKey, setShowKey] = useState(false)
  const [adding, setAdding] = useState(false)

  // Load registry + user providers
  useEffect(() => {
    const load = async () => {
      try {
        const [regRes, provRes] = await Promise.all([
          providerService.getRegistry(),
          providerService.getMyProviders(token)
        ])
        setRegistry(regRes.providers)
        setProviders(provRes.providers)
      } catch (error) {
        toast.error('Failed to load provider settings')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [token])

  // Which provider types the user has NOT added yet
  const availableTypes = registry.filter(
    (r) => !providers.find((p) => p.providerType === r.type)
  )

  // Add provider
  const handleAdd = async (e) => {
    e.preventDefault()
    if (!formType || !formKey) {
      toast.error('Select a provider and enter an API key')
      return
    }

    setAdding(true)
    try {
      const res = await providerService.addProvider(token, {
        providerType: formType,
        apiKey: formKey,
        label: formLabel
      })
      setProviders((prev) => [...prev, res.provider])
      toast.success('Provider added!')
      setShowForm(false)
      setFormType('')
      setFormKey('')
      setFormLabel('')
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add provider')
    } finally {
      setAdding(false)
    }
  }

  // Toggle enabled/disabled
  const handleToggle = async (prov) => {
    try {
      const res = await providerService.updateProvider(token, prov._id, {
        enabled: !prov.enabled
      })
      setProviders((prev) =>
        prev.map((p) => (p._id === prov._id ? res.provider : p))
      )
    } catch {
      toast.error('Failed to update')
    }
  }

  // Delete
  const handleDelete = async (id) => {
    if (!window.confirm('Remove this API key?')) return
    try {
      await providerService.deleteProvider(token, id)
      setProviders((prev) => prev.filter((p) => p._id !== id))
      toast.success('Provider removed')
    } catch {
      toast.error('Failed to delete')
    }
  }

  // Test key
  const handleTest = async (id) => {
    setTesting(id)
    try {
      const res = await providerService.testProvider(token, id)
      toast.success(res.message)
    } catch (error) {
      toast.error(error.response?.data?.message || 'Key test failed')
    } finally {
      setTesting(null)
    }
  }

  // Get display info from registry
  const getInfo = (type) => registry.find((r) => r.type === type) || {}

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">AI Provider Settings</h1>
      <p className="text-gray-600 mb-8">
        Add your own free AI API keys. Your keys are tried first when you ask AI a question — if they fail, the system falls back to free public sources.
      </p>

      {/* Current providers */}
      {providers.length > 0 ? (
        <div className="space-y-4 mb-8">
          {providers.map((prov) => {
            const info = getInfo(prov.providerType)
            return (
              <div
                key={prov._id}
                className={`card border-l-4 ${prov.enabled ? 'border-green-500' : 'border-gray-300'}`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-1">
                      <h3 className="font-semibold text-gray-900">
                        {info.name || prov.providerType}
                      </h3>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${prov.enabled ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                        {prov.enabled ? 'Enabled' : 'Disabled'}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500">
                      Key: {prov.apiKey}
                    </p>
                    {prov.label && prov.label !== info.name && (
                      <p className="text-xs text-gray-400 mt-1">{prov.label}</p>
                    )}
                  </div>

                  <div className="flex items-center space-x-2 ml-4">
                    {/* Test */}
                    <button
                      onClick={() => handleTest(prov._id)}
                      disabled={testing === prov._id}
                      className="p-2 rounded hover:bg-blue-50 text-blue-600 transition-colors disabled:opacity-50"
                      title="Test key"
                    >
                      <FiZap className="w-4 h-4" />
                    </button>

                    {/* Toggle */}
                    <button
                      onClick={() => handleToggle(prov)}
                      className={`p-2 rounded transition-colors ${prov.enabled ? 'hover:bg-yellow-50 text-green-600' : 'hover:bg-green-50 text-gray-400'}`}
                      title={prov.enabled ? 'Disable' : 'Enable'}
                    >
                      {prov.enabled ? <FiCheckCircle className="w-4 h-4" /> : <FiXCircle className="w-4 h-4" />}
                    </button>

                    {/* Delete */}
                    <button
                      onClick={() => handleDelete(prov._id)}
                      className="p-2 rounded hover:bg-red-50 text-red-500 transition-colors"
                      title="Remove"
                    >
                      <FiTrash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="card text-center mb-8">
          <p className="text-gray-500">
            No AI providers configured yet. Add one below to get better answers!
          </p>
        </div>
      )}

      {/* Add provider */}
      {availableTypes.length > 0 && !showForm && (
        <button
          onClick={() => setShowForm(true)}
          className="btn-primary flex items-center space-x-2"
        >
          <FiPlus className="w-4 h-4" />
          <span>Add AI Provider</span>
        </button>
      )}

      {showForm && (
        <div className="card mt-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Add a Provider</h3>
          <form onSubmit={handleAdd} className="space-y-4">
            {/* Provider type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Provider
              </label>
              <select
                value={formType}
                onChange={(e) => {
                  setFormType(e.target.value)
                  const info = registry.find((r) => r.type === e.target.value)
                  if (info) setFormLabel(info.name)
                }}
                className="input-field"
              >
                <option value="">Select a provider...</option>
                {availableTypes.map((r) => (
                  <option key={r.type} value={r.type}>
                    {r.name} — {r.description}
                  </option>
                ))}
              </select>
            </div>

            {/* Docs link */}
            {formType && (
              <div className="text-sm text-primary-600">
                <a
                  href={getInfo(formType).docsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center space-x-1 hover:underline"
                >
                  <FiExternalLink className="w-3 h-3" />
                  <span>Get a free API key from {getInfo(formType).name}</span>
                </a>
              </div>
            )}

            {/* API Key */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                API Key
              </label>
              <div className="relative">
                <input
                  type={showKey ? 'text' : 'password'}
                  value={formKey}
                  onChange={(e) => setFormKey(e.target.value)}
                  placeholder={formType ? getInfo(formType).keyPlaceholder : 'Enter API key'}
                  className="input-field pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowKey(!showKey)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showKey ? <FiEyeOff className="w-4 h-4" /> : <FiEye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Label (optional) */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Label <span className="text-gray-400">(optional)</span>
              </label>
              <input
                type="text"
                value={formLabel}
                onChange={(e) => setFormLabel(e.target.value)}
                placeholder="My Gemini Key"
                className="input-field"
                maxLength={50}
              />
            </div>

            <div className="flex items-center space-x-3 pt-2">
              <button
                type="submit"
                disabled={adding}
                className="btn-primary disabled:opacity-50"
              >
                {adding ? 'Adding...' : 'Add Provider'}
              </button>
              <button
                type="button"
                onClick={() => { setShowForm(false); setFormType(''); setFormKey(''); setFormLabel('') }}
                className="btn-outline"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* All providers added */}
      {availableTypes.length === 0 && !showForm && providers.length > 0 && (
        <p className="text-sm text-gray-400 mt-4">
          You've added keys for all supported providers.
        </p>
      )}
    </div>
  )
}

export default Settings
