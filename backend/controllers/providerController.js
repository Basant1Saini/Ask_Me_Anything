const { AiProvider, PROVIDER_REGISTRY } = require('../models/AiProvider');
const { callProvider } = require('../services/aiService');

// @desc    Get supported provider types
// @route   GET /api/providers/registry
// @access  Public
const getRegistry = async (req, res) => {
  const registry = Object.entries(PROVIDER_REGISTRY).map(([key, val]) => ({
    type: key,
    ...val
  }));
  res.json({ success: true, providers: registry });
};

// @desc    Get current user's providers
// @route   GET /api/providers
// @access  Private
const getMyProviders = async (req, res) => {
  try {
    const providers = await AiProvider.find({ user: req.user._id }).sort('priority');
    res.json({ success: true, providers });
  } catch (error) {
    console.error('Get providers error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch providers' });
  }
};

// @desc    Add a new AI provider key
// @route   POST /api/providers
// @access  Private
const addProvider = async (req, res) => {
  try {
    const { providerType, apiKey, label } = req.body;

    if (!providerType || !apiKey) {
      return res.status(400).json({
        success: false,
        message: 'providerType and apiKey are required'
      });
    }

    if (!PROVIDER_REGISTRY[providerType]) {
      return res.status(400).json({
        success: false,
        message: `Unsupported provider type. Supported: ${Object.keys(PROVIDER_REGISTRY).join(', ')}`
      });
    }

    // Check if user already has this provider type
    const existing = await AiProvider.findOne({
      user: req.user._id,
      providerType
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: `You already have a ${PROVIDER_REGISTRY[providerType].name} key configured. Update or delete it first.`
      });
    }

    // Determine next priority value
    const count = await AiProvider.countDocuments({ user: req.user._id });

    const provider = await AiProvider.create({
      user: req.user._id,
      providerType,
      apiKey,
      label: label || PROVIDER_REGISTRY[providerType].name,
      priority: count
    });

    res.status(201).json({ success: true, provider });
  } catch (error) {
    console.error('Add provider error:', error);
    res.status(500).json({ success: false, message: 'Failed to add provider' });
  }
};

// @desc    Update a provider (toggle enabled, change key, reorder)
// @route   PUT /api/providers/:id
// @access  Private
const updateProvider = async (req, res) => {
  try {
    const provider = await AiProvider.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!provider) {
      return res.status(404).json({ success: false, message: 'Provider not found' });
    }

    const { apiKey, enabled, priority, label } = req.body;

    if (apiKey !== undefined) provider.apiKey = apiKey;
    if (enabled !== undefined) provider.enabled = enabled;
    if (priority !== undefined) provider.priority = priority;
    if (label !== undefined) provider.label = label;

    await provider.save();
    res.json({ success: true, provider });
  } catch (error) {
    console.error('Update provider error:', error);
    res.status(500).json({ success: false, message: 'Failed to update provider' });
  }
};

// @desc    Delete a provider
// @route   DELETE /api/providers/:id
// @access  Private
const deleteProvider = async (req, res) => {
  try {
    const provider = await AiProvider.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id
    });

    if (!provider) {
      return res.status(404).json({ success: false, message: 'Provider not found' });
    }

    res.json({ success: true, message: 'Provider removed' });
  } catch (error) {
    console.error('Delete provider error:', error);
    res.status(500).json({ success: false, message: 'Failed to delete provider' });
  }
};

// @desc    Test a provider's API key
// @route   POST /api/providers/:id/test
// @access  Private
const testProvider = async (req, res) => {
  try {
    const provider = await AiProvider.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!provider) {
      return res.status(404).json({ success: false, message: 'Provider not found' });
    }

    const testQuestion = 'Say hello in one sentence.';
    const result = await callProvider(provider.providerType, provider.apiKey, testQuestion);

    res.json({
      success: true,
      message: `${PROVIDER_REGISTRY[provider.providerType].name} key is working!`,
      preview: result.answer.substring(0, 200)
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: `Key test failed: ${error.message}`
    });
  }
};

module.exports = {
  getRegistry,
  getMyProviders,
  addProvider,
  updateProvider,
  deleteProvider,
  testProvider
};
