const mongoose = require('mongoose');

// Registry of supported AI provider types and their configurations
const PROVIDER_REGISTRY = {
  gemini: {
    name: 'Google Gemini',
    description: 'Google Gemini AI (free tier available)',
    endpoint: 'https://generativelanguage.googleapis.com',
    docsUrl: 'https://ai.google.dev/',
    keyPlaceholder: 'AIza...',
    testModel: 'gemini-2.0-flash'
  },
  groq: {
    name: 'Groq Cloud',
    description: 'Ultra-fast inference (free tier: 14,400 requests/day)',
    endpoint: 'https://api.groq.com/openai/v1/chat/completions',
    docsUrl: 'https://console.groq.com/',
    keyPlaceholder: 'gsk_...',
    testModel: 'llama-3.1-8b-instant'
  },
  huggingface: {
    name: 'HuggingFace Inference',
    description: 'Free inference API for open-source models',
    endpoint: 'https://api-inference.huggingface.co/models',
    docsUrl: 'https://huggingface.co/settings/tokens',
    keyPlaceholder: 'hf_...',
    testModel: 'mistralai/Mistral-7B-Instruct-v0.3'
  },
  openrouter: {
    name: 'OpenRouter',
    description: 'Access multiple AI models through one API (free models available)',
    endpoint: 'https://openrouter.ai/api/v1/chat/completions',
    docsUrl: 'https://openrouter.ai/keys',
    keyPlaceholder: 'sk-or-...',
    testModel: 'mistralai/mistral-7b-instruct:free'
  }
};

const aiProviderSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  providerType: {
    type: String,
    required: [true, 'Provider type is required'],
    enum: Object.keys(PROVIDER_REGISTRY)
  },
  apiKey: {
    type: String,
    required: [true, 'API key is required']
  },
  enabled: {
    type: Boolean,
    default: true
  },
  priority: {
    type: Number,
    default: 0 // lower number = higher priority
  },
  label: {
    type: String,
    maxlength: 50,
    default: ''
  }
}, {
  timestamps: true
});

// Compound index: one key per provider type per user
aiProviderSchema.index({ user: 1, providerType: 1 }, { unique: true });

// Never return the full API key in JSON responses
aiProviderSchema.methods.toJSON = function () {
  const obj = this.toObject();
  if (obj.apiKey) {
    obj.apiKey = obj.apiKey.slice(0, 6) + '...' + obj.apiKey.slice(-4);
  }
  return obj;
};

const AiProvider = mongoose.model('AiProvider', aiProviderSchema);

module.exports = { AiProvider, PROVIDER_REGISTRY };
