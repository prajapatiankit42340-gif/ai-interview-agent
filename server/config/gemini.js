const { GoogleGenerativeAI } = require('@google/generative-ai');

let genAI = null;

const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey || apiKey.trim() === '' || apiKey === 'YOUR_GEMINI_API_KEY_HERE') {
    const error = new Error('GEMINI_API_KEY is not configured. Please set GEMINI_API_KEY in server/.env with a valid Google Gemini API key.');
    error.status = 503;
    error.code = 'GEMINI_KEY_MISSING';
    throw error;
  }

  if (!genAI) {
    genAI = new GoogleGenerativeAI(apiKey.trim());
  }

  return genAI;
};

const getGenerativeModel = (modelName = process.env.GEMINI_MODEL || 'gemini-flash-lite-latest') => {
  const client = getGeminiClient();
  return client.getGenerativeModel({
    model: modelName,
    generationConfig: {
      temperature: 0.4,
      topP: 0.9,
      maxOutputTokens: 1500,
    }
  });
};

const isGeminiConfigured = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  return Boolean(apiKey && apiKey.trim() !== '' && apiKey !== 'YOUR_GEMINI_API_KEY_HERE');
};

module.exports = {
  getGeminiClient,
  getGenerativeModel,
  isGeminiConfigured
};
