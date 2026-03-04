const { GoogleGenerativeAI } = require('@google/generative-ai');
const axios = require('axios');

const PROMPT_PREFIX = 'You are a helpful Q&A assistant. Answer the following question clearly and concisely. If the question is about current events, mention that your knowledge may not be up-to-date.\n\nQuestion: ';
const PROMPT_SUFFIX = '\n\nProvide a well-structured answer:';

// ────────────────────────────────────────────────────────────────
// Generic provider caller — used by both the fallback chain and
// the "test key" feature in the provider controller.
// ────────────────────────────────────────────────────────────────
const callProvider = async (providerType, apiKey, question) => {
  const prompt = `${PROMPT_PREFIX}${question}${PROMPT_SUFFIX}`;

  switch (providerType) {
    // ── Gemini ──────────────────────────────────────────────────
    case 'gemini': {
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
      const result = await model.generateContent(prompt);
      const text = result.response.text();
      if (!text) throw new Error('Empty response from Gemini');
      return {
        answer: text,
        source: 'Google Gemini AI',
        model: 'gemini-2.0-flash',
        lastVerified: new Date().toISOString()
      };
    }

    // ── Groq (OpenAI-compatible) ───────────────────────────────
    case 'groq': {
      const { data } = await axios.post(
        'https://api.groq.com/openai/v1/chat/completions',
        {
          model: 'llama-3.1-8b-instant',
          messages: [{ role: 'user', content: prompt }],
          max_tokens: 1024
        },
        { headers: { Authorization: `Bearer ${apiKey}` }, timeout: 15000 }
      );
      const text = data.choices?.[0]?.message?.content;
      if (!text) throw new Error('Empty response from Groq');
      return {
        answer: text,
        source: 'Groq Cloud (Llama 3.1)',
        model: 'llama-3.1-8b-instant',
        lastVerified: new Date().toISOString()
      };
    }

    // ── HuggingFace Inference ──────────────────────────────────
    case 'huggingface': {
      const { data } = await axios.post(
        'https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.3',
        { inputs: prompt, parameters: { max_new_tokens: 512 } },
        { headers: { Authorization: `Bearer ${apiKey}` }, timeout: 30000 }
      );
      const text = Array.isArray(data)
        ? data[0]?.generated_text?.replace(prompt, '').trim()
        : '';
      if (!text) throw new Error('Empty response from HuggingFace');
      return {
        answer: text,
        source: 'HuggingFace (Mistral 7B)',
        model: 'Mistral-7B-Instruct-v0.3',
        lastVerified: new Date().toISOString()
      };
    }

    // ── OpenRouter (OpenAI-compatible) ─────────────────────────
    case 'openrouter': {
      const { data } = await axios.post(
        'https://openrouter.ai/api/v1/chat/completions',
        {
          model: 'mistralai/mistral-7b-instruct:free',
          messages: [{ role: 'user', content: prompt }]
        },
        {
          headers: {
            Authorization: `Bearer ${apiKey}`,
            'HTTP-Referer': 'https://ask-me-anything.app',
            'X-Title': 'Ask Me Anything'
          },
          timeout: 20000
        }
      );
      const text = data.choices?.[0]?.message?.content;
      if (!text) throw new Error('Empty response from OpenRouter');
      return {
        answer: text,
        source: 'OpenRouter (Mistral 7B)',
        model: 'mistralai/mistral-7b-instruct:free',
        lastVerified: new Date().toISOString()
      };
    }

    default:
      throw new Error(`Unknown provider type: ${providerType}`);
  }
};

// ────────────────────────────────────────────────────────────────
// Fallback helpers (no API key needed)
// ────────────────────────────────────────────────────────────────
const askDuckDuckGo = async (question) => {
  const response = await axios.get('https://api.duckduckgo.com/', {
    params: { q: question, format: 'json', no_html: 1, skip_disambig: 1 },
    timeout: 5000
  });

  const data = response.data;
  const answer = data.AbstractText || data.Answer || data.Definition || '';
  if (!answer) throw new Error('No answer from DuckDuckGo');

  return {
    answer,
    source: 'DuckDuckGo Instant Answer',
    sourceUrl: data.AbstractURL || data.DefinitionURL || '',
    lastVerified: new Date().toISOString()
  };
};

const askWikipedia = async (question) => {
  const searchTerms = question
    .replace(/^(what|who|where|when|why|how|is|are|was|were|do|does|did|can|could|would|should)\s+/i, '')
    .replace(/\?/g, '')
    .trim();

  const searchResponse = await axios.get('https://en.wikipedia.org/w/api.php', {
    params: { action: 'query', list: 'search', srsearch: searchTerms, srlimit: 1, format: 'json' },
    timeout: 5000
  });

  const searchResults = searchResponse.data.query.search;
  if (!searchResults || searchResults.length === 0) {
    throw new Error('No Wikipedia results found');
  }

  const pageTitle = searchResults[0].title;
  const summaryResponse = await axios.get(
    `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(pageTitle)}`,
    { timeout: 5000 }
  );

  const summary = summaryResponse.data.extract;
  if (!summary) throw new Error('Empty Wikipedia summary');

  return {
    answer: summary,
    source: 'Wikipedia',
    sourceUrl: summaryResponse.data.content_urls?.desktop?.page || '',
    lastVerified: new Date().toISOString()
  };
};

// ────────────────────────────────────────────────────────────────
// Main entry: try user providers first, then system defaults
// userProviders = [{ providerType, apiKey }, …] (already sorted)
// ────────────────────────────────────────────────────────────────
const askAI = async (question, userProviders = []) => {
  const errors = [];

  // 1) User's own providers (sorted by priority, enabled only)
  for (const prov of userProviders) {
    try {
      console.log(`AI: Trying user provider — ${prov.providerType}...`);
      return await callProvider(prov.providerType, prov.apiKey, question);
    } catch (error) {
      console.warn(`AI: User ${prov.providerType} failed:`, error.message);
      errors.push(`${prov.providerType}(user): ${error.message}`);
    }
  }

  // 2) System-level Gemini key (env var)
  const systemGeminiKey = process.env.GEMINI_API_KEY;
  if (systemGeminiKey && systemGeminiKey !== 'your_gemini_api_key_here') {
    try {
      console.log('AI: Trying system Gemini key...');
      return await callProvider('gemini', systemGeminiKey, question);
    } catch (error) {
      console.warn('AI: System Gemini failed:', error.message);
      errors.push(`Gemini(system): ${error.message}`);
    }
  }

  // 3) Free fallbacks (no key needed)
  try {
    console.log('AI: Trying DuckDuckGo...');
    return await askDuckDuckGo(question);
  } catch (error) {
    console.warn('AI: DuckDuckGo failed:', error.message);
    errors.push(`DuckDuckGo: ${error.message}`);
  }

  try {
    console.log('AI: Trying Wikipedia...');
    return await askWikipedia(question);
  } catch (error) {
    console.warn('AI: Wikipedia failed:', error.message);
    errors.push(`Wikipedia: ${error.message}`);
  }

  throw new Error(`All AI sources failed: ${errors.join('; ')}`);
};

module.exports = {
  askAI,
  callProvider,
  askDuckDuckGo,
  askWikipedia
};
